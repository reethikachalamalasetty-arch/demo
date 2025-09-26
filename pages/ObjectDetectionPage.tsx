
import React from 'react';
import { DemoContainer } from '../components/DemoContainer';
import { useImageProcessor } from '../hooks/useImageProcessor';
import { geminiService } from '../services/geminiService';

export const ObjectDetectionPage: React.FC = () => {
  const {
    imagePreview,
    isLoading,
    result,
    error,
    handleImageUpload,
    handleAnalyzeClick,
    handleClearImage,
  } = useImageProcessor(geminiService.detectObjects);

  return (
    <DemoContainer
      title="Object Detection"
      description="Object detection locates and identifies multiple objects within an image. Unlike classification, it pinpoints where objects are. This demo will list all objects it finds."
      onImageUpload={handleImageUpload}
      imagePreview={imagePreview}
      onClearImage={handleClearImage}
      onAnalyzeClick={handleAnalyzeClick}
      isLoading={isLoading}
      result={result}
      error={error}
      actionButtonText="Detect Objects"
    />
  );
};