
import React, { useState, useCallback } from 'react';
import { InteractiveOpenCVDemo } from '../components/InteractiveOpenCVDemo';
import { applyBinaryThreshold } from '../services/imageProcessing';

const Slider: React.FC<{ label: string; value: number; min: number; max: number; step: number; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; }> = 
({ label, value, min, max, step, onChange }) => (
    <div>
        <label className="flex justify-between text-sm font-medium text-gray-300">
            <span>{label}</span>
            <span>{value}</span>
        </label>
        <input type="range" min={min} max={max} step={step} value={value} onChange={onChange} className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-cyan-500" />
    </div>
);

export const OpenCVThresholdingPage: React.FC = () => {
    const [threshold, setThreshold] = useState(127);

    const processingFunction = useCallback((imageData: ImageData) => {
        if (!imageData) return null;
        return applyBinaryThreshold(imageData, threshold);
    }, [threshold]);

    const controls = (
        <div className="space-y-4">
            <Slider label="Threshold Value" value={threshold} min={0} max={255} step={1} onChange={e => setThreshold(Number(e.target.value))} />
        </div>
    );

    return (
        <InteractiveOpenCVDemo
            title="OpenCV: Image Thresholding"
            description="Image thresholding converts a grayscale image into a binary image. Pixels with intensity higher than the threshold value become white, and others become black. Adjust the slider to see the effect live."
            controls={controls}
            processingFunction={processingFunction}
            conceptType="thresholding"
            params={{ threshold }}
        />
    );
};
