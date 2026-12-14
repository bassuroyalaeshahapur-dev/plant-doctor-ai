import React, { useState, useMemo } from 'react';
import { getDistrictById } from './DistrictModal';

export const SUPPORTED_CROPS = [
  { id: 'Tomato', icon: '🍅', en: 'Tomato', kn: 'ಟೊಮೆಟೊ', hi: 'टमाटर', aliases: 'tamatar' },
  { id: 'Potato', icon: '🥔', en: 'Potato', kn: 'ಆಲೂಗಡ್ಡೆ', hi: 'आलू', aliases: 'aloo alugadde' },
  { id: 'Corn', icon: '🌽', en: 'Corn (Maize)', kn: 'ಜೋಳ', hi: 'मक्का', aliases: 'maize jola makka' },
  { id: 'Bell Pepper', icon: '🫑', en: 'Bell Pepper', kn: 'ದೊಡ್ಡಮೆಣಸು', hi: 'शिमला मिर्च', aliases: 'capsicum mirch shimla' },
  { id: 'Grape', icon: '🍇', en: 'Grape', kn: 'ದ್ರಾಕ್ಷಿ', hi: 'अंगूर', aliases: 'drakshi angoor' },
  { id: 'Apple', icon: '🍎', en: 'Apple', kn: 'ಸೇಬು', hi: 'सेब', aliases: 'sebu seb' },
  { id: 'Squash', icon: '🎃', en: 'Squash', kn: 'ಕುಂಬಳಕಾಯಿ', hi: 'कद्दू', aliases: 'pumpkin kumbala kaddu ಕುಂಬಳ' },
  { id: 'Orange', icon: '🍊', en: 'Orange', kn: 'ಕಿತ್ತಳೆ', hi: 'संतरा', aliases: 'kittale santra' },
  { id: 'Peach', icon: '🍑', en: 'Peach', kn: 'ಪೀಚ್', hi: 'आड़ू', aliases: 'aadu' },
  { id: 'Cherry', icon: '🍒', en: 'Cherry', kn: 'ಚೆರ್ರಿ', hi: 'चेरी', aliases: 'cherry' },
  { id: 'Strawberry', icon: '🍓', en: 'Strawberry', kn: 'ಸ್ಟ್ರಾಬೆರಿ', hi: 'स्ट्रॉबेरी', aliases: 'strawberry' },
  { id: 'Blueberry', icon: '🫐', en: 'Blueberry', kn: 'ಬ್ಲೂಬೆರಿ', hi: 'ब्लूबेरी', aliases: 'blueberry' },
  { id: 'Raspberry', icon: '🍓', en: 'Raspberry', kn: 'ರಾಸ್ಪ್‌ಬೆರಿ', hi: 'रसभरी', aliases: 'raspberry' },
  { id: 'Soybean', icon: '🫘', en: 'Soybean', kn: 'ಸೋಯಾಬೀನ್', hi: 'सोयाबीन', aliases: 'soybean soya' },
];

/**
 * Bilingual/trilingual crop selector with Auto-Detect and District-recommended native crops.
 */
export default function CropSearchList({
  selectedCrop,
  districtId,
  language = 'en',
  onSelectCrop,
  onSkipToScan,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const lang = language || 'en';
  const district = getDistrictById(districtId);
  const districtName = district?.name?.[lang] || district?.name?.en || '';

  const ui = {
    en: {
      heading: 'Select Your Crop',
      subheading: 'Constraining AI to your crop prevents soil or background misreads',
      searchPlaceholder: 'Search in English, ಕನ್ನಡ (ಕುಂಬಳ), or हिंदी (कद्दू)…',
      autoTitle: 'Auto-Detect (✨)',
      autoSubtitle: 'Let AI check all 38 diseases across 14 crops automatically',
      recommendedHeader: `Recommended Native Crops for ${districtName}`,
      allHeader: 'All Supported Crops (14)',
      skipBtn: 'Skip to Camera →',
      noMatch: 'No matching crops found. Try Auto-Detect above.',
    },
    kn: {
      heading: 'ನಿಮ್ಮ ಬೆಳೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
      subheading: 'ಬೆಳೆ ಆಯ್ಕೆಯಿಂದ ಮಣ್ಣು ಅಥವಾ ಹಿನ್ನೆಲೆ ಗೊಂದಲ ತಪ್ಪಿಸಿ ನಿಖರ ಫಲಿತಾಂಶ ಪಡೆಯಿರಿ',
      searchPlaceholder: 'English, ಕನ್ನಡ (ಕುಂಬಳ), ಅಥವಾ हिंदी (कद्दू) ನಲ್ಲಿ ಹುಡುಕಿ…',
      autoTitle: 'ಸ್ವಯಂ ಪತ್ತೆ — Auto-Detect (✨)',
      autoSubtitle: 'ಎಲ್ಲಾ 14 ಬೆಳೆಗಳ 38 ರೋಗಗಳಲ್ಲಿ AI ತಾನಾಗಿಯೇ ಗುರುತಿಸಲಿ',
      recommendedHeader: `${districtName} ಜಿಲ್ಲೆಯ ಪ್ರಮುಖ ಬೆಳೆಗಳು`,
      allHeader: 'ಎಲ್ಲಾ ಬೆಳೆಗಳು (14)',
      skipBtn: 'ನೇರ ಕ್ಯಾಮೆರಾಕ್ಕೆ ಹೋಗಿ →',
      noMatch: 'ಹೊಂದುವ ಬೆಳೆ ಸಿಗಲಿಲ್ಲ. ಮೇಲಿನ Auto-Detect ಬಳಸಿ.',
    },
    hi: {
      heading: 'अपनी फसल चुनें',
      subheading: 'फसल चुनने से मिट्टी या बैकग्राउंड से होने वाली गलत पहचान रुकती है',
      searchPlaceholder: 'English, ಕನ್ನಡ (ಕುಂಬಳ), या हिंदी (कद्दू) में खोजें…',
      autoTitle: 'ऑटो-डिटेक्ट — Auto-Detect (✨)',
      autoSubtitle: 'AI को सभी 14 फसलों के 38 रोगों में अपने आप पहचानने दें',
      recommendedHeader: `${districtName} की प्रमुख स्थानीय फसलें`,
      allHeader: 'सभी समर्थित फसलें (14)',
      skipBtn: 'सीधे कैमरे पर जाएं →',
      noMatch: 'कोई फसल नहीं मिली। ऊपर Auto-Detect चुनें।',
    },
  };

  const t = ui[lang] || ui.en;

  const filteredCrops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SUPPORTED_CROPS;
    return SUPPORTED_CROPS.filter(
      (c) =>
        c.id.toLowerCase().includes(q) ||
        c.en.toLowerCase().includes(q) ||
        c.kn.toLowerCase().includes(q) ||
        c.hi.toLowerCase().includes(q) ||
        c.aliases.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const nativeSet = new Set(district?.nativeCrops || []);
  const recommendedCrops = filteredCrops.filter((c) => nativeSet.has(c.id));
  const remainingCrops = filteredCrops.filter((c) => !nativeSet.has(c.id));

  return (
    <div className="scanner-viewfinder-card rounded-3xl p-4 sm:p-5 space-y-4 w-full">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="scanner-state-title text-base sm:text-lg font-bold leading-snug">
            {t.heading}
          </h2>
          <p className="scanner-state-text text-[11px] sm:text-xs opacity-85 mt-0.5 leading-snug">
            {t.subheading}
          </p>
        </div>
        {onSkipToScan && (
          <button
            type="button"
            onClick={onSkipToScan}
            className="text-[11px] font-bold text-[#4ADE80] hover:text-white whitespace-nowrap flex-shrink-0 pt-0.5 transition-colors"
          >
            {t.skipBtn}
          </button>
        )}
      </div>

      {/* Multilingual Search Bar */}
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-emerald-300/75">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
        </span>
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t.searchPlaceholder}
          aria-label={t.searchPlaceholder}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/45 border border-emerald-400/30 text-xs sm:text-sm text-white placeholder:text-emerald-100/45 focus:outline-none focus:border-[#4ADE80]"
        />
      </div>

      {/* Auto-Detect Prominent Option */}
      <button
        type="button"
        onClick={() => onSelectCrop('auto')}
        className={`w-full text-left rounded-2xl p-3 border transition-all flex items-center justify-between gap-3 ${
          selectedCrop === 'auto'
            ? 'bg-emerald-500/20 border-[#4ADE80] shadow-[0_0_18px_rgba(74,222,128,0.22)]'
            : 'bg-black/35 border-emerald-400/25 hover:bg-emerald-950/50 hover:border-emerald-400/50'
        }`}
      >
        <div className="min-w-0">
          <div className="text-xs sm:text-sm font-bold text-[#86EFAC]">
            {t.autoTitle}
          </div>
          <div className="text-[11px] text-emerald-100/75 mt-0.5 leading-snug">
            {t.autoSubtitle}
          </div>
        </div>
        <span className="text-emerald-300 text-sm font-bold flex-shrink-0">→</span>
      </button>

      {/* Recommended Native Crops for Selected District */}
      {recommendedCrops.length > 0 && (
        <div className="space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300/90">
            {t.recommendedHeader}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {recommendedCrops.map((crop) => {
              const isSelected = selectedCrop === crop.id;
              return (
                <button
                  key={crop.id}
                  type="button"
                  onClick={() => onSelectCrop(crop.id)}
                  className={`text-left rounded-xl px-3 py-2.5 border transition-all flex items-center gap-2.5 ${
                    isSelected
                      ? 'bg-[#16A34A]/35 border-[#4ADE80] shadow-[0_0_14px_rgba(74,222,128,0.25)]'
                      : 'bg-black/35 border-emerald-400/20 hover:bg-emerald-950/50 hover:border-emerald-400/45'
                  }`}
                >
                  <span className="text-lg flex-shrink-0" aria-hidden="true">
                    {crop.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white leading-snug truncate">
                      {crop[lang] || crop.en}
                    </div>
                    {lang !== 'en' && (
                      <div className="text-[10px] text-emerald-200/70 truncate">
                        {crop.en}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* All Supported Crops */}
      {remainingCrops.length > 0 && (
        <div className="space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-100/65">
            {t.allHeader}
          </div>
          <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
            {remainingCrops.map((crop) => {
              const isSelected = selectedCrop === crop.id;
              return (
                <button
                  key={crop.id}
                  type="button"
                  onClick={() => onSelectCrop(crop.id)}
                  className={`text-left rounded-xl px-3 py-2 border transition-all flex items-center gap-2 ${
                    isSelected
                      ? 'bg-[#16A34A]/35 border-[#4ADE80]'
                      : 'bg-black/25 border-white/10 hover:bg-emerald-950/45 hover:border-emerald-400/35'
                  }`}
                >
                  <span className="text-base flex-shrink-0" aria-hidden="true">
                    {crop.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white leading-snug truncate">
                      {crop[lang] || crop.en}
                    </div>
                    {lang !== 'en' && (
                      <div className="text-[10px] text-emerald-200/65 truncate">
                        {crop.en}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {filteredCrops.length === 0 && (
        <p className="scanner-state-text text-center text-xs py-3 opacity-80">
          {t.noMatch}
        </p>
      )}
    </div>
  );
}
