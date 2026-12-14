/**
 * scanHistory.js
 * Lightweight localStorage-backed persistence for real leaf scan diagnoses
 * supporting both Gemini Vision (with full en/kn/hi localized payloads) and
 * local 38-class TFLite scans.
 */

import remedies from '../data/remedies.json';
import { RECENT_SCANS } from '../data/dashboardMockData';
import { getTranslations } from '../i18n/translations';

export const SCAN_HISTORY_STORAGE_KEY = 'plant_doctor_scan_history';
const MAX_SAVED_SCANS = 20;

const CROP_TRANSLATIONS = {
  Apple: { kn: 'ಸೇಬು', hi: 'सेब' },
  Blueberry: { kn: 'ಬ್ಲೂಬೆರಿ', hi: 'ब्लूबेरी' },
  Cherry: { kn: 'ಚೆರ್ರಿ', hi: 'चेरी' },
  Corn: { kn: 'ಜೋಳ', hi: 'मक्का' },
  'Corn (Maize)': { kn: 'ಜೋಳ', hi: 'मक्का' },
  Grape: { kn: 'ದ್ರಾಕ್ಷಿ', hi: 'अंगूर' },
  Orange: { kn: 'ಕಿತ್ತಳೆ', hi: 'संतरा' },
  Peach: { kn: 'ಪೀಚ್', hi: 'आड़ू' },
  'Bell Pepper': { kn: 'ದೊಡ್ಡಮೆಣಸು', hi: 'शिमला मिर्च' },
  Potato: { kn: 'ಆಲೂಗಡ್ಡೆ', hi: 'आलू' },
  Raspberry: { kn: 'ರಾಸ್ಪ್‌ಬೆರಿ', hi: 'रसभरी' },
  Soybean: { kn: 'ಸೋಯಾಬೀನ್', hi: 'सोयाबीन' },
  Squash: { kn: 'ಕುಂಬಳಕಾಯಿ', hi: 'कद्दू' },
  Strawberry: { kn: 'ಸ್ಟ್ರಾಬೆರಿ', hi: 'स्ट्रॉबेरी' },
  Tomato: { kn: 'ಟೊಮೆಟೊ', hi: 'टमाटर' },
};

function formatStepsForModal(val) {
  if (Array.isArray(val)) {
    return val
      .map((item, idx) => `${idx + 1}. ${String(item || '').trim()}`)
      .filter((s) => s.length > 3)
      .join('\n');
  }
  return typeof val === 'string' ? val.trim() : '';
}

export function getSavedScans() {
  try {
    const raw = window.localStorage.getItem(SCAN_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

/**
 * Save a real AI diagnosis record (either 3-language Gemini Vision or local 38-class TFLite)
 * to localStorage.
 */
export function saveScanRecord(record) {
  if (!record || record.rejected || record.className === 'Error') return;
  if (!record.className && !record.diseaseName && !record.localized?.en?.diseaseName) return;

  const entryMeta = record.className ? remedies[record.className] || null : null;
  const enLoc = record.localized?.en || {};
  const isHealthy =
    record.isHealthy ||
    record.severityTier === 'Healthy' ||
    entryMeta?.pathogen_type === 'Healthy' ||
    String(record.className || '').toLowerCase().includes('healthy');

  const status = isHealthy
    ? 'Healthy'
    : record.severityTier === 'Severe'
    ? 'Infected'
    : 'Mild';

  const now = Date.now();
  const newEntry = {
    id: `scan-${now}`,
    source: record.source || 'local',
    className: record.className || null,
    crop:
      enLoc.cropName ||
      record.cropName ||
      entryMeta?.crop ||
      record.className?.split('___')[0]?.replace(/_/g, ' ') ||
      'Plant',
    diseaseName: enLoc.diseaseName || record.diseaseName || null,
    pathogenType:
      record.canonicalPathogenType ||
      record.pathogenType ||
      entryMeta?.pathogen_type ||
      (isHealthy ? 'Healthy' : 'Other'),
    confidence: Number(record.confidence) || 0,
    severityPercent: Number(record.severityPercent) || 0,
    severityTier: record.severityTier || (isHealthy ? 'Healthy' : 'Mild'),
    status,
    localized: record.localized || null,
    symptoms: enLoc.symptoms || record.symptoms || null,
    organicSummary: formatStepsForModal(enLoc.organicTreatment) || record.organicTreatment || null,
    chemicalSummary: formatStepsForModal(enLoc.chemicalTreatment) || record.chemicalTreatment || null,
    preventionTips: formatStepsForModal(enLoc.preventionTips) || record.preventionTips || null,
    imageUrl: typeof record.imageUrl === 'string' ? record.imageUrl : null,
    timestamp: now,
    isDemoResult: Boolean(record.isDemoResult),
  };

  const existing = getSavedScans();
  const updated = [newEntry, ...existing].slice(0, MAX_SAVED_SCANS);

  try {
    window.localStorage.setItem(SCAN_HISTORY_STORAGE_KEY, JSON.stringify(updated));
  } catch (_) {
    const slim = updated.map((item, idx) =>
      idx > 2 ? { ...item, imageUrl: null } : item
    );
    try {
      window.localStorage.setItem(SCAN_HISTORY_STORAGE_KEY, JSON.stringify(slim));
    } catch (__) {
      // Ignore storage limits
    }
  }
}

export function formatRelativeScanTime(timestamp, language = 'en') {
  const tr = getTranslations(language);
  const diffMs = Math.max(0, Date.now() - Number(timestamp || Date.now()));
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return tr.timeAgo.justNow;
  if (mins < 60) return `${mins}${tr.timeAgo.mAgo}`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}${tr.timeAgo.hAgo}`;
  const days = Math.floor(hours / 24);
  if (days === 1) return tr.timeAgo.yesterday;
  return `${days}${tr.timeAgo.dAgo}`;
}

function hydrateScanEntry(scan, language, tr) {
  if (scan.isSample) {
    const loc = tr.scansData[scan.id] || {};
    const meta = remedies[scan.classKey];
    const locRemedy = meta?.[language] || meta?.en || {};
    return {
      ...scan,
      crop: loc.crop || scan.crop,
      condition: loc.condition || scan.condition,
      plot: loc.plot || scan.plot,
      scannedAt: loc.shortTime || loc.scannedAt || scan.scannedAt,
      symptoms: locRemedy.symptoms || '',
      organicSummary: loc.organicSummary || locRemedy.mild_treatment || scan.organicSummary,
      chemicalSummary: loc.chemicalSummary || locRemedy.severe_treatment || scan.chemicalSummary,
    };
  }

  // Multi-language Gemini Vision saved entry
  if (scan.source === 'gemini' || !scan.className || !remedies[scan.className]) {
    const isHealthy = scan.status === 'Healthy' || scan.severityTier === 'Healthy';
    const locActive = scan.localized?.[language] || {};
    const locEn = scan.localized?.en || {};

    const crop = locActive.cropName?.trim() || locEn.cropName?.trim() || scan.crop || 'Plant';
    const condition =
      locActive.diseaseName?.trim() ||
      locEn.diseaseName?.trim() ||
      scan.diseaseName ||
      (isHealthy ? tr.statusLabels.Healthy : 'Detected Issue');

    const symptoms = locActive.symptoms?.trim() || locEn.symptoms?.trim() || scan.symptoms || '';
    const organicSummary =
      formatStepsForModal(locActive.organicTreatment) ||
      formatStepsForModal(locEn.organicTreatment) ||
      scan.organicSummary ||
      '';
    const chemicalSummary =
      formatStepsForModal(locActive.chemicalTreatment) ||
      formatStepsForModal(locEn.chemicalTreatment) ||
      scan.chemicalSummary ||
      '';
    const preventionTips =
      formatStepsForModal(locActive.preventionTips) ||
      formatStepsForModal(locEn.preventionTips) ||
      scan.preventionTips ||
      '';

    return {
      ...scan,
      crop,
      condition,
      plot: tr.recentScansCard.cloudVisionScan || tr.recentScansCard.onDeviceScan,
      scannedAt: formatRelativeScanTime(scan.timestamp, language),
      symptoms,
      organicSummary,
      chemicalSummary,
      preventionTips,
      leafColors: isHealthy
        ? { bg: '#152A14', leaf: '#A3E635', spot: null }
        : scan.status === 'Infected'
        ? { bg: '#31151B', leaf: '#22C55E', spot: '#FB7185' }
        : { bg: '#2B2512', leaf: '#84CC16', spot: '#F59E0B' },
    };
  }

  // Local 38-class entry dynamically localized from remedies.json
  const meta = remedies[scan.className];
  const locRemedy = meta?.[language] || meta?.en || {};
  const rawCrop = meta?.crop || scan.crop || 'Leaf';
  const localizedCrop = CROP_TRANSLATIONS[rawCrop]?.[language] || rawCrop;
  const isHealthy = meta?.pathogen_type === 'Healthy' || scan.status === 'Healthy';

  const condition = isHealthy
    ? tr.statusLabels.Healthy
    : locRemedy.disease_name || scan.className.replace(/___/g, ' ').replace(/_/g, ' ');

  return {
    ...scan,
    crop: localizedCrop,
    condition,
    plot: tr.recentScansCard.onDeviceScan,
    scannedAt: formatRelativeScanTime(scan.timestamp, language),
    symptoms: locRemedy.symptoms || '',
    organicSummary: locRemedy.mild_treatment || '',
    chemicalSummary: locRemedy.severe_treatment || '',
    leafColors: isHealthy
      ? { bg: '#152A14', leaf: '#A3E635', spot: null }
      : scan.status === 'Infected'
      ? { bg: '#31151B', leaf: '#22C55E', spot: '#FB7185' }
      : { bg: '#2B2512', leaf: '#84CC16', spot: '#F59E0B' },
  };
}

export function getRecentScansForDisplay(savedScans = [], language = 'en') {
  const tr = getTranslations(language);

  if (savedScans.length > 0) {
    return {
      hasRealScans: true,
      items: savedScans.map((scan) => hydrateScanEntry(scan, language, tr)),
    };
  }

  const fallbackIds = ['scan-101', 'scan-102', 'scan-104'];
  const samples = fallbackIds
    .map((id) => RECENT_SCANS.find((item) => item.id === id))
    .filter(Boolean)
    .map((item) => hydrateScanEntry({ ...item, isSample: true }, language, tr));

  return {
    hasRealScans: false,
    items: samples,
  };
}

export function getScanSummaryMetrics(savedScans = []) {
  if (savedScans.length > 0) {
    const weekMs = 7 * 24 * 60 * 60 * 1000;
    const now = Date.now();
    const weeklyScans = savedScans.filter(
      (s) => now - Number(s.timestamp || now) <= weekMs
    ).length;
    const activeAlerts = savedScans.filter((s) => s.status !== 'Healthy').length;

    return {
      hasRealScans: true,
      totalScans: savedScans.length,
      weeklyScans,
      activeAlerts,
    };
  }

  return {
    hasRealScans: false,
    totalScans: 3,
    weeklyScans: 3,
    activeAlerts: 2,
  };
}
