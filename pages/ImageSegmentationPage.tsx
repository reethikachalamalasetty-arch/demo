import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ImageUploader } from '../components/ImageUploader';
import { Spinner } from '../components/Spinner';
import { geminiService } from '../services/geminiService';
import { EyeIcon } from '../components/icons';

interface Point {
  x: number;
  y: number;
}

interface Segment {
  segmentName: string;
  polygonPoints: Point[];
}

type MaskMode = 'show' | 'hide';

export const ImageSegmentationPage: React.FC = () => {
    const [imageBase64, setImageBase64] = useState<string | null>(null);
    const [imageMimeType, setImageMimeType] = useState<string | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [segments, setSegments] = useState<Segment[] | null>(null);
    const [selectedSegment, setSelectedSegment] = useState<Segment | null>(null);
    const [maskMode, setMaskMode] = useState<MaskMode>('show');
    const [error, setError] = useState<string>('');

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const imageRef = useRef<HTMLImageElement | null>(null);

    const handleImageUpload = useCallback((base64: string, mimeType: string) => {
        setImageBase64(base64);
        setImageMimeType(mimeType);
        const dataUrl = `data:${mimeType};base64,${base64}`;
        setImagePreview(dataUrl);
        setSegments(null);
        setSelectedSegment(null);
        setError('');
        
        const img = new Image();
        img.src = dataUrl;
        img.onload = () => {
          imageRef.current = img;
        };
    }, []);

    const handleClearImage = useCallback(() => {
        setImageBase64(null);
        setImageMimeType(null);
        setImagePreview(null);
        setSegments(null);
        setSelectedSegment(null);
        setError('');
        imageRef.current = null;
    }, []);

    const handleAnalyzeClick = useCallback(async () => {
        if (!imageBase64 || !imageMimeType) {
            setError('Please upload an image first.');
            return;
        }
        setIsLoading(true);
        setSegments(null);
        setSelectedSegment(null);
        setError('');
        try {
            const responseText = await geminiService.segmentImage(imageBase64, imageMimeType);
            const sanitizedText = responseText.trim().replace(/^```json\s*|```\s*$/g, '');
            const parsedSegments: Segment[] = JSON.parse(sanitizedText);
            setSegments(parsedSegments);
            if (parsedSegments.length > 0) {
                setSelectedSegment(parsedSegments[0]);
            }
        } catch (e) {
            console.error("Failed to analyze or parse segmentation data:", e);
            const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred during analysis.';
            setError(`Analysis failed: ${errorMessage}. The AI may have returned an invalid format.`);
        } finally {
            setIsLoading(false);
        }
    }, [imageBase64, imageMimeType]);

    useEffect(() => {
        const canvas = canvasRef.current;
        const image = imageRef.current;
        if (!canvas || !imagePreview) {
            if(canvas) {
                const ctx = canvas.getContext('2d');
                ctx?.clearRect(0,0, canvas.width, canvas.height);
            }
            return;
        };

        if (!image) return; // Image is loading

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const container = canvas.parentElement;
        if(!container) return;
        const maxWidth = container.clientWidth;
        const maxHeight = container.clientHeight > 0 ? container.clientHeight : 500;
        
        const imgAspect = image.naturalWidth / image.naturalHeight;
        
        let canvasWidth = maxWidth;
        let canvasHeight = maxWidth / imgAspect;

        if (canvasHeight > maxHeight) {
            canvasHeight = maxHeight;
            canvasWidth = maxHeight * imgAspect;
        }
        
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (!selectedSegment) {
            ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
            return;
        }

        const polygon = selectedSegment.polygonPoints.map(p => ({
            x: p.x * canvas.width,
            y: p.y * canvas.height
        }));

        if (polygon.length < 3) {
            ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
            return;
        }

        if (maskMode === 'show') {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(polygon[0].x, polygon[0].y);
            for (let i = 1; i < polygon.length; i++) {
                ctx.lineTo(polygon[i].x, polygon[i].y);
            }
            ctx.closePath();
            ctx.clip();
            ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
            ctx.restore();
        } else { // 'hide' mode
            ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
            ctx.globalCompositeOperation = 'destination-out';
            ctx.fillStyle = 'black';
            ctx.beginPath();
            ctx.moveTo(polygon[0].x, polygon[0].y);
            for (let i = 1; i < polygon.length; i++) {
                ctx.lineTo(polygon[i].x, polygon[i].y);
            }
            ctx.closePath();
            ctx.fill();
            ctx.globalCompositeOperation = 'source-over';
        }

    }, [imagePreview, selectedSegment, maskMode, imageRef.current]);
    
    return (
        <div className="max-w-7xl mx-auto h-full flex flex-col">
            <div className="flex-shrink-0 bg-black/20 backdrop-blur-xl border border-white/20 shadow-lg rounded-2xl p-6 mb-6">
                <h2 className="text-2xl font-bold mb-2 text-white">Interactive Image Segmentation</h2>
                <p className="text-gray-300">Partition an image into multiple segments. Select a segment identified by the AI to apply a mask, allowing you to either isolate it or remove it from the image entirely.</p>
            </div>

            <div className="flex-grow grid grid-cols-1 lg:grid-cols-3 gap-6 overflow-hidden">
                {/* Left Panel: Controls */}
                <div className="lg:col-span-1 bg-black/20 backdrop-blur-xl border border-white/20 shadow-lg rounded-2xl p-6 flex flex-col space-y-6 overflow-y-auto">
                    <ImageUploader onImageUpload={handleImageUpload} imagePreview={imagePreview} onClearImage={handleClearImage} />
                    
                    <button
                        onClick={handleAnalyzeClick}
                        disabled={!imagePreview || isLoading}
                        className="w-full bg-cyan-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-cyan-600 transition-all duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg"
                    >
                        {isLoading ? <Spinner /> : <EyeIcon className="w-5 h-5" />}
                        <span>{isLoading ? 'Segmenting...' : 'Segment Image'}</span>
                    </button>

                    {isLoading && (
                        <div className="text-center text-gray-400">
                            <p>Gemini is analyzing the image...</p>
                        </div>
                    )}
                    
                    {error && (
                         <div className="bg-red-900/50 border border-red-500 text-red-200 px-4 py-3 rounded-lg" role="alert">{error}</div>
                    )}

                    {segments && (
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-lg font-semibold text-white mb-2">Mask Mode</h3>
                                <div className="flex bg-gray-900/50 rounded-lg p-1">
                                    <button onClick={() => setMaskMode('show')} className={`w-1/2 py-2 rounded-md transition-colors text-sm font-semibold ${maskMode === 'show' ? 'bg-cyan-500 text-white' : 'text-gray-300 hover:bg-gray-700'}`}>Show Segment</button>
                                    <button onClick={() => setMaskMode('hide')} className={`w-1/2 py-2 rounded-md transition-colors text-sm font-semibold ${maskMode === 'hide' ? 'bg-cyan-500 text-white' : 'text-gray-300 hover:bg-gray-700'}`}>Hide Segment</button>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-white mb-2">Identified Segments</h3>
                                <div className="flex flex-wrap gap-2">
                                    {segments.map(segment => (
                                        <button 
                                            key={segment.segmentName}
                                            onClick={() => setSelectedSegment(segment)}
                                            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${selectedSegment?.segmentName === segment.segmentName ? 'bg-cyan-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                                        >
                                            {segment.segmentName}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Panel: Canvas */}
                <div className="lg:col-span-2 bg-black/20 backdrop-blur-xl border border-white/20 shadow-lg rounded-2xl p-4 flex items-center justify-center">
                   <div className="w-full h-full max-h-[75vh] flex items-center justify-center">
                       <canvas ref={canvasRef}></canvas>
                       {!imagePreview && (
                            <div className="text-center text-gray-500">
                                <p>Upload an image and click "Segment Image" to start.</p>
                            </div>
                       )}
                   </div>
                </div>
            </div>
        </div>
    );
};