import React, { useState } from 'react';
import {
  HEALTH_DISTRIBUTION,
  SCAN_TREND_7D,
  SCAN_TREND_30D,
  TOP_DISEASES,
  MONITORED_CROPS,
} from '../../data/dashboardMockData';
import { getTranslations } from '../../i18n/translations';

/**
 * Left Column Card #1: Semi-Circular Radial Plant Health / Resilience Gauge
 * Transitions smoothly from vibrant lime-green (#A3E635 / #84CC16) to soft cream (#FEF9C3).
 */
export function ResilienceGaugeCard({
  score = 86,
  status = 'Healthy',
  trendText = '+4.2% resilience vs last week',
  language = 'en',
  onOpenReport,
}) {
  const tr = getTranslations(language);
  const clampedScore = Math.max(0, Math.min(100, Number(score) || 0));
  // Semi-circle path length for r=74: pi * r ≈ 232.48
  const radius = 74;
  const arcLength = Math.PI * radius;
  const filledLength = (clampedScore / 100) * arcLength;

  return (
    <section className="olive-glass olive-glass-hover p-4 sm:p-5 flex flex-col justify-between">
      {/* Header + top-right diagonal arrow */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="olive-heading text-sm sm:text-base font-bold leading-snug">
            {tr.healthScore.title}
          </h3>
          <p className="olive-label text-[11px] mt-0.5 leading-snug">
            {tr.healthScore.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenReport}
          aria-label={tr.healthScore.openReportAria}
          className="w-7 h-7 rounded-full bg-white/10 hover:bg-[#A3E635]/20 border border-white/15 text-white hover:text-[#A3E635] flex items-center justify-center text-xs transition-colors flex-shrink-0"
        >
          ↗
        </button>
      </div>

      {/* Semi-Circular Radial Gauge */}
      <div className="relative mx-auto w-full max-w-[210px] pt-3 pb-1">
        <svg viewBox="0 0 180 106" className="w-full h-auto overflow-visible">
          <defs>
            <linearGradient id="limeToCreamGauge" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#84CC16" />
              <stop offset="55%" stopColor="#A3E635" />
              <stop offset="100%" stopColor="#FEF9C3" />
            </linearGradient>
          </defs>

          {/* Track arc */}
          <path
            d="M 16 90 A 74 74 0 0 1 164 90"
            fill="none"
            stroke="rgba(255, 255, 255, 0.12)"
            strokeWidth="13"
            strokeLinecap="round"
          />

          {/* Value arc */}
          <path
            d="M 16 90 A 74 74 0 0 1 164 90"
            fill="none"
            stroke="url(#limeToCreamGauge)"
            strokeWidth="13"
            strokeLinecap="round"
            strokeDasharray={`${filledLength} ${arcLength}`}
            style={{
              filter: 'drop-shadow(0 0 10px rgba(163, 230, 53, 0.45))',
              transition: 'stroke-dasharray 450ms ease',
            }}
          />
        </svg>

        {/* Center Score + Status */}
        <div className="absolute inset-x-0 bottom-2 text-center pointer-events-none">
          <div className="text-3xl font-extrabold text-white leading-none">
            {clampedScore}%
          </div>
          <div className="text-xs font-semibold text-[#A3E635] mt-1">
            {tr.healthScore.good} • {status}
          </div>
        </div>
      </div>

      {/* Bottom Trend Row */}
      <div className="flex items-center gap-2 pt-3 mt-2 border-t border-white/10">
        <span className="w-6 h-6 rounded-full bg-[#A3E635]/20 border border-[#A3E635]/40 text-[#A3E635] flex items-center justify-center flex-shrink-0">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
          </svg>
        </span>
        <span className="text-[11px] font-medium text-[#A8B5A8] leading-snug">
          {trendText}
        </span>
      </div>
    </section>
  );
}

/**
 * Bottom Row Right-Left Card: Crop Distribution / Disease Breakdown
 * Slim colored progress bars (lime, soft yellow, emerald, coral-red) + right-aligned metrics.
 */
export function CropDiseaseBreakdownCard({
  filterQuery = '',
  language = 'en',
  onOpenPestDisease,
}) {
  const [mode, setMode] = useState('diseases'); // 'diseases' | 'crops'
  const tr = getTranslations(language);
  const query = filterQuery.trim().toLowerCase();

  const items =
    mode === 'diseases'
      ? TOP_DISEASES.map((d) => ({
          ...d,
          localizedName: tr.diseasesData[d.id] || d.name,
        }))
          .filter(
            (d) =>
              !query ||
              d.name.toLowerCase().includes(query) ||
              d.localizedName.toLowerCase().includes(query)
          )
          .map((d) => ({
            id: d.id,
            label: d.localizedName,
            percent: d.percentOfAlerts,
            rightValue: `${d.detections} • ${d.avgConfidence}%`,
            color: d.barColor,
          }))
      : MONITORED_CROPS.map((c) => ({
          ...c,
          localizedName: tr.cropsData[c.id]?.name || c.name,
        }))
          .filter(
            (c) =>
              !query ||
              c.name.toLowerCase().includes(query) ||
              c.localizedName.toLowerCase().includes(query)
          )
          .map((c) => ({
            id: c.id,
            label: c.localizedName,
            percent: c.healthPercent,
            rightValue: `${c.healthPercent}%`,
            color: c.barColor,
          }));

  return (
    <section className="olive-glass olive-glass-hover p-4 sm:p-5 flex flex-col justify-between h-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
        <div className="min-w-0">
          <h3 className="olive-heading text-sm sm:text-base font-bold leading-snug">
            {mode === 'diseases' ? tr.breakdown.diseaseTitle : tr.breakdown.cropTitle}
          </h3>
          <p className="olive-label text-[11px] leading-snug">
            {mode === 'diseases' ? tr.breakdown.diseaseSubtitle : tr.breakdown.cropSubtitle}
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-black/35 p-0.5 border border-white/10 flex-shrink-0">
          {[
            { id: 'diseases', label: tr.breakdown.diseasesTab },
            { id: 'crops', label: tr.breakdown.cropsTab },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold whitespace-nowrap transition-colors ${
                mode === tab.id
                  ? 'bg-white/15 text-white'
                  : 'text-[#A8B5A8] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="py-6 text-center text-xs text-[#A8B5A8]">
          {tr.breakdown.noMatch} &ldquo;{filterQuery}&rdquo;.
        </div>
      ) : (
        <div className="space-y-3 my-auto">
          {items.map((row) => (
            <button
              key={row.id}
              type="button"
              onClick={onOpenPestDisease}
              className="w-full text-left group space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-white group-hover:text-[#A3E635] transition-colors truncate">
                  {row.label}
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#A8B5A8] flex-shrink-0">
                  {row.rightValue}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${row.percent}%`, backgroundColor: row.color }}
                />
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

/**
 * Interactive Dark-Olive Donut Chart (used inside Crop Report tab view).
 */
export function HealthDistributionChart({ language = 'en' }) {
  const [hoveredId, setHoveredId] = useState(null);
  const tr = getTranslations(language);
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let cumulativePercent = 0;

  // Deduplicate by id while preserving the latest theme-tuned slice colors
  const slices = Array.from(
    HEALTH_DISTRIBUTION.reduce((acc, item) => {
      acc.set(item.id, item);
      return acc;
    }, new Map()).values()
  ).map((slice) => ({
    ...slice,
    label:
      slice.id === 'healthy'
        ? tr.charts.healthy
        : slice.id === 'mild'
        ? tr.charts.mildStress
        : tr.charts.diseased,
  }));

  const activeSlice = slices.find((s) => s.id === hoveredId) || slices[0];

  return (
    <div className="olive-glass p-5 flex flex-col justify-between h-full">
      <div className="flex items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="olive-heading text-base font-bold leading-snug">
            {tr.charts.distTitle}
          </h3>
          <p className="olive-label text-xs mt-0.5">
            {tr.charts.distSubtitle}
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-[#A3E635]/15 text-[#A3E635] border border-[#A3E635]/30 whitespace-nowrap">
          {tr.charts.liveSummary}
        </span>
      </div>

      <div className="flex flex-col items-center gap-4 my-auto">
        <div className="relative w-36 h-36 flex-shrink-0">
          <svg viewBox="0 0 150 150" className="w-full h-full -rotate-90">
            <circle
              cx="75"
              cy="75"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="16"
            />
            {slices.map((slice) => {
              const dashLength = (slice.percent / 100) * circumference;
              const dashOffset = -((cumulativePercent / 100) * circumference);
              cumulativePercent += slice.percent;
              const isActive = hoveredId === slice.id;

              return (
                <circle
                  key={slice.id}
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke={slice.color}
                  strokeWidth={isActive ? '20' : '16'}
                  strokeDasharray={`${dashLength} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-200 cursor-pointer"
                  style={{ opacity: hoveredId && !isActive ? 0.45 : 1 }}
                  onMouseEnter={() => setHoveredId(slice.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() =>
                    setHoveredId((prev) => (prev === slice.id ? null : slice.id))
                  }
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-2">
            <span className="text-2xl font-extrabold text-white leading-none">
              {activeSlice.percent}%
            </span>
            <span className="text-[11px] font-semibold text-[#A3E635] mt-1 leading-tight">
              {activeSlice.label}
            </span>
            <span className="text-[10px] text-[#A8B5A8]">
              {activeSlice.count} {tr.charts.scansUnit}
            </span>
          </div>
        </div>

        <div className="w-full space-y-2">
          {slices.map((slice) => (
            <button
              key={slice.id}
              type="button"
              onMouseEnter={() => setHoveredId(slice.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() =>
                setHoveredId((prev) => (prev === slice.id ? null : slice.id))
              }
              className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl border text-xs transition-colors ${
                hoveredId === slice.id
                  ? 'bg-white/15 border-[#A3E635]/40'
                  : 'bg-black/25 border-white/10 hover:bg-white/10'
              }`}
            >
              <span className="flex items-center gap-2 font-semibold text-white">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: slice.color }}
                />
                {slice.label}
              </span>
              <span className="text-[#A8B5A8] font-mono">
                <strong className="text-white">{slice.count}</strong> ({slice.percent}%)
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Interactive 7-day / 30-day Scans vs. Detected Infections chart (Crop Report view).
 */
export function ScanTrendChart({ language = 'en' }) {
  const [range, setRange] = useState('7d');
  const [activeIdx, setActiveIdx] = useState(null);
  const tr = getTranslations(language);
  const series = range === '7d' ? SCAN_TREND_7D : SCAN_TREND_30D;
  const roundedMax = Math.ceil(Math.max(...series.map((d) => d.total), 10) / 10) * 10;

  return (
    <div className="olive-glass p-5 flex flex-col justify-between h-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="olive-heading text-base font-bold leading-snug">
            {tr.charts.trendTitle}
          </h3>
          <p className="olive-label text-xs mt-0.5">
            {tr.charts.trendSubtitle}
          </p>
        </div>
        <div className="inline-flex rounded-xl bg-black/35 p-1 border border-white/10">
          {[
            { id: '7d', label: tr.charts.days7 },
            { id: '30d', label: tr.charts.days30 },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setRange(opt.id);
                setActiveIdx(null);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                range === opt.id
                  ? 'bg-[#A3E635] text-[#102008]'
                  : 'text-[#A8B5A8] hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative pt-4 pb-1">
        <div
          className="grid gap-2 items-end h-40 border-b border-white/15 px-1"
          style={{ gridTemplateColumns: `repeat(${series.length}, minmax(0, 1fr))` }}
        >
          {series.map((point, idx) => {
            const totalHeight = Math.max(14, Math.round((point.total / roundedMax) * 100));
            const infectedHeight = Math.max(8, Math.round((point.infected / roundedMax) * 100));
            const isHovered = activeIdx === idx;
            const localizedLabel = tr.charts.dayLabels[point.label] || point.label;

            return (
              <div
                key={point.label}
                onMouseEnter={() => setActiveIdx(idx)}
                onMouseLeave={() => setActiveIdx(null)}
                onClick={() => setActiveIdx(idx === activeIdx ? null : idx)}
                className="relative h-full flex flex-col justify-end items-center cursor-pointer"
              >
                {isHovered && (
                  <div className="absolute -top-2 -translate-y-full z-20 whitespace-nowrap rounded-lg bg-[#0c160b] border border-white/20 text-white px-2.5 py-1 text-[10px] shadow-xl">
                    <div className="font-bold">{localizedLabel}</div>
                    <div className="text-[#A3E635]">
                      {tr.charts.scansLabel}: {point.total}
                    </div>
                    <div className="text-rose-400">
                      {tr.charts.infectedLabel}: {point.infected}
                    </div>
                  </div>
                )}
                <div className="w-full max-w-[32px] h-full flex items-end justify-center gap-1 pb-0.5">
                  <div
                    className="w-1/2 rounded-t-md bg-[#A3E635] transition-all duration-300"
                    style={{ height: `${totalHeight}%`, opacity: isHovered ? 1 : 0.85 }}
                  />
                  <div
                    className="w-1/2 rounded-t-md bg-rose-400 transition-all duration-300"
                    style={{ height: `${infectedHeight}%`, opacity: isHovered ? 1 : 0.85 }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div
          className="grid gap-2 pt-2 px-1 text-center"
          style={{ gridTemplateColumns: `repeat(${series.length}, minmax(0, 1fr))` }}
        >
          {series.map((point, idx) => (
            <span
              key={point.label}
              className={`text-[11px] font-semibold ${
                activeIdx === idx ? 'text-[#A3E635]' : 'text-[#A8B5A8]'
              }`}
            >
              {tr.charts.dayLabels[point.label] || point.label}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 mt-2 border-t border-white/10 text-xs text-[#A8B5A8]">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#A3E635]" />
            {tr.charts.totalScansLegend}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-400" />
            {tr.charts.infectedLegend}
          </span>
        </div>
        <span className="text-[11px]">{tr.charts.tapHint}</span>
      </div>
    </div>
  );
}
