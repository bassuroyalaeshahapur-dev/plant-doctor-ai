import React, { useState, useEffect, useCallback, useRef } from 'react';
import LanguageToggle from './components/LanguageToggle';
import CameraCapture from './components/CameraCapture';
import FramingOverlay from './components/FramingOverlay';
import DiagnosisCard from './components/DiagnosisCard';
import DistrictModal, {
  DISTRICT_STORAGE_KEY,
  getStoredDistrictId,
  getDistrictById,
} from './components/DistrictModal';
import CropSearchList, { SUPPORTED_CROPS } from './components/CropSearchList';
import PlantPartModel, { PLANT_PARTS } from './components/PlantPartModel';
import { analyzeSeverity, checkImageQuality } from './utils/severityAnalyzer';
import { initModel, classifyLeaf, isDemoMode } from './utils/tfliteRunner';
import {
  analyzeWithGeminiVision,
  isGeminiVisionConfigured,
} from './utils/geminiVision';
import { getCachedLocationData } from './utils/liveLocationWeather';
import { stop as stopSpeech } from './utils/voiceReader';
import { saveScanRecord } from './utils/scanHistory';
import { getActiveUserKey } from './utils/userSession';
import { getStoredLanguage, storeLanguage } from './i18n/translations';
import './components/ScannerPage.css';

// Lazy-load remedies — bundled in the app for offline 38-class fallback
import remedies from './data/remedies.json';

/**
 * Main App — Plant Doctor AI (Hybrid Multimodal Vision + Offline 38-Class Edge AI)
 */
export default function App({
  userKey,
  language: controlledLanguage,
  onLanguageChange,
  onBackToDashboard,
}) {
  const activeUserKey = userKey || getActiveUserKey();
  const [internalLanguage, setInternalLanguage] = useState(() => getStoredLanguage());
  const language = controlledLanguage || internalLanguage;

  const setLanguage = useCallback(
    (nextLang) => {
      storeLanguage(nextLang);
      if (onLanguageChange) {
        onLanguageChange(nextLang);
      } else {
        setInternalLanguage(nextLang);
      }
    },
    [onLanguageChange]
  );

  const [districtId, setDistrictId] = useState(() => getStoredDistrictId());
  const [districtModalOpen, setDistrictModalOpen] = useState(false);

  const [step, setStep] = useState('crop');
  const [selectedCrop, setSelectedCrop] = useState('auto');
  const [selectedPart, setSelectedPart] = useState('leaves');

  const viewfinderRef = useRef(null);
  const uploadTriggerRef = useRef(null);
  const captureSeqRef = useRef(0);
  const mountedRef = useRef(true);

  const [modelReady, setModelReady] = useState(false);
  const [modelLoading, setModelLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzingPreview, setAnalyzingPreview] = useState(null);
  const [liveStreamReady, setLiveStreamReady] = useState(false);
  const [qualityWarning, setQualityWarning] = useState(null);
  const [diagnosis, setDiagnosis] = useState(null);

  const appTitle = {
    en: 'Plant Doctor AI',
    kn: 'ಸಸ್ಯ ವೈದ್ಯ AI',
    hi: 'पौधा डॉक्टर AI',
  };

  const statusText = {
    en: {
      loading: 'Loading AI model…',
      ready: 'AI model ready — capture a leaf to begin',
      hybridReady: 'Hybrid Vision AI ready (1,000+ crops + offline fallback)',
      demoReady: 'Demo mode — capture a leaf to test the UI',
      analyzing: 'Analyzing leaf…',
      backDash: 'Back to Dashboard',
      scannerLabel: 'AI Leaf Scanner',
      steps: ['1. Select Crop', '2. Plant Part', '3. Scan Photo'],
      autoDetect: 'Auto-Detect',
      changeBtn: 'Change',
      blurryRejection: 'Photo appears too blurry or out of focus. Retake clearer leaf photo.',
      lowConfidenceRejection:
        'Could not clearly detect a supported leaf (< 60% confidence). Retake clearer leaf photo centered inside the oval.',
      qualityTitle: 'Image Quality Tip',
      qualityTip: 'Photo looks blurry/dark — retake in clearer light for higher accuracy.',
      qualityDarkTag: 'Low light detected',
      qualityBlurTag: 'Motion blur / soft focus',
      retakePhotoBtn: 'Retake Photo',
      retakeBtn: 'Retake',
      proceedAnywayBtn: 'Proceed Anyway',
    },
    kn: {
      loading: 'AI ಮಾಡೆಲ್ ಲೋಡ್ ಆಗುತ್ತಿದೆ…',
      ready: 'AI ಮಾಡೆಲ್ ಸಿದ್ಧ — ಪ್ರಾರಂಭಿಸಲು ಎಲೆ ತೆಗೆಯಿರಿ',
      hybridReady: 'ಹೈಬ್ರಿಡ್ Vision AI ಸಿದ್ಧ (1,000+ ಬೆಳೆಗಳು + ಆಫ್‌ಲೈನ್)',
      demoReady: 'ಡೆಮೋ ಮೋಡ್ — UI ಪರೀಕ್ಷಿಸಲು ಎಲೆ ತೆಗೆಯಿರಿ',
      analyzing: 'ಎಲೆ ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ…',
      backDash: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹಿಂತಿರುಗಿ',
      scannerLabel: 'AI ಎಲೆ ಸ್ಕ್ಯಾನರ್',
      steps: ['1. ಬೆಳೆ ಆಯ್ಕೆ', '2. ಸಸ್ಯ ಭಾಗ', '3. ಸ್ಕ್ಯಾನ್'],
      autoDetect: 'ಸ್ವಯಂ ಪತ್ತೆ',
      changeBtn: 'ಬದಲಿಸಿ',
      blurryRejection: 'ಫೋಟೋ ಮಸುಕಾಗಿದೆ. ದಯವಿಟ್ಟು ಸ್ಪಷ್ಟ ಎಲೆಯ ಫೋಟೋವನ್ನು ಮತ್ತೆ ತೆಗೆಯಿರಿ.',
      lowConfidenceRejection:
        'ಎಲೆ ಸ್ಪಷ್ಟವಾಗಿ ಪತ್ತೆಯಾಗಲಿಲ್ಲ (< 60% ವಿಶ್ವಾಸಾರ್ಹತೆ). ಅಂಡಾಕಾರದ ಒಳಗೆ ಸ್ಪಷ್ಟ ಎಲೆಯ ಫೋಟೋ ಮತ್ತೆ ತೆಗೆಯಿರಿ.',
      qualityTitle: 'ಫೋಟೋ ಗುಣಮಟ್ಟ ಸಲಹೆ',
      qualityTip:
        'ಫೋಟೋ ಮಸುಕಾಗಿ/ಕತ್ತಲೆಯಾಗಿ ಕಾಣುತ್ತಿದೆ — ಹೆಚ್ಚಿನ ನಿಖರತೆಗಾಗಿ ಸ್ಪಷ್ಟ ಬೆಳಕಿನಲ್ಲಿ ಮತ್ತೆ ಫೋಟೋ ತೆಗೆಯಿರಿ.',
      qualityDarkTag: 'ಕಡಿಮೆ ಬೆಳಕು ಪತ್ತೆಯಾಗಿದೆ',
      qualityBlurTag: 'ಫೋಟೋ ಮಸುಕಾಗಿದೆ',
      retakePhotoBtn: 'ಮತ್ತೆ ಫೋಟೋ ತೆಗೆಯಿರಿ',
      retakeBtn: 'ಮತ್ತೆ ತೆಗೆಯಿರಿ',
      proceedAnywayBtn: 'ಹಾಗೆಯೇ ಮುಂದುವರಿಯಿರಿ',
    },
    hi: {
      loading: 'AI मॉडल लोड हो रहा है…',
      ready: 'AI मॉडल तैयार — शुरू करने के लिए पत्ती कैप्चर करें',
      hybridReady: 'हाइब्रिड Vision AI तैयार (1,000+ फसलें + ऑफ़लाइन)',
      demoReady: 'डेमो मोड — UI परीक्षण के लिए पत्ती कैप्चर करें',
      analyzing: 'पत्ती का विश्लेषण हो रहा है…',
      backDash: 'डैशबोर्ड पर वापस',
      scannerLabel: 'AI पत्ती स्कैनर',
      steps: ['1. फसल चुनें', '2. पौधे का भाग', '3. स्कैन फोटो'],
      autoDetect: 'ऑटो-डिटेक्ट',
      changeBtn: 'बदलें',
      blurryRejection: 'फोटो धुंधली है। कृपया स्पष्ट पत्ती की फोटो फिर लें।',
      lowConfidenceRejection:
        'पत्ती की स्पष्ट पहचान नहीं हो सकी (< 60% विश्वसनीयता)। अंडाकार के बीच स्पष्ट पत्ती की फोटो फिर लें।',
      qualityTitle: 'फोटो गुणवत्ता सुझाव',
      qualityTip:
        'फोटो धुंधली/अंधेरी दिख रही है — बेहतर सटीकता के लिए साफ रोशनी में दोबारा फोटो लें।',
      qualityDarkTag: 'कम रोशनी पता चली',
      qualityBlurTag: 'धुंधला फोकस',
      retakePhotoBtn: 'दोबारा फोटो लें',
      retakeBtn: 'दोबारा लें',
      proceedAnywayBtn: 'फिर भी आगे बढ़ें',
    },
  };

  const st = statusText[language] || statusText.en;
  const activeDistrict = getDistrictById(districtId);
  const districtLabel = activeDistrict?.name?.[language] || activeDistrict?.name?.en || 'Kolar';

  const selectedCropLabel =
    selectedCrop === 'auto'
      ? st.autoDetect
      : SUPPORTED_CROPS.find((c) => c.id === selectedCrop)?.[language] || selectedCrop;
  const selectedPartObj = PLANT_PARTS.find((p) => p.id === selectedPart) || PLANT_PARTS[0];
  const selectedPartLabel = selectedPartObj.label[language] || selectedPartObj.label.en;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setModelLoading(true);
      const result = await initModel();
      if (!cancelled) {
        setModelReady(result.modelLoaded || result.demoMode);
        setModelLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      captureSeqRef.current += 1;
      viewfinderRef.current?.stopCamera?.();
    };
  }, []);

  // Hybrid AI Pipeline:
  // 1) Fast canvas brightness/sharpness check before API call
  // 2) Primary online Gemini Vision API (1024px high-res leaf crop, live location/weather context)
  // 3) Automatic fallback to 224x224 local 38-class MobileNetV2 TFLite model when offline/unavailable
  const runDiagnosisAnalysis = useCallback(
    async (dataUrl, qualityInfo = null) => {
      const reqId = ++captureSeqRef.current;
      viewfinderRef.current?.stopCamera?.();
      setLiveStreamReady(false);
      setQualityWarning(null);
      setAnalyzingPreview(qualityInfo?.previewUrl || dataUrl);
      setAnalyzing(true);
      setDiagnosis(null);
      stopSpeech();

      try {
        const cachedLive = getCachedLocationData();
        const livePlace =
          cachedLive?.places?.en?.fullLocation ||
          cachedLive?.places?.[language]?.fullLocation ||
          cachedLive?.places?.en?.subdivision ||
          null;

        let hasStoredDistrict = false;
        try {
          hasStoredDistrict = Boolean(window.localStorage.getItem(DISTRICT_STORAGE_KEY));
        } catch (_) {
          // Ignore storage error
        }

        const fallbackRegion =
          !livePlace && hasStoredDistrict && activeDistrict?.name?.en
            ? `${activeDistrict.name.en}${activeDistrict.region?.en ? ` (${activeDistrict.region.en})` : ''}`
            : null;

        const agroContext = {
          region: livePlace || fallbackRegion,
          temperatureC:
            typeof cachedLive?.weather?.tempC === 'number' ? cachedLive.weather.tempC : null,
          humidityPercent:
            typeof cachedLive?.weather?.humidity === 'number'
              ? cachedLive.weather.humidity
              : null,
        };

        // Attempt primary online Gemini Vision analysis using dedicated 1024px leaf crop
        const geminiStatus = isGeminiVisionConfigured();
        let fallbackDiagnostic = geminiStatus.available ? null : geminiStatus.reason;

        if (geminiStatus.available) {
          const geminiRes = await analyzeWithGeminiVision(dataUrl, {
            language,
            cropHint: selectedCrop,
            plantPart: selectedPart,
            leafCentroid: qualityInfo?.centroid || null,
            agroContext,
          });

          if (!mountedRef.current || captureSeqRef.current !== reqId) return;

          if (geminiRes.usedGemini) {
            const previewThumb = qualityInfo?.previewUrl || dataUrl;
            if (geminiRes.rejected) {
              setDiagnosis({
                source: 'gemini',
                engineModel: geminiRes.modelUsed,
                rejected: true,
                rejectionReason: geminiRes.rejectionReason,
                rejectionLocalized: geminiRes.rejectionLocalized,
                imageUrl: previewThumb,
                confidence: geminiRes.confidence || 0,
              });
              return;
            }

            let resolvedSeverityPercent = geminiRes.isHealthy
              ? 0
              : geminiRes.severityPercent || 0;
            if (!geminiRes.isHealthy && !resolvedSeverityPercent) {
              const fallbackSeverity = await analyzeSeverity(dataUrl);
              if (!mountedRef.current || captureSeqRef.current !== reqId) return;
              resolvedSeverityPercent = fallbackSeverity.severityPercent;
            }

            const geminiDiagnosis = {
              source: 'gemini',
              engineModel: geminiRes.modelUsed,
              fallbackDiagnostic: null,
              rejected: false,
              imageUrl: previewThumb,
              localized: geminiRes.localized,
              canonicalPathogenType: geminiRes.canonicalPathogenType,
              isHealthy: geminiRes.isHealthy,
              confidence: geminiRes.confidence,
              severityPercent: resolvedSeverityPercent,
              severityTier: geminiRes.severity,
              topPredictions: geminiRes.topPredictions || [],
              isLowConfidence: geminiRes.confidence < 65,
              backgroundInterference: geminiRes.confidence < 65,
              lowLeafCoverage: false,
              isDemoResult: false,
            };

            saveScanRecord(geminiDiagnosis, activeUserKey);
            setDiagnosis(geminiDiagnosis);
            return;
          }

          fallbackDiagnostic = geminiRes.fallbackDetail || geminiRes.fallbackReason || 'API error';
        }

        // Offline / API fallback: build 224x224 crops strictly for local 38-class TFLite model
        const severity = await analyzeSeverity(dataUrl);
        if (!mountedRef.current || captureSeqRef.current !== reqId) return;

        const prediction = await classifyLeaf(severity.ttaViews, {
          cropFilter: selectedCrop === 'auto' ? null : selectedCrop,
          plantPart: selectedPart,
        });
        if (!mountedRef.current || captureSeqRef.current !== reqId) return;

        const shouldRejectLocal =
          !prediction.isDemoResult &&
          (prediction.rejected ||
            severity.isBlurry ||
            (!severity.centroid?.detected && severity.lowLeafCoverage));

        if (shouldRejectLocal) {
          setDiagnosis({
            source: 'local',
            fallbackDiagnostic,
            rejected: true,
            rejectionReason: severity.isBlurry
              ? st.blurryRejection
              : st.lowConfidenceRejection,
            imageUrl: severity.previewUrl,
            confidence: prediction.confidence,
          });
          return;
        }

        const remedy = remedies[prediction.className] || null;
        const localDiagnosis = {
          source: 'local',
          fallbackDiagnostic,
          rejected: false,
          imageUrl: severity.previewUrl,
          className: prediction.className,
          confidence: prediction.confidence,
          isLowConfidence: prediction.isLowConfidence,
          backgroundInterference: prediction.backgroundInterference,
          lowLeafCoverage: severity.lowLeafCoverage,
          topPredictions: prediction.topPredictions || [],
          severityPercent: severity.severityPercent,
          severityTier: severity.severityTier,
          remedy,
          isDemoResult: prediction.isDemoResult,
        };

        saveScanRecord(localDiagnosis, activeUserKey);
        setDiagnosis(localDiagnosis);
      } catch (err) {
        if (!mountedRef.current || captureSeqRef.current !== reqId) return;
        console.error('Diagnosis failed:', err);
        setDiagnosis({
          source: 'local',
          fallbackDiagnostic: err?.message || 'Unexpected error',
          rejected: true,
          rejectionReason: st.lowConfidenceRejection,
          imageUrl: qualityInfo?.previewUrl || dataUrl,
          confidence: 0,
        });
      } finally {
        if (mountedRef.current && captureSeqRef.current === reqId) {
          setAnalyzing(false);
          setAnalyzingPreview(null);
        }
      }
    },
    [
      activeDistrict,
      activeUserKey,
      language,
      selectedCrop,
      selectedPart,
      st.blurryRejection,
      st.lowConfidenceRejection,
    ]
  );

  const handleCapture = useCallback(
    async (dataUrl) => {
      const reqId = ++captureSeqRef.current;
      viewfinderRef.current?.stopCamera?.();
      setLiveStreamReady(false);
      stopSpeech();
      try {
        const quality = await checkImageQuality(dataUrl);
        if (!mountedRef.current || captureSeqRef.current !== reqId) return;
        if (quality.needsRetakeWarning) {
          setQualityWarning({ dataUrl, quality });
          return;
        }
        await runDiagnosisAnalysis(dataUrl, quality);
      } catch (err) {
        if (!mountedRef.current || captureSeqRef.current !== reqId) return;
        console.warn('Pre-scan quality check skipped:', err);
        await runDiagnosisAnalysis(dataUrl, null);
      }
    },
    [runDiagnosisAnalysis]
  );

  const handleLiveCapture = useCallback(async () => {
    const capturedDataUrl = viewfinderRef.current?.captureFrame?.();
    if (!capturedDataUrl) return false;
    setLiveStreamReady(false);
    // Allow brief shutter flash & captured freeze preview to render before switching cards
    await new Promise((resolve) => setTimeout(resolve, 200));
    if (!mountedRef.current) return false;
    await handleCapture(capturedDataUrl);
    return true;
  }, [handleCapture]);

  const handleReset = useCallback(() => {
    captureSeqRef.current += 1;
    setAnalyzing(false);
    setAnalyzingPreview(null);
    setDiagnosis(null);
    setQualityWarning(null);
    setLiveStreamReady(false);
    setStep('scan');
    stopSpeech();
  }, []);

  const demoModeActive = isDemoMode();
  const hybridOnline = isGeminiVisionConfigured().available;

  const stepKeys = ['crop', 'part', 'scan'];

  return (
    <div className="scanner-page-shell">
      {/* ===== Full-Screen Sunlit Farmland Backdrop + Atmospheric Veil ===== */}
      <div className="scanner-backdrop-layer" aria-hidden="true">
        <div className="scanner-backdrop-img" />
        <div className="scanner-backdrop-veil" />
      </div>

      {/* ===== Frosted-Glass Top Navigation Header ===== */}
      <header className="scanner-glass-header sticky top-0 z-50 px-3.5 sm:px-5 pt-2 pb-2.5 sm:py-3">
        <div className="max-w-2xl mx-auto flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200/15 pb-1.5">
            {onBackToDashboard ? (
              <button
                type="button"
                onClick={() => {
                  captureSeqRef.current += 1;
                  viewfinderRef.current?.stopCamera?.();
                  setLiveStreamReady(false);
                  stopSpeech();
                  onBackToDashboard();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-100/90 hover:text-white transition-colors py-0.5 pr-2 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
              >
                <span aria-hidden="true">←</span>
                <span>{st.backDash}</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDistrictModalOpen(true)}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-300/35 text-[11px] font-semibold text-[#DCFCE7] transition-colors whitespace-nowrap"
              >
                <span aria-hidden="true">📍</span>
                <span>{districtLabel}</span>
              </button>
              <span className="hidden sm:inline text-[11px] font-semibold tracking-wide text-emerald-200/90">
                {st.scannerLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="scanner-logo-badge w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center p-1.5 flex-shrink-0">
                <img
                  src="/leaf-icon.svg"
                  alt="Plant Doctor AI logo"
                  className="w-full h-full object-contain drop-shadow-[0_0_8px_rgba(134,239,172,0.7)]"
                />
              </div>
              <h1 className="scanner-brand-title text-base sm:text-lg font-bold tracking-tight truncate">
                {appTitle[language] || appTitle.en}
              </h1>
            </div>

            <LanguageToggle language={language} onChange={setLanguage} />
          </div>
        </div>
      </header>

      {/* ===== Main Scanner Stage ===== */}
      <main className="relative z-10 flex-1 flex flex-col justify-center px-4 py-4 sm:py-6 w-full max-w-md mx-auto">
        {modelLoading && (
          <div className="scanner-state-card rounded-3xl flex flex-col items-center justify-center py-14 px-6 gap-4 text-center">
            <div className="w-12 h-12 border-4 border-emerald-400/25 border-t-[#4ADE80] rounded-full animate-spin" />
            <p className="scanner-state-text font-medium text-sm">{st.loading}</p>
          </div>
        )}

        {!modelLoading && !diagnosis && !analyzing && (
          <div className="w-full max-w-[400px] mx-auto flex flex-col items-center gap-3.5 sm:gap-4">
            <div className="flex justify-center w-full">
              <div
                role="status"
                className={`scanner-status-pill inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold text-center ${
                  demoModeActive && !hybridOnline ? 'scanner-status-pill--demo' : ''
                }`}
              >
                <span className="relative flex h-2 w-2 flex-shrink-0" aria-hidden="true">
                  <span
                    className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                      demoModeActive && !hybridOnline ? 'bg-amber-400' : 'bg-[#4ADE80]'
                    }`}
                  />
                  <span
                    className={`relative inline-flex rounded-full h-2 w-2 ${
                      demoModeActive && !hybridOnline
                        ? 'bg-amber-400'
                        : 'bg-[#22C55E] shadow-[0_0_8px_#4ADE80]'
                    }`}
                  />
                </span>
                <span>
                  {hybridOnline
                    ? st.hybridReady
                    : demoModeActive
                    ? st.demoReady
                    : st.ready}
                </span>
              </div>
            </div>

            {/* Guided 3-Step Indicator Bar */}
            <nav
              aria-label="Scanner steps"
              className="w-full grid grid-cols-3 gap-1.5 p-1 rounded-full bg-[rgba(11,23,20,0.72)] border border-emerald-400/25 backdrop-blur-md"
            >
              {stepKeys.map((key, idx) => {
                const isActive = step === key;
                const isPast = stepKeys.indexOf(step) > idx;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setQualityWarning(null);
                      setStep(key);
                    }}
                    className={`px-2 py-1.5 rounded-full text-[11px] font-semibold transition-all truncate ${
                      isActive
                        ? 'bg-[#16A34A] text-white shadow-[0_0_14px_rgba(22,163,74,0.5)]'
                        : isPast
                        ? 'text-emerald-200 hover:bg-white/10'
                        : 'text-emerald-100/65 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {st.steps[idx]}
                  </button>
                );
              })}
            </nav>

            {step === 'crop' && (
              <CropSearchList
                selectedCrop={selectedCrop}
                districtId={districtId}
                language={language}
                onSelectCrop={(cropId) => {
                  setSelectedCrop(cropId);
                  setStep('part');
                }}
                onSkipToScan={() => {
                  setSelectedCrop('auto');
                  setStep('scan');
                }}
              />
            )}

            {step === 'part' && (
              <PlantPartModel
                selectedPart={selectedPart}
                language={language}
                onSelectPart={setSelectedPart}
                onBack={() => setStep('crop')}
                onContinue={() => setStep('scan')}
              />
            )}

            {step === 'scan' && !qualityWarning && (
              <>
                <div className="w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-2xl bg-[rgba(11,23,20,0.72)] border border-emerald-400/25 backdrop-blur-md text-xs">
                  <div className="flex items-center gap-2 min-w-0 text-emerald-100">
                    <span className="font-bold text-[#86EFAC] truncate">{selectedCropLabel}</span>
                    <span className="text-emerald-300/50">•</span>
                    <span className="truncate">
                      {selectedPartObj.emoji} {selectedPartLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep('crop')}
                    className="text-[11px] font-bold text-[#4ADE80] hover:text-white whitespace-nowrap flex-shrink-0"
                  >
                    {st.changeBtn}
                  </button>
                </div>

                <FramingOverlay
                  ref={viewfinderRef}
                  language={language}
                  onStreamStatusChange={setLiveStreamReady}
                  onUploadFallback={() => uploadTriggerRef.current?.openUpload?.()}
                />
                <CameraCapture
                  onCapture={handleCapture}
                  onLiveCapture={handleLiveCapture}
                  isLiveStreamReady={liveStreamReady}
                  uploadTriggerRef={uploadTriggerRef}
                  language={language}
                />
              </>
            )}

            {step === 'scan' && qualityWarning && (
              <div
                role="alert"
                className="w-full scanner-state-card rounded-3xl p-4 sm:p-5 flex flex-col items-center gap-3.5 text-center border border-amber-400/40"
              >
                <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
                  <span aria-hidden="true">💡</span>
                  <span>{st.qualityTitle}</span>
                </div>

                {qualityWarning.quality?.previewUrl && (
                  <img
                    src={qualityWarning.quality.previewUrl}
                    alt="Captured leaf preview"
                    className="w-32 h-32 rounded-2xl object-cover border border-amber-300/35 shadow-md"
                  />
                )}

                <p className="text-xs sm:text-sm text-emerald-50 font-medium leading-relaxed">
                  {st.qualityTip}
                </p>

                <div className="flex flex-wrap justify-center gap-1.5">
                  {qualityWarning.quality?.isVeryDark && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/20 text-amber-200 border border-amber-400/30">
                      {st.qualityDarkTag}
                    </span>
                  )}
                  {qualityWarning.quality?.isHeavilyBlurred && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/20 text-amber-200 border border-amber-400/30">
                      {st.qualityBlurTag}
                    </span>
                  )}
                </div>

                <div className="w-full flex flex-col sm:flex-row gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setQualityWarning(null)}
                    className="scanner-primary-btn flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold"
                  >
                    {st.retakePhotoBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      runDiagnosisAnalysis(qualityWarning.dataUrl, qualityWarning.quality)
                    }
                    className="scanner-secondary-btn flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold"
                  >
                    {st.proceedAnywayBtn}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {analyzing && (
          <div className="scanner-state-card rounded-3xl flex flex-col items-center justify-center py-9 px-6 gap-4 text-center">
            {analyzingPreview ? (
              <div className="relative w-40 h-40 rounded-2xl overflow-hidden border border-emerald-400/45 shadow-lg">
                <img
                  src={analyzingPreview}
                  alt="Captured plant preview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                  <div className="w-12 h-12 border-4 border-emerald-400/25 border-t-[#4ADE80] rounded-full animate-spin" />
                </div>
              </div>
            ) : (
              <div className="relative flex items-center justify-center">
                <div className="w-16 h-16 border-4 border-emerald-400/25 border-t-[#4ADE80] rounded-full animate-spin" />
                <img
                  src="/leaf-icon.svg"
                  alt=""
                  aria-hidden="true"
                  className="absolute w-7 h-7 object-contain animate-pulse-soft drop-shadow-[0_0_8px_rgba(74,222,128,0.75)]"
                />
              </div>
            )}
            <p className="scanner-state-text font-semibold text-sm">{st.analyzing}</p>
            <button
              type="button"
              onClick={handleReset}
              className="scanner-secondary-btn px-4 py-2 rounded-xl text-xs font-semibold"
            >
              {st.retakeBtn}
            </button>
          </div>
        )}

        {diagnosis && !analyzing && (
          <DiagnosisCard
            source={diagnosis.source}
            engineModel={diagnosis.engineModel}
            fallbackDiagnostic={diagnosis.fallbackDiagnostic}
            rejected={diagnosis.rejected}
            rejectionReason={diagnosis.rejectionReason}
            rejectionLocalized={diagnosis.rejectionLocalized}
            imageUrl={diagnosis.imageUrl}
            className={diagnosis.className}
            localized={diagnosis.localized}
            canonicalPathogenType={diagnosis.canonicalPathogenType}
            cropName={diagnosis.cropName}
            diseaseName={diagnosis.diseaseName}
            pathogenType={diagnosis.pathogenType}
            symptoms={diagnosis.symptoms}
            organicTreatment={diagnosis.organicTreatment}
            chemicalTreatment={diagnosis.chemicalTreatment}
            preventionTips={diagnosis.preventionTips}
            alternatives={diagnosis.alternatives}
            confidence={diagnosis.confidence}
            isLowConfidence={diagnosis.isLowConfidence}
            backgroundInterference={diagnosis.backgroundInterference}
            lowLeafCoverage={diagnosis.lowLeafCoverage}
            topPredictions={diagnosis.topPredictions}
            severityPercent={diagnosis.severityPercent}
            severityTier={diagnosis.severityTier}
            remedy={diagnosis.remedy}
            language={language}
            isDemoResult={diagnosis.isDemoResult}
            onReset={handleReset}
          />
        )}
      </main>

      <footer className="scanner-footer relative z-10 py-2.5 px-4 text-center">
        <p className="scanner-footer-text text-xs font-medium">
          Plant Doctor AI • Hybrid + 100% Offline • v1.0.0
        </p>
      </footer>

      <DistrictModal
        isOpen={districtModalOpen}
        selectedDistrictId={districtId}
        language={language}
        onSelect={setDistrictId}
        onClose={() => setDistrictModalOpen(false)}
      />
    </div>
  );
}
