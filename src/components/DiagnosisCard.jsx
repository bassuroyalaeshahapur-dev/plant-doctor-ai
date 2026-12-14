import React, { useState, useCallback, useEffect } from 'react';
import { speak, stop, isSpeakingNow, buildReadoutText } from '../utils/voiceReader';
import remedies from '../data/remedies.json';

function renderTreatmentContent(value) {
  if (Array.isArray(value)) {
    const steps = value.map((s) => String(s || '').trim()).filter(Boolean);
    if (steps.length === 0) return null;
    return (
      <ol className="space-y-1.5 list-decimal list-inside text-sm text-gray-800 leading-relaxed">
        {steps.map((step, idx) => (
          <li key={idx} className="leading-relaxed">
            {step}
          </li>
        ))}
      </ol>
    );
  }
  return (
    <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-line">
      {value || ''}
    </p>
  );
}

/**
 * DiagnosisCard — Displays full diagnosis result (from Hybrid Gemini Vision 1,000+ crops
 * with complete en/kn/hi localized payloads OR offline 38-class TFLite model).
 * Switching the global language toggle updates the entire Diagnosis Result card and
 * Voice Listen readout immediately without re-scanning.
 */
export default function DiagnosisCard({
  imageUrl,
  source = 'local',
  engineModel = '',
  fallbackDiagnostic = '',
  rejected = false,
  rejectionReason = '',
  rejectionLocalized = null,
  className: predClass,
  localized = null,
  canonicalPathogenType = '',
  cropName: fallbackCropName,
  diseaseName: fallbackDiseaseName,
  pathogenType: fallbackPathogenType,
  symptoms: fallbackSymptoms,
  organicTreatment: fallbackOrganic,
  chemicalTreatment: fallbackChemical,
  preventionTips: fallbackPrevention = '',
  alternatives = [],
  confidence,
  isLowConfidence = false,
  backgroundInterference = false,
  lowLeafCoverage = false,
  topPredictions = [],
  severityPercent,
  severityTier,
  remedy,
  language,
  isDemoResult,
  onReset,
}) {
  const [activeClassName, setActiveClassName] = useState(predClass);
  const [activeConfidence, setActiveConfidence] = useState(confidence);
  const [activePredIdx, setActivePredIdx] = useState(-1);
  const [activeTreatmentTab, setActiveTreatmentTab] = useState(
    severityTier === 'Severe' ? 'inorganic' : 'organic'
  );
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    setActiveClassName(predClass);
    setActiveConfidence(confidence);
    setActivePredIdx(-1);
    setActiveTreatmentTab(severityTier === 'Severe' ? 'inorganic' : 'organic');
  }, [predClass, confidence, severityTier, localized, fallbackDiseaseName]);

  const lang = language || 'en';
  const isGemini = source === 'gemini';

  // Local 38-class dynamic remedy lookup
  const activeRemedyObj = !isGemini ? remedies[activeClassName] || remedy || null : null;
  const localRemedyLang = !isGemini
    ? activeRemedyObj?.[lang] || activeRemedyObj?.en || {}
    : {};

  // Gemini Vision dynamic per-field resolution from result.localized[activeLang] with 'en' field fallback
  const gemLocActive = localized?.[lang] || {};
  const gemLocEn = localized?.en || {};

  const pickGeminiText = (key, extraFallback = '') => {
    const val = gemLocActive[key];
    if (typeof val === 'string' && val.trim()) return val.trim();
    const enVal = gemLocEn[key];
    if (typeof enVal === 'string' && enVal.trim()) return enVal.trim();
    return extraFallback || '';
  };

  const pickGeminiList = (key, extraFallback = '') => {
    const val = gemLocActive[key];
    if (Array.isArray(val) && val.length > 0) return val;
    if (typeof val === 'string' && val.trim()) return [val.trim()];
    const enVal = gemLocEn[key];
    if (Array.isArray(enVal) && enVal.length > 0) return enVal;
    if (typeof enVal === 'string' && enVal.trim()) return [enVal.trim()];
    return extraFallback || [];
  };

  const selectedAltPred =
    isGemini && activePredIdx >= 0 && topPredictions[activePredIdx]
      ? topPredictions[activePredIdx]
      : null;

  const crop = isGemini
    ? selectedAltPred?.[lang]?.cropName ||
      selectedAltPred?.en?.cropName ||
      pickGeminiText('cropName', fallbackCropName)
    : activeRemedyObj?.crop || '';

  const diseaseDisplay = isGemini
    ? selectedAltPred?.[lang]?.diseaseName ||
      selectedAltPred?.en?.diseaseName ||
      pickGeminiText('diseaseName', fallbackDiseaseName)
    : localRemedyLang.disease_name || activeClassName;

  const badgeKey = isGemini
    ? canonicalPathogenType ||
      gemLocEn.pathogenType ||
      fallbackPathogenType ||
      'Other'
    : activeRemedyObj?.pathogen_type || 'Unknown';

  const ui = {
    en: {
      diagnosisTitle: 'Diagnosis Result',
      retakeTitle: 'Retake Clearer Leaf Photo',
      retakeSubtitle: 'Unable to verify a clear plant leaf with high confidence.',
      retakeTips:
        '• Center a single leaf inside the scanner oval\n• Keep camera 15–25 cm away and hold steady for sharp focus\n• Avoid soil, hands, or harsh direct sunlight glare',
      retakeBtn: '🔄 Retake Leaf Photo',
      crop: 'Crop',
      disease: 'Disease',
      confidence: 'Confidence',
      pathogen: 'Pathogen Type',
      severity: 'Severity',
      symptoms: 'Symptoms',
      preventionTitle: '🛡️ Prevention Tips',
      organicTab: '🌱 Organic Solution',
      organicSubtitle: 'Bio-Recipe & Natural Care',
      inorganicTab: '🧪 Inorganic Solution',
      inorganicSubtitle: 'Chemical / Targeted Control',
      recommendedBadge: 'Recommended',
      listen: 'Listen',
      stopListening: 'Stop',
      listenAria: 'Listen to diagnosis and treatment advice',
      stopAria: 'Stop voice readout',
      scanAnother: '🔄 Scan Another Leaf',
      cloudBadge: '✨ Vision AI • 1,000+ Crops',
      offlineBadge: '⚡ Offline Edge AI • 38 Classes',
      demoWarning: '⚡ Demo Mode — check .tflite model / API setup for real predictions',
      bgWarning:
        '⚠️ Background interference detected (< 65% confidence). Retake a tighter single-leaf close-up or compare predictions below.',
      topPredictionsLabel: 'Top AI Predictions (tap to switch)',
      healthy: 'Healthy',
      mild: 'Mild',
      moderate: 'Moderate',
      severe: 'Severe',
      pathogens: {
        Fungal: 'Fungal',
        Bacterial: 'Bacterial',
        Viral: 'Viral',
        Pest: 'Pest',
        'Nutrient Deficiency': 'Nutrient Deficiency',
        Healthy: 'Healthy',
        Other: 'Other',
      },
    },
    kn: {
      diagnosisTitle: 'ರೋಗ ನಿರ್ಣಯ ಫಲಿತಾಂಶ',
      retakeTitle: 'ಸ್ಪಷ್ಟ ಎಲೆ ಫೋಟೋ ಮತ್ತೆ ತೆಗೆಯಿರಿ',
      retakeSubtitle: 'ಸ್ಪಷ್ಟವಾದ ಸಸ್ಯ ಎಲೆಯನ್ನು ಖಚಿತವಾಗಿ ಗುರುತಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
      retakeTips:
        '• ಒಂದೇ ಎಲೆಯನ್ನು ಸ್ಕ್ಯಾನರ್ ಅಂಡಾಕಾರದ ಮಧ್ಯದಲ್ಲಿ ಇರಿಸಿ\n• ಕ್ಯಾಮೆರಾವನ್ನು 15–25 ಸೆಂ.ಮೀ ದೂರದಲ್ಲಿ ಸ್ಥಿರವಾಗಿ ಹಿಡಿಯಿರಿ\n• ಮಣ್ಣು, ಕೈ ಅಥವಾ ನೇರ ಬಿಸಿಲಿನ ಪ್ರತಿಫಲನ ತಪ್ಪಿಸಿ',
      retakeBtn: '🔄 ಮತ್ತೆ ಫೋಟೋ ತೆಗೆಯಿರಿ',
      crop: 'ಬೆಳೆ',
      disease: 'ರೋಗ',
      confidence: 'ವಿಶ್ವಾಸಾರ್ಹತೆ',
      pathogen: 'ರೋಗಕಾರಕ ಪ್ರಕಾರ',
      severity: 'ತೀವ್ರತೆ',
      symptoms: 'ಲಕ್ಷಣಗಳು',
      preventionTitle: '🛡️ ತಡೆಗಟ್ಟುವಿಕೆ ಸಲಹೆಗಳು',
      organicTab: '🌱 ಸಾವಯವ ಪರಿಹಾರ',
      organicSubtitle: 'ಜೈವಿಕ ವಿಧಾನ',
      inorganicTab: '🧪 ರಾಸಾಯನಿಕ ಪರಿಹಾರ',
      inorganicSubtitle: 'ನಿರ್ದಿಷ್ಟ ನಿಯಂತ್ರಣ',
      recommendedBadge: 'ಶಿಫಾರಸು',
      listen: 'ಕೇಳಿ',
      stopListening: 'ನಿಲ್ಲಿಸಿ',
      listenAria: 'ರೋಗ ನಿರ್ಣಯ ಮತ್ತು ಚಿಕಿತ್ಸೆ ಸಲಹೆ ಕೇಳಿ',
      stopAria: 'ಧ್ವನಿ ನಿಲ್ಲಿಸಿ',
      scanAnother: '🔄 ಇನ್ನೊಂದು ಎಲೆ ಸ್ಕ್ಯಾನ್',
      cloudBadge: '✨ Vision AI • 1,000+ ಬೆಳೆಗಳು',
      offlineBadge: '⚡ ಆಫ್‌ಲೈನ್ AI • 38 ವಿಧಗಳು',
      demoWarning: '⚡ ಡೆಮೋ ಮೋಡ್ — ನೈಜ AI ಫಲಿತಾಂಶಕ್ಕಾಗಿ ಮಾಡೆಲ್ ಪರಿಶೀಲಿಸಿ',
      bgWarning:
        '⚠️ ಹಿನ್ನೆಲೆ ಗೊಂದಲ ಕಂಡುಬಂದಿದೆ (< 65% ವಿಶ್ವಾಸಾರ್ಹತೆ). ಒಂದೇ ಎಲೆಯ ಹತ್ತಿರದ ಫೋಟೋ ತೆಗೆಯಿರಿ ಅಥವಾ ಕೆಳಗಿನ ಊಹೆಗಳನ್ನು ಹೋಲಿಸಿ.',
      topPredictionsLabel: 'ಪ್ರಮುಖ AI ಊಹೆಗಳು (ಬದಲಾಯಿಸಲು ಒತ್ತಿ)',
      healthy: 'ಆರೋಗ್ಯಕರ',
      mild: 'ಸೌಮ್ಯ',
      moderate: 'ಮಧ್ಯಮ',
      severe: 'ತೀವ್ರ',
      pathogens: {
        Fungal: 'ಶಿಲೀಂಧ್ರ (Fungal)',
        Bacterial: 'ಬ್ಯಾಕ್ಟೀರಿಯಾ (Bacterial)',
        Viral: 'ವೈರಲ್ (Viral)',
        Pest: 'ಕೀಟ ಹಾನಿ (Pest)',
        'Nutrient Deficiency': 'ಪೋಷಕಾಂಶ ಕೊರತೆ',
        Healthy: 'ಆರೋಗ್ಯಕರ',
        Other: 'ಇತರೆ',
      },
    },
    hi: {
      diagnosisTitle: 'निदान परिणाम',
      retakeTitle: 'स्पष्ट पत्ती की फोटो फिर लें',
      retakeSubtitle: 'उच्च विश्वसनीयता के साथ स्पष्ट पत्ती की पहचान नहीं हो सकी।',
      retakeTips:
        '• स्कैनर अंडाकार के बीच एक ही पत्ती रखें\n• कैमरे को 15–25 सेमी दूर स्थिर रखकर फोकस करें\n• मिट्टी, हाथ या तेज सीधी धूप की चमक से बचें',
      retakeBtn: '🔄 फिर से फोटो लें',
      crop: 'फसल',
      disease: 'रोग',
      confidence: 'विश्वसनीयता',
      pathogen: 'रोगजनक प्रकार',
      severity: 'गंभीरता',
      symptoms: 'लक्षण',
      preventionTitle: '🛡️ रोकथाम के उपाय',
      organicTab: '🌱 जैविक समाधान',
      organicSubtitle: 'प्राकृतिक व जैविक विधि',
      inorganicTab: '🧪 रासायनिक समाधान',
      inorganicSubtitle: 'लक्षित नियंत्रण',
      recommendedBadge: 'अनुशंसित',
      listen: 'सुनें',
      stopListening: 'रोकें',
      listenAria: 'निदान और उपचार सलाह सुनें',
      stopAria: 'आवाज़ रोकें',
      scanAnother: '🔄 एक और पत्ती स्कैन करें',
      cloudBadge: '✨ Vision AI • 1,000+ फसलें',
      offlineBadge: '⚡ ऑफ़लाइन AI • 38 वर्ग',
      demoWarning: '⚡ डेमो मोड — असली AI के लिए मॉडल या API की जांच करें',
      bgWarning:
        '⚠️ बैकग्राउंड हस्तक्षेप पाया गया (< 65% विश्वसनीयता)। एक ही पत्ती की पास से स्पष्ट फोटो लें या नीचे अन्य अनुमान देखें।',
      topPredictionsLabel: 'शीर्ष AI अनुमान (बदलने के लिए दबाएं)',
      healthy: 'स्वस्थ',
      mild: 'हल्का',
      moderate: 'मध्यम',
      severe: 'गंभीर',
      pathogens: {
        Fungal: 'फफूंद (Fungal)',
        Bacterial: 'जीवाणु (Bacterial)',
        Viral: 'विषाणु (Viral)',
        Pest: 'कीट प्रकोप (Pest)',
        'Nutrient Deficiency': 'पोषक तत्व की कमी',
        Healthy: 'स्वस्थ',
        Other: 'अन्य',
      },
    },
  };

  const t = ui[lang] || ui.en;

  const pathogenDisplay = isGemini
    ? pickGeminiText('pathogenType', t.pathogens?.[badgeKey] || badgeKey)
    : t.pathogens?.[badgeKey] || badgeKey;

  const isHealthyClass =
    badgeKey === 'Healthy' ||
    severityTier === 'Healthy' ||
    String(activeClassName || '').toLowerCase().includes('healthy');

  const effectiveSeverityTier = isHealthyClass ? 'Healthy' : severityTier;
  const recommendedTab = effectiveSeverityTier === 'Severe' ? 'inorganic' : 'organic';

  const activeSymptoms = isGemini
    ? pickGeminiText('symptoms', fallbackSymptoms)
    : localRemedyLang.symptoms;

  const activeOrganic = isGemini
    ? pickGeminiList('organicTreatment', fallbackOrganic)
    : localRemedyLang.mild_treatment;

  const activeChemical = isGemini
    ? pickGeminiList('chemicalTreatment', fallbackChemical)
    : localRemedyLang.severe_treatment;

  const activePrevention = isGemini
    ? pickGeminiList('preventionTips', fallbackPrevention)
    : fallbackPrevention;

  useEffect(() => {
    return () => {
      stop();
    };
  }, []);

  useEffect(() => {
    stop();
    setSpeaking(false);
  }, [lang, activeClassName, activePredIdx]);

  const handleVoice = useCallback(async () => {
    if (speaking || isSpeakingNow()) {
      stop();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    const tierForReadout =
      activeTreatmentTab === 'inorganic'
        ? 'Severe'
        : effectiveSeverityTier === 'Healthy'
        ? 'Healthy'
        : effectiveSeverityTier === 'Moderate'
        ? 'Moderate'
        : 'Mild';

    const speechRemedy = {
      disease_name: diseaseDisplay,
      cropName: crop,
      pathogenType: pathogenDisplay,
      symptoms: activeSymptoms,
      organicTreatment: activeOrganic,
      chemicalTreatment: activeChemical,
      preventionTips: activePrevention,
    };

    const text = buildReadoutText(speechRemedy, tierForReadout, activeConfidence, lang, {
      crop,
      diseaseName: diseaseDisplay,
      pathogenType: badgeKey,
      severityPercent: isHealthyClass ? 0 : severityPercent,
      preventionTips: activePrevention,
    });
    const started = await speak(text, lang, () => setSpeaking(false));
    if (!started) {
      setSpeaking(false);
    }
  }, [
    speaking,
    activeTreatmentTab,
    effectiveSeverityTier,
    diseaseDisplay,
    crop,
    pathogenDisplay,
    activeSymptoms,
    activeOrganic,
    activeChemical,
    activePrevention,
    activeConfidence,
    lang,
    badgeKey,
    isHealthyClass,
    severityPercent,
  ]);

  const engineNoticeText = isGemini
    ? `✨ Online Vision AI (${engineModel || 'gemini-3.5-flash-lite'})`
    : `⚡ Offline Edge AI — fallback reason: ${fallbackDiagnostic || 'Offline'}`;

  // Rejection state: non-leaf, blurry, or < 60% confidence
  if (rejected) {
    const activeRejectionText =
      rejectionLocalized?.[lang] ||
      rejectionLocalized?.en ||
      rejectionReason ||
      t.retakeSubtitle;

    return (
      <div className="w-full max-w-md mx-auto bg-white rounded-2xl shadow-2xl border border-amber-200 overflow-hidden">
        <div className="bg-amber-600 text-white px-5 py-3 flex items-center gap-2">
          <span aria-hidden="true">⚠️</span>
          <h2 className="text-base sm:text-lg font-bold" style={{ color: '#ffffff' }}>
            {t.retakeTitle}
          </h2>
        </div>
        <div className="bg-slate-50 border-b border-gray-200 px-4 py-1.5 text-[11px] font-medium text-gray-600 break-words">
          {engineNoticeText}
        </div>
        <div className="p-5 space-y-4">
          <div className="flex gap-4 items-center">
            {imageUrl && (
              <img
                src={imageUrl}
                alt="Captured frame"
                className="w-20 h-20 rounded-xl object-cover border-2 border-amber-200 flex-shrink-0"
              />
            )}
            <div className="space-y-1">
              <p className="text-sm font-bold text-gray-900 leading-snug">
                {activeRejectionText}
              </p>
              {typeof confidence === 'number' && confidence > 0 && (
                <p className="text-xs text-amber-700 font-semibold">
                  {t.confidence}: {confidence}%
                </p>
              )}
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5">
            <p className="text-xs text-amber-900 leading-relaxed whitespace-pre-line font-medium">
              {t.retakeTips}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              stop();
              onReset();
            }}
            className="w-full py-3.5 px-5 rounded-xl font-bold text-sm bg-green-700 hover:bg-green-800 text-white shadow-md transition-colors"
          >
            {t.retakeBtn}
          </button>
        </div>
      </div>
    );
  }

  const pathogenColors = {
    Fungal: 'bg-orange-100 text-orange-800 border-orange-300',
    Bacterial: 'bg-blue-100 text-blue-800 border-blue-300',
    Viral: 'bg-red-100 text-red-800 border-red-300',
    Pest: 'bg-purple-100 text-purple-800 border-purple-300',
    'Nutrient Deficiency': 'bg-yellow-100 text-yellow-800 border-yellow-300',
    Healthy: 'bg-green-100 text-green-800 border-green-300',
    Other: 'bg-gray-100 text-gray-800 border-gray-300',
  };

  const severityConfig = {
    Healthy: { color: 'bg-green-500', textColor: 'text-green-700', label: t.healthy, fallbackWidth: 0 },
    Mild: { color: 'bg-amber-500', textColor: 'text-amber-700', label: t.mild, fallbackWidth: 25 },
    Moderate: { color: 'bg-orange-500', textColor: 'text-orange-700', label: t.moderate, fallbackWidth: 55 },
    Severe: { color: 'bg-red-500', textColor: 'text-red-700', label: t.severe, fallbackWidth: 85 },
  };

  const sc = severityConfig[effectiveSeverityTier] || severityConfig.Mild;
  const barPercent = isHealthyClass
    ? 0
    : severityPercent > 0
    ? severityPercent
    : sc.fallbackWidth;

  const showBackgroundWarning =
    !isDemoResult &&
    (activeConfidence < 65 || backgroundInterference || isLowConfidence || lowLeafCoverage);

  const hasPrevention = Array.isArray(activePrevention)
    ? activePrevention.length > 0
    : Boolean(activePrevention);

  const geminiPredictionsList =
    isGemini && topPredictions.length > 1
      ? topPredictions
      : isGemini && alternatives.length > 0
      ? [
          {
            confidence,
            en: { cropName: gemLocEn.cropName, diseaseName: gemLocEn.diseaseName },
            kn: { cropName: gemLocActive.cropName, diseaseName: localized?.kn?.diseaseName },
            hi: { cropName: localized?.hi?.cropName, diseaseName: localized?.hi?.diseaseName },
          },
          ...alternatives.map((alt) => ({
            confidence: alt.confidence,
            en: { cropName: alt.cropName, diseaseName: alt.diseaseName },
            kn: { cropName: alt.cropName, diseaseName: alt.diseaseName },
            hi: { cropName: alt.cropName, diseaseName: alt.diseaseName },
          })),
        ]
      : [];

  return (
    <div className="w-full max-w-md mx-auto bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
      {isDemoResult && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center">
          <p className="text-amber-700 text-xs font-semibold">{t.demoWarning}</p>
        </div>
      )}

      {showBackgroundWarning && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-left">
          <p className="text-amber-800 text-xs font-medium leading-snug">{t.bgWarning}</p>
        </div>
      )}

      {/* Header with prominent one-tap Listen / Stop button next to diagnosis title */}
      <div className="bg-green-700 text-white px-4 sm:px-5 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-bold leading-snug" style={{ color: '#ffffff' }}>
            {t.diagnosisTitle}
          </h2>
          {!isDemoResult && (
            <span className="inline-block text-[10px] font-semibold text-green-100/90 mt-0.5">
              {isGemini ? t.cloudBadge : t.offlineBadge}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleVoice}
          aria-pressed={speaking}
          aria-label={speaking ? t.stopAria : t.listenAria}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap flex-shrink-0 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
            speaking
              ? 'bg-red-500 hover:bg-red-600 text-white shadow-[0_0_16px_rgba(239,68,68,0.65)] ring-2 ring-white/70 animate-pulse'
              : 'bg-white/20 hover:bg-white/30 text-white border border-white/40 shadow-sm'
          }`}
        >
          {speaking ? (
            <>
              <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="6" width="12" height="12" rx="2" />
              </svg>
              <span>{t.stopListening}</span>
            </>
          ) : (
            <>
              <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
              </svg>
              <span>{t.listen}</span>
            </>
          )}
        </button>
      </div>

      {/* Subtle AI Engine Diagnostic Notice */}
      <div
        className={`px-4 sm:px-5 py-1.5 border-b text-[11px] font-medium break-words ${
          isGemini
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
            : 'bg-slate-50 border-gray-200 text-gray-600'
        }`}
      >
        {engineNoticeText}
      </div>

      <div className="p-5 space-y-4">
        {/* Row 1: Image + Basic Info */}
        <div className="flex gap-4 items-start">
          <div className="flex-shrink-0">
            <img
              src={imageUrl}
              alt="Captured leaf"
              className="w-20 h-20 rounded-xl object-cover border-2 border-gray-200 shadow-sm"
            />
          </div>

          <div className="flex-1 min-w-0">
            <div className="text-sm text-gray-500 font-medium">{t.crop}</div>
            <div className="text-base font-bold text-gray-900 break-words">{crop}</div>

            <div className="text-sm text-gray-500 font-medium mt-1">{t.disease}</div>
            <div className="text-base font-bold text-gray-900 leading-snug break-words">
              {diseaseDisplay}
            </div>

            <div className="flex items-center gap-2 mt-2">
              <span className="text-xs font-semibold text-gray-500">{t.confidence}:</span>
              <span className={`text-sm font-bold ${activeConfidence < 65 ? 'text-amber-600' : 'text-green-700'}`}>
                {activeConfidence}%
              </span>
            </div>
          </div>
        </div>

        {/* Interactive Top AI Predictions Bar (Offline 38-class) */}
        {!isGemini && topPredictions.length > 1 && (
          <div className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5">
            <div className="text-[11px] font-semibold text-gray-600 mb-1.5">
              {t.topPredictionsLabel}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {topPredictions.map((pred) => {
                const isSelected = pred.className === activeClassName;
                const predName =
                  remedies[pred.className]?.[lang]?.disease_name ||
                  remedies[pred.className]?.en?.disease_name ||
                  pred.className.replace(/___/g, ' ').replace(/_/g, ' ');
                return (
                  <button
                    key={pred.className}
                    type="button"
                    onClick={() => {
                      setActiveClassName(pred.className);
                      setActiveConfidence(pred.confidence);
                    }}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border transition-all ${
                      isSelected
                        ? 'bg-green-700 text-white border-green-700 shadow-sm'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-green-500 hover:text-green-800'
                    }`}
                  >
                    <span>{predName}</span>
                    <span className={isSelected ? 'text-green-100' : 'text-gray-500'}>
                      {pred.confidence}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Interactive Top AI Predictions Bar (Gemini Vision localized across en/kn/hi) */}
        {isGemini && geminiPredictionsList.length > 1 && (
          <div className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5">
            <div className="text-[11px] font-semibold text-gray-600 mb-1.5">
              {t.topPredictionsLabel}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {geminiPredictionsList.map((pred, idx) => {
                const isSelected =
                  (activePredIdx === -1 && idx === 0) || activePredIdx === idx;
                const labelName =
                  pred[lang]?.diseaseName || pred.en?.diseaseName || diseaseDisplay;
                return (
                  <button
                    key={`${idx}-${pred.en?.diseaseName || labelName}`}
                    type="button"
                    onClick={() => {
                      setActivePredIdx(idx === 0 ? -1 : idx);
                      setActiveConfidence(pred.confidence);
                    }}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border transition-all ${
                      isSelected
                        ? 'bg-green-700 text-white border-green-700 shadow-sm'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-green-500 hover:text-green-800'
                    }`}
                  >
                    <span>{labelName}</span>
                    <span className={isSelected ? 'text-green-100' : 'text-gray-500'}>
                      {pred.confidence}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Pathogen type badge */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-gray-500">{t.pathogen}:</span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
              pathogenColors[badgeKey] || pathogenColors.Other
            }`}
          >
            {pathogenDisplay}
          </span>
        </div>

        {/* Symptoms */}
        {activeSymptoms && (
          <div>
            <div className="text-xs font-semibold text-gray-500 mb-1">{t.symptoms}</div>
            <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 rounded-lg p-3 border border-gray-100">
              {activeSymptoms}
            </p>
          </div>
        )}

        {/* Severity Progress Bar */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-semibold text-gray-500">{t.severity}</span>
            <span className={`text-sm font-bold ${sc.textColor}`}>
              {sc.label}
              {!isHealthyClass && severityPercent > 0 ? ` (${severityPercent}%)` : isHealthyClass ? ' (0%)' : ''}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${sc.color}`}
              style={{ width: `${Math.max(barPercent, 2)}%` }}
            />
          </div>
        </div>

        {/* Dual Treatment Box: Organic Solution vs Inorganic Solution Tabs */}
        <div className="rounded-xl border border-gray-200 overflow-hidden bg-gray-50/60">
          <div className="grid grid-cols-2 border-b border-gray-200 bg-gray-100/80 p-1 gap-1">
            <button
              type="button"
              onClick={() => setActiveTreatmentTab('organic')}
              className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all flex flex-col items-center justify-center gap-0.5 ${
                activeTreatmentTab === 'organic'
                  ? 'bg-green-700 text-white shadow-sm'
                  : 'text-gray-700 hover:bg-white'
              }`}
            >
              <span>{t.organicTab}</span>
              {recommendedTab === 'organic' && (
                <span
                  className={`text-[10px] font-semibold px-1.5 py-0.2 rounded-full ${
                    activeTreatmentTab === 'organic'
                      ? 'bg-white/20 text-green-50'
                      : 'bg-green-100 text-green-800'
                  }`}
                >
                  {t.recommendedBadge}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTreatmentTab('inorganic')}
              className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all flex flex-col items-center justify-center gap-0.5 ${
                activeTreatmentTab === 'inorganic'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-gray-700 hover:bg-white'
              }`}
            >
              <span>{t.inorganicTab}</span>
              {recommendedTab === 'inorganic' && (
                <span
                  className={`text-[10px] font-semibold px-1.5 py-0.2 rounded-full ${
                    activeTreatmentTab === 'inorganic'
                      ? 'bg-white/20 text-amber-50'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {t.recommendedBadge}
                </span>
              )}
            </button>
          </div>

          <div
            className={`p-4 ${
              activeTreatmentTab === 'organic' ? 'bg-green-50/70' : 'bg-amber-50/70'
            }`}
          >
            <div className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
              {activeTreatmentTab === 'organic' ? t.organicSubtitle : t.inorganicSubtitle}
            </div>
            {renderTreatmentContent(
              activeTreatmentTab === 'organic' ? activeOrganic : activeChemical
            )}
          </div>
        </div>

        {/* Prevention Tips */}
        {hasPrevention && (
          <div className="rounded-xl p-3.5 bg-emerald-50/70 border border-emerald-200">
            <div className="text-xs font-bold text-emerald-900 mb-1.5">{t.preventionTitle}</div>
            {renderTreatmentContent(activePrevention)}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={handleVoice}
            aria-pressed={speaking}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm transition-all shadow-sm ${
              speaking
                ? 'bg-red-100 text-red-700 border-2 border-red-400 animate-pulse'
                : 'bg-blue-50 text-blue-700 border-2 border-blue-200 hover:bg-blue-100'
            }`}
          >
            {speaking ? `⏹ ${t.stopListening}` : `🔊 ${t.listen}`}
          </button>

          <button
            type="button"
            onClick={() => {
              stop();
              setSpeaking(false);
              onReset();
            }}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm bg-gray-100 text-gray-700 border-2 border-gray-200 hover:bg-gray-200 transition-colors shadow-sm"
          >
            {t.scanAnother}
          </button>
        </div>
      </div>
    </div>
  );
}
