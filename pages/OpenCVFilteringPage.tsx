
import React, { useState, useCallback } from 'react';
import { InteractiveOpenCVDemo } from '../components/InteractiveOpenCVDemo';
import { applyGaussianBlur } from '../services/imageProcessing';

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

export const OpenCVFilteringPage: React.FC = () => {
    const [kernelSize, setKernelSize] = useState(5);
    const [sigma, setSigma] = useState(1);

    const processingFunction = useCallback((imageData: ImageData) => {
        if (!imageData) return null;
        const validKernelSize = kernelSize % 2 === 0 ? kernelSize + 1 : kernelSize;
        return applyGaussianBlur(imageData, validKernelSize, sigma);
    }, [kernelSize, sigma]);

    const controls = (
        <div className="space-y-4">
            <Slider label="Kernel Size" value={kernelSize} min={3} max={21} step={2} onChange={e => setKernelSize(Number(e.target.value))} />
            <Slider label="Sigma (Blur Strength)" value={sigma} min={0.1} max={10} step={0.1} onChange={e => setSigma(Number(e.target.value))} />
        </div>
    );

    return (
        <InteractiveOpenCVDemo
            title="OpenCV: Image Filtering"
            description="Image filtering involves modifying or enhancing an image. This demo uses a Gaussian Blur. Adjust the kernel size and sigma to see how it affects the image in real-time. Then, ask Gemini to explain the effect of your chosen parameters."
            controls={controls}
            processingFunction={processingFunction}
            conceptType="filtering"
            params={{ kernelSize, sigma }}
        />
    );
};
