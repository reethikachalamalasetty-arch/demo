
import React from 'react';
import { DemoContainer } from '../components/DemoContainer';
import { useImageProcessor } from '../hooks/useImageProcessor';
import { geminiService } from '../services/geminiService';

export const ImageClassificationPage: React.FC = () => {
  const {
    imagePreview,
    isLoading,
    result,
    error,
    handleImageUpload,
    handleAnalyzeClick,
    handleClearImage,
  } = useImageProcessor(geminiService.classifyImage);

  return (
    <DemoContainer
      title="Image Classification"
      description="This tool identifies the primary subject within an image and assigns it a category or 'class'. It answers the question, 'What is in this picture?'."
      onImageUpload={handleImageUpload}
      imagePreview={imagePreview}
      onClearImage={handleClearImage}
      onAnalyzeClick={handleAnalyzeClick}
      isLoading={isLoading}
      result={result}
      error={error}
      actionButtonText="Classify Image"
    />
  );
};