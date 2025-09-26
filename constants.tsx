
import React from 'react';
import type { PageInfo } from './types';
import { HomeIcon, EyeIcon, ScanIcon, TagIcon, FaceSmileIcon, TextIcon, HumanIcon, HeartIcon, FilterIcon, CompareIcon, WaveformIcon, ScriptIcon, OutlineIcon, HalfToneIcon, LayersIcon } from './components/icons';

export const PAGES: PageInfo[] = [
  // Core Concepts
  { id: 'welcome', title: 'Welcome', icon: HomeIcon },
  { id: 'classification', title: 'Image Classification', icon: TagIcon },
  { id: 'detection', title: 'Object Detection', icon: ScanIcon },
  { id: 'segmentation', title: 'Image Segmentation', icon: EyeIcon },
  { id: 'face', title: 'Face Analysis', icon: FaceSmileIcon },
  { id: 'ocr', title: 'Text Detection and OCR', icon: TextIcon },
  { id: 'pose', title: 'Pose Estimation', icon: HumanIcon },

  // Other Modalities
  { id: 'voice_analysis', title: 'Voice Analysis', icon: WaveformIcon },
  
  // Tools & Applications
  { id: 'comparison', title: 'Image Comparison', icon: CompareIcon },
  { id: 'narration_studio', title: 'Narration Studio', icon: ScriptIcon },
  { id: 'medical', title: 'Medical Imaging', icon: HeartIcon },
  
  // Technical Deep Dives
  { id: 'opencv_filtering', title: 'OpenCV: Filtering', icon: FilterIcon },
  { id: 'opencv_edges', title: 'OpenCV: Edge Detection', icon: OutlineIcon },
  { id: 'opencv_thresholding', title: 'OpenCV: Thresholding', icon: HalfToneIcon },
  { id: 'cnn_architectures', title: 'CNN Architectures', icon: LayersIcon },
];