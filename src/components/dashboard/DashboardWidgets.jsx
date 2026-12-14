import React, { useState } from 'react';
import {
  CALENDAR_STRIP,
  MONITORED_CROPS,
  KNOWLEDGE_TIPS,
} from '../../data/dashboardMockData';
import { getTranslations } from '../../i18n/translations';
import { getRecentScansForDisplay } from '../../utils/scanHistory';

const STATUS_PILL = {
  Healthy: 'bg-[#A3E635]/15 text-[#A3E635] border-[#A3E635]/35',
  Mild: 'bg-amber-400/15 text-amber-300 border-amber-400/35',
  Infected: 'bg-rose-400/15 text-rose-300 border-rose-400/35',
};

function LeafThumbnailSvg({ colors, size = 'md' }) {
  const { bg = '#152A14', leaf = '#A3E635', spot = null } = colors || {};
  const boxClass = size === 'sm' ? 'w-10 h-10 rounded-lg' : 'w-12 h-12 rounded-xl';
  const iconClass = size === 'sm' ? 'w-6 h-6' : 'w-8 h-8';

  return (
    <div
      className={`${boxClass} flex items-center justify-center flex-shrink-0 border border-white/15`}
      style={{ backgroundColor: bg }}
    >
      <svg viewBox="0 0 48 48" className={iconClass} aria-hidden="true">
        <path
          d="M24 6C15 11 10 20 11 30c1 6 6 10 13 12 7-2 12-6 13-12 1-10-4-19-13-24z"
          fill={leaf}
        />
        <path
          d="M24 12v28M24 20l-6-4M24 26l6-4M24 31l-5-3"
          stroke="#0A1409"
          strokeOpacity="0.45"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {spot && (
          <>
            <circle cx="19" cy="23" r="2.8" fill={spot} />
            <circle cx="28" cy="29" r="2.1" fill={spot} />
          </>
        )}
      </svg>
    </div>
  );
}

/**
 * Left Column Card #2: Compact Weather & Risk Conditions Card
 */
export function WeatherConditionsCard({ plot, language = 'en' }) {
  const tr = getTranslations(language);
  const isHighWind = Boolean(plot.highWindWarning);

  return (
    <section className="olive-glass olive-glass-hover p-4 sm:p-5 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
            isHighWind
              ? 'bg-amber-400/15 text-amber-300 border-amber-400/35'
              : 'bg-[#A3E635]/15 text-[#A3E635] border-[#A3E635]/30'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
              isHighWind ? 'bg-amber-400' : 'bg-[#A3E635]'
            }`}
          />
          <span>{plot.weatherRisk}</span>
        </span>
        <span className="text-[11px] font-medium text-[#A8B5A8]">
          {plot.weatherCondition}
        </span>
      </div>

      {/* Two dark inset mini-cards at bottom: Temp & Humidity */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="olive-glass-inset p-3 flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#A3E635]/15 text-[#A3E635] flex items-center justify-center flex-shrink-0">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v10.5m0 0a3 3 0 100 6 3 3 0 000-6zM9.75 6.75h4.5M9.75 9.75h4.5" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#A8B5A8] leading-tight">
              {tr.weather.temp}
            </div>
            <div className="text-base font-extrabold text-white leading-tight">
              {plot.tempC}°C
            </div>
          </div>
        </div>

        <div className="olive-glass-inset p-3 flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#A3E635]/15 text-[#A3E635] flex items-center justify-center flex-shrink-0">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3.75c-3.5 4.2-6 7.45-6 10.5a6 6 0 1012 0c0-3.05-2.5-6.3-6-10.5z" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#A8B5A8] leading-tight">
              {tr.weather.humidity}
            </div>
            <div className="text-base font-extrabold text-white leading-tight">
              {plot.humidity}%
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Right Column Tall Glass Panel: Field Health Map & AI Diagnostics
 * Shows AI scan metrics (Total Leaf Scans & Active Disease Alerts) alongside Field Log
 * Soil Moisture & pH reference values—no duplicate Temp/Humidity tiles.
 */
export function FieldHealthMapPanel({
  plot,
  scanMetrics = { hasRealScans: false, totalScans: 0, weeklyScans: 0, activeAlerts: 0 },
  language = 'en',
  onOpenInsights,
  onOpenScanner,
}) {
  const [hoveredSector, setHoveredSector] = useState(null);
  const tr = getTranslations(language);

  const cellColor = (code) => {
    if (code === 'd') return 'bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.5)]';
    if (code === 'm') return 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.4)]';
    return 'bg-[#A3E635]';
  };

  const cellLabel = (code) =>
    code === 'd'
      ? tr.fieldMap.diseaseAlert
      : code === 'm'
      ? tr.fieldMap.mildStress
      : tr.fieldMap.healthy;

  const hasAlerts = scanMetrics.activeAlerts > 0;

  return (
    <aside className="olive-glass olive-glass-hover p-4 sm:p-5 flex flex-col justify-between gap-4 h-full">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="olive-heading text-base font-bold leading-snug">
            {tr.fieldMap.title}
          </h2>
          <p className="olive-label text-xs mt-0.5 leading-snug">
            {tr.fieldMap.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenInsights}
          aria-label={tr.fieldMap.openInsightsAria}
          className="w-7 h-7 rounded-full bg-white/10 hover:bg-[#A3E635]/20 border border-white/15 text-white hover:text-[#A3E635] flex items-center justify-center text-xs transition-colors flex-shrink-0"
        >
          ↗
        </button>
      </div>

      {/* 2x2 AI Scan & Field Log Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* 1) Total Leaf Scans */}
        <div className="olive-glass-inset p-3 min-w-0">
          <div className="text-[11px] font-medium text-[#A8B5A8] leading-snug">
            {tr.fieldMap.totalLeafScans}
          </div>
          <div className="text-xl font-extrabold text-white mt-0.5">
            {scanMetrics.totalScans}
          </div>
          <div className="text-[10px] text-[#A3E635]/90 mt-0.5 leading-snug">
            {scanMetrics.hasRealScans
              ? `+${scanMetrics.weeklyScans} ${tr.fieldMap.thisWeekSuffix}`
              : tr.fieldMap.noScansYet}
          </div>
        </div>

        {/* 2) Active Disease Alerts */}
        <div
          className={`olive-glass-inset p-3 min-w-0 ${
            hasAlerts
              ? 'border-amber-400/30 bg-gradient-to-br from-rose-500/10 to-amber-500/5'
              : ''
          }`}
        >
          <div className="text-[11px] font-medium text-[#A8B5A8] leading-snug">
            {tr.fieldMap.activeDiseaseAlerts}
          </div>
          <div
            className={`text-xl font-extrabold mt-0.5 flex items-center gap-1.5 ${
              hasAlerts ? 'text-amber-300' : 'text-[#A3E635]'
            }`}
          >
            <span>{scanMetrics.activeAlerts}</span>
            {hasAlerts && (
              <span className="w-2 h-2 rounded-full bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.75)] flex-shrink-0" />
            )}
          </div>
          <div
            className={`text-[10px] mt-0.5 leading-snug ${
              hasAlerts ? 'text-amber-200/85' : 'text-[#A8B5A8]/85'
            }`}
          >
            {hasAlerts ? tr.fieldMap.needsTreatment : tr.fieldMap.allClear}
          </div>
        </div>

        {/* 3) Avg. Soil Moisture (with transparent Field Log badge) */}
        <div className="olive-glass-inset p-3 min-w-0">
          <div className="flex items-start justify-between gap-1">
            <span className="text-[11px] font-medium text-[#A8B5A8] leading-snug">
              {tr.fieldMap.avgSoilMoisture}
            </span>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-white/10 text-[#A8B5A8] border border-white/10 whitespace-nowrap flex-shrink-0">
              {tr.fieldMap.fieldLogBadge}
            </span>
          </div>
          <div className="text-xl font-extrabold text-white mt-0.5">
            {plot.soilMoistureKpa} {tr.fieldMap.kpaUnit}
          </div>
          <div className="text-[10px] text-[#A3E635]/90 mt-0.5 leading-snug">
            {plot.soilMoistureNote}
          </div>
        </div>

        {/* 4) Avg. pH Level (with transparent Field Log badge) */}
        <div className="olive-glass-inset p-3 min-w-0">
          <div className="flex items-start justify-between gap-1">
            <span className="text-[11px] font-medium text-[#A8B5A8] leading-snug">
              {tr.fieldMap.avgPh}
            </span>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-white/10 text-[#A8B5A8] border border-white/10 whitespace-nowrap flex-shrink-0">
              {tr.fieldMap.fieldLogBadge}
            </span>
          </div>
          <div className="text-xl font-extrabold text-white mt-0.5">
            {plot.phLevel} {tr.fieldMap.phUnit}
          </div>
          <div className="text-[10px] text-[#A8B5A8]/85 mt-0.5 leading-snug">{plot.phNote}</div>
        </div>
      </div>

      {/* Field Health Matrix Grid */}
      <div className="olive-glass-inset p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="font-semibold text-[#A8B5A8]">
            {hoveredSector
              ? `${tr.fieldMap.sectorLabel} #${hoveredSector.idx + 1}: ${cellLabel(hoveredSector.code)}`
              : tr.fieldMap.matrixTitle}
          </span>
          <span className="font-bold text-[#A3E635]">{plot.matrixStatus}</span>
        </div>

        <div className="grid grid-cols-10 gap-1.5">
          {plot.matrix.map((code, idx) => (
            <button
              key={idx}
              type="button"
              onMouseEnter={() => setHoveredSector({ idx, code })}
              onMouseLeave={() => setHoveredSector(null)}
              onClick={code === 'd' || code === 'm' ? onOpenScanner : undefined}
              title={`${tr.fieldMap.sectorLabel} #${idx + 1}: ${cellLabel(code)}`}
              aria-label={`${tr.fieldMap.sectorLabel} ${idx + 1} ${cellLabel(code)}`}
              className={`h-3.5 w-full rounded-[4px] transition-transform hover:scale-125 ${cellColor(
                code
              )}`}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[10px] text-[#A8B5A8] pt-1">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-[2px] bg-[#A3E635]" /> {tr.fieldMap.healthy}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-[2px] bg-amber-400" /> {tr.fieldMap.mildStress}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-[2px] bg-rose-400" /> {tr.fieldMap.diseaseAlert}
          </span>
        </div>
      </div>

      {/* AI Insight Footer Bar — full sentence without mid-word truncation */}
      <div className="olive-glass-inset px-3.5 py-2.5 flex items-center justify-between gap-3">
        <p className="olive-label text-[11px] leading-snug flex-1 min-w-0">
          {plot.aiInsight}
        </p>
        <button
          type="button"
          onClick={onOpenInsights}
          className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#A3E635]/20 hover:bg-[#A3E635]/30 text-[#A3E635] border border-[#A3E635]/40 whitespace-nowrap flex-shrink-0 transition-colors"
        >
          {tr.fieldMap.aiInsights}
        </button>
      </div>
    </aside>
  );
}

/**
 * Bottom Row Wide Card: Daily Tasks & Care Schedule
 * Full-width header row, custom dark-emerald scrollbar, and single-line task timestamps.
 */
export function DailyTasksGlassCard({
  tasks,
  onToggleTask,
  filterQuery = '',
  language = 'en',
}) {
  const [selectedMonth, setSelectedMonth] = useState('nov');
  const [activeDay, setActiveDay] = useState(26);
  const tr = getTranslations(language);

  const query = filterQuery.trim().toLowerCase();
  const localizedTasks = tasks.map((t) => ({
    ...t,
    localizedTitle: tr.tasksData[t.id] || t.title,
  }));
  const visibleTasks = query
    ? localizedTasks.filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.localizedTitle.toLowerCase().includes(query) ||
          t.crop.toLowerCase().includes(query)
      )
    : localizedTasks;

  const monthShort = selectedMonth === 'nov' ? tr.tasks.novShort : tr.tasks.decShort;

  return (
    <section className="olive-glass olive-glass-hover p-4 sm:p-5 flex flex-col gap-3.5 h-full">
      {/* Full-width top header row */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex items-baseline gap-2 flex-wrap">
          <h3 className="olive-heading text-sm sm:text-base font-bold leading-snug whitespace-nowrap">
            {tr.tasks.title}
          </h3>
          <p className="olive-label text-[11px] leading-snug">{tr.tasks.subtitle}</p>
        </div>

        <select
          aria-label={tr.tasks.selectMonthAria}
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="olive-select rounded-lg px-2.5 py-1 text-[11px] font-semibold focus:outline-none focus:border-[#A3E635] flex-shrink-0"
        >
          <option value="nov">{tr.tasks.nov2026}</option>
          <option value="dec">{tr.tasks.dec2026}</option>
        </select>
      </div>

      {/* 2-column body below */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 flex-1 items-stretch">
        {/* Left side: Horizontal 7-day calendar strip */}
        <div className="md:col-span-5 flex flex-col justify-between gap-3 md:pr-3 md:border-r border-white/10">
          <div className="olive-glass-inset p-2.5 grid grid-cols-7 gap-1 text-center my-auto">
            {CALENDAR_STRIP.map((d, idx) => {
              const isSelected = activeDay === d.dayNum;
              const dayLabel = tr.tasks.weekdays[idx] || d.label || d.key;
              return (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => setActiveDay(d.dayNum)}
                  className={`py-1.5 rounded-lg flex flex-col items-center gap-1 transition-all ${
                    isSelected
                      ? 'bg-[#A3E635] text-[#102008] font-bold shadow-[0_0_12px_rgba(163,230,53,0.45)]'
                      : 'text-[#A8B5A8] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="text-[10px] font-semibold">{dayLabel}</span>
                  <span className="text-xs font-bold">{d.dayNum}</span>
                </button>
              );
            })}
          </div>

          <div className="text-[11px] text-[#A8B5A8] flex flex-wrap items-center justify-between gap-1">
            <span>
              {tr.tasks.selected}: {monthShort} {activeDay}
            </span>
            <span className="text-[#A3E635] font-semibold">
              {tasks.filter((t) => t.completed).length}/{tasks.length} {tr.tasks.completedCount}
            </span>
          </div>
        </div>

        {/* Right side: Translucent elevated task cards with sleek dark-emerald scrollbar */}
        <div className="md:col-span-7 space-y-2 my-auto max-h-52 overflow-y-auto pr-1.5 olive-tasks-scroll">
          {visibleTasks.length === 0 ? (
            <div className="py-6 text-center text-xs text-[#A8B5A8]">
              {tr.tasks.noMatch} &ldquo;{filterQuery}&rdquo;.
            </div>
          ) : (
            visibleTasks.map((task) => (
              <button
                key={task.id}
                type="button"
                onClick={() => onToggleTask(task.id)}
                className="w-full text-left olive-glass-inset hover:border-[#A3E635]/40 px-3 py-2.5 flex items-center justify-between gap-2.5 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-mono tracking-tight text-[#A8B5A8] whitespace-nowrap">
                    {task.timeSlot}
                  </div>
                  <div
                    className={`text-xs font-semibold leading-snug line-clamp-2 mt-0.5 ${
                      task.completed ? 'text-white/75 line-through' : 'text-white'
                    }`}
                  >
                    {task.localizedTitle}
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap flex-shrink-0 ${
                    task.completed
                      ? 'bg-[#A3E635]/20 text-[#A3E635] border-[#A3E635]/40'
                      : 'bg-amber-400/15 text-amber-300 border-amber-400/35'
                  }`}
                >
                  {task.completed ? tr.tasks.completedBadge : tr.tasks.upcomingBadge}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * Bottom Row Far-Right Card: Recent Leaf Scans
 * Connected to real scan history (with 3 clean sample entries as fallback).
 * Clicking any entry opens its full diagnosis & treatment view.
 */
export function RecentLeafScansCard({
  savedScans = [],
  language = 'en',
  onViewReport,
  onOpenScanner,
}) {
  const tr = getTranslations(language);
  const { hasRealScans, items } = getRecentScansForDisplay(savedScans, language);
  const visibleScans = items.slice(0, 3);

  return (
    <section className="olive-glass olive-glass-hover p-4 sm:p-5 flex flex-col justify-between gap-3 h-full">
      {/* Header with "Scan New +" link */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="olive-heading text-sm sm:text-base font-bold leading-snug">
            {tr.recentScansCard.title}
          </h3>
          <p className="olive-label text-[11px] leading-snug">
            {hasRealScans
              ? tr.recentScansCard.subtitleReal
              : tr.recentScansCard.subtitleEmpty}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenScanner}
          className="text-[11px] font-bold text-[#A3E635] hover:text-white transition-colors whitespace-nowrap flex-shrink-0 pt-0.5"
        >
          {tr.recentScansCard.scanNew}
        </button>
      </div>

      {/* Clickable Scan Rows or Clean Empty State */}
      {visibleScans.length === 0 ? (
        <button
          type="button"
          onClick={onOpenScanner}
          className="olive-glass-inset hover:border-[#A3E635]/45 p-5 my-auto w-full text-center flex flex-col items-center justify-center gap-2.5 transition-colors group"
        >
          <span className="w-10 h-10 rounded-full bg-[#A3E635]/15 border border-[#A3E635]/35 text-[#A3E635] flex items-center justify-center text-lg group-hover:scale-105 transition-transform">
            +
          </span>
          <span className="text-xs font-medium text-[#D1DBD1] leading-relaxed">
            {tr.recentScansCard.emptyPrompt}
          </span>
        </button>
      ) : (
        <div className="space-y-2 my-auto">
          {visibleScans.map((scan) => (
          <button
            key={scan.id}
            type="button"
            onClick={() => onViewReport(scan)}
            className="w-full text-left olive-glass-inset hover:border-[#A3E635]/40 p-2.5 flex items-center justify-between gap-2.5 transition-colors group"
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              {scan.imageUrl ? (
                <img
                  src={scan.imageUrl}
                  alt={`${scan.crop} ${scan.condition}`}
                  className="w-10 h-10 rounded-lg object-cover border border-white/15 flex-shrink-0"
                />
              ) : (
                <LeafThumbnailSvg colors={scan.leafColors} size="sm" />
              )}

              <div className="min-w-0 flex-1">
                <div className="text-[13.5px] font-bold text-white group-hover:text-[#A3E635] transition-colors leading-snug break-words">
                  {scan.condition}
                </div>
                <div className="text-[11.5px] text-[#A8B5A8] mt-0.5 leading-snug break-words">
                  {scan.crop} • {scan.scannedAt}
                </div>
              </div>
            </div>

            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap shrink-0 ${
                STATUS_PILL[scan.status] || STATUS_PILL.Healthy
              }`}
            >
              {scan.confidence}%
            </span>
          </button>
          ))}
        </div>
      )}
    </section>
  );
}

/**
 * Secondary Tab View: Recent Scans & Diagnosis History (for Crop Report tab)
 */
export function RecentScansGlassList({
  savedScans = [],
  filterQuery = '',
  language = 'en',
  onViewReport,
  onOpenScanner,
}) {
  const tr = getTranslations(language);
  const query = filterQuery.trim().toLowerCase();
  const { items: localizedScans } = getRecentScansForDisplay(savedScans, language);

  const scans = query
    ? localizedScans.filter(
        (s) =>
          s.crop.toLowerCase().includes(query) ||
          s.condition.toLowerCase().includes(query) ||
          s.plot.toLowerCase().includes(query)
      )
    : localizedScans;

  return (
    <section className="olive-glass p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="olive-heading text-base font-bold leading-snug">
            {tr.recentScans.title}
          </h3>
          <p className="olive-label text-xs mt-0.5 leading-snug">
            {tr.recentScans.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenScanner}
          className="olive-lime-cta px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap"
        >
          {tr.recentScans.scanNew}
        </button>
      </div>

      {localizedScans.length === 0 ? (
        <div className="olive-glass-inset p-6 text-center space-y-3">
          <p className="text-xs text-[#D1DBD1] leading-relaxed">
            {tr.recentScans.emptyPrompt}
          </p>
          <button
            type="button"
            onClick={onOpenScanner}
            className="olive-lime-cta px-4 py-1.5 rounded-full text-xs font-bold"
          >
            {tr.hero.scanLeaf}
          </button>
        </div>
      ) : scans.length === 0 ? (
        <div className="py-8 text-center text-xs text-[#A8B5A8]">
          {tr.recentScans.noMatch} &ldquo;{filterQuery}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {scans.map((scan) => (
            <article
              key={scan.id}
              className="olive-glass-inset p-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 hover:border-[#A3E635]/40 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                {scan.imageUrl ? (
                  <img
                    src={scan.imageUrl}
                    alt={`${scan.crop} ${scan.condition}`}
                    className="w-12 h-12 rounded-xl object-cover border border-white/15 flex-shrink-0"
                  />
                ) : (
                  <LeafThumbnailSvg colors={scan.leafColors} />
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-bold text-white">{scan.crop}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        STATUS_PILL[scan.status] || STATUS_PILL.Healthy
                      }`}
                    >
                      {scan.condition}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#A8B5A8] mt-1">
                    {tr.recentScans.aiLabel}:{' '}
                    <strong className="text-[#A3E635]">{scan.confidence}%</strong> •{' '}
                    {tr.recentScans.severityLabel}:{' '}
                    <strong className="text-white">{scan.severityPercent}%</strong>
                  </div>
                  <div className="text-[10px] text-[#A8B5A8]/75 mt-0.5 leading-snug">
                    {scan.plot} • {scan.scannedAt}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onViewReport(scan)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-[#A3E635]/20 text-white hover:text-[#A3E635] border border-white/15 whitespace-nowrap flex-shrink-0 transition-colors"
              >
                {tr.recentScans.viewReport}
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

/**
 * Secondary Tab View: Monitored Crops Cards (Crop Management tab)
 */
export function MonitoredCropsGlassGrid({
  filterQuery = '',
  language = 'en',
  onOpenScanner,
}) {
  const tr = getTranslations(language);
  const query = filterQuery.trim().toLowerCase();

  const localizedCrops = MONITORED_CROPS.map((c) => ({
    ...c,
    ...(tr.cropsData[c.id] || {}),
    localizedStatus: tr.statusLabels[c.status] || c.status,
  }));

  const crops = query
    ? localizedCrops.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.zone.toLowerCase().includes(query)
      )
    : localizedCrops;

  return (
    <section className="olive-glass p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="olive-heading text-base font-bold leading-snug">
            {tr.monitoredCrops.title}
          </h3>
          <p className="olive-label text-xs mt-0.5 leading-snug">
            {tr.monitoredCrops.subtitle}
          </p>
        </div>
        <span className="text-xs font-semibold text-[#A8B5A8] whitespace-nowrap">
          {crops.length} {tr.monitoredCrops.cropsCountSuffix}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {crops.map((crop) => (
          <div key={crop.id} className="olive-glass-inset p-4 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white leading-snug">{crop.name}</div>
                  <div className="text-[11px] text-[#A8B5A8] leading-snug">{crop.zone}</div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap flex-shrink-0 ${
                    STATUS_PILL[crop.status] || STATUS_PILL.Healthy
                  }`}
                >
                  {crop.localizedStatus}
                </span>
              </div>
              <div className="mt-3">
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-[#A8B5A8]">{tr.monitoredCrops.healthLabel}</span>
                  <span className="font-bold text-white">{crop.healthPercent}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${crop.healthPercent}%`, backgroundColor: crop.barColor }}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 text-[11px]">
              <span className="text-[#A8B5A8]">{crop.lastScanned}</span>
              <button
                type="button"
                onClick={onOpenScanner}
                className="px-2.5 py-1 rounded-lg font-bold bg-[#A3E635]/20 hover:bg-[#A3E635]/30 text-[#A3E635] border border-[#A3E635]/35 whitespace-nowrap"
              >
                {tr.monitoredCrops.rescanBtn}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/**
 * Secondary Tab View: Preventive Tips & Disease Knowledge Hub (Pest & Disease tab)
 */
export function KnowledgeHubGlassGrid({
  filterQuery = '',
  language = 'en',
  onSelectTip,
}) {
  const tr = getTranslations(language);
  const query = filterQuery.trim().toLowerCase();

  const localizedTips = KNOWLEDGE_TIPS.map((tip) => ({
    ...tip,
    ...(tr.tipsData[tip.id] || {}),
  }));

  const tips = query
    ? localizedTips.filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.summary.toLowerCase().includes(query)
      )
    : localizedTips;

  return (
    <section className="olive-glass p-5">
      <div className="mb-4">
        <h3 className="olive-heading text-base font-bold leading-snug">
          {tr.knowledgeHub.title}
        </h3>
        <p className="olive-label text-xs mt-0.5 leading-snug">
          {tr.knowledgeHub.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {tips.map((tip) => (
          <article
            key={tip.id}
            className="olive-glass-inset p-4 flex flex-col justify-between hover:border-[#A3E635]/35 transition-colors"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#A3E635]">
                  {tip.category}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/10 text-white whitespace-nowrap">
                  {tip.badge}
                </span>
              </div>
              <h4 className="olive-heading text-sm font-bold leading-snug">
                {tip.title}
              </h4>
              <p className="olive-label text-xs mt-1.5 leading-relaxed">
                {tip.summary}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelectTip(tip)}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#A3E635] hover:underline self-start"
            >
              <span>{tr.knowledgeHub.learnMore}</span>
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

/**
 * Dark-Olive Glass Modal for "View Report" & "Learn More"
 */
export function DashboardModal({ report, tip, language = 'en', onClose, onRescan }) {
  if (!report && !tip) return null;
  const tr = getTranslations(language);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="olive-glass w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl overflow-hidden border border-white/20 shadow-2xl"
        style={{ background: 'rgba(14, 24, 13, 0.92)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A3E635]">
              {report ? tr.modal.diagnosisReport : tip.category}
            </span>
            <h3 className="olive-heading text-lg font-bold leading-snug">
              {report ? `${report.crop} — ${report.condition}` : tip.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr.modal.closeAria}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors flex-shrink-0"
          >
            ✕
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto olive-tasks-scroll">
          {report ? (
            <>
              <div className="flex items-center gap-4">
                {report.imageUrl ? (
                  <img
                    src={report.imageUrl}
                    alt={`${report.crop} ${report.condition}`}
                    className="w-14 h-14 rounded-xl object-cover border border-white/15 flex-shrink-0"
                  />
                ) : (
                  <LeafThumbnailSvg colors={report.leafColors} />
                )}
                <div className="text-xs text-[#A8B5A8] space-y-1">
                  <div>
                    {tr.modal.location}: <strong className="text-white">{report.plot}</strong>
                  </div>
                  <div>
                    {tr.modal.scanned}: <strong className="text-white">{report.scannedAt}</strong>
                  </div>
                  <div>
                    {tr.modal.aiConfidence}:{' '}
                    <strong className="text-[#A3E635]">{report.confidence}%</strong> •{' '}
                    {tr.modal.severity}: <strong className="text-white">{report.severityPercent}%</strong>
                  </div>
                </div>
              </div>

              {report.symptoms && (
                <div className="olive-glass-inset p-3.5 border-white/10">
                  <div className="text-xs font-bold text-white mb-1">
                    {tr.modal.symptoms}
                  </div>
                  <p className="olive-label text-xs leading-relaxed">
                    {report.symptoms}
                  </p>
                </div>
              )}

              <div className="olive-glass-inset p-3.5 border-[#A3E635]/30">
                <div className="text-xs font-bold text-[#A3E635] mb-1">
                  {tr.modal.organicTitle}
                </div>
                <p className="olive-label text-xs leading-relaxed">
                  {report.organicSummary}
                </p>
              </div>

              <div className="olive-glass-inset p-3.5 border-amber-400/30">
                <div className="text-xs font-bold text-amber-300 mb-1">
                  {tr.modal.chemicalTitle}
                </div>
                <p className="olive-label text-xs leading-relaxed">
                  {report.chemicalSummary}
                </p>
              </div>

              {report.preventionTips && (
                <div className="olive-glass-inset p-3.5 border-emerald-400/25">
                  <div className="text-xs font-bold text-emerald-300 mb-1">
                    {tr.modal.preventionTitle}
                  </div>
                  <p className="olive-label text-xs leading-relaxed">
                    {report.preventionTips}
                  </p>
                </div>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onRescan();
                  }}
                  className="olive-lime-cta flex-1 py-2.5 px-4 rounded-xl text-xs font-bold"
                >
                  {tr.modal.openScanner}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors"
                >
                  {tr.modal.close}
                </button>
              </div>
            </>
          ) : (
            <>
              <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-[#A3E635]/15 text-[#A3E635] border border-[#A3E635]/35">
                {tip.badge}
              </span>
              <p className="olive-label text-sm leading-relaxed">{tip.details}</p>
              <button
                type="button"
                onClick={onClose}
                className="olive-lime-cta w-full py-2.5 px-4 rounded-xl text-xs font-bold"
              >
                {tr.modal.gotIt}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
