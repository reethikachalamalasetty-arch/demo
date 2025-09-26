import React from 'react';
import { DemoContainer } from '../components/DemoContainer';
import { useImageProcessor } from '../hooks/useImageProcessor';
import { geminiService } from '../services/geminiService';

export const FaceAnalysisPage: React.FC = () => {
  const {
    imagePreview,
    isLoading,
    result,
    error,
    handleImageUpload,
    handleAnalyzeClick,
    handleClearImage,
  } = useImageProcessor(geminiService.analyzeFace);

  return (
    <DemoContainer
      title="Face Analysis"
      description="This tool provides a detailed analysis of facial features. It estimates an approximate age, describes the perceived emotion and jawline, and notes other attributes like glasses or hair color. Note: This is not a facial recognition system and does not identify individuals."
      onImageUpload={handleImageUpload}
      imagePreview={imagePreview}
      onClearImage={handleClearImage}
      onAnalyzeClick={handleAnalyzeClick}
      isLoading={isLoading}
      result={result}
      error={error}
      actionButtonText="Analyze Face"
    />
  );
};