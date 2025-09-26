
import React, { useState, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { WelcomePage } from './pages/WelcomePage';
import { ImageClassificationPage } from './pages/ImageClassificationPage';
import { ObjectDetectionPage } from './pages/ObjectDetectionPage';
import { ImageSegmentationPage } from './pages/ImageSegmentationPage';
import { FaceAnalysisPage } from './pages/FaceAnalysisPage';
import { OCRPage } from './pages/OCRPage';
import { PoseEstimationPage } from './pages/PoseEstimationPage';
import { MedicalImagingPage } from './pages/MedicalImagingPage';
import { OpenCVFilteringPage } from './pages/OpenCVFilteringPage';
import { OpenCVEdgeDetectionPage } from './pages/OpenCVEdgeDetectionPage';
import { OpenCVThresholdingPage } from './pages/OpenCVThresholdingPage';
import { CNNArchPage } from './pages/CNNArchPage';
import { ImageComparisonPage } from './pages/ImageComparisonPage';
import { VoiceAnalysisPage } from './pages/VoiceAnalysisPage';
import { NarrationStudioPage } from './pages/NarrationStudioPage';
import { PageId } from './types';
import { PAGES } from './constants';

const getInitialPage = (): PageId => {
  return 'welcome';
};

const App: React.FC = () => {
  const [activePage, setActivePage] = useState<PageId>(getInitialPage());

  const CurrentPage = useMemo(() => {
    switch (activePage) {
      case 'welcome': return WelcomePage;
      case 'classification': return ImageClassificationPage;
      case 'detection': return ObjectDetectionPage;
      case 'segmentation': return ImageSegmentationPage;
      case 'face': return FaceAnalysisPage;
      case 'ocr': return OCRPage;
      case 'pose': return PoseEstimationPage;
      case 'voice_analysis': return VoiceAnalysisPage;
      case 'medical': return MedicalImagingPage;
      case 'opencv_filtering': return OpenCVFilteringPage;
      case 'opencv_edges': return OpenCVEdgeDetectionPage;
      case 'opencv_thresholding': return OpenCVThresholdingPage;
      case 'cnn_architectures': return CNNArchPage;
      case 'comparison': return ImageComparisonPage;
      case 'narration_studio': return NarrationStudioPage;
      default: return WelcomePage;
    }
  }, [activePage]);

  const currentPageInfo = PAGES.find(p => p.id === activePage) || PAGES.find(p => p.id === 'welcome')!;

  return (
    <div className="flex h-screen bg-transparent text-gray-100 font-sans">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />
      <main className="flex-1 flex flex-col overflow-hidden">
        <Header title={currentPageInfo.title} />
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          <CurrentPage />
        </div>
      </main>
    </div>
  );
};

export default App;