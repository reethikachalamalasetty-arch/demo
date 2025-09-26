
import React from 'react';
import { DemoContainer } from '../components/DemoContainer';
import { useImageProcessor } from '../hooks/useImageProcessor';
import { geminiService } from '../services/geminiService';

export const PoseEstimationPage: React.FC = () => {
  const {
    imagePreview,
    isLoading,
    result,
    error,
    handleImageUpload,
    handleAnalyzeClick,
    handleClearImage,
  } = useImageProcessor(geminiService.estimatePose);

  return (
    <DemoContainer
      title="Pose Estimation"
      description="Pose estimation is the task of inferring the pose of a person from an image or video by estimating the spatial locations of their joints. This demo will describe the pose of any person it finds."
      onImageUpload={handleImageUpload}
      imagePreview={imagePreview}
      onClearImage={handleClearImage}
      onAnalyzeClick={handleAnalyzeClick}
      isLoading={isLoading}
      result={result}
      error={error}
      actionButtonText="Estimate Pose"
    />
  );
};