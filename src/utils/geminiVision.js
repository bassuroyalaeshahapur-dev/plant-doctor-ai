/**
 * geminiVision.js
 * Primary online Multimodal Vision AI analyzer using Google Gemini Vision API.
 * Supports 1,000+ crops (leaves, fruits, stems, flowers, roots, whole plants)
 * and returns one structured JSON payload containing complete "en", "kn", and "hi"
 * localizations so switching languages updates the Diagnosis Result screen instantly.
 *
 * Authentication:
 *   Reads import.meta.env.VITE_GEMINI_API_KEY (trimmed) and sends it strictly via
 *   the "x-goog-api-key" HTTP header.
 */

import { prepareHighResLeafCrop } from './severityAnalyzer';
import { getCachedLocationData } from './liveLocationWeather';

const GEMINI_ENDPOINT_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const PRIMARY_MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];
const REQUEST_TIMEOUT_MS = 22000;

const REJECTION_MESSAGES = {
  en: 'No clear plant, leaf, fruit, or stem detected. Please retake a clearer photo in good lighting.',
  kn: 'ಸ್ಪಷ್ಟವಾದ ಸಸ್ಯ, ಎಲೆ, ಹಣ್ಣು ಅಥವಾ ಕಾಂಡ ಕಂಡುಬಂದಿಲ್ಲ. ದಯವಿಟ್ಟು ಉತ್ತಮ ಬೆಳಕಿನಲ್ಲಿ ಸ್ಪಷ್ಟ ಫೋಟೋ ತೆಗೆಯಿರಿ.',
  hi: 'कोई स्पष्ट पौधा, पत्ती, फल या तना नहीं मिला। कृपया अच्छी रोशनी में स्पष्ट फोटो फिर लें।',
};

/**
 * Check whether online Gemini Vision can be attempted right now.
 * @returns {{ available: boolean, reason?: string }}
 */
export function isGeminiVisionConfigured() {
  const apiKey = import.meta.env?.VITE_GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return { available: false, reason: 'VITE_GEMINI_API_KEY not set' };
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { available: false, reason: 'Device offline' };
  }
  return { available: true };
}

/**
 * Prepare a crisp high-resolution leaf-cropped JPEG payload (maxDim 1024px, quality 0.90)
 * exclusively for Online Vision AI.
 * @param {string} dataUrl
 * @param {object|null} [centroidHint]
 * @returns {Promise<{ mimeType: string, base64: string }>}
 */
async function prepareImagePayload(dataUrl, centroidHint = null) {
  if (typeof document === 'undefined') {
    const match = /^data:([^;]+);base64,(.+)$/.exec(dataUrl || '');
    if (!match) throw new Error('Invalid image data URL');
    return { mimeType: match[1], base64: match[2] };
  }

  const cropped = await prepareHighResLeafCrop(dataUrl, centroidHint, {
    maxDim: 1024,
    quality: 0.90,
  });
  return { mimeType: cropped.mimeType, base64: cropped.base64 };
}

function normalizeSeverity(rawSeverity, isHealthy) {
  if (isHealthy) return 'Healthy';
  const s = String(rawSeverity || '').trim().toLowerCase();
  if (s === 'healthy' || s === 'none') return 'Healthy';
  if (s === 'severe' || s === 'high' || s === 'critical') return 'Severe';
  if (s === 'moderate' || s === 'medium') return 'Moderate';
  return 'Mild';
}

function normalizeCanonicalPathogen(rawType, isHealthy) {
  if (isHealthy) return 'Healthy';
  const s = String(rawType || '').trim().toLowerCase();
  if (s.includes('fung')) return 'Fungal';
  if (s.includes('bact')) return 'Bacterial';
  if (s.includes('vir')) return 'Viral';
  if (s.includes('pest') || s.includes('mite') || s.includes('insect')) return 'Pest';
  if (s.includes('nutr') || s.includes('defic')) return 'Nutrient Deficiency';
  return 'Other';
}

function normalizeStringArray(val) {
  if (Array.isArray(val)) {
    return val.map((item) => String(item || '').trim()).filter(Boolean);
  }
  if (typeof val === 'string' && val.trim()) {
    return [val.trim()];
  }
  return [];
}

function sanitizeLocalizedBlock(block = {}) {
  return {
    cropName: typeof block.cropName === 'string' ? block.cropName.trim() : '',
    diseaseName: typeof block.diseaseName === 'string' ? block.diseaseName.trim() : '',
    pathogenType: typeof block.pathogenType === 'string' ? block.pathogenType.trim() : '',
    symptoms: typeof block.symptoms === 'string' ? block.symptoms.trim() : '',
    organicTreatment: normalizeStringArray(block.organicTreatment),
    chemicalTreatment: normalizeStringArray(block.chemicalTreatment),
    preventionTips: normalizeStringArray(block.preventionTips),
  };
}

function parseJsonResponse(text) {
  if (!text || typeof text !== 'string') {
    throw new Error('Empty response from Gemini Vision');
  }
  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

function extractApiErrorMessage(rawText) {
  if (!rawText) return 'Unknown error';
  try {
    const parsed = JSON.parse(rawText);
    return parsed?.error?.message || parsed?.message || rawText.slice(0, 180);
  } catch (_) {
    return rawText.slice(0, 180);
  }
}

const LOCALIZED_LANG_SCHEMA = {
  type: 'OBJECT',
  properties: {
    cropName: { type: 'STRING' },
    diseaseName: { type: 'STRING' },
    pathogenType: { type: 'STRING' },
    symptoms: { type: 'STRING' },
    organicTreatment: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
    chemicalTreatment: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
    preventionTips: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
  },
  required: [
    'cropName',
    'diseaseName',
    'pathogenType',
    'symptoms',
    'organicTreatment',
    'chemicalTreatment',
    'preventionTips',
  ],
};

/**
 * Analyze a plant leaf, fruit, stem, flower, or whole crop photo via Gemini Vision API.
 * Returns one structured JSON payload containing complete "en", "kn", and "hi" localizations.
 *
 * @param {string} dataUrl
 * @param {{ language?: string, cropHint?: string|null, plantPart?: string }} [options]
 */
export async function analyzeWithGeminiVision(dataUrl, options = {}) {
  const status = isGeminiVisionConfigured();
  if (!status.available) {
    return {
      usedGemini: false,
      fallbackReason: status.reason,
      fallbackDetail: status.reason,
    };
  }

  const apiKey = import.meta.env.VITE_GEMINI_API_KEY.trim();
  const customModel = import.meta.env?.VITE_GEMINI_MODEL?.trim();
  const candidateModels = customModel
    ? [customModel, ...PRIMARY_MODELS.filter((m) => m !== customModel)]
    : PRIMARY_MODELS;

  const langCode = options.language || 'en';

  const cropContext =
    options.cropHint && options.cropHint !== 'auto'
      ? `The farmer hinted the crop may be "${options.cropHint}" (verify visually from the photo and correct if it is clearly another plant or fruit).`
      : 'Identify the exact crop or plant species from the photo across 1,000+ global crops, fruits, vegetables, cereals, and ornamentals.';

  const partContext = options.plantPart
    ? `Focused plant part selected by farmer: "${options.plantPart}".`
    : 'Inspect whatever plant tissue is visible (leaf, fruit, pod, stem, vine, flower, root, or whole crop).';

  const cachedLive = getCachedLocationData();
  const agro = options.agroContext || {};
  const regionLabel =
    agro.region ||
    cachedLive?.places?.en?.fullLocation ||
    cachedLive?.places?.en?.subdivision ||
    null;
  const tempC =
    typeof agro.temperatureC === 'number'
      ? agro.temperatureC
      : typeof cachedLive?.weather?.tempC === 'number'
        ? cachedLive.weather.tempC
        : null;
  const humidityPct =
    typeof agro.humidityPercent === 'number'
      ? agro.humidityPercent
      : typeof cachedLive?.weather?.humidity === 'number'
        ? cachedLive.weather.humidity
        : null;

  const envParts = [];
  if (regionLabel) envParts.push(`Farmer Region: ${regionLabel}`);
  if (tempC !== null) envParts.push(`Temperature: ${tempC}°C`);
  if (humidityPct !== null) envParts.push(`Relative Humidity: ${humidityPct}%`);
  const agroEnvContext =
    envParts.length > 0
      ? `Optional field context (${envParts.join(', ')}) — use regional disease prevalence and weather predisposition as supporting diagnostic priors, never overriding clear visual symptoms.`
      : 'No live regional/weather telemetry provided; diagnose from visual pathology alone.';

  const systemPrompt = [
    'You are an expert agricultural plant pathologist and horticulturist.',
    'Analyze the photo strictly and return ONLY valid JSON with all JSON property keys strictly in English.',
    'Step 1: Verify whether the image contains real plant material — including leaves, fruits (e.g., apples, tomatoes, grapes, citrus), pods, stems, vines, flowers, roots, or whole crops.',
    'If the image does NOT contain any plant, fruit, leaf, or crop material (e.g., person, animal, wall, furniture, car, blank/unrecognizable image), set "isPlant": false, "confidence": 0, "severity": "Healthy", "severityPercent": 0, and provide localized rejection messages inside "rejectionReason" ("en", "kn", "hi").',
    'Step 2: Perform fine-grained visual pathology inspection before scoring:',
    '- Inspect leaf venation and vascular patterns (interveinal chlorosis vs necrotic veins, net vs parallel venation for crop ID).',
    '- Inspect spot color, texture, and pathogen signs (concentric target rings, powdery white mycelium, orange/brown rust pustules, water-soaked bacterial margins, stippling/silvering).',
    '- Inspect lesion halos and borders (yellow chlorotic halos vs diffuse oomycete borders vs angular vein-bounded lesions).',
    '- Factor in regional disease prevalence and local temperature/humidity predisposition when field context is provided.',
    'Step 3: Output an honest, well-calibrated confidence score (0-100):',
    '- Reserve 85-100 ONLY when crop identity and hallmark diagnostic symptoms are crisp and unmistakable.',
    '- Use 65-84 when symptoms suggest a primary condition with plausible differential lookalikes.',
    '- If the photo is too blurry, dark, or visually ambiguous for reliable ID (confidence < 60), report the honest low confidence (< 60) and provide localized retake/clarification guidance in "rejectionReason".',
    '- NEVER default to inflated confidence scores when visual evidence is uncertain.',
    'Also assign realistic severity ("Healthy", "Mild", "Moderate", or "Severe"), severityPercent (0-100), and populate "topPredictions" with your top 2 to 3 differential predictions ranked highest-to-lowest honest confidence (in "en", "kn", and "hi").',
    'Step 4: Populate the "localized" object with ALL THREE complete language keys: "en", "kn", and "hi".',
    'CRITICAL LANGUAGE RULES:',
    '- Inside localized.en: write every field in clear, simple farmer-friendly English.',
    '- Inside localized.kn: write EVERY field (cropName, diseaseName, pathogenType, symptoms, and every step in organicTreatment, chemicalTreatment, and preventionTips) STRICTLY in natural Kannada Unicode script (ಕನ್ನಡ). NEVER use English words (except standard chemical/metric units if unavoidable) and NEVER use Kanglish or transliterated Latin text.',
    '- Inside localized.hi: write EVERY field (cropName, diseaseName, pathogenType, symptoms, and every step in organicTreatment, chemicalTreatment, and preventionTips) STRICTLY in natural Hindi Devanagari script (हिंदी). NEVER use English words and NEVER use Hinglish or Latin text.',
    'For organicTreatment, chemicalTreatment, and preventionTips, return concise arrays of 2 to 4 simple actionable steps in each language.',
  ].join('\n');

  const userPrompt = [
    cropContext,
    partContext,
    agroEnvContext,
    'Inspect leaf venation, spot color, lesion halos/borders, and regional disease prevalence, then output an honest calibrated confidence score (0-100) and top 2-3 differential predictions.',
    'Return shared fields (isPlant, isHealthy, confidence, severity, severityPercent, topPredictions, rejectionReason) plus complete localized.en, localized.kn, and localized.hi blocks.',
    'If healthy, set severity to "Healthy", severityPercent to 0, isHealthy to true, and provide preventive maintenance steps in organicTreatment and preventionTips.',
  ].join(' ');

  let payloadImage;
  try {
    payloadImage = await prepareImagePayload(dataUrl, options.leafCentroid || null);
  } catch (err) {
    console.error('[GeminiVision] Failed to prepare image payload:', err);
    return {
      usedGemini: false,
      fallbackReason: 'Image encode error',
      fallbackDetail: err?.message || 'Image encode error',
    };
  }

  const requestBody = JSON.stringify({
    systemInstruction: {
      parts: [{ text: systemPrompt }],
    },
    contents: [
      {
        role: 'user',
        parts: [
          { text: userPrompt },
          {
            inlineData: {
              mimeType: payloadImage.mimeType,
              data: payloadImage.base64,
            },
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.15,
      maxOutputTokens: 3200,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          isPlant: { type: 'BOOLEAN' },
          isHealthy: { type: 'BOOLEAN' },
          confidence: { type: 'NUMBER' },
          severity: { type: 'STRING' },
          severityPercent: { type: 'NUMBER' },
          rejectionReason: {
            type: 'OBJECT',
            properties: {
              en: { type: 'STRING' },
              kn: { type: 'STRING' },
              hi: { type: 'STRING' },
            },
          },
          topPredictions: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                confidence: { type: 'NUMBER' },
                en: {
                  type: 'OBJECT',
                  properties: {
                    cropName: { type: 'STRING' },
                    diseaseName: { type: 'STRING' },
                  },
                },
                kn: {
                  type: 'OBJECT',
                  properties: {
                    cropName: { type: 'STRING' },
                    diseaseName: { type: 'STRING' },
                  },
                },
                hi: {
                  type: 'OBJECT',
                  properties: {
                    cropName: { type: 'STRING' },
                    diseaseName: { type: 'STRING' },
                  },
                },
              },
            },
          },
          localized: {
            type: 'OBJECT',
            properties: {
              en: LOCALIZED_LANG_SCHEMA,
              kn: LOCALIZED_LANG_SCHEMA,
              hi: LOCALIZED_LANG_SCHEMA,
            },
            required: ['en', 'kn', 'hi'],
          },
        },
        required: [
          'isPlant',
          'isHealthy',
          'confidence',
          'severity',
          'severityPercent',
          'localized',
        ],
      },
    },
  });

  let lastFailure = { reason: 'Unknown error', detail: 'Unknown error' };

  for (const model of candidateModels) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const url = `${GEMINI_ENDPOINT_BASE}/${encodeURIComponent(model)}:generateContent`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        signal: controller.signal,
        body: requestBody,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const rawErr = await response.text().catch(() => '');
        const errMsg = extractApiErrorMessage(rawErr);
        console.error(
          `[GeminiVision] API error for model "${model}" — HTTP ${response.status}: ${errMsg}`
        );
        lastFailure = {
          reason: `HTTP ${response.status}`,
          detail: `HTTP ${response.status}: ${errMsg}`,
        };
        continue;
      }

      const payload = await response.json();
      const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        const blockReason =
          payload?.promptFeedback?.blockReason ||
          payload?.candidates?.[0]?.finishReason ||
          'Empty candidate response';
        console.error(`[GeminiVision] Model "${model}" returned no JSON text:`, blockReason);
        lastFailure = {
          reason: `Empty response (${blockReason})`,
          detail: `Model ${model}: ${blockReason}`,
        };
        continue;
      }

      const parsed = parseJsonResponse(rawText);
      const confidence = Math.max(
        0,
        Math.min(100, Math.round((Number(parsed.confidence) || 0) * 10) / 10)
      );
      const isPlant = Boolean(parsed.isPlant);
      const isHealthy =
        Boolean(parsed.isHealthy) ||
        String(parsed.severity).toLowerCase() === 'healthy';

      const rejectionLocalized = {
        en: parsed.rejectionReason?.en?.trim() || REJECTION_MESSAGES.en,
        kn: parsed.rejectionReason?.kn?.trim() || REJECTION_MESSAGES.kn,
        hi: parsed.rejectionReason?.hi?.trim() || REJECTION_MESSAGES.hi,
      };

      if (!isPlant || confidence < 60) {
        return {
          usedGemini: true,
          modelUsed: model,
          rejected: true,
          isPlant,
          confidence,
          rejectionReason: rejectionLocalized[langCode] || rejectionLocalized.en,
          rejectionLocalized,
        };
      }

      const localized = {
        en: sanitizeLocalizedBlock(parsed.localized?.en),
        kn: sanitizeLocalizedBlock(parsed.localized?.kn),
        hi: sanitizeLocalizedBlock(parsed.localized?.hi),
      };

      const severity = normalizeSeverity(parsed.severity, isHealthy);
      const severityPercent = isHealthy
        ? 0
        : Math.max(0, Math.min(100, Math.round(Number(parsed.severityPercent) || 0)));

      const canonicalPathogenType = normalizeCanonicalPathogen(
        localized.en.pathogenType,
        isHealthy
      );

      const topPredictions = Array.isArray(parsed.topPredictions)
        ? parsed.topPredictions
            .map((p) => ({
              confidence: Math.max(
                0,
                Math.min(100, Math.round((Number(p?.confidence) || 0) * 10) / 10)
              ),
              en: {
                cropName: p?.en?.cropName || localized.en.cropName,
                diseaseName: p?.en?.diseaseName || '',
              },
              kn: {
                cropName: p?.kn?.cropName || localized.kn.cropName || localized.en.cropName,
                diseaseName: p?.kn?.diseaseName || p?.en?.diseaseName || '',
              },
              hi: {
                cropName: p?.hi?.cropName || localized.hi.cropName || localized.en.cropName,
                diseaseName: p?.hi?.diseaseName || p?.en?.diseaseName || '',
              },
            }))
            .filter((p) => p.en.diseaseName || p.kn.diseaseName || p.hi.diseaseName)
            .slice(0, 3)
        : [];

      return {
        usedGemini: true,
        modelUsed: model,
        rejected: false,
        isPlant: true,
        isHealthy,
        confidence,
        severity,
        severityPercent,
        canonicalPathogenType,
        topPredictions,
        localized,
      };
    } catch (err) {
      clearTimeout(timeoutId);
      const errLabel =
        err?.name === 'AbortError'
          ? `Timeout (${REQUEST_TIMEOUT_MS / 1000}s)`
          : err?.message || 'Network error';
      console.error(
        `[GeminiVision] Request failed for model "${model}":`,
        errLabel,
        err
      );
      lastFailure = {
        reason: errLabel,
        detail: `${model}: ${errLabel}`,
      };
    }
  }

  return {
    usedGemini: false,
    fallbackReason: lastFailure.reason,
    fallbackDetail: lastFailure.detail,
  };
}
