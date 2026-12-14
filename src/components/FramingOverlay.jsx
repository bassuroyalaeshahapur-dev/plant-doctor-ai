import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';

const UI_TEXT = {
  en: {
    tip: 'Center a single leaf inside the oval. Avoid direct sunlight glare.',
    starting: 'Starting live camera…',
    startBtn: 'Start Camera',
    autoplayHint: 'Tap below to activate your live camera feed.',
    switchCamera: 'Switch Camera',
    liveBadge: 'LIVE',
    uploadFallback: 'Upload Photo',
    retryCamera: 'Retry Camera',
    errors: {
      denied: 'Camera permission denied. Allow camera access or upload a leaf photo.',
      'in-use': 'Camera is currently in use by another app. Close it or upload a photo.',
      'not-found': 'No camera detected on this device. Upload a photo instead.',
      unsupported: 'Live camera is unavailable in this browser. Upload a leaf photo instead.',
      unknown: 'Could not start camera preview. Try again or upload a photo.',
    },
  },
  kn: {
    tip: 'ಒಂದೇ ಎಲೆಯನ್ನು ಅಂಡಾಕಾರದ ಒಳಗೆ ಇರಿಸಿ. ನೇರ ಸೂರ್ಯನ ಬೆಳಕನ್ನು ತಪ್ಪಿಸಿ.',
    starting: 'ಲೈವ್ ಕ್ಯಾಮೆರಾ ಪ್ರಾರಂಭವಾಗುತ್ತಿದೆ…',
    startBtn: 'ಕ್ಯಾಮೆರಾ ಪ್ರಾರಂಭಿಸಿ',
    autoplayHint: 'ಲೈವ್ ಕ್ಯಾಮೆರಾ ಪ್ರಾರಂಭಿಸಲು ಕೆಳಗೆ ಒತ್ತಿರಿ.',
    switchCamera: 'ಕ್ಯಾಮೆರಾ ಬದಲಿಸಿ',
    liveBadge: 'ಲೈವ್',
    uploadFallback: 'ಫೋಟೋ ಅಪ್‌ಲೋಡ್',
    retryCamera: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
    errors: {
      denied: 'ಕ್ಯಾಮೆರಾ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ಅನುಮತಿ ನೀಡಿ ಅಥವಾ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
      'in-use': 'ಕ್ಯಾಮೆರಾ ಬೇರೆ ಅಪ್ಲಿಕೇಶನ್‌ನಲ್ಲಿ ಬಳಕೆಯಲ್ಲಿದೆ. ಅದನ್ನು ಮುಚ್ಚಿ ಅಥವಾ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
      'not-found': 'ಈ ಸಾಧನದಲ್ಲಿ ಕ್ಯಾಮೆರಾ ಕಂಡುಬಂದಿಲ್ಲ. ಬದಲಿಗೆ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
      unsupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಲೈವ್ ಕ್ಯಾಮೆರಾ ಲಭ್ಯವಿಲ್ಲ. ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
      unknown: 'ಕ್ಯಾಮೆರಾ ಪ್ರಾರಂಭಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
    },
  },
  hi: {
    tip: 'एक पत्ती को अंडाकार के अंदर रखें। सीधी धूप से बचें।',
    starting: 'लाइव कैमरा शुरू हो रहा है…',
    startBtn: 'कैमरा शुरू करें',
    autoplayHint: 'लाइव कैमरा चालू करने के लिए नीचे टैप करें।',
    switchCamera: 'कैमरा बदलें',
    liveBadge: 'लाइव',
    uploadFallback: 'फ़ोटो अपलोड करें',
    retryCamera: 'फिर प्रयास करें',
    errors: {
      denied: 'कैमरा अनुमति अस्वीकार की गई। अनुमति दें या पत्ती की फ़ोटो अपलोड करें।',
      'in-use': 'कैमरा किसी अन्य ऐप में उपयोग हो रहा है। उसे बंद करें या फ़ोटो अपलोड करें।',
      'not-found': 'इस डिवाइस पर कोई कैमरा नहीं मिला। इसके बजाय फ़ोटो अपलोड करें।',
      unsupported: 'इस ब्राउज़र में लाइव कैमरा उपलब्ध नहीं है। फ़ोटो अपलोड करें।',
      unknown: 'लाइव कैमरा शुरू नहीं हो सका। पुनः प्रयास करें या फ़ोटो अपलोड करें।',
    },
  },
};

function stopStreamTracks(stream) {
  if (!stream) return;
  try {
    stream.getTracks().forEach((track) => {
      try {
        track.stop();
      } catch (_) {
        // Ignore track cleanup error
      }
    });
  } catch (_) {
    // Ignore stream cleanup error
  }
}

function classifyGetUserMediaError(err) {
  const name = err?.name || '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
    return 'denied';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'in-use';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'not-found';
  }
  return 'unknown';
}

/**
 * Interactive Live-Camera Leaf Viewfinder overlay.
 * Renders an HTML5 <video> stream behind glowing corner brackets, dashed leaf oval,
 * animated scan beam, and a front/rear camera toggle when multiple cameras exist.
 */
const FramingOverlay = forwardRef(function FramingOverlay(
  { language = 'en', onStreamStatusChange, onUploadFallback },
  ref
) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const mountedRef = useRef(true);
  const requestIdRef = useRef(0);
  const flashTimerRef = useRef(null);
  const videoDevicesRef = useRef([]);
  const activeDeviceIdRef = useRef(null);
  const onStatusChangeRef = useRef(onStreamStatusChange);
  const cameraStatusRef = useRef('starting');

  const [cameraStatus, setCameraStatus] = useState('starting'); // 'starting' | 'live' | 'autoplay-blocked' | 'captured' | 'error'
  const [errorKind, setErrorKind] = useState(null);
  const [facingMode, setFacingMode] = useState('environment');
  const [hasMultipleCameras, setHasMultipleCameras] = useState(false);
  const [frozenFrameUrl, setFrozenFrameUrl] = useState(null);
  const [flashActive, setFlashActive] = useState(false);

  const langText = UI_TEXT[language] || UI_TEXT.en;

  useEffect(() => {
    onStatusChangeRef.current = onStreamStatusChange;
  }, [onStreamStatusChange]);

  useEffect(() => {
    cameraStatusRef.current = cameraStatus;
  }, [cameraStatus]);

  const stopCamera = useCallback(() => {
    requestIdRef.current += 1;
    if (flashTimerRef.current) {
      clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
    if (streamRef.current) {
      stopStreamTracks(streamRef.current);
      streamRef.current = null;
    }
    if (videoRef.current) {
      try {
        videoRef.current.pause?.();
        videoRef.current.srcObject = null;
      } catch (_) {
        // Ignore element detach error
      }
    }
    onStatusChangeRef.current?.(false);
  }, []);

  const refreshCameraInventory = useCallback(async (activeStream) => {
    try {
      const currentTrack = activeStream?.getVideoTracks?.()[0];
      const settings = currentTrack?.getSettings?.() || {};
      if (settings.deviceId) {
        activeDeviceIdRef.current = settings.deviceId;
      }
      if (settings.facingMode === 'user' || settings.facingMode === 'environment') {
        setFacingMode(settings.facingMode);
      }

      if (navigator?.mediaDevices?.enumerateDevices) {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoInputs = devices.filter((d) => d.kind === 'videoinput');
        videoDevicesRef.current = videoInputs;
        if (mountedRef.current) {
          setHasMultipleCameras(videoInputs.length > 1);
        }
      }
    } catch (_) {
      // Enumeration optional
    }
  }, []);

  const startCamera = useCallback(
    async (targetFacing = 'environment', opts = {}) => {
      const reqId = ++requestIdRef.current;

      if (streamRef.current) {
        stopStreamTracks(streamRef.current);
        streamRef.current = null;
      }

      if (!mountedRef.current) return;
      setFrozenFrameUrl(null);
      setFlashActive(false);
      setErrorKind(null);
      setCameraStatus('starting');
      onStatusChangeRef.current?.(false);

      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        if (mountedRef.current && reqId === requestIdRef.current) {
          setErrorKind('unsupported');
          setCameraStatus('error');
        }
        return;
      }

      // Capacitor Android compatibility: check/request native camera permission before getUserMedia
      try {
        const { Capacitor } = await import('@capacitor/core');
        if (Capacitor?.isNativePlatform?.()) {
          const { Camera } = await import('@capacitor/camera');
          let perm = await Camera.checkPermissions();
          if (perm?.camera !== 'granted') {
            perm = await Camera.requestPermissions({ permissions: ['camera'] });
          }
          if (perm?.camera === 'denied') {
            if (mountedRef.current && reqId === requestIdRef.current) {
              setErrorKind('denied');
              setCameraStatus('error');
            }
            return;
          }
        }
      } catch (_) {
        // Proceed cleanly on web browsers without native Capacitor runtime
      }

      if (!mountedRef.current || reqId !== requestIdRef.current) return;

      let stream = null;
      try {
        const videoConstraint = opts.deviceId
          ? {
              deviceId: { exact: opts.deviceId },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            }
          : {
              facingMode: opts.exactFacing
                ? { exact: targetFacing }
                : { ideal: targetFacing },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            };

        stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraint,
          audio: false,
        });
      } catch (primaryErr) {
        const errType = classifyGetUserMediaError(primaryErr);
        if (errType === 'denied' || errType === 'in-use') {
          if (mountedRef.current && reqId === requestIdRef.current) {
            setErrorKind(errType);
            setCameraStatus('error');
          }
          return;
        }

        // If exact flip or rear facingMode failed, try next physical camera (if switching webcams) or generic { video: true }
        try {
          const fallbackConstraints = opts.fallbackDeviceId
            ? {
                video: {
                  deviceId: { exact: opts.fallbackDeviceId },
                  width: { ideal: 1280 },
                  height: { ideal: 720 },
                },
                audio: false,
              }
            : { video: true, audio: false };

          stream = await navigator.mediaDevices.getUserMedia(fallbackConstraints);
        } catch (fallbackErr) {
          if (opts.fallbackDeviceId) {
            try {
              stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
            } catch (finalErr) {
              if (mountedRef.current && reqId === requestIdRef.current) {
                setErrorKind(classifyGetUserMediaError(finalErr));
                setCameraStatus('error');
              }
              return;
            }
          } else {
            if (mountedRef.current && reqId === requestIdRef.current) {
              setErrorKind(classifyGetUserMediaError(fallbackErr));
              setCameraStatus('error');
            }
            return;
          }
        }
      }

      // Guard against StrictMode double-mount or navigation unmount during async getUserMedia
      if (!mountedRef.current || reqId !== requestIdRef.current) {
        stopStreamTracks(stream);
        return;
      }

      streamRef.current = stream;
      setFacingMode(targetFacing);
      refreshCameraInventory(stream);

      const videoEl = videoRef.current;
      if (!videoEl) {
        stopStreamTracks(stream);
        streamRef.current = null;
        return;
      }

      videoEl.srcObject = stream;
      try {
        await videoEl.play();
        if (!mountedRef.current || reqId !== requestIdRef.current) {
          stopStreamTracks(stream);
          return;
        }
        setCameraStatus('live');
        onStatusChangeRef.current?.(true);
      } catch (playErr) {
        if (!mountedRef.current || reqId !== requestIdRef.current) {
          stopStreamTracks(stream);
          return;
        }
        if (playErr?.name === 'NotAllowedError') {
          setCameraStatus('autoplay-blocked');
          onStatusChangeRef.current?.(false);
        } else {
          setCameraStatus('live');
          onStatusChangeRef.current?.(true);
        }
      }
    },
    [refreshCameraInventory]
  );

  const handleManualPlay = useCallback(async () => {
    const videoEl = videoRef.current;
    if (streamRef.current && videoEl) {
      try {
        videoEl.srcObject = streamRef.current;
        await videoEl.play();
        setCameraStatus('live');
        onStatusChangeRef.current?.(true);
        return;
      } catch (_) {
        // Fall through to restarting stream
      }
    }
    startCamera(facingMode);
  }, [facingMode, startCamera]);

  const handleFlipCamera = useCallback(() => {
    const nextFacing = facingMode === 'environment' ? 'user' : 'environment';
    const devices = videoDevicesRef.current || [];
    const currentIdx = devices.findIndex((d) => d.deviceId && d.deviceId === activeDeviceIdRef.current);
    const otherDevice =
      devices.length > 1
        ? devices[(currentIdx >= 0 ? currentIdx + 1 : 0) % devices.length]
        : null;

    startCamera(nextFacing, {
      exactFacing: true,
      fallbackDeviceId: otherDevice?.deviceId,
    });
  }, [facingMode, startCamera]);

  useEffect(() => {
    mountedRef.current = true;
    startCamera('environment');

    const handlePageHide = () => {
      stopCamera();
    };
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      mountedRef.current = false;
      window.removeEventListener('pagehide', handlePageHide);
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  useImperativeHandle(
    ref,
    () => ({
      isLive: () => {
        const v = videoRef.current;
        return Boolean(
          cameraStatusRef.current === 'live' && v && v.readyState >= 2 && v.videoWidth > 0
        );
      },
      captureFrame: () => {
        const videoEl = videoRef.current;
        if (
          !videoEl ||
          cameraStatusRef.current !== 'live' ||
          !videoEl.videoWidth ||
          !videoEl.videoHeight
        ) {
          return null;
        }

        const canvas = document.createElement('canvas');
        canvas.width = videoEl.videoWidth;
        canvas.height = videoEl.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.90);

        // Shutter flash + freeze captured frame while turning off camera LED immediately
        setFrozenFrameUrl(dataUrl);
        setFlashActive(true);
        if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
        flashTimerRef.current = setTimeout(() => {
          if (mountedRef.current) setFlashActive(false);
        }, 180);

        stopCamera();
        setCameraStatus('captured');
        return dataUrl;
      },
      stopCamera,
      resumeCamera: () => startCamera(facingMode),
    }),
    [facingMode, startCamera, stopCamera]
  );

  const isStreaming = cameraStatus === 'live' && !frozenFrameUrl;

  return (
    <div className="scanner-viewfinder-card relative w-full aspect-square rounded-3xl overflow-hidden select-none">
      {/* Live HTML5 camera video stream behind overlays */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`absolute inset-0 w-full h-full object-cover z-0 transition-opacity duration-200 ${
          isStreaming ? 'opacity-100' : 'opacity-0 pointer-events-none'
        } ${facingMode === 'user' ? '-scale-x-100' : ''}`}
      />

      {/* Frozen captured frame preview immediately following shutter */}
      {frozenFrameUrl && (
        <img
          src={frozenFrameUrl}
          alt="Captured frame preview"
          className={`absolute inset-0 w-full h-full object-cover z-[5] ${
            facingMode === 'user' ? '-scale-x-100' : ''
          }`}
        />
      )}

      {/* Brief white shutter flash overlay */}
      {flashActive && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-white/85 pointer-events-none z-40 transition-opacity duration-150"
        />
      )}

      {/* Subtle holographic micro-grid inside glass viewfinder */}
      <div
        className={`scanner-viewfinder-grid absolute inset-0 pointer-events-none z-10 ${
          isStreaming ? 'opacity-50' : 'opacity-100'
        }`}
        aria-hidden="true"
      />

      {/* 4 bright neon-green L-shaped corner framing brackets */}
      <svg
        className="scanner-corner-brackets absolute inset-0 w-full h-full pointer-events-none z-20"
        viewBox="0 0 320 320"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bracketGlowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4ADE80" />
            <stop offset="100%" stopColor="#22C55E" />
          </linearGradient>
        </defs>
        <path
          d="M20,62 L20,28 Q20,20 28,20 L62,20"
          stroke="url(#bracketGlowGrad)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M258,20 L292,20 Q300,20 300,28 L300,62"
          stroke="url(#bracketGlowGrad)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M20,258 L20,292 Q20,300 28,300 L62,300"
          stroke="url(#bracketGlowGrad)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M258,300 L292,300 Q300,300 300,292 L300,258"
          stroke="url(#bracketGlowGrad)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Top-left subtle LIVE indicator pill when actively streaming */}
      {isStreaming && (
        <div className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4 z-30 pointer-events-none">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[rgba(11,23,20,0.68)] border border-emerald-400/35 backdrop-blur-md text-[10px] font-bold tracking-wider text-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80] animate-pulse" />
            {langText.liveBadge}
          </span>
        </div>
      )}

      {/* Top-center leaf icon inside soft glowing translucent emerald circle */}
      <div className="absolute top-3.5 sm:top-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
        <div className="scanner-emblem-circle w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center p-2">
          <img
            src="/leaf-icon.svg"
            alt=""
            aria-hidden="true"
            className="w-full h-full object-contain drop-shadow-[0_0_8px_rgba(74,222,128,0.65)]"
          />
        </div>
      </div>

      {/* Top-right frosted-glass Front / Back camera switch button when multiple cameras exist */}
      {hasMultipleCameras && isStreaming && (
        <button
          type="button"
          onClick={handleFlipCamera}
          title={langText.switchCamera}
          aria-label={langText.switchCamera}
          className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[rgba(11,23,20,0.68)] hover:bg-[rgba(16,42,30,0.88)] border border-emerald-400/40 backdrop-blur-md text-emerald-100 hover:text-white flex items-center justify-center shadow-lg transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        >
          <svg
            className="w-4 h-4 sm:w-5 sm:h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 7h3l2-2h6l2 2h3a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V9a2 2 0 012-2z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 13a3 3 0 015.12-2.12M15 11v-2m0 2h-2M15 13a3 3 0 01-5.12 2.12M9 15v2m0-2h2"
            />
          </svg>
        </button>
      )}

      {/* Centered dashed leaf-guide oval + animated AI scan beam */}
      {cameraStatus !== 'error' && (
        <div className="absolute inset-0 flex items-center justify-center pt-10 pb-14 px-8 pointer-events-none z-20">
          <div className="scanner-oval-guide relative w-[58%] h-[80%] max-w-[205px] max-h-[240px] rounded-full flex items-center justify-center">
            <svg
              className="w-8 h-8 text-emerald-300/25 pointer-events-none"
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
            >
              <path d="M16 4v7M16 21v7M4 16h7M21 16h7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              <circle cx="16" cy="16" r="2.2" stroke="currentColor" strokeWidth="1.2" />
            </svg>

            <div className="scanner-beam-track" aria-hidden="true">
              <div className="scanner-beam-arm" />
            </div>
          </div>
        </div>
      )}

      {/* Camera Starting state overlay */}
      {cameraStatus === 'starting' && (
        <div className="absolute inset-0 z-[25] flex items-center justify-center pointer-events-none">
          <div className="scanner-caption-pill rounded-2xl px-4 py-2 flex items-center gap-2">
            <span className="w-3.5 h-3.5 border-2 border-emerald-400/30 border-t-[#4ADE80] rounded-full animate-spin" />
            <span className="text-xs font-semibold text-emerald-100">{langText.starting}</span>
          </div>
        </div>
      )}

      {/* Autoplay-blocked Start Camera button */}
      {cameraStatus === 'autoplay-blocked' && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center p-6 text-center bg-black/35 backdrop-blur-[2px]">
          <p className="text-xs text-emerald-100 font-medium mb-3 max-w-[220px]">
            {langText.autoplayHint}
          </p>
          <button
            type="button"
            onClick={handleManualStart}
            className="scanner-primary-btn px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            <span>{langText.startBtn}</span>
          </button>
        </div>
      )}

      {/* Camera Error / Denied / Missing-Camera Fallback inside viewfinder */}
      {cameraStatus === 'error' && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center p-6 sm:p-8 text-center">
          <div className="scanner-caption-pill rounded-2xl p-4 sm:p-5 max-w-[280px] flex flex-col items-center gap-3 border border-amber-400/35">
            <div className="w-10 h-10 rounded-full bg-amber-500/15 border border-amber-400/35 flex items-center justify-center text-amber-300">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
            </div>
            <p className="text-xs sm:text-[13px] font-medium text-emerald-50 leading-relaxed">
              {langText.errors[errorKind] || langText.errors.unknown}
            </p>
            <div className="w-full flex flex-col gap-2 pt-0.5">
              {onUploadFallback && (
                <button
                  type="button"
                  onClick={onUploadFallback}
                  className="scanner-primary-btn w-full py-2 px-4 rounded-xl text-xs font-bold"
                >
                  {langText.uploadFallback}
                </button>
              )}
              <button
                type="button"
                onClick={() => startCamera(facingMode)}
                className="scanner-secondary-btn w-full py-2 px-4 rounded-xl text-xs font-semibold"
              >
                {langText.retryCamera}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom interior translucent dark pill helper caption bar */}
      {cameraStatus !== 'error' && (
        <div className="absolute bottom-3 sm:bottom-4 left-3 right-3 sm:left-4 sm:right-4 z-20 flex justify-center pointer-events-none">
          <div className="scanner-caption-pill rounded-2xl px-3.5 py-2 max-w-full">
            <p className="scanner-caption-text text-center text-[11px] sm:text-xs font-medium">
              {langText.tip}
            </p>
          </div>
        </div>
      )}
    </div>
  );
});

export default FramingOverlay;
