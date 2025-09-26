
import React, { useCallback } from 'react';
import { InteractiveOpenCVDemo } from '../components/InteractiveOpenCVDemo';
import { applySobelFilter } from '../services/imageProcessing';

export const OpenCVEdgeDetectionPage: React.FC = () => {

    const processingFunction = useCallback((imageData: ImageData) => {
        if (!imageData) return null;
        return applySobelFilter(imageData);
    }, []);

    const controls = (
        <p className="text-gray-400 text-sm">This implementation of the Sobel operator does not require adjustable parameters. It automatically calculates the image's gradient to highlight edges.</p>
    );

    return (
        <InteractiveOpenCVDemo
            title="OpenCV: Edge Detection"
            description="Edge detection identifies sharp changes in image brightness. This demo uses a Sobel filter to highlight horizontal and vertical edges. The result is a grayscale image where brighter areas indicate stronger edges."
            controls={controls}
            processingFunction={processingFunction}
            conceptType="edges"
        />
    );
};
