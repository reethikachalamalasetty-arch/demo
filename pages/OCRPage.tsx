
import React, { useState, useCallback } from 'react';
import { ImageUploader } from '../components/ImageUploader';
import { geminiService } from '../services/geminiService';
import { Spinner } from '../components/Spinner';
import { TextIcon, InfoIcon } from '../components/icons';
import { LanguageIcon } from '../components/icons/LanguageIcon';
import { PaletteIcon } from '../components/icons/PaletteIcon';

interface OcrResult {
  extractedText: string;
  language: string;
  textStyle: string;
  context: string;
}

const InfoRow: React.FC<{ icon: React.ReactNode; label: string; value: string; }> = ({ icon, label, value }) => (
    <div className="flex items-start space-x-3">
        <div className="flex-shrink-0 text-cyan-400 mt-1">{icon}</div>
        <div>
            <p className="text-sm font-semibold text-gray-400">{label}</p>
            <p className="text-gray-200">{value}</p>
        </div>
    </div>
);

const OcrResultDisplay: React.FC<{ data: OcrResult }> = ({ data }) => {
    return (
        <div className="space-y-6">
            <div className="space-y-3">
                <InfoRow icon={<LanguageIcon className="w-5 h-5" />} label="Detected Language" value={data.language} />
                <InfoRow icon={<PaletteIcon className="w-5 h-5" />} label="Text Style" value={data.textStyle} />
                <InfoRow icon={<InfoIcon className="w-5 h-5" />} label="Context" value={data.context} />
            </div>
            
            <div>
                <div className="flex items-center space-x-3 mb-2">
                    <TextIcon className="w-5 h-5 text-cyan-400" />
                    <h4 className="text-lg font-semibold text-white">Extracted Text</h4>
                </div>
                <div className="text-gray-300 whitespace-pre-wrap bg-gray-900/50 p-4 rounded-md font-mono text-sm max-h-96 overflow-y-auto">
                    {data.extractedText || "No text was extracted."}
                </div>
            </div>
        </div>
    );
};


export const OCRPage: React.FC = () => {
    const [imageBase64, setImageBase64] = useState<string | null>(null);
    const [imageMimeType, setImageMimeType] = useState<string | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [result, setResult] = useState<OcrResult | null>(null);
    const [error, setError] = useState<string>('');

    const handleImageUpload = useCallback((base64: string, mimeType: string) => {
        setImageBase64(base64);
        setImageMimeType(mimeType);
        setImagePreview(`data:${mimeType};base64,${base64}`);
        setResult(null);
        setError('');
    }, []);

    const handleClearImage = useCallback(() => {
        setImageBase64(null);
        setImageMimeType(null);
        setImagePreview(null);
        setResult(null);
        setError('');
    }, []);

    const handleAnalyzeClick = useCallback(async () => {
        if (!imageBase64 || !imageMimeType) {
            setError('Please upload an image first.');
            return;
        }
        setIsLoading(true);
        setResult(null);
        setError('');
        try {
            const responseText = await geminiService.performOcr(imageBase64, imageMimeType);
            const sanitizedText = responseText.trim().replace(/^```json\s*|```\s*$/g, '');
            const parsedResult: OcrResult = JSON.parse(sanitizedText);
            setResult(parsedResult);
        } catch (e) {
            console.error("Failed to analyze or parse OCR data:", e);
            const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred during analysis.';
            setError(`Analysis failed: ${errorMessage}. The AI may have returned an invalid format.`);
        } finally {
            setIsLoading(false);
        }
    }, [imageBase64, imageMimeType]);

    return (
        <div className="max-w-7xl mx-auto">
            <div className="bg-black/20 backdrop-blur-xl border border-white/20 shadow-lg rounded-2xl p-6 mb-6">
                <h2 className="text-2xl font-bold mb-2 text-white">Text Detection and OCR</h2>
                <p className="text-gray-300">This enhanced tool extracts text from an image and provides additional context, such as the detected language and text style, using a structured analysis from the Gemini API.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <div className="flex flex-col items-center space-y-6">
                    <ImageUploader onImageUpload={handleImageUpload} imagePreview={imagePreview} onClearImage={handleClearImage} />
                    <button
                        onClick={handleAnalyzeClick}
                        disabled={!imagePreview || isLoading}
                        className="w-full max-w-lg bg-cyan-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-cyan-600 transition-all duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg"
                    >
                        {isLoading ? <Spinner /> : null}
                        <span>{isLoading ? 'Extracting...' : 'Extract & Analyze Text'}</span>
                    </button>
                </div>

                <div className="bg-black/20 backdrop-blur-xl border border-white/20 shadow-lg rounded-2xl p-6 min-h-[300px]">
                    <h3 className="text-xl font-semibold mb-4 text-white">Analysis Result</h3>
                    {isLoading && (
                        <div className="flex flex-col items-center justify-center text-center p-8 space-y-2">
                            <Spinner />
                            <p className="text-gray-400">Performing OCR analysis...</p>
                        </div>
                    )}
                    {error && (
                        <div className="bg-red-900/50 border border-red-500 text-red-200 px-4 py-3 rounded-lg" role="alert">{error}</div>
                    )}
                    {result && <OcrResultDisplay data={result} />}
                    {!isLoading && !error && !result && (
                        <div className="text-center text-gray-500 py-10 border-2 border-dashed border-gray-700 rounded-lg">
                             <p>{imagePreview ? 'Image loaded. Ready for analysis.' : 'Upload an image to begin.'}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
