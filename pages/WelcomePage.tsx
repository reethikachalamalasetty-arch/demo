
import React from 'react';

export const WelcomePage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-4">
      <div className="bg-black/20 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl p-8 md:p-12 max-w-3xl">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-500">
          Welcome to the Computer Vision Explorer
        </h1>
        <p className="text-lg md:text-xl text-gray-300 mb-8">
          An interactive platform to explore the fascinating world of Computer Vision (CV) powered by Google's Gemini API. Select a topic from the sidebar to begin.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
          <div className="bg-black/20 backdrop-blur-lg border border-white/10 rounded-lg p-6">
            <h3 className="text-xl font-bold text-cyan-400 mb-2">What is Computer Vision?</h3>
            <p className="text-gray-400">
              Computer Vision is a field of artificial intelligence that trains computers to interpret and understand the visual world. Using digital images from cameras and videos, machines can accurately identify and classify objects — and then react to what they "see."
            </p>
          </div>
          <div className="bg-black/20 backdrop-blur-lg border border-white/10 rounded-lg p-6">
            <h3 className="text-xl font-bold text-cyan-400 mb-2">How This App Works</h3>
            <p className="text-gray-400">
              This application uses the Gemini multimodal model to simulate various CV tasks. Upload an image, and Gemini will analyze it to perform classification, object detection, OCR, and more, demonstrating the core concepts in action.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
