/**
 * tfliteRunner.js
 * Uses @litertjs/core (LiteRT.js) for fully offline on-device 38-class inference.
 *
 * Verified against plant_disease_model.tflite flatbuffer:
 *   Input tensor:  [1, 224, 224, 3] Float32 scaled to [0.0, 1.0] (pixel / 255.0)
 *   Internal ops:  Mul(2) -> Sub(1) maps [0, 1] -> [-1, 1] for TFHub MobileNetV2
 *   Output tensor: [1, 38] Float32 Softmax aligned alphabetically with labels.json
 */

export const MIN_CONFIDENCE_THRESHOLD = 60;

let labels = [];
let compiledModel = null;
let initPromise = null;
let demoMode = false;

const CROP_LABEL_PREFIXES = {
  apple: 'Apple___',
  blueberry: 'Blueberry___',
  cherry: 'Cherry_(including_sour)___',
  corn: 'Corn_(maize)___',
  'corn (maize)': 'Corn_(maize)___',
  maize: 'Corn_(maize)___',
  grape: 'Grape___',
  orange: 'Orange___',
  peach: 'Peach___',
  'bell pepper': 'Pepper,_bell___',
  pepper: 'Pepper,_bell___',
  potato: 'Potato___',
  raspberry: 'Raspberry___',
  soybean: 'Soybean___',
  squash: 'Squash___',
  strawberry: 'Strawberry___',
  tomato: 'Tomato___',
};

function resolveCropPrefix(cropFilter) {
  if (!cropFilter || typeof cropFilter !== 'string') return null;
  const key = cropFilter.trim().toLowerCase();
  if (!key || key === 'auto' || key === 'all') return null;
  return CROP_LABEL_PREFIXES[key] || `${cropFilter.trim()}___`;
}

// ─── Public API ───────────────────────────────────────────────────────────────

export async function initModel() {
  if (compiledModel) return { modelLoaded: true, demoMode: false };
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      const [labelsResponse, modelResponse] = await Promise.all([
        fetch('/models/labels.json'),
        fetch('/models/plant_disease_model.tflite'),
      ]);

      if (!labelsResponse.ok) {
        console.warn('[TFLite] Labels file not found — entering demo mode.');
        demoMode = true;
        return { modelLoaded: false, demoMode: true };
      }

      const loadedLabels = await labelsResponse.json();
      if (!Array.isArray(loadedLabels) || loadedLabels.length !== 38) {
        console.warn(`[TFLite] Unexpected labels count (${loadedLabels?.length}) — demo mode.`);
        demoMode = true;
        return { modelLoaded: false, demoMode: true };
      }

      // Verify exact alphabetical alignment expected by PlantVillage MobileNetV2 output indices
      const sorted = [...loadedLabels].sort();
      const isAlphabetical =
        loadedLabels[0] === 'Apple___Apple_scab' &&
        loadedLabels[loadedLabels.length - 1] === 'Tomato___healthy' &&
        loadedLabels.every((val, idx) => val === sorted[idx]);
      if (!isAlphabetical) {
        console.warn('[TFLite] labels.json is not strictly aligned alphabetically; sorting.');
        labels = sorted;
      } else {
        labels = loadedLabels;
      }

      if (!modelResponse.ok) {
        console.warn('[TFLite] Model file not found — entering demo mode.');
        demoMode = true;
        return { modelLoaded: false, demoMode: true };
      }

      const modelBuffer = await modelResponse.arrayBuffer();

      // Guard: placeholder file is < 100 KB, real model is ~11.57 MB
      if (modelBuffer.byteLength < 100_000) {
        console.warn(`[TFLite] Model too small (${modelBuffer.byteLength} bytes) — demo mode.`);
        demoMode = true;
        return { modelLoaded: false, demoMode: true };
      }

      console.log(`[TFLite] Model fetched: ${(modelBuffer.byteLength / 1_048_576).toFixed(2)} MB`);

      let LiteRT;
      try {
        LiteRT = await import('@litertjs/core');
      } catch (err) {
        console.warn('[TFLite] Failed to import @litertjs/core:', err.message);
        demoMode = true;
        return { modelLoaded: false, demoMode: true };
      }

      const { loadLiteRt, getGlobalLiteRtPromise, loadAndCompile, Tensor } = LiteRT;

      if (typeof loadLiteRt !== 'function' || typeof loadAndCompile !== 'function') {
        console.warn('[TFLite] LiteRT API exports missing. Demo mode.');
        demoMode = true;
        return { modelLoaded: false, demoMode: true };
      }

      const wasmPath =
        typeof window !== 'undefined' && window.location?.origin
          ? `${window.location.origin}/wasm`
          : '/wasm';

      if (!getGlobalLiteRtPromise || !getGlobalLiteRtPromise()) {
        await loadLiteRt(wasmPath);
      } else {
        await getGlobalLiteRtPromise();
      }

      const modelBytes = new Uint8Array(modelBuffer);
      const model = await loadAndCompile(modelBytes, { accelerator: 'wasm' });

      model._TensorClass = Tensor;
      compiledModel = model;

      demoMode = false;
      console.log(`[TFLite] ✓ Model compiled successfully. ${labels.length} classes ready.`);
      return { modelLoaded: true, demoMode: false };
    } catch (err) {
      console.warn('[TFLite] Initialization failed — demo mode.', err);
      demoMode = true;
      initPromise = null;
      return { modelLoaded: false, demoMode: true };
    }
  })();

  return initPromise;
}

/**
 * Convert raw model output (probabilities or logits) to a normalized probability array.
 */
function toProbabilities(outputData) {
  let sumProb = 0;
  let isProbDist = true;
  let maxVal = -Infinity;

  for (let i = 0; i < outputData.length; i++) {
    const v = outputData[i];
    if (v < 0 || v > 1) isProbDist = false;
    if (v > maxVal) maxVal = v;
    sumProb += v;
  }

  if (isProbDist && Math.abs(sumProb - 1.0) <= 0.05) {
    return outputData;
  }

  const probs = new Float32Array(outputData.length);
  let sumExp = 0;
  for (let i = 0; i < outputData.length; i++) {
    probs[i] = Math.exp(outputData[i] - maxVal);
    sumExp += probs[i];
  }
  if (sumExp > 0) {
    for (let i = 0; i < probs.length; i++) {
      probs[i] /= sumExp;
    }
  }
  return probs;
}

/**
 * Run a single 224x224x3 Float32Array ([0, 255] RGB) through LiteRT.
 * Scales strictly to [0.0, 1.0] (pixel / 255.0) to match model Mul(2)->Sub(1) graph.
 */
function inferProbabilities(tensorData) {
  const Tensor = compiledModel._TensorClass;
  let inputTensor = null;
  let outputTensors = null;

  try {
    const expectedLen = 224 * 224 * 3;
    if (!tensorData || tensorData.length !== expectedLen) {
      console.warn('[TFLite] Invalid input tensor length:', tensorData?.length);
      return null;
    }

    const normalized = new Float32Array(expectedLen);
    for (let i = 0; i < expectedLen; i++) {
      normalized[i] = tensorData[i] / 255.0;
    }

    inputTensor = new Tensor(normalized, [1, 224, 224, 3]);
    outputTensors = compiledModel.run([inputTensor]);
    const outputData = outputTensors?.[0]?.toTypedArray();

    if (!outputData || outputData.length !== labels.length) {
      console.warn('[TFLite] Output length mismatch:', outputData?.length, 'expected:', labels.length);
      return null;
    }
    return toProbabilities(outputData);
  } finally {
    try { inputTensor?.delete?.(); } catch (_) {}
    if (outputTensors) {
      for (const t of outputTensors) {
        try { t?.delete?.(); } catch (_) {}
      }
    }
  }
}

/**
 * Run inference (supports a single Float32Array or TTA views array).
 * Enforces >= 60% confidence threshold and rejects non-leaf / blurry / weak matches
 * instead of guessing randomly or inflating 1-class filter probabilities.
 *
 * @param {Float32Array|Float32Array[]} tensorOrViews
 * @param {{ cropFilter?: string|null, plantPart?: string }} [analysisMeta]
 */
export async function runInference(tensorOrViews, analysisMeta = {}) {
  const views = Array.isArray(tensorOrViews) ? tensorOrViews : [tensorOrViews];
  const primaryTensor = views[0];

  if (demoMode || !compiledModel) {
    return getDemoResult(primaryTensor, analysisMeta);
  }

  try {
    const numClasses = labels.length || 38;
    const avgProbs = new Float32Array(numClasses);
    let validRuns = 0;

    for (const viewTensor of views) {
      const probs = inferProbabilities(viewTensor);
      if (probs && probs.length === numClasses) {
        for (let i = 0; i < numClasses; i++) {
          avgProbs[i] += probs[i];
        }
        validRuns++;
      }
    }

    if (validRuns === 0) {
      console.warn('[TFLite] Empty output — demo fallback.');
      return getDemoResult(primaryTensor, analysisMeta);
    }

    for (let i = 0; i < numClasses; i++) {
      avgProbs[i] /= validRuns;
    }

    const rawRanked = Array.from(avgProbs)
      .map((prob, idx) => ({
        className: labels[idx] ?? `Unknown_${idx}`,
        prob,
        confidence: Math.round(prob * 1000) / 10,
      }))
      .sort((a, b) => b.prob - a.prob);

    const cropPrefix = resolveCropPrefix(analysisMeta?.cropFilter);

    if (cropPrefix) {
      const matching = [];
      let filteredSum = 0;

      for (let i = 0; i < numClasses; i++) {
        const cls = labels[i] ?? '';
        if (cls.startsWith(cropPrefix)) {
          matching.push({ className: cls, rawProb: avgProbs[i] });
          filteredSum += avgProbs[i];
        }
      }

      if (matching.length > 0) {
        const cropMatchConfidence = Math.round(filteredSum * 1000) / 10;
        const renormalized = matching
          .map((item) => {
            const normProb =
              filteredSum > 1e-6 ? item.rawProb / filteredSum : 1 / matching.length;
            const normConf = Math.round(normProb * 1000) / 10;
            // Prevent inflating weak/non-leaf probabilities (e.g. 2% -> 100% on 1-class crops)
            const calibratedConf =
              cropMatchConfidence < 30
                ? Math.min(normConf, Math.max(rawRanked[0].confidence, cropMatchConfidence))
                : normConf;
            return {
              className: item.className,
              prob: normProb,
              confidence: calibratedConf,
              rawConfidence: Math.round(item.rawProb * 1000) / 10,
            };
          })
          .sort((a, b) => b.prob - a.prob);

        const top1 = renormalized[0];
        const top2 = renormalized[1] || { confidence: 0 };
        const rawTop1 = rawRanked[0];
        const margin = top1.confidence - top2.confidence;

        const combinedPills = [...renormalized.slice(0, 3)];
        for (const candidate of rawRanked.slice(0, 3)) {
          if (
            candidate.confidence >= 8 &&
            !combinedPills.some((p) => p.className === candidate.className)
          ) {
            combinedPills.push({
              className: candidate.className,
              confidence: candidate.confidence,
            });
          }
        }

        const rejected =
          top1.confidence < MIN_CONFIDENCE_THRESHOLD ||
          (rawTop1.confidence < MIN_CONFIDENCE_THRESHOLD && cropMatchConfidence < 30);

        const backgroundInterference =
          rawTop1.confidence < 65 || cropMatchConfidence < 45;
        const isLowConfidence =
          top1.confidence < 65 ||
          (matching.length > 1 && margin < 15) ||
          cropMatchConfidence < 45;

        return {
          className: top1.className,
          confidence: top1.confidence,
          rawConfidence: rawTop1.confidence,
          rejected,
          rejectionReason: rejected ? 'low_confidence' : null,
          isLowConfidence,
          backgroundInterference,
          topPredictions: combinedPills.slice(0, 4).map(({ className, confidence }) => ({
            className,
            confidence,
          })),
          isDemoResult: false,
        };
      }
    }

    // Standard Auto-Detect ranking across all 38 PlantVillage classes
    const top1 = rawRanked[0];
    const top2 = rawRanked[1] || { confidence: 0 };
    const margin = top1.confidence - top2.confidence;
    const rejected = top1.confidence < MIN_CONFIDENCE_THRESHOLD;
    const backgroundInterference = top1.confidence < 65;
    const isLowConfidence = top1.confidence < 65 || margin < 15;

    return {
      className: top1.className,
      confidence: top1.confidence,
      rawConfidence: top1.confidence,
      rejected,
      rejectionReason: rejected ? 'low_confidence' : null,
      isLowConfidence,
      backgroundInterference,
      topPredictions: rawRanked.slice(0, 3).map(({ className, confidence }) => ({
        className,
        confidence,
      })),
      isDemoResult: false,
    };
  } catch (err) {
    console.error('[TFLite] Inference error — demo fallback:', err);
    return getDemoResult(primaryTensor, analysisMeta);
  }
}

export async function classifyLeaf(tensorData, analysisMeta = {}) {
  return runInference(tensorData, analysisMeta);
}

// ─── Demo Mode (colour heuristic when .tflite unavailable) ────────────────────

function getDemoResult(tensorData, analysisMeta = {}) {
  const totalPixels = 224 * 224;
  let avgR = 0, avgG = 0, avgB = 0;
  for (let i = 0; i < totalPixels; i++) {
    avgR += tensorData[i * 3];
    avgG += tensorData[i * 3 + 1];
    avgB += tensorData[i * 3 + 2];
  }
  avgR /= totalPixels;
  avgG /= totalPixels;
  avgB /= totalPixels;

  const cropPrefix = resolveCropPrefix(analysisMeta?.cropFilter);
  if (cropPrefix) {
    const filteredLabels = labels.filter((l) => l.startsWith(cropPrefix));
    if (filteredLabels.length > 0) {
      const healthyLabel = filteredLabels.find((l) => l.toLowerCase().includes('healthy'));
      const diseaseLabels = filteredLabels.filter((l) => !l.toLowerCase().includes('healthy'));
      const picked =
        avgG > avgR && healthyLabel
          ? healthyLabel
          : diseaseLabels[0] || filteredLabels[0];
      const runnerUp = filteredLabels.find((l) => l !== picked);
      const topPredictions = runnerUp
        ? [
            { className: picked, confidence: 84.2 },
            { className: runnerUp, confidence: 15.8 },
          ]
        : [{ className: picked, confidence: 87.5 }];

      return {
        className: picked,
        confidence: topPredictions[0].confidence,
        rawConfidence: topPredictions[0].confidence,
        rejected: false,
        isLowConfidence: false,
        backgroundInterference: false,
        topPredictions,
        isDemoResult: true,
      };
    }
  }

  let idx;
  if (avgG > avgR && avgG > avgB) idx = labels.indexOf('Tomato___healthy');
  else if (avgR > avgG && avgR > avgB * 1.3) idx = labels.indexOf('Tomato___Early_blight');
  else if (avgB > avgR && avgB > avgG) idx = labels.indexOf('Grape___Black_rot');
  else if (avgR > 150 && avgG > 150) idx = labels.indexOf('Corn_(maize)___Common_rust_');
  else idx = labels.indexOf('Potato___Late_blight');

  if (idx < 0) idx = 0;
  const className = labels[idx] || 'Tomato___healthy';
  return {
    className,
    confidence: 87.5,
    rawConfidence: 87.5,
    rejected: false,
    isLowConfidence: false,
    backgroundInterference: false,
    topPredictions: [{ className, confidence: 87.5 }],
    isDemoResult: true,
  };
}

export function isDemoMode() { return demoMode; }
export function getLabels() { return labels; }
