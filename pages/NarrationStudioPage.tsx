
import React, { useState, useCallback } from 'react';
import { ImageUploader } from '../components/ImageUploader';
import { geminiService } from '../services/geminiService';
import { Spinner } from '../components/Spinner';

export const NarrationStudioPage: React.FC = () => {
    const [imageBase64, setImageBase64] = useState<string | null>(null);
    const [imageMimeType, setImageMimeType] = useState<string | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [userText, setUserText] = useState('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [result, setResult] = useState<string>('');
    const [error, setError] = useState<string>('');

    const handleImageUpload = useCallback((base64: string, mimeType: string) => {
        setImageBase64(base64);
        setImageMimeType(mimeType);
        setImagePreview(`data:${mimeType};base64,${base64}`);
        setResult('');
        setError('');
    }, []);

    const handleClearImage = useCallback(() => {
        setImageBase64(null);
        setImageMimeType(null);
        setImagePreview(null);
        setResult('');
        setError('');
    }, []);

    const handleGenerateClick = useCallback(async () => {
        if (!imageBase64 || !imageMimeType) {
            setError('Please upload an image first.');
            return;
        }
        if (!userText.trim()) {
            setError('Please provide some text for the narration idea.');
            return;
        }

        setIsLoading(true);
        setResult('');
        setError('');

        try {
            const response = await geminiService.generateNarrationScript(imageBase64, imageMimeType, userText);
            setResult(response);
        } catch (e) {
            const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
            setError(`Script generation failed: ${errorMessage}`);
        } finally {
            setIsLoading(false);
        }
    }, [imageBase64, imageMimeType, userText]);

    return (
        <div className="max-w-7xl mx-auto">
            <div className="bg-black/20 backdrop-blur-xl border border-white/20 shadow-lg rounded-2xl p-6 mb-6">
                <h2 className="text-2xl font-bold mb-2 text-white">Narration Studio</h2>
                <p className="text-gray-300">Generate a creative narration script based on an image and your text prompt. The Gemini API will act as a screenwriter to bring your visual ideas to life with descriptive text.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                {/* Input Panel */}
                <div className="flex flex-col items-center space-y-6">
                    <ImageUploader onImageUpload={handleImageUpload} imagePreview={imagePreview} onClearImage={handleClearImage} />
                    <div className="w-full max-w-lg">
                        <label htmlFor="narration-prompt" className="block text-sm font-medium text-gray-300 mb-2">
                            Narration Idea (e.g., "A robot looking at a sunset")
                        </label>
                        <textarea
                            id="narration-prompt"
                            rows={3}
                            value={userText}
                            onChange={(e) => setUserText(e.target.value)}
                            className="w-full bg-black/20 backdrop-blur-sm border border-white/20 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-colors"
                            placeholder="Enter a brief idea for the narration..."
                        />
                    </div>
                    <button
                        onClick={handleGenerateClick}
                        disabled={!imagePreview || isLoading || !userText.trim()}
                        className="w-full max-w-lg bg-cyan-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-cyan-600 transition-all duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg"
                    >
                        {isLoading ? <Spinner /> : null}
                        <span>{isLoading ? 'Generating Script...' : 'Generate Narration Script'}</span>
                    </button>
                </div>

                {/* Output Panel */}
                <div className="bg-black/20 backdrop-blur-xl border border-white/20 shadow-lg rounded-2xl p-6 min-h-[300px]">
                    <h3 className="text-xl font-semibold mb-4 text-white">Generated Script</h3>
                    {isLoading && (
                        <div className="flex justify-center items-center h-full">
                            <p className="text-gray-400">Writing script with Gemini...</p>
                        </div>
                    )}
                    {error && <p className="text-red-400">{error}</p>}
                    {result && (
                        <div className="text-gray-300 whitespace-pre-wrap bg-gray-900/50 p-4 rounded-md font-mono text-sm">{result}</div>
                    )}
                    {!isLoading && !error && !result && (
                        <p className="text-gray-500">Upload an image, enter an idea, and click "Generate Narration Script" to see the results here.</p>
                    )}
                </div>
            </div>
        </div>
    );
};
