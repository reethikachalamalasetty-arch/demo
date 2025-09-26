import React from 'react';

export type PageId = 
  | 'welcome'
  | 'classification'
  | 'detection'
  | 'segmentation'
  | 'face'
  | 'ocr'
  | 'pose'
  | 'voice_analysis'
  | 'medical'
  | 'opencv_filtering'
  | 'opencv_edges'
  | 'opencv_thresholding'
  | 'cnn_architectures'
  | 'comparison'
  | 'narration_studio';

export interface PageInfo {
  id: PageId;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
}
