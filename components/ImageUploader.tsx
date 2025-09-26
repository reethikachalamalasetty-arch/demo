import React from 'react';
import { useState, useRef, useEffect, useCallback } from 'react';
import { UploadIcon } from './icons/UploadIcon';
import { CameraIcon } from './icons/CameraIcon';
import { CloseIcon } from './icons/CloseIcon';
import { CropIcon } from './icons/CropIcon';
import { EnhanceIcon } from './icons/EnhanceIcon';
import { TrashIcon } from './icons/TrashIcon';
import { RotateIcon } from './icons/RotateIcon';
import { SaveIcon } from './icons/SaveIcon';
import { UndoIcon } from './icons/UndoIcon';
import { RedoIcon } from './icons/RedoIcon';
import { AdjustIcon } from './icons/AdjustIcon';
import { Spinner } from './Spinner';

interface ImageUploaderProps {
  onImageUpload: (base64: string, mimeType: string) => void;
  onClearImage: () => void;
  imagePreview: string | null;
}

// --- Cropper Component ---
interface ImageCropperProps {
    imageSrc: string;
    mimeType: string;
    onCropComplete: (dataUrl: string) => void;
    onCancel: () => void;
}

const ImageCropper: React.FC<ImageCropperProps> = ({ imageSrc, mimeType, onCropComplete, onCancel }) => {
    const imageRef = useRef<HTMLImageElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [cropBox, setCropBox] = useState({ x: 0, y: 0, width: 0, height: 0 });
    const [interaction, setInteraction] = useState<{ type: 'move' | 'nw' | 'ne' | 'se' | 'sw', startX: number, startY: number, startBox: typeof cropBox } | null>(null);

    useEffect(() => {
        const image = imageRef.current;
        if (!image) return;

        const setInitialCropBox = () => {
            const container = containerRef.current;
            if (!container) return;
            const containerRect = container.getBoundingClientRect();
            const imageRect = image.getBoundingClientRect();

            const offsetX = (containerRect.width - imageRect.width) / 2;
            const offsetY = (containerRect.height - imageRect.height) / 2;
            
            const size = Math.min(imageRect.width, imageRect.height) * 0.75;
            setCropBox({
                x: offsetX + (imageRect.width - size) / 2,
                y: offsetY + (imageRect.height - size) / 2,
                width: size,
                height: size,
            });
        };
        
        if (image.complete) {
            setInitialCropBox();
        } else {
            image.onload = setInitialCropBox;
        }
        window.addEventListener('resize', setInitialCropBox);
        return () => window.removeEventListener('resize', setInitialCropBox);
    }, [imageSrc]);

    const getClientCoords = (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => {
        if ('touches' in e) {
            return { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }
        return { x: e.clientX, y: e.clientY };
    };

    const handleMouseDown = (e: React.MouseEvent | React.TouchEvent, type: typeof interaction.type) => {
        e.preventDefault();
        e.stopPropagation();
        const { x, y } = getClientCoords(e);
        setInteraction({ type, startX: x, startY: y, startBox: cropBox });
    };

    const handleMouseMove = (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => {
        if (!interaction || !containerRef.current) return;
        e.preventDefault();
        e.stopPropagation();

        const { x, y } = getClientCoords(e);
        const dx = x - interaction.startX;
        const dy = y - interaction.startY;
        
        const imageRect = imageRef.current?.getBoundingClientRect();
        const containerRect = containerRef.current.getBoundingClientRect();
        if (!imageRect || !containerRect) return;

        const minSize = 20;
        const imageLeft = (containerRect.width - imageRect.width) / 2;
        const imageTop = (containerRect.height - imageRect.height) / 2;
        const imageRight = imageLeft + imageRect.width;
        const imageBottom = imageTop + imageRect.height;
        
        let newBox = { ...interaction.startBox };

        if (interaction.type === 'move') {
            newBox.x += dx;
            newBox.y += dy;
        } else {
             // Resize logic
            if (interaction.type.includes('n')) {
                const newHeight = newBox.height - dy;
                if (newHeight >= minSize) {
                    newBox.y += dy;
                    newBox.height = newHeight;
                }
            }
            if (interaction.type.includes('w')) {
                const newWidth = newBox.width - dx;
                if (newWidth >= minSize) {
                    newBox.x += dx;
                    newBox.width = newWidth;
                }
            }
            if (interaction.type.includes('s')) {
                const newHeight = newBox.height + dy;
                if (newHeight >= minSize) {
                    newBox.height = newHeight;
                }
            }
            if (interaction.type.includes('e')) {
                const newWidth = newBox.width + dx;
                 if (newWidth >= minSize) {
                    newBox.width = newWidth;
                }
            }
        }
        
        // Clamp to image boundaries
        newBox.x = Math.max(imageLeft, newBox.x);
        newBox.y = Math.max(imageTop, newBox.y);
        if (newBox.x + newBox.width > imageRight) {
            newBox.width = imageRight - newBox.x;
        }
        if (newBox.y + newBox.height > imageBottom) {
            newBox.height = imageBottom - newBox.y;
        }

        setCropBox(newBox);
    };
    
    const handleMouseUp = () => {
        setInteraction(null);
    };

    useEffect(() => {
        if (interaction) {
            const upHandler = (e: MouseEvent | TouchEvent) => handleMouseUp();
            const moveHandler = (e: MouseEvent | TouchEvent) => handleMouseMove(e);
            
            document.addEventListener('mousemove', moveHandler);
            document.addEventListener('mouseup', upHandler);
            document.addEventListener('touchmove', moveHandler);
            document.addEventListener('touchend', upHandler);

            return () => {
                document.removeEventListener('mousemove', moveHandler);
                document.removeEventListener('mouseup', upHandler);
                document.removeEventListener('touchmove', moveHandler);
                document.removeEventListener('touchend', upHandler);
            };
        }
    }, [interaction]);

    const handleConfirm = () => {
        const sourceImage = new Image();
        sourceImage.crossOrigin = 'anonymous';
        sourceImage.src = imageSrc;
        sourceImage.onload = () => {
            const displayedImage = imageRef.current;
            if (!displayedImage) return;

            const { naturalWidth, naturalHeight } = sourceImage;
            const { width: displayedWidth, height: displayedHeight } = displayedImage.getBoundingClientRect();
            
            const container = containerRef.current;
            if (!container) return;
            const containerRect = container.getBoundingClientRect();
            
            const imageLeftInContainer = (containerRect.width - displayedWidth) / 2;
            const imageTopInContainer = (containerRect.height - displayedHeight) / 2;

            const scaleX = naturalWidth / displayedWidth;
            const scaleY = naturalHeight / displayedHeight;
            
            const sourceX = (cropBox.x - imageLeftInContainer) * scaleX;
            const sourceY = (cropBox.y - imageTopInContainer) * scaleY;
            const sourceWidth = cropBox.width * scaleX;
            const sourceHeight = cropBox.height * scaleY;
            
            if (sourceWidth <= 0 || sourceHeight <= 0) return;

            const canvas = document.createElement('canvas');
            canvas.width = sourceWidth;
            canvas.height = sourceHeight;
            const ctx = canvas.getContext('2d');
            
            if (!ctx) return;

            ctx.drawImage(
                sourceImage,
                sourceX, sourceY, sourceWidth, sourceHeight,
                0, 0, sourceWidth, sourceHeight
            );
            
            const newDataUrl = canvas.toDataURL(mimeType);
            onCropComplete(newDataUrl);
        };
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') onCancel();
        if (e.key === 'Enter') handleConfirm();
    }
    
    const handleSizerMouseDown = (e: React.MouseEvent | React.TouchEvent, type: 'nw' | 'ne' | 'se' | 'sw') => handleMouseDown(e, type);
    const handleBoxMouseDown = (e: React.MouseEvent | React.TouchEvent) => handleMouseDown(e, 'move');

    return (
        <div 
            className="fixed inset-0 bg-black/80 flex flex-col items-center justify-center z-50" 
            onKeyDown={handleKeyDown}
            tabIndex={-1}
            ref={(node) => node?.focus()}
        >
            <div ref={containerRef} className="relative w-full h-[calc(100%-100px)] flex items-center justify-center overflow-hidden">
                <img ref={imageRef} src={imageSrc} alt="Crop preview" className="max-w-full max-h-full block" />
                <div className="absolute inset-0">
                    <svg width="100%" height="100%" className="absolute inset-0">
                        <defs>
                            <mask id="crop-mask">
                                <rect width="100%" height="100%" fill="white" />
                                <rect {...cropBox} fill="black" />
                            </mask>
                        </defs>
                        <rect width="100%" height="100%" fill="rgba(0,0,0,0.6)" mask="url(#crop-mask)" />
                        <rect {...cropBox} fill="transparent" stroke="cyan" strokeWidth="2" className="cursor-move" onMouseDown={handleBoxMouseDown} onTouchStart={handleBoxMouseDown} />
                    </svg>
                    {/* Sizer handles */}
                    <div className="absolute w-4 h-4 -m-2 border-2 border-cyan-400 bg-gray-900 cursor-nw-resize" style={{ left: cropBox.x, top: cropBox.y }} onMouseDown={(e) => handleSizerMouseDown(e, 'nw')} onTouchStart={(e) => handleSizerMouseDown(e, 'nw')}></div>
                    <div className="absolute w-4 h-4 -m-2 border-2 border-cyan-400 bg-gray-900 cursor-ne-resize" style={{ left: cropBox.x + cropBox.width, top: cropBox.y }} onMouseDown={(e) => handleSizerMouseDown(e, 'ne')} onTouchStart={(e) => handleSizerMouseDown(e, 'ne')}></div>
                    <div className="absolute w-4 h-4 -m-2 border-2 border-cyan-400 bg-gray-900 cursor-sw-resize" style={{ left: cropBox.x, top: cropBox.y + cropBox.height }} onMouseDown={(e) => handleSizerMouseDown(e, 'sw')} onTouchStart={(e) => handleSizerMouseDown(e, 'sw')}></div>
                    <div className="absolute w-4 h-4 -m-2 border-2 border-cyan-400 bg-gray-900 cursor-se-resize" style={{ left: cropBox.x + cropBox.width, top: cropBox.y + cropBox.height }} onMouseDown={(e) => handleSizerMouseDown(e, 'se')} onTouchStart={(e) => handleSizerMouseDown(e, 'se')}></div>
                </div>
            </div>
            <div className="h-[100px] flex items-center space-x-4">
                 <button onClick={onCancel} className="bg-gray-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-gray-700 transition-colors">Cancel</button>
                 <button onClick={handleConfirm} className="bg-cyan-500 text-white font-bold py-2 px-6 rounded-lg hover:bg-cyan-600 transition-colors">Confirm Crop</button>
            </div>
        </div>
    );
};

// --- Adjustments Panel ---
type FilterType = 'none' | 'grayscale' | 'sepia';
interface Adjustments {
    brightness: number;
    contrast: number;
    filter: FilterType;
}
interface AdjustPanelProps {
    imageSrc: string;
    mimeType: string;
    onApply: (dataUrl: string) => void;
    onCancel: () => void;
}
const AdjustPanel: React.FC<AdjustPanelProps> = ({ imageSrc, mimeType, onApply, onCancel }) => {
    const [adjustments, setAdjustments] = useState<Adjustments>({ brightness: 0, contrast: 0, filter: 'none' });
    const previewCanvasRef = useRef<HTMLCanvasElement>(null);
    const originalImageRef = useRef<HTMLImageElement | null>(null);

    const applyFiltersToContext = (ctx: CanvasRenderingContext2D, adj: Adjustments) => {
        let filterString = '';
        if (adj.brightness !== 0) filterString += `brightness(${100 + adj.brightness}%) `;
        if (adj.contrast !== 0) filterString += `contrast(${100 + adj.contrast}%) `;
        if (adj.filter === 'grayscale') filterString += 'grayscale(100%) ';
        if (adj.filter === 'sepia') filterString += 'sepia(100%) ';
        ctx.filter = filterString.trim();
    };
    
    useEffect(() => {
        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.src = imageSrc;
        image.onload = () => {
            originalImageRef.current = image;
            const canvas = previewCanvasRef.current;
            if (!canvas) return;
            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;
            
            applyFiltersToContext(ctx, adjustments);
            ctx.drawImage(image, 0, 0);
        };
    }, [imageSrc]);
    
    useEffect(() => {
        const image = originalImageRef.current;
        const canvas = previewCanvasRef.current;
        if (!image || !canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        applyFiltersToContext(ctx, adjustments);
        ctx.drawImage(image, 0, 0);
    }, [adjustments]);

    const handleApply = () => {
        const canvas = previewCanvasRef.current;
        if (!canvas) return;
        onApply(canvas.toDataURL(mimeType));
    };

    const handleReset = () => {
        setAdjustments({ brightness: 0, contrast: 0, filter: 'none' });
    };

    const renderSlider = (label: string, value: number, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void) => (
        <div>
            <label className="flex justify-between text-sm font-medium text-gray-300">
                <span>{label}</span>
                <span>{value}</span>
            </label>
            <input type="range" min="-100" max="100" value={value} onChange={onChange} className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-cyan-500" />
        </div>
    );
    
    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg w-full max-w-4xl max-h-full flex flex-col md:flex-row gap-6 p-6">
                <div className="flex-grow flex items-center justify-center bg-gray-900/50 rounded-lg overflow-hidden">
                    <canvas ref={previewCanvasRef} className="max-w-full max-h-[70vh] object-contain" />
                </div>
                <div className="md:w-64 flex-shrink-0 flex flex-col space-y-4">
                    <h3 className="text-xl font-bold text-white">Adjust Image</h3>
                    {renderSlider('Brightness', adjustments.brightness, e => setAdjustments(a => ({ ...a, brightness: parseInt(e.target.value) })))}
                    {renderSlider('Contrast', adjustments.contrast, e => setAdjustments(a => ({ ...a, contrast: parseInt(e.target.value) })))}
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Filters</label>
                        <div className="grid grid-cols-3 gap-2">
                            {(['none', 'grayscale', 'sepia'] as FilterType[]).map(f => (
                                <button key={f} onClick={() => setAdjustments(a => ({ ...a, filter: f }))} className={`px-2 py-1.5 text-sm rounded-md transition-colors capitalize ${adjustments.filter === f ? 'bg-cyan-500 text-white' : 'bg-gray-600 hover:bg-gray-500 text-gray-200'}`}>
                                    {f}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button onClick={handleReset} className="w-full bg-gray-600 text-white font-bold py-2 rounded-lg hover:bg-gray-700 transition-colors mt-auto">Reset</button>
                    <div className="flex items-center space-x-2">
                         <button onClick={onCancel} className="w-full bg-gray-600 text-white font-bold py-2 rounded-lg hover:bg-gray-700 transition-colors">Cancel</button>
                         <button onClick={handleApply} className="w-full bg-cyan-500 text-white font-bold py-2 rounded-lg hover:bg-cyan-600 transition-colors">Apply</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const applyMedianFilter = (imageData: ImageData): ImageData => {
    const { data, width, height } = imageData;
    const newData = new Uint8ClampedArray(data.length);
    const radius = 1;

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4;
            const r: number[] = [], g: number[] = [], b: number[] = [];
            for (let ky = -radius; ky <= radius; ky++) {
                for (let kx = -radius; kx <= radius; kx++) {
                    const newY = y + ky, newX = x + kx;
                    if (newY >= 0 && newY < height && newX >= 0 && newX < width) {
                        const j = (newY * width + newX) * 4;
                        r.push(data[j]); g.push(data[j+1]); b.push(data[j+2]);
                    }
                }
            }
            r.sort((a, b) => a - b); g.sort((a, b) => a - b); b.sort((a, b) => a - b);
            const mid = Math.floor(r.length / 2);
            newData[i] = r[mid]; newData[i + 1] = g[mid]; newData[i + 2] = b[mid];
            newData[i + 3] = data[i + 3];
        }
    }
    return new ImageData(newData, width, height);
};


export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, onClearImage, imagePreview }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string>('');
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  
  // State for advanced editing
  const [isCropping, setIsCropping] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);
  const [isRotating, setIsRotating] = useState(false);
  const [showAdjustPanel, setShowAdjustPanel] = useState(false);

  // Undo/Redo state
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  // State for image zoom and pan
  const [transform, setTransform] = useState({ scale: 1, x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const isPanning = useRef(false);
  const startPanPoint = useRef({ x: 0, y: 0 });
  const lastPinchDist = useRef(0);

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const resetTransform = () => setTransform({ scale: 1, x: 0, y: 0 });

  const setCurrentState = useCallback((dataUrl: string) => {
    const [meta, base64] = dataUrl.split(',');
    const mimeType = meta.split(':')[1].split(';')[0];
    onImageUpload(base64, mimeType);
    resetTransform();
  }, [onImageUpload]);

  const addToHistory = useCallback((dataUrl: string) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(dataUrl);
    setHistory(newHistory);
    const newIndex = newHistory.length - 1;
    setHistoryIndex(newIndex);
    setCurrentState(dataUrl);
  }, [history, historyIndex, setCurrentState]);

  const handleUndo = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (canUndo) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setCurrentState(history[newIndex]);
    }
  }, [canUndo, history, historyIndex, setCurrentState]);

  const handleRedo = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (canRedo) {
        const newIndex = historyIndex + 1;
        setHistoryIndex(newIndex);
        setCurrentState(history[newIndex]);
    }
  }, [canRedo, history, historyIndex, setCurrentState]);
  
  const processFile = (file: File | Blob) => {
    setError('');
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      setHistory([dataUrl]);
      setHistoryIndex(0);
      setCurrentState(dataUrl);
    };
    reader.onerror = () => setError('Failed to read the file.');
    reader.readAsDataURL(file);
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) processFile(file);
  };
  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault(); event.stopPropagation();
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) processFile(file);
  };
  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => { event.preventDefault(); event.stopPropagation(); };
  
  const handlePaste = async (event: React.ClipboardEvent<HTMLDivElement>) => {
    event.preventDefault(); event.stopPropagation(); setError('');
    const pastedText = event.clipboardData.getData('text');
    if (!pastedText) return;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    try {
      new URL(pastedText); 
      const response = await fetch(pastedText, { signal: controller.signal });
      clearTimeout(timeoutId);
      if (!response.ok) throw new Error(`Network response was not ok. Status: ${response.status}`);
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.startsWith('image/')) throw new Error('Pasted URL does not point to a valid image.');
      const blob = await response.blob();
      processFile(blob);
    } catch (err) {
      clearTimeout(timeoutId); console.error("Failed to process pasted URL:", err);
      let message = 'Could not load image from URL. It might be invalid, not a direct image link, or protected by CORS policy.';
      if (err instanceof Error && err.name === 'AbortError') message = 'The image from the URL took too long to load.';
      setError(message);
    }
  };
  
  const handleOpenCamera = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation(); setError('');
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
            setStream(mediaStream); setIsCameraOpen(true);
        } catch (err) {
            console.error("Error accessing camera:", err);
            setError("Could not access camera. Please ensure it's connected and you've granted permission.");
        }
    } else { setError("Your browser does not support camera access."); }
  };

  useEffect(() => { if (isCameraOpen && videoRef.current && stream) videoRef.current.srcObject = stream; }, [isCameraOpen, stream]);
  const handleCloseCamera = () => {
    if (stream) stream.getTracks().forEach(track => track.stop());
    setStream(null); setIsCameraOpen(false);
  };
  const handleCapture = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth; canvas.height = videoRef.current.videoHeight;
    const context = canvas.getContext('2d');
    if (context) {
        context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
            if (blob) processFile(blob); else setError('Failed to capture image.');
        }, 'image/jpeg');
    }
    handleCloseCamera();
  };

  // --- Zoom and Pan ---
  const handleWheel = (e: React.WheelEvent) => {
    if (!containerRef.current || !imagePreview) return; e.preventDefault();
    const { scale } = transform; const zoomIntensity = 0.1;
    const newScale = scale - e.deltaY * scale * zoomIntensity * 0.1;
    const clampedScale = Math.max(1, Math.min(newScale, 10));
    if (clampedScale === 1) { resetTransform(); return; }
    if (clampedScale === scale) return;
    const rect = containerRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left; const mouseY = e.clientY - rect.top;
    const imageX = (mouseX - transform.x) / scale; const imageY = (mouseY - transform.y) / scale;
    const newX = mouseX - imageX * clampedScale; const newY = mouseY - imageY * clampedScale;
    setTransform({ scale: clampedScale, x: newX, y: newY });
  };
  const handleMouseDown = (e: React.MouseEvent) => {
    if (transform.scale <= 1 || !containerRef.current) return; e.preventDefault();
    isPanning.current = true;
    startPanPoint.current = { x: e.clientX - transform.x, y: e.clientY - transform.y };
    containerRef.current.style.cursor = 'grabbing';
  };
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isPanning.current) return; e.preventDefault();
    const newX = e.clientX - startPanPoint.current.x; const newY = e.clientY - startPanPoint.current.y;
    setTransform(prev => ({ ...prev, x: newX, y: newY }));
  };
  const handleMouseUpOrLeave = () => {
    if (!isPanning.current || !containerRef.current) return; isPanning.current = false;
    containerRef.current.style.cursor = 'grab';
  };
  // Touch handlers omitted for brevity but would be similar to mouse handlers
  
  const handleClear = (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation(); resetTransform();
      setHistory([]); setHistoryIndex(-1);
      onClearImage();
  };
  
  // --- Image Operations ---
  const handleOpenCropper = (e: React.MouseEvent<HTMLButtonElement>) => { e.stopPropagation(); if (imagePreview) setIsCropping(true); };
  const handleCropComplete = (croppedDataUrl: string) => { addToHistory(croppedDataUrl); setIsCropping(false); };
  const handleCancelCrop = () => setIsCropping(false);

  const handleApplyNoiseReduction = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!imagePreview || isFiltering) return;
    setIsFiltering(true);
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) { setIsFiltering(false); setError("Could not get canvas context."); return; }
      ctx.drawImage(image, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const filteredImageData = applyMedianFilter(imageData);
      ctx.putImageData(filteredImageData, 0, 0);
      const [meta] = imagePreview.split(',');
      const mimeType = meta.split(':')[1].split(';')[0];
      addToHistory(canvas.toDataURL(mimeType));
      setIsFiltering(false);
    };
    image.onerror = () => { setIsFiltering(false); setError("Failed to load image for filtering."); };
    image.src = imagePreview;
  };
  
  const handleRotateImage = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!imagePreview || isRotating) return;
    setIsRotating(true);
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) { setError("Could not get canvas context."); setIsRotating(false); return; }
        canvas.width = image.height; canvas.height = image.width;
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(Math.PI / 2);
        ctx.drawImage(image, -image.width / 2, -image.height / 2);
        const [meta] = imagePreview.split(',');
        const mimeType = meta.split(':')[1].split(';')[0];
        addToHistory(canvas.toDataURL(mimeType));
        setIsRotating(false);
    };
    image.onerror = () => { setError("Failed to load image for rotation."); setIsRotating(false); };
    image.src = imagePreview;
  };

  const handleSaveImage = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation(); if (!imagePreview) return;
    const link = document.createElement('a'); link.href = imagePreview;
    const mimeString = imagePreview.substring(5, imagePreview.indexOf(';'));
    const extension = mimeString.split('/')[1] || 'png';
    link.download = `processed_image.${extension}`;
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
  };
  
  if (isCameraOpen) { /* Camera UI ... */ return (
    <div className="w-full max-w-lg p-4 bg-gray-800 rounded-xl border border-gray-700">
        <video ref={videoRef} autoPlay playsInline className="w-full rounded-lg aspect-video object-cover" />
        <div className="flex items-center justify-center space-x-4 mt-4">
            <button onClick={handleCapture} className="flex-1 bg-cyan-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-cyan-600 transition-colors">Capture</button>
            <button onClick={handleCloseCamera} className="flex-1 bg-gray-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors">Cancel</button>
        </div>
    </div>
); }

  return (
    <div className="w-full max-w-lg">
        {isCropping && imagePreview && (
            <ImageCropper 
                imageSrc={imagePreview} 
                mimeType={imagePreview.split(':')[1].split(';')[0]}
                onCropComplete={handleCropComplete} 
                onCancel={handleCancelCrop} 
            />
        )}
        {showAdjustPanel && imagePreview && (
            <AdjustPanel
                imageSrc={imagePreview}
                mimeType={imagePreview.split(':')[1].split(';')[0]}
                onApply={(dataUrl) => {
                    addToHistory(dataUrl);
                    setShowAdjustPanel(false);
                }}
                onCancel={() => setShowAdjustPanel(false)}
            />
        )}
        <div 
          className="border-2 border-dashed border-gray-600 rounded-xl p-6 text-center cursor-pointer hover:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-colors duration-300 bg-gray-800/50"
          onClick={() => fileInputRef.current?.click()}
          onDrop={handleDrop} onDragOver={handleDragOver} onPaste={handlePaste}
          tabIndex={0} aria-label="Image uploader"
        >
          <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
          {imagePreview ? (
            <div ref={containerRef} className="relative group w-full h-64 rounded-lg overflow-hidden bg-gray-900/50" onWheel={handleWheel} onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUpOrLeave} onMouseLeave={handleMouseUpOrLeave} style={{ cursor: transform.scale > 1 ? 'grab' : 'default', touchAction: 'none' }}>
                <img src={imagePreview} alt="Preview" className="absolute top-0 left-0 w-full h-full object-contain" style={{ transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`, transition: isPanning.current ? 'none' : 'transform 0.1s ease-out' }} />
                <div className="absolute top-2 right-2 flex items-center space-x-1.5 z-10">
                    <button onClick={handleUndo} className="p-1.5 bg-gray-900/60 text-white rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed" aria-label="Undo" title="Undo" disabled={!canUndo}> <UndoIcon className="w-5 h-5" /> </button>
                    <button onClick={handleRedo} className="p-1.5 bg-gray-900/60 text-white rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed" aria-label="Redo" title="Redo" disabled={!canRedo}> <RedoIcon className="w-5 h-5" /> </button>
                    <button onClick={handleRotateImage} className="p-1.5 bg-gray-900/60 text-white rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-cyan-400 disabled:opacity-50 disabled:cursor-wait" aria-label="Rotate image" title="Rotate 90°" disabled={isRotating}> {isRotating ? <Spinner /> : <RotateIcon className="w-5 h-5" />} </button>
                    <button onClick={handleApplyNoiseReduction} className="p-1.5 bg-gray-900/60 text-white rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-cyan-400 disabled:opacity-50 disabled:cursor-wait" aria-label="Apply noise reduction" title="Apply Noise Reduction" disabled={isFiltering}> {isFiltering ? <Spinner /> : <EnhanceIcon className="w-5 h-5" />} </button>
                    <button onClick={(e) => { e.stopPropagation(); setShowAdjustPanel(true); }} className="p-1.5 bg-gray-900/60 text-white rounded-full transition-opacity focus:outline-none focus:ring-2 focus:ring-cyan-400" aria-label="Adjust image" title="Adjust Image"> <AdjustIcon className="w-5 h-5" /> </button>
                    <button onClick={handleOpenCropper} className="p-1.5 bg-gray-900/60 text-white rounded-full transition-opacity focus:outline-none focus:ring-2 focus:ring-cyan-400" aria-label="Crop image" title="Crop Image"> <CropIcon className="w-5 h-5" /> </button>
                    <button onClick={handleSaveImage} className="p-1.5 bg-gray-900/60 text-white rounded-full transition-opacity focus:outline-none focus:ring-2 focus:ring-cyan-400 disabled:opacity-50" aria-label="Save image" title="Save Image" disabled={isRotating || isFiltering}> <SaveIcon className="w-5 h-5" /> </button>
                    <button onClick={handleClear} className="p-1.5 bg-red-900/60 text-red-300 hover:bg-red-800/60 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-red-400" aria-label="Delete image" title="Delete Image"> <TrashIcon className="w-5 h-5" /> </button>
                </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center space-y-4 text-gray-400 pointer-events-none">
              <UploadIcon className="w-12 h-12" />
              <p className="font-semibold">Click, drag & drop, or paste an image URL</p>
              <p className="text-sm">PNG, JPG, GIF, WEBP</p>
               <button onClick={handleOpenCamera} className="pointer-events-auto mt-4 inline-flex items-center space-x-2 bg-gray-700 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors" aria-label="Use camera">
                    <CameraIcon className="w-5 h-5" /> <span>Use Camera</span>
                </button>
            </div>
          )}
        </div>
        {error && (
            <div className="mt-4 bg-red-900/50 border border-red-500 text-red-200 px-4 py-3 rounded-lg relative flex items-center justify-between" role="alert">
                <span className="block sm:inline pr-2">{error}</span>
                <button onClick={() => setError('')} className="p-1 rounded-full hover:bg-red-800/50 focus:outline-none focus:ring-2 focus:ring-red-400" aria-label="Dismiss error">
                <CloseIcon className="w-5 h-5" />
                </button>
            </div>
        )}
    </div>
  );
};
