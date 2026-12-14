import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';

/**
 * Camera / file capture component.
 * Uses the live viewfinder video stream when active for "Take Photo",
 * and falls back to Capacitor Camera or <input type="file"> on gallery/upload or offline camera errors.
 * @param {{
 *   onCapture: (dataUrl: string) => void,
 *   onLiveCapture?: () => Promise<boolean> | boolean,
 *   isLiveStreamReady?: boolean,
 *   uploadTriggerRef?: React.MutableRefObject<any>,
 *   language: string
 * }} props
 */
export default function CameraCapture({
  onCapture,
  onLiveCapture,
  isLiveStreamReady = false,
  uploadTriggerRef,
  language,
}) {
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(false);

  const labels = {
    en: { camera: 'Take Photo', gallery: 'Pick from Gallery', or: 'or' },
    kn: { camera: 'ಫೋಟೋ ತೆಗೆಯಿರಿ', gallery: 'ಗ್ಯಾಲರಿಯಿಂದ ಆಯ್ಕೆ', or: 'ಅಥವಾ' },
    hi: { camera: 'फोटो लें', gallery: 'गैलरी से चुनें', or: 'या' },
  };

  const t = labels[language] || labels.en;

  const isCapacitorNative = () => {
    try {
      return Boolean(window?.Capacitor?.isNativePlatform?.());
    } catch (_) {
      return false;
    }
  };

  /**
   * Capture from live <video> viewfinder first when active; fall back to Capacitor/file picker.
   */
  const handleCameraCapture = async () => {
    if (loading) return;

    if (isLiveStreamReady && typeof onLiveCapture === 'function') {
      setLoading(true);
      try {
        const handled = await onLiveCapture();
        if (handled !== false) {
          setLoading(false);
          return;
        }
      } catch (err) {
        console.warn('Live capture failed, falling back to device picker:', err);
      }
      setLoading(false);
    }

    if (!isCapacitorNative()) {
      if (fileInputRef.current) {
        fileInputRef.current.setAttribute('capture', 'environment');
        fileInputRef.current.click();
      }
      return;
    }

    setLoading(true);
    try {
      const { Camera, CameraResultType, CameraSource } = await import('@capacitor/camera');
      const photo = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
        width: 1024,
        height: 1024,
        correctOrientation: true,
      });
      if (photo.dataUrl) {
        onCapture(photo.dataUrl);
      }
    } catch (err) {
      console.log('Capacitor Camera unavailable, using file input fallback.', err.message);
      if (fileInputRef.current) {
        fileInputRef.current.setAttribute('capture', 'environment');
        fileInputRef.current.click();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGalleryPick = async () => {
    if (loading) return;

    if (!isCapacitorNative()) {
      if (fileInputRef.current) {
        fileInputRef.current.removeAttribute('capture');
        fileInputRef.current.click();
      }
      return;
    }

    setLoading(true);
    try {
      const { Camera, CameraResultType, CameraSource } = await import('@capacitor/camera');
      const photo = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Photos,
        width: 1024,
        height: 1024,
        correctOrientation: true,
      });
      if (photo.dataUrl) {
        onCapture(photo.dataUrl);
      }
    } catch (err) {
      console.log('Capacitor Gallery unavailable, using file input fallback.', err.message);
      if (fileInputRef.current) {
        fileInputRef.current.removeAttribute('capture');
        fileInputRef.current.click();
      }
    } finally {
      setLoading(false);
    }
  };

  useImperativeHandle(
    uploadTriggerRef,
    () => ({
      openUpload: () => {
        handleGalleryPick();
      },
    })
  );

  useEffect(() => {
    return () => {
      setLoading(false);
    };
  }, []);

  /**
   * Handle file input change (fallback for browser testing).
   */
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    const reader = new FileReader();
    reader.onload = () => {
      onCapture(reader.result);
      setLoading(false);
    };
    reader.onerror = () => {
      console.error('Failed to read file');
      setLoading(false);
    };
    reader.readAsDataURL(file);
    // Reset input so the same file can be selected again
    e.target.value = '';
  };

  return (
    <div className="flex flex-col items-center gap-2.5 sm:gap-3 w-full">
      {/* Primary Camera button — vibrant botanical emerald gradient */}
      <button
        type="button"
        onClick={handleCameraCapture}
        disabled={loading}
        className="scanner-primary-btn w-full flex items-center justify-center gap-2.5 font-bold py-3.5 sm:py-4 px-6 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed text-base sm:text-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
      >
        {loading ? (
          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
        ) : (
          <svg className="h-6 w-6 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <circle cx="12" cy="13" r="3" />
          </svg>
        )}
        <span>{t.camera}</span>
      </button>

      {/* Subtle separator */}
      <div className="flex items-center gap-3 w-full px-4" aria-hidden="true">
        <span className="h-px flex-1 bg-emerald-100/25" />
        <span className="text-emerald-100/85 text-xs font-semibold tracking-wider uppercase drop-shadow-sm">
          {t.or}
        </span>
        <span className="h-px flex-1 bg-emerald-100/25" />
      </div>

      {/* Secondary Gallery button — frosted dark glass with crisp emerald outline */}
      <button
        type="button"
        onClick={handleGalleryPick}
        disabled={loading}
        className="scanner-secondary-btn w-full flex items-center justify-center gap-2 font-semibold py-3 px-6 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
      >
        <svg className="h-5 w-5 flex-shrink-0 text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <span>{t.gallery}</span>
      </button>

      {/* Hidden file input fallback */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        aria-hidden="true"
      />
    </div>
  );
}
