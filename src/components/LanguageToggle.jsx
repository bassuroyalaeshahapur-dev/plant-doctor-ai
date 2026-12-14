import React from 'react';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
  { code: 'hi', label: 'हिंदी' },
];

/**
 * 3-way language pill toggle component.
 * @param {{ language: string, onChange: (code: string) => void }} props
 */
export default function LanguageToggle({ language, onChange }) {
  return (
    <div
      className="scanner-lang-pill inline-flex items-center rounded-full p-0.5 sm:p-1 flex-shrink-0"
      role="group"
      aria-label="Language selector"
    >
      {LANGUAGES.map(({ code, label }) => {
        const isActive = language === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => onChange(code)}
            className={`
              px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap
              transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70
              ${
                isActive
                  ? 'scanner-lang-btn--active'
                  : 'text-emerald-100/80 hover:text-white hover:bg-white/10 active:bg-white/15'
              }
            `}
            aria-label={`Switch to ${label}`}
            aria-pressed={isActive}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
