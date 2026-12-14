/**
 * scanHistory.js
 * Strictly user-scoped localStorage persistence for leaf scan diagnoses,
 * derived Dashboard metrics (Health Score, Disease Breakdown, Alerts, Charts),
 * and user-scoped Daily Task completion state.
 */

import remedies from '../data/remedies.json';
import { INITIAL_CARE_SCHEDULE } from '../data/dashboardMockData';
import { getTranslations } from '../i18n/translations';
import {
  getActiveUserKey,
  getUserScansStorageKey,
  getUserTasksStorageKey,
} from './userSession';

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

/**
 * Load saved scans strictly for the requested userKey (or active session user).
 * Brand-new users & guests with no saved scans cleanly start with [].
 */
export function getSavedScans(userKey = getActiveUserKey()) {
  try {
    const key = getUserScansStorageKey(userKey);
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

/**
 * Save a real AI diagnosis record strictly under the active user's storage key.
 */
export function saveScanRecord(record, userKey = getActiveUserKey()) {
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

  const storageKey = getUserScansStorageKey(userKey);
  const existing = getSavedScans(userKey);
  const updated = [newEntry, ...existing].slice(0, MAX_SAVED_SCANS);

  try {
    window.localStorage.setItem(storageKey, JSON.stringify(updated));
  } catch (_) {
    const slim = updated.map((item, idx) =>
      idx > 2 ? { ...item, imageUrl: null } : item
    );
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(slim));
    } catch (__) {
      // Ignore storage limits
    }
  }
}

/**
 * Build fresh deduplicated starter tasks (all initially incomplete) for a new user/guest.
 */
export function getStarterTasks() {
  const seen = new Set();
  const list = [];
  for (const t of INITIAL_CARE_SCHEDULE) {
    if (!t?.id || seen.has(t.id)) continue;
    seen.add(t.id);
    list.push({
      id: t.id,
      timeSlot: t.timeSlot || t.due || '',
      title: t.title,
      due: t.due || '',
      priority: t.priority || 'Medium',
      crop: t.crop || 'Field',
      completed: false,
    });
  }
  return list;
}

/**
 * Load user-specific Daily Tasks completion state from localStorage (`plantDoctor_${userKey}_tasks`).
 */
export function getUserTasks(userKey = getActiveUserKey()) {
  const starter = getStarterTasks();
  try {
    const raw = window.localStorage.getItem(getUserTasksStorageKey(userKey));
    if (!raw) return starter;
    const parsed = JSON.parse(raw);

    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const map = parsed.completedById || parsed;
      return starter.map((t) => ({
        ...t,
        completed: Boolean(map[t.id]),
      }));
    }

    if (Array.isArray(parsed)) {
      const completedMap = new Map(parsed.map((item) => [item?.id, Boolean(item?.completed)]));
      return starter.map((t) => ({
        ...t,
        completed: completedMap.has(t.id) ? completedMap.get(t.id) : false,
      }));
    }

    return starter;
  } catch (_) {
    return starter;
  }
}

/**
 * Persist user-specific Daily Tasks completion state under `plantDoctor_${userKey}_tasks`.
 */
export function saveUserTasks(tasks, userKey = getActiveUserKey()) {
  if (!Array.isArray(tasks)) return;
  try {
    const completedById = {};
    for (const t of tasks) {
      if (t?.id) completedById[t.id] = Boolean(t.completed);
    }
    window.localStorage.setItem(
      getUserTasksStorageKey(userKey),
      JSON.stringify({ completedById, updatedAt: Date.now() })
    );
  } catch (_) {
    // Ignore storage limits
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

export function hydrateScanEntry(scan, language, tr = getTranslations(language)) {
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

/**
 * Returns strictly the active user's hydrated scans (never falling back to global sample scans).
 */
export function getRecentScansForDisplay(savedScans = [], language = 'en') {
  const tr = getTranslations(language);

  if (!Array.isArray(savedScans) || savedScans.length === 0) {
    return {
      hasRealScans: false,
      items: [],
    };
  }

  return {
    hasRealScans: true,
    items: savedScans.map((scan) => hydrateScanEntry(scan, language, tr)),
  };
}

/**
 * Returns strictly the active user's scan totals & active disease alert count (0 when empty).
 */
export function getScanSummaryMetrics(savedScans = []) {
  if (!Array.isArray(savedScans) || savedScans.length === 0) {
    return {
      hasRealScans: false,
      totalScans: 0,
      weeklyScans: 0,
      activeAlerts: 0,
    };
  }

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

/**
 * Compute Plant Health Score metrics exclusively from the active user's saved scans.
 */
export function getUserHealthScoreMetrics(savedScans = [], language = 'en') {
  const tr = getTranslations(language);

  if (!Array.isArray(savedScans) || savedScans.length === 0) {
    return {
      hasRealScans: false,
      score: 0,
      displayScore: '--',
      statusText: tr.healthScore.noScansYet,
      trendText: tr.healthScore.noScansTrend,
    };
  }

  let totalHealth = 0;
  for (const s of savedScans) {
    const isHealthy = s.status === 'Healthy' || s.severityTier === 'Healthy';
    if (isHealthy) {
      totalHealth += 100;
    } else {
      const sev = Number(s.severityPercent) || 0;
      const defaultPenalty = s.status === 'Infected' ? 38 : 16;
      const penalty = Math.max(sev, defaultPenalty);
      totalHealth += Math.max(0, Math.min(100, 100 - penalty));
    }
  }

  const score = Math.round(totalHealth / savedScans.length);
  const healthyCount = savedScans.filter(
    (s) => s.status === 'Healthy' || s.severityTier === 'Healthy'
  ).length;

  const qualityTier = score >= 80 ? tr.healthScore.good : tr.healthScore.attentionNeeded;
  const statusBadge = score >= 75 ? tr.healthScore.statusHealthy : tr.healthScore.statusWatch;

  return {
    hasRealScans: true,
    score,
    displayScore: `${score}%`,
    statusText: `${qualityTier} • ${statusBadge}`,
    trendText: `${healthyCount}/${savedScans.length} ${tr.charts.healthy.toLowerCase()} • ${tr.charts.liveSummary}`,
  };
}

/**
 * Aggregate per-user Disease Breakdown & Crop Distribution exclusively from savedScans.
 */
export function getUserDiseaseBreakdown(savedScans = [], language = 'en') {
  const tr = getTranslations(language);

  if (!Array.isArray(savedScans) || savedScans.length === 0) {
    return {
      hasRealScans: false,
      diseaseItems: [],
      cropItems: [],
    };
  }

  const hydrated = savedScans.map((s) => hydrateScanEntry(s, language, tr));

  // Aggregate Diseases (non-healthy first; if all scans healthy, show Healthy summary)
  const nonHealthy = hydrated.filter((s) => s.status !== 'Healthy');
  const diseaseSource = nonHealthy.length > 0 ? nonHealthy : hydrated;
  const diseaseMap = new Map();

  for (const scan of diseaseSource) {
    const key = scan.condition || 'Unknown';
    const prev = diseaseMap.get(key) || {
      id: key,
      label: key,
      count: 0,
      confidenceSum: 0,
      infectedCount: 0,
      isHealthyGroup: scan.status === 'Healthy',
    };
    prev.count += 1;
    prev.confidenceSum += Number(scan.confidence) || 0;
    if (scan.status === 'Infected') prev.infectedCount += 1;
    diseaseMap.set(key, prev);
  }

  const denom = diseaseSource.length || 1;
  const diseaseItems = Array.from(diseaseMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 4)
    .map((entry) => {
      const avgConf = Math.round((entry.confidenceSum / entry.count) * 10) / 10;
      const percent = Math.max(8, Math.round((entry.count / denom) * 100));
      const color = entry.isHealthyGroup
        ? '#A3E635'
        : entry.infectedCount > 0
        ? '#FB7185'
        : '#F59E0B';
      return {
        id: entry.id,
        label: entry.label,
        percent,
        rightValue: `${entry.count} • ${avgConf}%`,
        color,
      };
    });

  // Aggregate Crops
  const cropMap = new Map();
  for (const scan of hydrated) {
    const key = scan.crop || 'Plant';
    const isHealthy = scan.status === 'Healthy' || scan.severityTier === 'Healthy';
    const healthVal = isHealthy
      ? 100
      : Math.max(0, 100 - Math.max(Number(scan.severityPercent) || 0, scan.status === 'Infected' ? 35 : 15));
    const prev = cropMap.get(key) || {
      id: key,
      label: key,
      count: 0,
      healthSum: 0,
    };
    prev.count += 1;
    prev.healthSum += healthVal;
    cropMap.set(key, prev);
  }

  const cropItems = Array.from(cropMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 4)
    .map((entry) => {
      const healthPercent = Math.round(entry.healthSum / entry.count);
      const color =
        healthPercent >= 80 ? '#A3E635' : healthPercent >= 60 ? '#F59E0B' : '#FB7185';
      return {
        id: entry.id,
        label: entry.label,
        percent: Math.max(8, healthPercent),
        rightValue: `${healthPercent}%`,
        color,
      };
    });

  return {
    hasRealScans: true,
    diseaseItems,
    cropItems,
  };
}

/**
 * Compute Healthy / Mild Stress / Diseased slices strictly from the active user's scans.
 */
export function getUserHealthDistribution(savedScans = [], language = 'en') {
  const tr = getTranslations(language);
  const total = Array.isArray(savedScans) ? savedScans.length : 0;

  let healthy = 0;
  let mild = 0;
  let diseased = 0;

  if (total > 0) {
    for (const s of savedScans) {
      if (s.status === 'Healthy' || s.severityTier === 'Healthy') healthy += 1;
      else if (s.status === 'Infected' || s.severityTier === 'Severe') diseased += 1;
      else mild += 1;
    }
  }

  const pct = (count) => (total > 0 ? Math.round((count / total) * 100) : 0);

  return {
    total,
    slices: [
      { id: 'healthy', label: tr.charts.healthy, count: healthy, percent: pct(healthy), color: '#A3E635' },
      { id: 'mild', label: tr.charts.mildStress, count: mild, percent: pct(mild), color: '#FBBF24' },
      { id: 'diseased', label: tr.charts.diseased, count: diseased, percent: pct(diseased), color: '#FB7185' },
    ],
  };
}

/**
 * Compute 7-day or 30-day scan vs infection buckets strictly from the active user's scans.
 */
export function getUserScanTrend(savedScans = [], range = '7d') {
  const list = Array.isArray(savedScans) ? savedScans : [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const now = new Date();

  if (range === '30d') {
    const dayMs = 86_400_000;
    const buckets = [
      { label: 'Wk 1', total: 0, infected: 0 },
      { label: 'Wk 2', total: 0, infected: 0 },
      { label: 'Wk 3', total: 0, infected: 0 },
      { label: 'Wk 4', total: 0, infected: 0 },
    ];
    for (const s of list) {
      const ageDays = Math.floor((now.getTime() - Number(s.timestamp || now.getTime())) / dayMs);
      if (ageDays < 0 || ageDays >= 28) continue;
      // Wk 4 is most recent (0-6 days ago), Wk 1 is 21-27 days ago
      const bucketIdx = Math.max(0, Math.min(3, 3 - Math.floor(ageDays / 7)));
      buckets[bucketIdx].total += 1;
      if (s.status !== 'Healthy' && s.severityTier !== 'Healthy') {
        buckets[bucketIdx].infected += 1;
      }
    }
    return buckets;
  }

  const buckets = [];
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    buckets.push({
      key: `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`,
      label: dayNames[d.getDay()],
      total: 0,
      infected: 0,
    });
  }

  for (const s of list) {
    const d = new Date(Number(s.timestamp || now.getTime()));
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    const match = buckets.find((b) => b.key === key);
    if (match) {
      match.total += 1;
      if (s.status !== 'Healthy' && s.severityTier !== 'Healthy') {
        match.infected += 1;
      }
    }
  }

  return buckets;
}
