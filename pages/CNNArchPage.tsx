import React from 'react';
import { DemoContainer } from '../components/DemoContainer';
import { useImageProcessor } from '../hooks/useImageProcessor';
import { geminiService } from '../services/geminiService';

export const CNNArchPage: React.FC = () => {
  const {
    imagePreview,
    isLoading,
    result,
    error,
    handleImageUpload,
    handleAnalyzeClick,
    handleClearImage,
  } = useImageProcessor(geminiService.explainCnnArch);

  return (
    <DemoContainer
      title="CNN Architectures"
      description="Learn how a modern Convolutional Neural Network (CNN) processes images. This demo uses an efficient architecture like EfficientNet as an example to explain its core concepts, such as compound scaling and mobile inverted bottleneck blocks (MBConv), in processing the features of your uploaded image."
      onImageUpload={handleImageUpload}
      imagePreview={imagePreview}
      onClearImage={handleClearImage}
      onAnalyzeClick={handleAnalyzeClick}
      isLoading={isLoading}
      result={result}
      error={error}
      actionButtonText="Explain CNN Process"
    />
  );
};