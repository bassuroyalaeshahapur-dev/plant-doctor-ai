import React, { useState, useMemo } from 'react';
import DISTRICTS from '../data/districts.json';

export const DISTRICT_STORAGE_KEY = 'plant_doctor_district';

export function getStoredDistrictId() {
  try {
    const saved = window.localStorage.getItem(DISTRICT_STORAGE_KEY);
    if (saved && DISTRICTS.some((d) => d.id === saved)) {
      return saved;
    }
  } catch (_) {
    // Ignore storage errors
  }
  return DISTRICTS[0].id;
}

export function storeDistrictId(districtId) {
  try {
    window.localStorage.setItem(DISTRICT_STORAGE_KEY, districtId);
  } catch (_) {
    // Ignore storage errors
  }
}

export function getDistrictById(id) {
  return DISTRICTS.find((d) => d.id === id) || DISTRICTS[0];
}

const CROP_LABELS = {
  Tomato: { en: 'Tomato', kn: 'ಟೊಮೆಟೊ', hi: 'टमाटर' },
  Potato: { en: 'Potato', kn: 'ಆಲೂಗಡ್ಡೆ', hi: 'आलू' },
  'Bell Pepper': { en: 'Bell Pepper', kn: 'ದೊಡ್ಡಮೆಣಸು', hi: 'शिमला मिर्च' },
  Grape: { en: 'Grape', kn: 'ದ್ರಾಕ್ಷಿ', hi: 'अंगूर' },
  Corn: { en: 'Corn', kn: 'ಜೋಳ', hi: 'मक्का' },
  Squash: { en: 'Squash', kn: 'ಕುಂಬಳ', hi: 'कद्दू' },
  Orange: { en: 'Orange', kn: 'ಕಿತ್ತಳೆ', hi: 'संतरा' },
  Soybean: { en: 'Soybean', kn: 'ಸೋಯಾಬೀನ್', hi: 'सोयाबीन' },
  Strawberry: { en: 'Strawberry', kn: 'ಸ್ಟ್ರಾಬೆರಿ', hi: 'स्ट्रॉबेरी' },
};

/**
 * Frosted-glass modal for choosing the farmer's district (saved in localStorage).
 */
export default function DistrictModal({
  isOpen,
  selectedDistrictId,
  language = 'en',
  onSelect,
  onClose,
}) {
  const [query, setQuery] = useState('');

  const lang = language || 'en';
  const ui = {
    en: {
      title: 'Select Farming District',
      subtitle: 'Tailors native crop recommendations for your region',
      searchPlaceholder: 'Search district (e.g., Kolar, Hassan, ಮೈಸೂರು)…',
      noResults: 'No districts match your search.',
      nativeLabel: 'Native crops',
      closeAria: 'Close district selector',
    },
    kn: {
      title: 'ಕೃಷಿ ಜಿಲ್ಲೆ ಆಯ್ಕೆಮಾಡಿ',
      subtitle: 'ನಿಮ್ಮ ಪ್ರದೇಶದ ಪ್ರಮುಖ ಬೆಳೆ ಸಲಹೆಗಳನ್ನು ತೋರಿಸುತ್ತದೆ',
      searchPlaceholder: 'ಜಿಲ್ಲೆ ಹುಡುಕಿ (ಉದಾ: Kolar, ಕೋಲಾರ, ಹಾಸನ)…',
      noResults: 'ಹೊಂದುವ ಜಿಲ್ಲೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ.',
      nativeLabel: 'ಪ್ರಮುಖ ಬೆಳೆಗಳು',
      closeAria: 'ಜಿಲ್ಲೆ ಆಯ್ಕೆ ಮುಚ್ಚಿ',
    },
    hi: {
      title: 'अपना कृषि जिला चुनें',
      subtitle: 'आपके क्षेत्र की प्रमुख फसलों के सुझाव दिखाता है',
      searchPlaceholder: 'जिला खोजें (जैसे: Kolar, कोलार, मण्ड्या)…',
      noResults: 'कोई मिलता-जुलता जिला नहीं मिला।',
      nativeLabel: 'प्रमुख फसलें',
      closeAria: 'जिला चयन बंद करें',
    },
  };

  const t = ui[lang] || ui.en;

  const filteredDistricts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DISTRICTS;
    return DISTRICTS.filter(
      (d) =>
        d.name.en.toLowerCase().includes(q) ||
        d.name.kn.toLowerCase().includes(q) ||
        d.name.hi.toLowerCase().includes(q) ||
        d.region.en.toLowerCase().includes(q)
    );
  }, [query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.title}
        className="scanner-viewfinder-card w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-emerald-300/20 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="scanner-state-title text-base sm:text-lg font-bold leading-snug">
              {t.title}
            </h2>
            <p className="scanner-state-text text-xs opacity-85 mt-0.5">
              {t.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeAria}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors flex-shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Search Input */}
        <div className="p-4 pb-2">
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-emerald-300/75">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/45 border border-emerald-400/30 text-sm text-white placeholder:text-emerald-100/45 focus:outline-none focus:border-[#4ADE80]"
            />
          </div>
        </div>

        {/* District List */}
        <div className="p-4 pt-2 space-y-2 max-h-[60vh] overflow-y-auto">
          {filteredDistricts.length === 0 ? (
            <p className="scanner-state-text text-center text-xs py-6 opacity-80">
              {t.noResults}
            </p>
          ) : (
            filteredDistricts.map((district) => {
              const isSelected = district.id === selectedDistrictId;
              return (
                <button
                  key={district.id}
                  type="button"
                  onClick={() => {
                    storeDistrictId(district.id);
                    onSelect(district.id);
                    onClose();
                  }}
                  className={`w-full text-left rounded-2xl p-3.5 border transition-all ${
                    isSelected
                      ? 'bg-emerald-500/20 border-[#4ADE80] shadow-[0_0_18px_rgba(74,222,128,0.22)]'
                      : 'bg-black/30 border-emerald-300/15 hover:bg-emerald-950/50 hover:border-emerald-400/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-white leading-snug">
                        {district.name[lang] || district.name.en}
                      </div>
                      <div className="text-[11px] text-emerald-200/75 mt-0.5">
                        {district.region[lang] || district.region.en}
                      </div>
                    </div>
                    {isSelected && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#16A34A] text-white">
                        ✓
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                    <span className="text-[10px] text-emerald-200/65">{t.nativeLabel}:</span>
                    {district.nativeCrops.map((cropKey) => (
                      <span
                        key={cropKey}
                        className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/10 text-emerald-100 border border-white/10"
                      >
                        {CROP_LABELS[cropKey]?.[lang] || cropKey}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
