export const getGrayscale = (imageData: ImageData): ImageData => {
    const data = imageData.data;
    const grayData = new Uint8ClampedArray(imageData.width * imageData.height * 4);
    for (let i = 0; i < data.length; i += 4) {
        // Only process pixels with alpha > 0
        if (data[i + 3] > 0) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const gray = 0.299 * r + 0.587 * g + 0.114 * b;
            grayData[i] = gray;
            grayData[i + 1] = gray;
            grayData[i + 2] = gray;
            grayData[i + 3] = data[i + 3]; // alpha
        }
    }
    return new ImageData(grayData, imageData.width, imageData.height);
};

export const applyBinaryThreshold = (imageData: ImageData, threshold: number): ImageData => {
    const grayImageData = getGrayscale(imageData);
    const data = grayImageData.data;
    const thresholdedData = new Uint8ClampedArray(imageData.width * imageData.height * 4);
    for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] > 0) {
            const value = data[i] > threshold ? 255 : 0;
            thresholdedData[i] = value;
            thresholdedData[i + 1] = value;
            thresholdedData[i + 2] = value;
            thresholdedData[i + 3] = data[i + 3];
        }
    }
    return new ImageData(thresholdedData, imageData.width, imageData.height);
};

export const applySobelFilter = (imageData: ImageData): ImageData => {
    const grayImageData = getGrayscale(imageData);
    const { data, width, height } = grayImageData;
    const sobelData = new Uint8ClampedArray(width * height * 4);

    const kernelX = [
        [-1, 0, 1],
        [-2, 0, 2],
        [-1, 0, 1]
    ];
    const kernelY = [
        [-1, -2, -1],
        [0, 0, 0],
        [1, 2, 1]
    ];

    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            let pixelX = 0;
            let pixelY = 0;
            const i = (y * width + x) * 4;
            
            // Skip transparent pixels
            if (data[i + 3] === 0) continue;

            for (let ky = -1; ky <= 1; ky++) {
                for (let kx = -1; kx <= 1; kx++) {
                    const idx = ((y + ky) * width + (x + kx)) * 4;
                    const grayVal = data[idx];
                    pixelX += grayVal * kernelX[ky + 1][kx + 1];
                    pixelY += grayVal * kernelY[ky + 1][kx + 1];
                }
            }
            const magnitude = Math.sqrt(pixelX * pixelX + pixelY * pixelY);
            sobelData[i] = magnitude;
            sobelData[i + 1] = magnitude;
            sobelData[i + 2] = magnitude;
            sobelData[i + 3] = 255;
        }
    }
    return new ImageData(sobelData, width, height);
};

function createGaussianKernel(size: number, sigma: number): number[][] {
    const kernel: number[][] = Array(size).fill(0).map(() => Array(size).fill(0));
    const center = Math.floor(size / 2);
    let sum = 0;

    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const exponent = -((x - center) ** 2 + (y - center) ** 2) / (2 * sigma ** 2);
            const value = Math.exp(exponent) / (2 * Math.PI * sigma ** 2);
            kernel[y][x] = value;
            sum += value;
        }
    }

    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            kernel[y][x] /= sum;
        }
    }
    return kernel;
}

export const applyGaussianBlur = (imageData: ImageData, kernelSize: number, sigma: number): ImageData => {
    if (kernelSize % 2 === 0) kernelSize++; 
    const { data, width, height } = imageData;
    const blurredData = new Uint8ClampedArray(width * height * 4);
    const kernel = createGaussianKernel(kernelSize, sigma);
    const radius = Math.floor(kernelSize / 2);

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let r = 0, g = 0, b = 0;
            const i = (y * width + x) * 4;

            if (data[i + 3] === 0) {
                continue;
            }

            for (let ky = -radius; ky <= radius; ky++) {
                for (let kx = -radius; kx <= radius; kx++) {
                    const newY = Math.min(height - 1, Math.max(0, y + ky));
                    const newX = Math.min(width - 1, Math.max(0, x + kx));
                    const j = (newY * width + newX) * 4;
                    const weight = kernel[ky + radius][kx + radius];

                    r += data[j] * weight;
                    g += data[j + 1] * weight;
                    b += data[j + 2] * weight;
                }
            }

            blurredData[i] = r;
            blurredData[i + 1] = g;
            blurredData[i + 2] = b;
            blurredData[i + 3] = data[i + 3];
        }
    }

    return new ImageData(blurredData, width, height);
};
