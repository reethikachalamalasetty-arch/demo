import React from 'react';
import { ImageUploader } from './ImageUploader';
import { Spinner } from './Spinner';

interface DemoContainerProps {
  title: string;
  description: string;
  onImageUpload: (base64: string, mimeType: string) => void;
  onClearImage: () => void;
  imagePreview: string | null;
  onAnalyzeClick: () => void;
  isLoading: boolean;
  result: string;
  error: string;
  actionButtonText?: string;
  children?: React.ReactNode;
}

export const DemoContainer: React.FC<DemoContainerProps> = ({
  title,
  description,
  onImageUpload,
  onClearImage,
  imagePreview,
  onAnalyzeClick,
  isLoading,
  result,
  error,
  actionButtonText = 'Analyze Image',
  children,
}) => {
  return (
    <div className="max-w-7xl mx-auto">
      <div className="bg-black/20 backdrop-blur-xl border border-white/20 shadow-lg rounded-2xl p-6 mb-6">
        <h2 className="text-2xl font-bold mb-2 text-white">{title}</h2>
        <p className="text-gray-300">{description}</p>
      </div>

      {children}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <div className="flex flex-col items-center space-y-6">
          <ImageUploader onImageUpload={onImageUpload} imagePreview={imagePreview} onClearImage={onClearImage} />
          <button
            onClick={onAnalyzeClick}
            disabled={!imagePreview || isLoading}
            className="w-full max-w-lg bg-cyan-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-cyan-600 transition-all duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg"
          >
            {isLoading ? <Spinner /> : null}
            <span>{isLoading ? 'Analyzing...' : actionButtonText}</span>
          </button>
        </div>

        <div className="bg-black/20 backdrop-blur-xl border border-white/20 shadow-lg rounded-2xl p-6 min-h-[300px]">
          <h3 className="text-xl font-semibold mb-4 text-white">Analysis Result</h3>
          {isLoading && (
            <div className="flex justify-center items-center h-full">
              <p className="text-gray-400">Processing image with Gemini...</p>
            </div>
          )}
          {error && <p className="text-red-400">{error}</p>}
          {result && (
            <div className="text-gray-300 whitespace-pre-wrap bg-gray-900/50 p-4 rounded-md font-mono text-sm">{result}</div>
          )}
          {!isLoading && !error && !result && (
            <p className="text-gray-500">Upload an image and click "{actionButtonText}" to see the results here.</p>
          )}
        </div>
      </div>
    </div>
  );
};
