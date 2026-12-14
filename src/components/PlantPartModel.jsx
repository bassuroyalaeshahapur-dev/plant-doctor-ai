import React from 'react';

export const PLANT_PARTS = [
  {
    id: 'leaves',
    emoji: '🍃',
    cx: 88,
    cy: 98,
    label: { en: 'Leaves', kn: 'ಎಲೆಗಳು', hi: 'पत्तियां' },
    symptoms: {
      en: 'Spots, yellowing, powdery white coating, curled edges, or brown blight rings.',
      kn: 'ಕಲೆಗಳು, ಹಳದಿ ಬಣ್ಣ, ಬಿಳಿ ಬೂದಿ ಪದರ, ಸುರುಳಿ ಸುತ್ತಿದ ಎಲೆಗಳು ಅಥವಾ ಕಂದು ಚುಕ್ಕೆಗಳು.',
      hi: 'धब्बे, पीलापन, सफेद चूर्ण परत, मुड़े हुए किनारे या भूरे झुलसा छल्ले।',
    },
  },
  {
    id: 'flower',
    emoji: '🌸',
    cx: 132,
    cy: 46,
    label: { en: 'Flower / Blossom', kn: 'ಹೂವು / ಮೊಗ್ಗು', hi: 'फूल / कली' },
    symptoms: {
      en: 'Blossom drop, moldy petals, brown rot tips, or thrips distortion.',
      kn: 'ಹೂವು ಉದುರುವುದು, ದಳಗಳ ಮೇಲೆ ಬೂಷ್ಟು, ಕಂದು ಕೊಳೆತ ಅಥವಾ ಕೀಟ ಹಾನಿ.',
      hi: 'फूल झड़ना, पंखुड़ियों पर फफूंद, भूरे सिरे या कीट से विकृति।',
    },
  },
  {
    id: 'fruit',
    emoji: '🍅',
    cx: 174,
    cy: 112,
    label: { en: 'Fruit / Pod / Grain', kn: 'ಹಣ್ಣು / ಕಾಯಿ / ಕಾಳು', hi: 'फल / फली / दाना' },
    symptoms: {
      en: 'Sunken dark lesions, blossom-end rot, scabby skin, or soft watery spots.',
      kn: 'ಒಳಗೆ ಇಳಿದ ಕಪ್ಪು ಕಲೆಗಳು, ಹಣ್ಣಿನ ತುದಿ ಕೊಳೆತ, ಬಿರುಕು ಚರ್ಮ ಅಥವಾ ಮೃದು ಕೊಳೆ.',
      hi: 'धंसे हुए काले घाव, फल का सड़ना, पपड़ीदार छिलका या गीले धब्बे।',
    },
  },
  {
    id: 'stem',
    emoji: '🌿',
    cx: 130,
    cy: 158,
    label: { en: 'Stem / Vine', kn: 'ಕಾಂಡ / ಬಳ್ಳಿ', hi: 'तना / बेल' },
    symptoms: {
      en: 'Dark stem cankers, wilting shoots, oozing sap, or fungal streaks.',
      kn: 'ಕಾಂಡದ ಮೇಲೆ ಕಪ್ಪು ಹುಣ್ಣುಗಳು, ಬಾಡಿದ ಕುಡಿಗಳು ಅಥವಾ ಶಿಲೀಂಧ್ರ ಗೆರೆಗಳು.',
      hi: 'तने पर काले घाव, मुरझाती शाखाएं, रस रिसाव या फफूंद की धारियां।',
    },
  },
  {
    id: 'root',
    emoji: '🪴',
    cx: 130,
    cy: 222,
    label: { en: 'Root / Base', kn: 'ಬೇರು / ಬುಡ', hi: 'जड़ / आधार' },
    symptoms: {
      en: 'Collar rot near soil line, root knots, or waterlogged soft brown roots.',
      kn: 'ಮಣ್ಣಿನ ಹತ್ತಿರ ಬುಡ ಕೊಳೆಯುವುದು, ಬೇರು ಗಂಟುಗಳು ಅಥವಾ ಕಂದು ಬಣ್ಣದ ಕೊಳೆತ ಬೇರು.',
      hi: 'मिट्टी के पास तने का सड़ना, जड़ में गांठें या भूरे सड़े हुए मूल।',
    },
  },
];

/**
 * Interactive SVG anatomical plant diagram allowing farmers to tap the affected part
 * before capturing a leaf scan.
 */
export default function PlantPartModel({
  selectedPart = 'leaves',
  language = 'en',
  onSelectPart,
  onContinue,
  onBack,
}) {
  const lang = language || 'en';
  const activePart = PLANT_PARTS.find((p) => p.id === selectedPart) || PLANT_PARTS[0];

  const ui = {
    en: {
      title: 'Where Are the Symptoms?',
      subtitle: 'Tap the affected plant part on the diagram to focus diagnosis',
      commonSymptoms: 'Common symptoms on',
      leafAiNote: 'Tip: For the highest AI accuracy (~98%), capture a close-up of a single affected leaf next.',
      backBtn: '← Change Crop',
      continueBtn: 'Proceed to Camera Scan →',
    },
    kn: {
      title: 'ರೋಗದ ಲಕ್ಷಣ ಎಲ್ಲಿ ಕಂಡುಬಂದಿದೆ?',
      subtitle: 'ರೇಖಾಚಿತ್ರದಲ್ಲಿ ಬಾಧಿತ ಸಸ್ಯ ಭಾಗವನ್ನು ಒತ್ತಿ ಆಯ್ಕೆಮಾಡಿ',
      commonSymptoms: 'ಸಾಮಾನ್ಯ ಲಕ್ಷಣಗಳು —',
      leafAiNote: 'ಸಲಹೆ: ಅತ್ಯಧಿಕ AI ನಿಖರತೆಗಾಗಿ (~98%) ಮುಂದೆ ಒಂದೇ ಬಾಧಿತ ಎಲೆಯ ಹತ್ತಿರದ ಫೋಟೋ ತೆಗೆಯಿರಿ.',
      backBtn: '← ಬೆಳೆ ಬದಲಿಸಿ',
      continueBtn: 'ಕ್ಯಾಮೆರಾ ಸ್ಕ್ಯಾನ್‌ಗೆ ಮುಂದುವರಿಯಿರಿ →',
    },
    hi: {
      title: 'लक्षण पौधे के किस भाग पर हैं?',
      subtitle: 'जांच केंद्रित करने के लिए चित्र में प्रभावित हिस्से पर टैप करें',
      commonSymptoms: 'सामान्य लक्षण —',
      leafAiNote: 'सुझाव: सर्वोत्तम AI सटीकता (~98%) के लिए आगे एक प्रभावित पत्ती की पास से फोटो लें।',
      backBtn: '← फसल बदलें',
      continueBtn: 'कैमरा स्कैन पर आगे बढ़ें →',
    },
  };

  const t = ui[lang] || ui.en;

  return (
    <div className="scanner-viewfinder-card rounded-3xl p-4 sm:p-5 space-y-4 w-full">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="scanner-state-title text-base sm:text-lg font-bold leading-snug">
            {t.title}
          </h2>
          <p className="scanner-state-text text-[11px] sm:text-xs opacity-85 mt-0.5 leading-snug">
            {t.subtitle}
          </p>
        </div>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="text-[11px] font-semibold text-emerald-200 hover:text-white whitespace-nowrap flex-shrink-0 pt-0.5"
          >
            {t.backBtn}
          </button>
        )}
      </div>

      {/* Interactive Botanical SVG Diagram + Clickable Anatomical Hotspots */}
      <div className="relative mx-auto w-full max-w-[260px] aspect-[260/250] rounded-2xl bg-black/35 border border-emerald-400/20 overflow-hidden">
        <svg viewBox="0 0 260 250" className="w-full h-full select-none">
          <defs>
            <radialGradient id="soilGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#166534" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#06140D" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="stemGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4ADE80" />
              <stop offset="100%" stopColor="#15803D" />
            </linearGradient>
          </defs>

          {/* Ground line & root soil bed */}
          <ellipse cx="130" cy="204" rx="102" ry="26" fill="url(#soilGlow)" />
          <path d="M28 198 Q130 190 232 198" stroke="#4ADE80" strokeOpacity="0.35" strokeWidth="1.5" fill="none" />

          {/* Roots */}
          <g stroke="#A7F3D0" strokeOpacity="0.65" strokeWidth="2.2" strokeLinecap="round" fill="none">
            <path d="M130 196 C125 212, 108 225, 92 234" />
            <path d="M130 196 C130 216, 130 228, 130 240" />
            <path d="M130 196 C137 212, 152 225, 168 234" />
            <path d="M114 218 C105 224, 98 224, 88 220" strokeWidth="1.4" />
            <path d="M146 218 C156 226, 165 224, 174 220" strokeWidth="1.4" />
          </g>

          {/* Main Stem & Branches */}
          <path d="M130 198 L130 56" stroke="url(#stemGrad)" strokeWidth="5.5" strokeLinecap="round" fill="none" />
          <path d="M130 132 C110 116, 98 106, 84 96" stroke="#22C55E" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M130 124 C150 112, 162 108, 174 106" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" fill="none" />

          {/* Foliage Leaves */}
          <path d="M130 114 C100 84, 62 76, 48 96 C66 116, 102 122, 130 114 Z" fill="#22C55E" fillOpacity="0.82" stroke="#86EFAC" strokeWidth="1.3" />
          <path d="M130 114 L62 96" stroke="#BBF7D0" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M130 144 C104 128, 76 130, 66 144 C82 158, 110 156, 130 144 Z" fill="#16A34A" fillOpacity="0.78" stroke="#86EFAC" strokeWidth="1.1" />
          <path d="M130 88 C154 70, 182 72, 194 84 C178 98, 152 98, 130 88 Z" fill="#16A34A" fillOpacity="0.82" stroke="#86EFAC" strokeWidth="1.1" />

          {/* Flower Blossom at Crown */}
          <g transform="translate(130, 44)">
            <circle cx="0" cy="-10" r="7" fill="#FDE047" fillOpacity="0.9" />
            <circle cx="10" cy="-3" r="7" fill="#FACC15" fillOpacity="0.9" />
            <circle cx="6" cy="8" r="7" fill="#FEF08A" fillOpacity="0.9" />
            <circle cx="-6" cy="8" r="7" fill="#FEF08A" fillOpacity="0.9" />
            <circle cx="-10" cy="-3" r="7" fill="#FACC15" fillOpacity="0.9" />
            <circle cx="0" cy="0" r="5" fill="#EA580C" />
          </g>

          {/* Fruit / Tomato Pod */}
          <g transform="translate(174, 116)">
            <circle cx="0" cy="0" r="15" fill="#EF4444" stroke="#FCA5A5" strokeWidth="1.5" />
            <path d="M-5 -14 Q0 -18 5 -14" stroke="#4ADE80" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </g>

          {/* Interactive Clickable Hotspots */}
          {PLANT_PARTS.map((part) => {
            const isSelected = part.id === selectedPart;
            return (
              <g
                key={part.id}
                onClick={() => onSelectPart(part.id)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={part.label[lang] || part.label.en}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectPart(part.id);
                  }
                }}
              >
                {isSelected && (
                  <circle
                    cx={part.cx}
                    cy={part.cy}
                    r="18"
                    fill="none"
                    stroke="#4ADE80"
                    strokeWidth="2"
                    className="animate-ping opacity-75"
                  />
                )}
                <circle
                  cx={part.cx}
                  cy={part.cy}
                  r={isSelected ? '14' : '11'}
                  fill={isSelected ? '#16A34A' : 'rgba(6, 20, 13, 0.78)'}
                  stroke={isSelected ? '#BBF7D0' : '#4ADE80'}
                  strokeWidth={isSelected ? '2.5' : '1.6'}
                />
                <text
                  x={part.cx}
                  y={part.cy + 4}
                  textAnchor="middle"
                  fontSize="11"
                  className="pointer-events-none select-none"
                >
                  {part.emoji}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Quick Part Selector Pills (mobile thumb-friendly) */}
      <div className="flex flex-wrap justify-center gap-1.5">
        {PLANT_PARTS.map((part) => {
          const isSelected = part.id === selectedPart;
          return (
            <button
              key={part.id}
              type="button"
              onClick={() => onSelectPart(part.id)}
              className={`px-2.5 py-1.5 rounded-full text-[11px] font-semibold border transition-all inline-flex items-center gap-1 ${
                isSelected
                  ? 'bg-[#16A34A] text-white border-[#86EFAC] shadow-[0_0_12px_rgba(74,222,128,0.4)]'
                  : 'bg-black/35 text-emerald-100/85 border-emerald-400/25 hover:bg-emerald-950/60'
              }`}
            >
              <span aria-hidden="true">{part.emoji}</span>
              <span>{part.label[lang] || part.label.en}</span>
            </button>
          );
        })}
      </div>

      {/* Common Symptoms Info Box for Highlighted Part */}
      <div className="rounded-2xl bg-black/40 border border-emerald-400/25 p-3 space-y-1.5">
        <div className="text-xs font-bold text-[#86EFAC]">
          {activePart.emoji} {t.commonSymptoms} {activePart.label[lang] || activePart.label.en}
        </div>
        <p className="scanner-state-text text-[11px] sm:text-xs leading-relaxed">
          {activePart.symptoms[lang] || activePart.symptoms.en}
        </p>
        {selectedPart !== 'leaves' && (
          <p className="text-[10.5px] text-amber-200/90 leading-snug pt-0.5">
            {t.leafAiNote}
          </p>
        )}
      </div>

      {/* Continue Button */}
      <button
        type="button"
        onClick={onContinue}
        className="scanner-primary-btn w-full py-3.5 px-5 rounded-xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
      >
        <span>{t.continueBtn}</span>
      </button>
    </div>
  );
}
