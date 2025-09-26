
import React, { useState, useMemo, useCallback } from 'react';
import { useImageProcessor } from '../hooks/useImageProcessor';
import { geminiService } from '../services/geminiService';
import { ImageUploader } from '../components/ImageUploader';
import { Spinner } from '../components/Spinner';

type AnalysisKey = 'classifyImage' | 'detectObjects' | 'segmentImage' | 'analyzeFace' | 'performOcr' | 'estimatePose';

const ANALYSIS_OPTIONS: Record<AnalysisKey, {
    label: string;
    description: string;
    service: (base64: string, mimeType: string) => Promise<string>;
    buttonText: string;
}> = {
    classifyImage: {
        label: 'Image Classification',
        description: "Compare the primary subject classifications of two images. See how the AI categorizes each one.",
        service: geminiService.classifyImage,
        buttonText: 'Compare Classifications'
    },
    detectObjects: {
        label: 'Object Detection',
        description: "Locate and identify multiple objects within two different images and compare the detected object lists.",
        service: geminiService.detectObjects,
        buttonText: 'Compare Detected Objects'
    },
    segmentImage: {
        label: 'Image Segmentation',
        description: "Partition each image into pixel-level regions to see differences in how the AI understands their content structure.",
        service: geminiService.segmentImage,
        buttonText: 'Compare Segmentations'
    },
    analyzeFace: {
        label: 'Face Analysis',
        description: "Analyze and compare facial features like emotions or attributes (e.g., glasses) in two images.",
        service: geminiService.analyzeFace,
        buttonText: 'Compare Face Analyses'
    },
    performOcr: {
        label: 'Text Detection and OCR',
        description: "Extract and compare text from two different images to check for differences or OCR accuracy.",
        service: geminiService.performOcr,
        buttonText: 'Compare Extracted Text'
    },
    estimatePose: {
        label: 'Pose Estimation',
        description: "Infer and compare the poses of people in two images by estimating the spatial locations of their joints.",
        service: geminiService.estimatePose,
        buttonText: 'Compare Pose Estimations'
    },
};

const ResultPanel: React.FC<{ title: string; isLoading: boolean; result: string; error: string; actionText: string; hasImage: boolean; }> = 
({ title, isLoading, result, error, actionText, hasImage }) => (
    <div className="bg-black/20 backdrop-blur-xl border border-white/20 shadow-lg rounded-2xl p-6 min-h-[300px] flex flex-col">
        <h3 className="text-xl font-semibold mb-4 text-white">{title}</h3>
        <div className="flex-grow">
            {isLoading && (
                <div className="flex justify-center items-center h-full">
                    <p className="text-gray-400">Processing with Gemini...</p>
                </div>
            )}
            {error && <p className="text-red-400">{error}</p>}
            {result && (
                <div className="text-gray-300 whitespace-pre-wrap bg-gray-900/50 p-4 rounded-md font-mono text-sm">{result}</div>
            )}
            {!isLoading && !error && !result && (
                <p className="text-gray-500">{hasImage ? `Ready to analyze. Click "${actionText}" below.` : "Upload an image to begin."}</p>
            )}
        </div>
    </div>
);


export const ImageComparisonPage: React.FC = () => {
    const [analysisKey, setAnalysisKey] = useState<AnalysisKey>('classifyImage');
    
    const selectedAnalysis = useMemo(() => ANALYSIS_OPTIONS[analysisKey], [analysisKey]);
    
    const processor1 = useImageProcessor(selectedAnalysis.service);
    const processor2 = useImageProcessor(selectedAnalysis.service);

    const handleCompareClick = useCallback(() => {
        processor1.handleAnalyzeClick();
        processor2.handleAnalyzeClick();
    }, [processor1, processor2]);

    const isAnalyzing = processor1.isLoading || processor2.isLoading;

    return (
        <div className="max-w-7xl mx-auto">
            <div className="bg-black/20 backdrop-blur-xl border border-white/20 shadow-lg rounded-2xl p-6 mb-6">
                <h2 className="text-2xl font-bold mb-2 text-white">Image Comparison Analysis</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                    <div className="md:col-span-1">
                        <label htmlFor="analysisType" className="block text-sm font-medium text-gray-300 mb-1">Select Analysis Type</label>
                        <select
                            id="analysisType"
                            value={analysisKey}
                            onChange={(e) => setAnalysisKey(e.target.value as AnalysisKey)}
                            className="w-full bg-black/20 backdrop-blur-sm border border-white/20 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        >
                            {Object.entries(ANALYSIS_OPTIONS).map(([key, { label }]) => (
                                <option key={key} value={key}>{label}</option>
                            ))}
                        </select>
                    </div>
                    <p className="text-gray-300 md:col-span-2">{selectedAnalysis.description}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start mb-6">
                <div className="flex flex-col items-center">
                    <h3 className="text-lg font-semibold mb-2 text-cyan-400">Image 1</h3>
                    <ImageUploader 
                        onImageUpload={processor1.handleImageUpload} 
                        imagePreview={processor1.imagePreview} 
                        onClearImage={processor1.handleClearImage} 
                    />
                </div>
                <div className="flex flex-col items-center">
                    <h3 className="text-lg font-semibold mb-2 text-cyan-400">Image 2</h3>
                    <ImageUploader 
                        onImageUpload={processor2.handleImageUpload} 
                        imagePreview={processor2.imagePreview} 
                        onClearImage={processor2.handleClearImage}
                    />
                </div>
            </div>
            
            <div className="flex justify-center mb-8">
                <button
                    onClick={handleCompareClick}
                    disabled={!processor1.imagePreview || !processor2.imagePreview || isAnalyzing}
                    className="w-full max-w-lg bg-cyan-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-cyan-600 transition-all duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg"
                >
                    {isAnalyzing ? <Spinner /> : null}
                    <span>{isAnalyzing ? 'Analyzing...' : selectedAnalysis.buttonText}</span>
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                 <ResultPanel 
                    title="Image 1 Result" 
                    isLoading={processor1.isLoading} 
                    result={processor1.result} 
                    error={processor1.error}
                    actionText={selectedAnalysis.buttonText}
                    hasImage={!!processor1.imagePreview}
                />
                <ResultPanel 
                    title="Image 2 Result" 
                    isLoading={processor2.isLoading} 
                    result={processor2.result} 
                    error={processor2.error}
                    actionText={selectedAnalysis.buttonText}
                    hasImage={!!processor2.imagePreview}
                />
            </div>
        </div>
    );
};
