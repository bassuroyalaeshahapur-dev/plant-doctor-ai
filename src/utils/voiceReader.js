/**
 * voiceReader.js
 * Offline Text-to-Speech helper supporting English, Kannada, and Hindi.
 * Uses the Web Speech API (window.speechSynthesis) with locale matching:
 *   en -> en-IN, kn -> kn-IN, hi -> hi-IN
 */

const LANG_MAP = {
  en: 'en-IN',
  kn: 'kn-IN',
  hi: 'hi-IN',
};

const LANG_FALLBACKS = {
  'en-IN': ['en-IN', 'en-GB', 'en-US', 'en'],
  'kn-IN': ['kn-IN', 'kn'],
  'hi-IN': ['hi-IN', 'hi'],
};

let currentUtterance = null;
let isSpeaking = false;
let activeSessionId = 0;

function findVoice(langCode) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const targetLang = LANG_MAP[langCode] || langCode;
  const normalizedTarget = targetLang.toLowerCase();

  // Prefer exact regional match (e.g. kn-IN, hi-IN, en-IN)
  let voice = voices.find((v) => v.lang?.toLowerCase() === normalizedTarget);
  if (voice) return voice;

  const fallbacks = LANG_FALLBACKS[targetLang] || [];
  for (const fb of fallbacks) {
    const lowerFb = fb.toLowerCase();
    voice = voices.find(
      (v) =>
        v.lang?.toLowerCase() === lowerFb ||
        v.lang?.toLowerCase().startsWith(`${lowerFb}-`) ||
        v.lang?.toLowerCase().startsWith(`${lowerFb}_`)
    );
    if (voice) return voice;
  }

  const prefix = normalizedTarget.split('-')[0];
  voice = voices.find((v) => v.lang?.toLowerCase().startsWith(prefix));
  return voice || null;
}

function ensureVoicesLoaded() {
  return new Promise((resolve) => {
    const synth = window.speechSynthesis;
    const voices = synth.getVoices();
    if (voices.length > 0) {
      resolve(voices);
      return;
    }
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve(synth.getVoices());
    };
    synth.addEventListener('voiceschanged', finish, { once: true });
    setTimeout(finish, 700);
  });
}

export async function speak(text, langCode = 'en', onEnd = null) {
  if (
    typeof window === 'undefined' ||
    !window.speechSynthesis ||
    typeof SpeechSynthesisUtterance === 'undefined' ||
    !text?.trim()
  ) {
    isSpeaking = false;
    currentUtterance = null;
    if (onEnd) onEnd();
    return false;
  }

  stop();
  const sessionId = ++activeSessionId;

  await new Promise((r) => setTimeout(r, 40));
  if (sessionId !== activeSessionId) return false;

  await ensureVoicesLoaded();
  if (sessionId !== activeSessionId) return false;

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = LANG_MAP[langCode] || 'en-IN';
  utterance.rate = 0.92;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  const voice = findVoice(langCode);
  if (voice) {
    utterance.voice = voice;
  }

  const cleanup = () => {
    if (sessionId !== activeSessionId) return;
    isSpeaking = false;
    currentUtterance = null;
    if (onEnd) onEnd();
  };

  utterance.onstart = () => {
    if (sessionId === activeSessionId) {
      isSpeaking = true;
    }
  };
  utterance.onend = cleanup;
  utterance.onerror = (event) => {
    if (event?.error && event.error !== 'interrupted' && event.error !== 'canceled') {
      console.warn('Speech synthesis fallback/notice:', event.error);
    }
    cleanup();
  };

  currentUtterance = utterance;
  isSpeaking = true;

  try {
    window.speechSynthesis.speak(utterance);
    return true;
  } catch (err) {
    console.warn('Speech synthesis failed to start:', err);
    cleanup();
    return false;
  }
}

export function stop() {
  activeSessionId += 1;
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
  isSpeaking = false;
  currentUtterance = null;
}

export function isSpeakingNow() {
  return isSpeaking;
}

export async function checkLanguageSupport() {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    return { en: false, kn: false, hi: false };
  }
  await ensureVoicesLoaded();
  return {
    en: findVoice('en') !== null,
    kn: findVoice('kn') !== null,
    hi: findVoice('hi') !== null,
  };
}

function formatTextOrSteps(val) {
  if (Array.isArray(val)) {
    return val.map((s) => String(s || '').trim()).filter(Boolean).join('. ');
  }
  return typeof val === 'string' ? val.trim() : '';
}

/**
 * Build full spoken diagnosis readout from localized[activeLang] (never hardcoded English).
 */
export function buildReadoutText(remedy, severityTier, confidence, langCode, meta = {}) {
  const lang = langCode || 'en';
  const diseaseName = remedy?.disease_name || remedy?.diseaseName || meta.diseaseName || '';
  const cropName = remedy?.cropName || meta.crop || '';
  const pathogenType = remedy?.pathogenType || meta.pathogenType || '';
  const isHealthy =
    String(pathogenType).toLowerCase() === 'healthy' || severityTier === 'Healthy';
  const severityPct = meta.severityPercent;
  const preventionTips = formatTextOrSteps(remedy?.preventionTips || meta.preventionTips);
  const symptomsText = formatTextOrSteps(remedy?.symptoms);
  const organicText = formatTextOrSteps(remedy?.mild_treatment || remedy?.organicTreatment);
  const chemicalText = formatTextOrSteps(remedy?.severe_treatment || remedy?.chemicalTreatment);

  if (!remedy && !diseaseName) return '';

  const parts = [];

  if (lang === 'kn') {
    if (cropName) parts.push(`ಪತ್ತೆಯಾದ ಬೆಳೆ: ${cropName}.`);
    if (isHealthy) {
      parts.push('ಸ್ಥಿತಿ: ಆರೋಗ್ಯಕರ ಎಲೆ, ಯಾವುದೇ ರೋಗ ಕಂಡುಬಂದಿಲ್ಲ.');
    } else if (diseaseName) {
      parts.push(`ರೋಗ ನಿರ್ಣಯ: ${diseaseName}.`);
    }
    parts.push(`ವಿಶ್ವಾಸಾರ್ಹತೆ ${confidence} ಶೇಕಡಾ.`);
    const tierKn =
      severityTier === 'Healthy'
        ? 'ಆರೋಗ್ಯಕರ'
        : severityTier === 'Severe'
        ? 'ತೀವ್ರ'
        : severityTier === 'Moderate'
        ? 'ಮಧ್ಯಮ'
        : 'ಸೌಮ್ಯ';
    parts.push(
      severityPct != null
        ? `ತೀವ್ರತೆ ಮಟ್ಟ: ${tierKn}, ${severityPct} ಶೇಕಡಾ.`
        : `ತೀವ್ರತೆ ಮಟ್ಟ: ${tierKn}.`
    );
    if (symptomsText) {
      parts.push(`ಪ್ರಮುಖ ಲಕ್ಷಣಗಳು: ${symptomsText}`);
    }
    const treatment = severityTier === 'Severe' ? chemicalText : organicText;
    if (treatment) {
      parts.push(`ಶಿಫಾರಸು ಮಾಡಿದ ಚಿಕಿತ್ಸೆ ಸಲಹೆ: ${treatment}`);
    }
    if (preventionTips) {
      parts.push(`ತಡೆಗಟ್ಟುವಿಕೆ ಸಲಹೆ: ${preventionTips}`);
    }
  } else if (lang === 'hi') {
    if (cropName) parts.push(`पहचानी गई फसल: ${cropName}.`);
    if (isHealthy) {
      parts.push('स्थिति: स्वस्थ पत्ती, कोई रोग नहीं मिला।');
    } else if (diseaseName) {
      parts.push(`पहचाना गया रोग: ${diseaseName}.`);
    }
    parts.push(`विश्वसनीयता ${confidence} प्रतिशत है।`);
    const tierHi =
      severityTier === 'Healthy'
        ? 'स्वस्थ'
        : severityTier === 'Severe'
        ? 'गंभीर'
        : severityTier === 'Moderate'
        ? 'मध्यम'
        : 'हल्का';
    parts.push(
      severityPct != null
        ? `गंभीरता स्तर: ${tierHi}, ${severityPct} प्रतिशत।`
        : `गंभीरता स्तर: ${tierHi}।`
    );
    if (symptomsText) {
      parts.push(`मुख्य लक्षण: ${symptomsText}`);
    }
    const treatment = severityTier === 'Severe' ? chemicalText : organicText;
    if (treatment) {
      parts.push(`अनुशंसित उपचार सलाह: ${treatment}`);
    }
    if (preventionTips) {
      parts.push(`रोकथाम के उपाय: ${preventionTips}`);
    }
  } else {
    if (cropName) parts.push(`Detected crop: ${cropName}.`);
    if (isHealthy) {
      parts.push('Status: Healthy leaf, no disease detected.');
    } else if (diseaseName) {
      parts.push(`Diagnosis: ${diseaseName}.`);
    }
    parts.push(`Confidence: ${confidence} percent.`);
    parts.push(
      severityPct != null
        ? `Severity level: ${severityTier}, ${severityPct} percent affected.`
        : `Severity level: ${severityTier}.`
    );
    if (symptomsText) {
      parts.push(`Key symptoms: ${symptomsText}`);
    }
    const treatment = severityTier === 'Severe' ? chemicalText : organicText;
    if (treatment) {
      parts.push(`Recommended treatment advice: ${treatment}`);
    }
    if (preventionTips) {
      parts.push(`Prevention tips: ${preventionTips}`);
    }
  }

  return parts.join(' ');
}
