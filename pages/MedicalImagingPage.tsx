
import React, { useState, useCallback } from 'react';
import { ImageUploader } from '../components/ImageUploader';
import { geminiService } from '../services/geminiService';
import { Spinner } from '../components/Spinner';
import { InfoIcon, LightbulbIcon, CheckCircleIcon, EyeIcon } from '../components/icons';

const SAMPLE_IMAGES = [
    { name: 'Chest X-Ray', dataUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAEAAQADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1VZXWFlaY2RlZmdoaWpzdHV2d3h5eoKDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uLj5OXm5+jp6vLz9PX29/j5+v/aAAwDAQACEQMRAD8A9UooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooA/9k=' },
    { name: 'Brain MRI', dataUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAEAAQADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1VZXWFlaY2RlZmdoaWpzdHV2d3h5eoKDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uLj5OXm5+jp6vLz9PX29/j5+v/aAAwDAQACEQMRAD8A9UooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooA/9k=' },
    { name: 'Abdominal CT', dataUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAEAAQADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1VZXWFlaY2RlZmdoaWpzdHV2d3h5eoKDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uLj5OXm5+jp6vLz9PX29/j5+v/aAAwDAQACEQMRAD8A9UooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooA/9k=' }
];

interface ReportData {
    imageType: string;
    observations: string[];
    educationalSpotlight: {
        feature: string;
        explanation: string;
    };
}

const Disclaimer = () => (
    <div className="bg-red-900/40 border border-red-700/50 text-red-200 rounded-lg p-4 mt-4">
        <h3 className="font-bold text-md text-red-300">Critical Disclaimer</h3>
        <p className="text-red-300/90 text-sm">This tool is for educational purposes ONLY. The analysis is AI-generated and is NOT a medical diagnosis. Always consult a qualified healthcare professional for any medical concerns.</p>
    </div>
);

const PatientInfo: React.FC<{ imageType: string | null }> = ({ imageType }) => (
    <div className="border border-white/10 bg-black/20 backdrop-blur-md rounded-lg p-4 mb-4">
        <div className="flex items-center text-lg font-bold text-cyan-400 mb-3">
            <InfoIcon className="w-6 h-6 mr-2" />
            <span>Patient Information</span>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <div><span className="font-semibold text-gray-400">Patient ID:</span> <span className="text-gray-300">PT-123456</span></div>
            <div><span className="font-semibold text-gray-400">Study Date:</span> <span className="text-gray-300">2024-07-15</span></div>
            <div><span className="font-semibold text-gray-400">Physician:</span> <span className="text-gray-300">Dr. A. Smith</span></div>
            <div><span className="font-semibold text-gray-400">Modality:</span> <span className="text-gray-300">{imageType || 'N/A'}</span></div>
        </div>
    </div>
);

const ReportDisplay: React.FC<{ data: ReportData }> = ({ data }) => (
    <div className="space-y-6">
        <div>
            <h4 className="font-semibold text-gray-400 text-sm mb-1">Image Assessment</h4>
            <p className="text-lg font-bold text-white bg-gray-700/50 rounded-md px-3 py-2">{data.imageType}</p>
        </div>

        <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
            <div className="flex items-center font-bold text-cyan-400 mb-3">
                <EyeIcon className="w-6 h-6 mr-2" />
                <h4 className="text-lg">Key Observations</h4>
            </div>
            <ul className="space-y-2 pl-1">
                {data.observations.map((obs, index) => (
                    <li key={index} className="flex items-start">
                        <CheckCircleIcon className="w-5 h-5 text-green-400 mr-3 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-300">{obs}</span>
                    </li>
                ))}
            </ul>
        </div>

        <div className="bg-yellow-900/40 border border-yellow-700/50 rounded-lg p-4">
            <div className="flex items-center font-bold text-yellow-300 mb-3">
                <LightbulbIcon className="w-6 h-6 mr-2" />
                <h4 className="text-lg">Educational Spotlight</h4>
            </div>
            <div className="pl-8">
              <p className="font-semibold text-yellow-200 mb-1">{data.educationalSpotlight.feature}</p>
              <p className="text-yellow-200/90 text-sm">{data.educationalSpotlight.explanation}</p>
            </div>
        </div>
    </div>
);


export const MedicalImagingPage: React.FC = () => {
    const [imageBase64, setImageBase64] = useState<string | null>(null);
    const [imageMimeType, setImageMimeType] = useState<string | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [result, setResult] = useState<ReportData | null>(null);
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
            const responseText = await geminiService.analyzeMedicalImage(imageBase64, imageMimeType);
            // Gemini may sometimes wrap the JSON in ```json ... ```
            const sanitizedText = responseText.trim().replace(/^```json\s*|```\s*$/g, '');
            const parsedResult: ReportData = JSON.parse(sanitizedText);
            setResult(parsedResult);
        } catch (e) {
            console.error("Failed to analyze or parse medical image data:", e);
            const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred during analysis.';
            setError(`Analysis failed: ${errorMessage}. The AI may have returned an invalid format.`);
        } finally {
            setIsLoading(false);
        }
    }, [imageBase64, imageMimeType]);
    
    const handleSampleClick = useCallback((dataUrl: string) => {
        const [meta, base64] = dataUrl.split(',');
        if (!meta || !base64) return;
        const mimeType = meta.split(':')[1]?.split(';')[0];
        if (mimeType) {
            handleImageUpload(base64, mimeType);
        }
    }, [handleImageUpload]);

    return (
        <div className="max-w-7xl mx-auto h-full flex flex-col">
            <div className="flex-shrink-0 bg-black/20 backdrop-blur-xl border border-white/20 shadow-lg rounded-2xl p-6 mb-6">
                <h2 className="text-2xl font-bold mb-2 text-white">Medical Imaging Analysis Workspace</h2>
                <p className="text-gray-300">An educational demonstration of AI-assisted medical image analysis. This tool identifies image types and describes observable features to illustrate the potential of computer vision in healthcare.</p>
            </div>
            <div className="flex-grow grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-hidden">
                {/* Left Panel */}
                <div className="flex flex-col space-y-4 overflow-y-auto pr-2">
                    <ImageUploader onImageUpload={handleImageUpload} imagePreview={imagePreview} onClearImage={handleClearImage} />
                    <div>
                         <h3 className="text-lg font-bold text-white mb-3">Load Case Study</h3>
                         <div className="grid grid-cols-3 gap-3">
                            {SAMPLE_IMAGES.map((img) => (
                                <div key={img.name} className="group cursor-pointer" onClick={() => handleSampleClick(img.dataUrl)} role="button" tabIndex={0} aria-label={`Load sample image: ${img.name}`}>
                                    <div className="aspect-square bg-gray-900 rounded-lg overflow-hidden border-2 border-gray-700 group-hover:border-cyan-400 transition-all">
                                        <img src={img.dataUrl} alt={img.name} className="w-full h-full object-cover" loading="lazy" />
                                    </div>
                                    <p className="text-center text-sm mt-1.5 font-semibold text-gray-400 group-hover:text-cyan-400 transition-colors">{img.name}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                    <Disclaimer />
                </div>
                {/* Right Panel */}
                <div className="bg-black/20 backdrop-blur-xl border border-white/20 shadow-lg rounded-2xl p-6 flex flex-col overflow-y-auto">
                    <h2 className="text-xl font-bold text-white mb-4 flex-shrink-0">AI-Assisted Findings</h2>
                    <div className="flex-grow overflow-y-auto pr-2">
                        <PatientInfo imageType={result?.imageType ?? (imagePreview ? 'Uploaded' : null)} />
                        
                        <div className="mt-4">
                        {isLoading && (
                            <div className="flex flex-col items-center justify-center text-center p-8 space-y-2">
                                <Spinner />
                                <p className="text-gray-400">Performing AI analysis...</p>
                                <p className="text-xs text-gray-500">This may take a moment.</p>
                            </div>
                        )}
                        {error && (
                            <div className="bg-red-900/50 border border-red-500 text-red-200 p-4 rounded-lg" role="alert">
                                <p className="font-bold text-lg mb-2 text-red-100">Analysis Failed</p>
                                <p className="text-sm mb-3">{error}</p>
                                <div className="border-t border-red-400/50 pt-3 mt-3">
                                    <h4 className="font-bold text-md text-red-100">Critical Disclaimer</h4>
                                    <p className="text-red-200/90 text-sm mt-1">
                                        This tool is for educational purposes ONLY. The analysis is AI-generated and is NOT a medical diagnosis. Always consult a qualified healthcare professional for any medical concerns.
                                    </p>
                                </div>
                            </div>
                        )}
                        
                        {result && <ReportDisplay data={result} />}

                        {!isLoading && !result && !error && (
                            <div className="text-center text-gray-500 py-10 border-2 border-dashed border-gray-700 rounded-lg">
                                <p>{imagePreview ? 'Image loaded. Ready for analysis.' : 'Upload an image or select a case study to begin.'}</p>
                            </div>
                        )}
                        </div>
                    </div>
                    <button
                        onClick={handleAnalyzeClick}
                        disabled={!imagePreview || isLoading}
                        className="w-full mt-4 flex-shrink-0 bg-cyan-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-cyan-600 transition-all duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg"
                        >
                        {isLoading ? <Spinner /> : null}
                        <span>{isLoading ? 'Analyzing...' : 'Run Simulated Analysis'}</span>
                    </button>
                </div>
            </div>
        </div>
    );
};
