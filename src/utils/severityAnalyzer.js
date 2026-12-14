/**
 * severityAnalyzer.js
 * HTML5 Canvas pixel-based center-oval leaf isolation, blur detection,
 * smart leaf-centroid auto-cropping, and HSV severity grading.
 */

/**
 * Convert RGB to HSV color space.
 * @param {number} r 0-255
 * @param {number} g 0-255
 * @param {number} b 0-255
 * @returns {{ h: number, s: number, v: number }} h in [0,360), s and v in [0,1]
 */
function rgbToHsv(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  const s = max === 0 ? 0 : d / max;
  const v = max;
  if (d !== 0) {
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
        break;
      case g:
        h = ((b - r) / d + 2) * 60;
        break;
      case b:
        h = ((r - g) / d + 4) * 60;
        break;
    }
  }
  return { h, s, v };
}

/**
 * Determine if a pixel is part of leaf tissue based on HSV thresholds.
 * Leaf pixels are broadly green (hue 25-170) with reasonable saturation,
 * plus yellowed/brown diseased leaf tissue (hue 10-50).
 */
function isLeafPixel(h, s, v) {
  if (v < 0.08 || v > 0.97) return false;
  if (s < 0.09) return false;
  // Green healthy leaf tissue: hue 28-170, good saturation
  if (h >= 28 && h <= 170 && s >= 0.11) return true;
  // Yellowed/chlorotic diseased leaf tissue: hue 15-28
  if (h >= 15 && h < 28 && s >= 0.18 && v >= 0.18) return true;
  // Necrotic brown spots within leaf: hue 0-20, darker
  if (h >= 0 && h < 20 && s >= 0.22 && v >= 0.12 && v <= 0.75) return true;
  return false;
}

function isGreenCorePixel(h, s, v) {
  return h >= 35 && h <= 165 && s >= 0.14 && v >= 0.1 && v <= 0.95;
}

/**
 * Powdery mildew / pale leaf highlights (only counted near confirmed green foliage).
 */
function isPowderyFoliagePixel(h, s, v) {
  return s < 0.14 && v >= 0.65 && v <= 0.93 && ((h >= 25 && h <= 165) || s < 0.08);
}

/**
 * Determine if a leaf pixel shows disease symptoms.
 */
function isDiseasedPixel(h, s, v) {
  if (h >= 0 && h <= 40 && s >= 0.15 && v >= 0.1 && v <= 0.55) return true;
  if (h >= 35 && h <= 65 && s >= 0.25 && v >= 0.4) return true;
  if (s < 0.12 && v >= 0.7 && v <= 0.95) return true;
  if (h >= 10 && h <= 35 && s >= 0.5 && v >= 0.4) return true;
  if (v >= 0.05 && v <= 0.18 && s >= 0.05) return true;
  return false;
}

/**
 * Compute Laplacian sharpness score on a 64x64 grayscale buffer (center 70% region).
 * Very low variance indicates motion blur or out-of-focus / blank frames.
 */
function computeSharpnessScore(pixels, size = 64) {
  const lum = new Float32Array(size * size);
  for (let i = 0; i < size * size; i++) {
    const o = i * 4;
    lum[i] = 0.299 * pixels[o] + 0.587 * pixels[o + 1] + 0.114 * pixels[o + 2];
  }

  let sum = 0;
  let sumSq = 0;
  let count = 0;
  const start = Math.floor(size * 0.15);
  const end = Math.ceil(size * 0.85);

  for (let y = start; y < end; y++) {
    for (let x = start; x < end; x++) {
      const idx = y * size + x;
      const lap =
        4 * lum[idx] -
        lum[idx - 1] -
        lum[idx + 1] -
        lum[idx - size] -
        lum[idx + size];
      sum += lap;
      sumSq += lap * lap;
      count++;
    }
  }

  if (count === 0) return 0;
  const mean = sum / count;
  return sumSq / count - mean * mean;
}

/**
 * Fast 64x64 pre-scan prioritizing the scanner oval center to locate leaf centroid,
 * green foliage coverage, and image sharpness.
 * @param {HTMLImageElement|HTMLCanvasElement} img
 */
export function computeLeafCentroid(img) {
  const scanSize = 64;
  const canvas = document.createElement('canvas');
  canvas.width = scanSize;
  canvas.height = scanSize;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, scanSize, scanSize);

  const pixels = ctx.getImageData(0, 0, scanSize, scanSize).data;
  const sharpness = computeSharpnessScore(pixels, scanSize);

  let greenSumX = 0;
  let greenSumY = 0;
  let greenWeight = 0;
  let ovalFoliageCount = 0;
  let ovalGreenCount = 0;
  let ovalTotalCount = 0;
  let minX = scanSize;
  let maxX = 0;
  let minY = scanSize;
  let maxY = 0;

  for (let y = 4; y < scanSize - 4; y++) {
    for (let x = 4; x < scanSize - 4; x++) {
      const idx = (y * scanSize + x) * 4;
      const { h, s, v } = rgbToHsv(pixels[idx], pixels[idx + 1], pixels[idx + 2]);

      const nx = (x / scanSize - 0.5) / 0.32;
      const ny = (y / scanSize - 0.5) / 0.38;
      const inCenterOval = nx * nx + ny * ny <= 1.0;
      if (inCenterOval) ovalTotalCount++;

      if (isLeafPixel(h, s, v)) {
        const isGreen = isGreenCorePixel(h, s, v);
        if (inCenterOval) {
          ovalFoliageCount++;
          if (isGreen) ovalGreenCount++;
        }

        // Strongly bias toward the scanner oval so background grass/soil does not pull focus
        const spatialWeight = inCenterOval ? 2.4 : 0.55;
        const colorWeight = isGreen ? 1.5 : 0.7;
        const w = spatialWeight * colorWeight;

        greenSumX += x * w;
        greenSumY += y * w;
        greenWeight += w;

        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const ovalFoliageRatio = ovalTotalCount > 0 ? ovalFoliageCount / ovalTotalCount : 0;
  const ovalGreenRatio = ovalTotalCount > 0 ? ovalGreenCount / ovalTotalCount : 0;

  // Require real foliage presence (either solid green or clear foliage inside oval)
  if (greenWeight < 18 || (ovalFoliageRatio < 0.07 && ovalGreenCount < 6)) {
    return {
      x: 0.5,
      y: 0.5,
      spanFrac: 1.0,
      bbox: null,
      detected: false,
      sharpness,
      ovalFoliageRatio,
      ovalGreenRatio,
    };
  }

  const baseCx = greenSumX / greenWeight;
  const baseCy = greenSumY / greenWeight;

  // Include powdery mildew highlights inside the leaf core radius
  let totalSumX = greenSumX;
  let totalSumY = greenSumY;
  let totalWeight = greenWeight;
  const maxRadiusSq = Math.pow(scanSize * 0.36, 2);

  for (let y = 4; y < scanSize - 4; y++) {
    for (let x = 4; x < scanSize - 4; x++) {
      const dx = x - baseCx;
      const dy = y - baseCy;
      if (dx * dx + dy * dy > maxRadiusSq) continue;

      const idx = (y * scanSize + x) * 4;
      const { h, s, v } = rgbToHsv(pixels[idx], pixels[idx + 1], pixels[idx + 2]);
      if (!isLeafPixel(h, s, v) && isPowderyFoliagePixel(h, s, v)) {
        const pw = 0.7;
        totalSumX += x * pw;
        totalSumY += y * pw;
        totalWeight += pw;
      }
    }
  }

  const cx = Math.min(0.75, Math.max(0.25, totalSumX / totalWeight / scanSize));
  const cy = Math.min(0.75, Math.max(0.25, totalSumY / totalWeight / scanSize));
  const spanX = (maxX - minX + 1) / scanSize;
  const spanY = (maxY - minY + 1) / scanSize;
  const spanFrac = Math.max(spanX, spanY);

  return {
    x: cx,
    y: cy,
    spanFrac,
    bbox: {
      minX: minX / scanSize,
      maxX: (maxX + 1) / scanSize,
      minY: minY / scanSize,
      maxY: (maxY + 1) / scanSize,
    },
    detected: true,
    sharpness,
    ovalFoliageRatio,
    ovalGreenRatio,
  };
}

/**
 * Draw an image source into a 224x224 canvas centered on the target coordinates.
 */
function renderLeafSquareCanvas(img, centroid, zoom = 1.0, flipHorizontal = false, forceCenter = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 224;
  canvas.height = 224;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  const minDim = Math.min(width, height);

  const adaptiveScale =
    !forceCenter && centroid?.detected
      ? Math.min(1.0, Math.max(0.66, centroid.spanFrac * 1.15))
      : 1.0;

  const side = Math.max(64, Math.min(minDim, minDim * adaptiveScale * zoom));
  const targetCx = (!forceCenter && centroid?.detected ? centroid.x : 0.5) * width;
  const targetCy = (!forceCenter && centroid?.detected ? centroid.y : 0.5) * height;

  const sx = Math.max(0, Math.min(width - side, targetCx - side / 2));
  const sy = Math.max(0, Math.min(height - side, targetCy - side / 2));

  if (flipHorizontal) {
    ctx.translate(224, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(img, sx, sy, side, side, 0, 0, 224, 224);
  return canvas;
}

/**
 * Extract flat RGB [0, 255] Float32Array (224*224*3) from an RGBA canvas.
 */
function extractCanvasRgb(canvas) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const pixels = ctx.getImageData(0, 0, 224, 224).data;
  const totalPixels = 224 * 224;
  const tensorData = new Float32Array(totalPixels * 3);

  for (let i = 0; i < totalPixels; i++) {
    const offset = i * 4;
    tensorData[i * 3] = pixels[offset];
    tensorData[i * 3 + 1] = pixels[offset + 1];
    tensorData[i * 3 + 2] = pixels[offset + 2];
  }

  return { pixels, tensorData };
}

/**
 * Analyze severity of a leaf image using scanner-oval center cropping,
 * blur check, smart leaf-centroid auto-cropping, and multi-view TTA crops.
 */
export async function analyzeSeverity(imageSource) {
  const img = await loadImage(imageSource);
  const centroid = computeLeafCentroid(img);

  // Primary view: scanner-oval / leaf-centroid square crop (224x224)
  const primaryCanvas = renderLeafSquareCanvas(img, centroid, 0.9, false, false);
  const { pixels, tensorData } = extractCanvasRgb(primaryCanvas);
  const previewUrl = primaryCanvas.toDataURL('image/jpeg', 0.85);

  // Multi-view TTA crops: centroid crop, flipped centroid crop, tight center-oval crop, flipped center-oval
  const ttaViews = [
    tensorData,
    extractCanvasRgb(renderLeafSquareCanvas(img, centroid, 0.9, true, false)).tensorData,
    extractCanvasRgb(renderLeafSquareCanvas(img, centroid, 0.74, false, true)).tensorData,
    extractCanvasRgb(renderLeafSquareCanvas(img, centroid, 0.74, true, true)).tensorData,
  ];

  let leafPixelCount = 0;
  let diseasedPixelCount = 0;
  let greenLeafPixels = 0;
  const totalPixels = 224 * 224;

  for (let i = 0; i < totalPixels; i++) {
    const offset = i * 4;
    const { h, s, v } = rgbToHsv(pixels[offset], pixels[offset + 1], pixels[offset + 2]);

    if (isLeafPixel(h, s, v)) {
      leafPixelCount++;
      if (isGreenCorePixel(h, s, v)) {
        greenLeafPixels++;
      }
      if (isDiseasedPixel(h, s, v)) {
        diseasedPixelCount++;
      }
    }
  }

  const leafRatio = leafPixelCount / totalPixels;
  const greenRatio = greenLeafPixels / totalPixels;
  const lowLeafCoverage = leafRatio < 0.08 || (greenRatio < 0.03 && !centroid.detected);
  const isBlurry = centroid.sharpness < 14;

  let severityPercent = 0;
  if (leafPixelCount > 0) {
    severityPercent = Math.round((diseasedPixelCount / leafPixelCount) * 100);
  }

  let severityTier;
  if (severityPercent < 1) {
    severityTier = 'Healthy';
    severityPercent = 0;
  } else if (severityPercent < 15) {
    severityTier = 'Mild';
  } else {
    severityTier = 'Severe';
  }

  return {
    severityPercent,
    severityTier,
    leafPixelCount,
    diseasedPixelCount,
    leafRatio,
    greenRatio,
    lowLeafCoverage,
    isBlurry,
    sharpness: centroid.sharpness,
    tensorData,
    ttaViews,
    previewUrl,
    centroid,
  };
}

function loadImage(source) {
  return new Promise((resolve, reject) => {
    if (source instanceof HTMLImageElement) {
      if (source.complete) return resolve(source);
      source.onload = () => resolve(source);
      source.onerror = reject;
      return;
    }
    if (source instanceof HTMLCanvasElement) {
      return resolve(source);
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image'));
    if (source instanceof Blob) {
      img.src = URL.createObjectURL(source);
    } else if (typeof source === 'string') {
      img.src = source;
    } else {
      reject(new Error('Unsupported image source type'));
    }
  });
}

/**
 * Render a clean, crisp cropped canvas preserving natural detail for Online Vision AI
 * (maxDim 1024px, JPEG 0.90) without shrinking to 224x224.
 */
function renderHighResCropCanvas(img, centroid, maxDim = 1024) {
  const origW = img.naturalWidth || img.width;
  const origH = img.naturalHeight || img.height;

  let sx = 0;
  let sy = 0;
  let sw = origW;
  let sh = origH;

  if (centroid?.detected && centroid?.bbox) {
    const rawW = Math.max(0.25, centroid.bbox.maxX - centroid.bbox.minX);
    const rawH = Math.max(0.25, centroid.bbox.maxY - centroid.bbox.minY);
    const padX = Math.max(0.08, rawW * 0.22);
    const padY = Math.max(0.08, rawH * 0.22);

    let minX = Math.max(0, centroid.bbox.minX - padX);
    let maxX = Math.min(1, centroid.bbox.maxX + padX);
    let minY = Math.max(0, centroid.bbox.minY - padY);
    let maxY = Math.min(1, centroid.bbox.maxY + padY);

    // Ensure at least 58% of frame minor axis is retained so lesion borders/petioles aren't over-cropped
    const minSpan = 0.58;
    if (maxX - minX < minSpan) {
      const midX = (minX + maxX) / 2;
      minX = Math.max(0, midX - minSpan / 2);
      maxX = Math.min(1, minX + minSpan);
      minX = Math.max(0, maxX - minSpan);
    }
    if (maxY - minY < minSpan) {
      const midY = (minY + maxY) / 2;
      minY = Math.max(0, midY - minSpan / 2);
      maxY = Math.min(1, minY + minSpan);
      minY = Math.max(0, maxY - minSpan);
    }

    sx = Math.round(minX * origW);
    sy = Math.round(minY * origH);
    sw = Math.max(64, Math.round((maxX - minX) * origW));
    sh = Math.max(64, Math.round((maxY - minY) * origH));
  } else {
    // Non-green subjects (fruits, woody stems, severe necrosis): focus cleanly on center 88%
    const centerKeep = 0.88;
    sw = Math.max(64, Math.round(origW * centerKeep));
    sh = Math.max(64, Math.round(origH * centerKeep));
    sx = Math.round((origW - sw) / 2);
    sy = Math.round((origH - sh) / 2);
  }

  sw = Math.min(origW - sx, sw);
  sh = Math.min(origH - sy, sh);

  let outW = sw;
  let outH = sh;
  if (Math.max(outW, outH) > maxDim) {
    const scale = maxDim / Math.max(outW, outH);
    outW = Math.max(1, Math.round(outW * scale));
    outH = Math.max(1, Math.round(outH * scale));
  }

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
  return canvas;
}

/**
 * Separate High-Res Image Pipeline exclusively for Online Vision AI:
 * crops cleanly to the leaf/subject area, caps max dimension at 1024px, JPEG quality 0.90.
 *
 * @param {string|Blob|HTMLImageElement|HTMLCanvasElement} imageSource
 * @param {object|null} [centroidHint]
 * @param {{ maxDim?: number, quality?: number }} [opts]
 * @returns {Promise<{ dataUrl: string, mimeType: string, base64: string, width: number, height: number, centroid: object }>}
 */
export async function prepareHighResLeafCrop(imageSource, centroidHint = null, opts = {}) {
  const maxDim = opts.maxDim || 1024;
  const quality = opts.quality ?? 0.90;
  const img = await loadImage(imageSource);
  const centroid = centroidHint || computeLeafCentroid(img);
  const canvas = renderHighResCropCanvas(img, centroid, maxDim);
  const dataUrl = canvas.toDataURL('image/jpeg', quality);
  const match = /^data:([^;]+);base64,(.+)$/.exec(dataUrl);
  if (!match) {
    throw new Error('Failed to encode high-resolution JPEG crop');
  }
  return {
    dataUrl,
    mimeType: match[1],
    base64: match[2],
    width: canvas.width,
    height: canvas.height,
    centroid,
  };
}

/**
 * Lightweight pre-scan image brightness & sharpness check (~3ms on 128x128 canvas)
 * run before making an Online Vision AI API request.
 *
 * @param {string|Blob|HTMLImageElement|HTMLCanvasElement} imageSource
 */
export async function checkImageQuality(imageSource) {
  const img = await loadImage(imageSource);
  const scanSize = 128;
  const canvas = document.createElement('canvas');
  canvas.width = scanSize;
  canvas.height = scanSize;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, scanSize, scanSize);

  const pixels = ctx.getImageData(0, 0, scanSize, scanSize).data;
  const sharpness = computeSharpnessScore(pixels, scanSize);

  // Measure center-region brightness (avoids vignette corners)
  const hist = new Uint32Array(256);
  let lumSum = 0;
  let lumCount = 0;
  const start = Math.floor(scanSize * 0.125);
  const end = Math.ceil(scanSize * 0.875);

  for (let y = start; y < end; y++) {
    for (let x = start; x < end; x++) {
      const idx = (y * scanSize + x) * 4;
      const lum = Math.min(
        255,
        Math.max(0, Math.round(0.299 * pixels[idx] + 0.587 * pixels[idx + 1] + 0.114 * pixels[idx + 2]))
      );
      lumSum += lum;
      lumCount++;
      hist[lum]++;
    }
  }

  const meanBrightness = lumCount > 0 ? lumSum / lumCount : 128;
  let p90Brightness = meanBrightness;
  if (lumCount > 0) {
    const targetCount = lumCount * 0.9;
    let running = 0;
    for (let b = 0; b < 256; b++) {
      running += hist[b];
      if (running >= targetCount) {
        p90Brightness = b;
        break;
      }
    }
  }

  const isVeryDark = meanBrightness < 42 || (meanBrightness < 54 && p90Brightness < 76);
  const isHeavilyBlurred = sharpness < 18;
  const issueType =
    isVeryDark && isHeavilyBlurred
      ? 'both'
      : isVeryDark
        ? 'dark'
        : isHeavilyBlurred
          ? 'blurry'
          : 'ok';

  const centroid = computeLeafCentroid(img);
  const thumbCanvas = renderHighResCropCanvas(img, centroid, 360);
  const previewUrl = thumbCanvas.toDataURL('image/jpeg', 0.84);

  return {
    isVeryDark,
    isHeavilyBlurred,
    needsRetakeWarning: isVeryDark || isHeavilyBlurred,
    issueType,
    meanBrightness: Math.round(meanBrightness),
    p90Brightness: Math.round(p90Brightness),
    sharpness: Math.round(sharpness * 10) / 10,
    centroid,
    previewUrl,
  };
}

export async function getPreviewDataUrl(imageSource) {
  const img = await loadImage(imageSource);
  const centroid = computeLeafCentroid(img);
  return renderLeafSquareCanvas(img, centroid, 0.9, false, false).toDataURL('image/jpeg', 0.85);
}
