
import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { ImageUploader } from './ImageUploader';
import { Spinner } from './Spinner';
import { geminiService } from '../services/geminiService';

interface InteractiveOpenCVDemoProps {
    title: string;
    description: string;
    controls: React.ReactNode;
    processingFunction: (imageData: ImageData) => ImageData | null;
    conceptType: 'filtering' | 'edges' | 'thresholding';
    params?: { [key: string]: any };
}

const CanvasDisplay: React.FC<{ canvasRef: React.RefObject<HTMLCanvasElement>; label: string; }> = ({ canvasRef, label }) => (
    <div className="w-full">
        <p className="text-center font-semibold mb-2 text-cyan-400">{label}</p>
        <div className="aspect-square bg-gray-900/50 rounded-lg overflow-hidden border border-gray-700 flex items-center justify-center">
            <canvas ref={canvasRef} className="max-w-full max-h-full object-contain"></canvas>
        </div>
    </div>
);

export const InteractiveOpenCVDemo: React.FC<InteractiveOpenCVDemoProps> = ({
    title,
    description,
    controls,
    processingFunction,
    conceptType,
    params
}) => {
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [sourceImageData, setSourceImageData] = useState<ImageData | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState('');
    const [error, setError] = useState('');
    
    const sourceCanvasRef = useRef<HTMLCanvasElement>(null);
    const processedCanvasRef = useRef<HTMLCanvasElement>(null);

    const { geminiExplainFunction, actionButtonText } = useMemo(() => {
        let prompt = '';
        let text = '';
        switch (conceptType) {
            case 'edges':
                prompt = `For the provided image, explain how the Sobel operator works for edge detection. Describe what the resulting image would look like, highlighting the most prominent edges that would be detected in this specific image. Keep it concise.`;
                text = 'Explain Edge Detection';
                break;
            case 'filtering':
                prompt = `Your task is to analyze the provided image and the user's selected Gaussian Blur parameters.

Respond with a concise, easy-to-understand explanation covering these three points in order:
1.  **What is Image Filtering?** A brief, general definition.
2.  **Gaussian Blur Explained:** Explain what a Gaussian Blur does, specifically with a kernel size of ${params?.kernelSize}x${params?.kernelSize} and a sigma of ${params?.sigma}. A larger kernel or sigma means a stronger blur.
3.  **Impact on This Image:** Describe how this specific blur setting will affect the main subjects or features visible in the provided image (e.g., "it will soften the sharp edges of the building" or "it will heavily blur the details in the person's face").`;
                text = 'Explain Filtering';
                break;
            case 'thresholding':
                prompt = `For the provided image, explain what simple binary thresholding is. Describe how a threshold value of ${params?.threshold} (out of 255) affects this specific image and what the resulting black-and-white image represents. Keep it concise.`;
                text = 'Explain Thresholding';
                break;
        }
        const explainFn = (base64: string, mimeType: string) => geminiService.explainConcept(prompt, base64, mimeType);
        return { geminiExplainFunction: explainFn, actionButtonText: text };
    }, [conceptType, params]);

    const drawImageToCanvas = (src: string, canvas: HTMLCanvasElement, isSource: boolean) => {
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = src;
        img.onload = () => {
            const container = canvas.parentElement;
            if (!container) return;

            const containerSize = container.clientWidth;
            canvas.width = containerSize;
            canvas.height = containerSize;
            
            const { naturalWidth, naturalHeight } = img;
            const aspect = naturalWidth / naturalHeight;
            
            let drawWidth = containerSize;
            let drawHeight = containerSize / aspect;

            if (drawHeight > containerSize) {
                drawHeight = containerSize;
                drawWidth = containerSize * aspect;
            }

            const x = (containerSize - drawWidth) / 2;
            const y = (containerSize - drawHeight) / 2;

            ctx.clearRect(0, 0, containerSize, containerSize);
            ctx.drawImage(img, x, y, drawWidth, drawHeight);
            
            if (isSource) {
                const imageData = ctx.getImageData(0, 0, containerSize, containerSize);
                setSourceImageData(imageData);
            }
        };
    };

    const handleImageUpload = useCallback((base64: string, mimeType: string) => {
        const dataUrl = `data:${mimeType};base64,${base64}`;
        setImagePreview(dataUrl);
        setResult('');
        setError('');
    }, []);

    const handleClearImage = useCallback(() => {
        setImagePreview(null);
        setSourceImageData(null);
        setResult('');
        setError('');
        [sourceCanvasRef, processedCanvasRef].forEach(ref => {
            const canvas = ref.current;
            if (canvas) {
                const ctx = canvas.getContext('2d');
                ctx?.clearRect(0, 0, canvas.width, canvas.height);
            }
        });
    }, []);

    useEffect(() => {
        const sourceCanvas = sourceCanvasRef.current;
        if (imagePreview && sourceCanvas) {
            drawImageToCanvas(imagePreview, sourceCanvas, true);
        }
    }, [imagePreview]);


    useEffect(() => {
        if (sourceImageData) {
            const processed = processingFunction(sourceImageData);
            const canvas = processedCanvasRef.current;
            if (processed && canvas) {
                canvas.width = processed.width;
                canvas.height = processed.height;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    ctx.putImageData(processed, 0, 0);
                }
            }
        }
    }, [sourceImageData, processingFunction]);

    const handleExplainClick = useCallback(async () => {
        if (!imagePreview) {
            setError('Please upload an image first.');
            return;
        }

        setIsLoading(true);
        setResult('');
        setError('');
        
        const [meta, base64] = imagePreview.split(',');
        const mimeType = meta.split(':')[1].split(';')[0];

        try {
            const response = await geminiExplainFunction(base64, mimeType);
            setResult(response);
        } catch (e) {
            const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
            setError(`Analysis failed: ${errorMessage}`);
        } finally {
            setIsLoading(false);
        }
    }, [geminiExplainFunction, imagePreview]);


    return (
        <div className="max-w-7xl mx-auto">
            <div className="bg-black/20 backdrop-blur-xl border border-white/20 shadow-lg rounded-2xl p-6 mb-6">
                <h2 className="text-2xl font-bold mb-2 text-white">{title}</h2>
                <p className="text-gray-300">{description}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                {/* Left side: Uploader and controls */}
                <div className="space-y-6">
                    <ImageUploader 
                        onImageUpload={handleImageUpload} 
                        imagePreview={imagePreview} 
                        onClearImage={handleClearImage} 
                    />
                    
                    {imagePreview && (
                         <div className="bg-black/20 backdrop-blur-lg border border-white/20 shadow-lg rounded-2xl p-6 space-y-4">
                            <h3 className="text-xl font-semibold text-white">Parameters</h3>
                            {controls}
                        </div>
                    )}
                </div>

                {/* Right side: Image previews and Gemini explanation */}
                <div className="space-y-6">
                    {imagePreview ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <CanvasDisplay canvasRef={sourceCanvasRef} label="Original" />
                            <CanvasDisplay canvasRef={processedCanvasRef} label="Processed" />
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-64 bg-gray-800/50 rounded-xl border-2 border-dashed border-gray-600">
                            <p className="text-gray-500">Upload an image to see the live preview</p>
                        </div>
                    )}
                    
                    <div className="bg-black/20 backdrop-blur-lg border border-white/20 shadow-lg rounded-2xl p-6 min-h-[200px]">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-semibold text-white">Gemini Explanation</h3>
                            <button
                                onClick={handleExplainClick}
                                disabled={!imagePreview || isLoading}
                                className="bg-cyan-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-cyan-600 transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center space-x-2 text-sm"
                            >
                                {isLoading ? <Spinner className="w-4 h-4 mr-2" /> : null}
                                <span>{isLoading ? 'Thinking...' : actionButtonText}</span>
                            </button>
                        </div>
                        {isLoading && (
                            <div className="flex justify-center items-center h-full">
                                <p className="text-gray-400">Asking Gemini for an explanation...</p>
                            </div>
                        )}
                        {error && <p className="text-red-400">{error}</p>}
                        {result && (
                            <div className="text-gray-300 whitespace-pre-wrap bg-gray-900/50 p-4 rounded-md font-mono text-sm max-h-96 overflow-y-auto">{result}</div>
                        )}
                        {!isLoading && !error && !result && (
                            <p className="text-gray-500">Click "{actionButtonText}" to get an explanation for the current settings.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
