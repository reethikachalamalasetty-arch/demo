
import { useState, useCallback } from 'react';

type GeminiApiFunction = (base64Image: string, mimeType: string) => Promise<string>;

export const useImageProcessor = (apiFunction: GeminiApiFunction) => {
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleImageUpload = useCallback((base64: string, mimeType: string) => {
    setImageBase64(base64);
    setImageMimeType(mimeType);
    setImagePreview(`data:${mimeType};base64,${base64}`);
    setResult('');
    setError('');
  }, []);

  const handleClearImage = useCallback(() => {
    setImageBase64(null);
    setImageMimeType(null);
    setImagePreview(null);
    setResult('');
    setError('');
  }, []);

  const handleAnalyzeClick = useCallback(async () => {
    if (!imageBase64 || !imageMimeType) {
      setError('Please upload an image first.');
      return;
    }

    setIsLoading(true);
    setResult('');
    setError('');

    try {
      const response = await apiFunction(imageBase64, imageMimeType);
      setResult(response);
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError(`Analysis failed: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  }, [apiFunction, imageBase64, imageMimeType]);

  return {
    imagePreview,
    isLoading,
    result,
    error,
    handleImageUpload,
    handleAnalyzeClick,
    handleClearImage,
  };
};