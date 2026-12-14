import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  formatGpsCoords,
  getCachedLocationData,
  saveCachedLocationData,
  detectCurrentPosition,
  fetchReverseGeocode,
  fetchOpenMeteoWeather,
} from '../utils/liveLocationWeather';
import './DashboardPage.css';
import { initModel } from '../utils/tfliteRunner';
import {
  getSavedScans,
  getScanSummaryMetrics,
  getUserHealthScoreMetrics,
  getUserTasks,
  saveUserTasks,
  getStarterTasks,
} from '../utils/scanHistory';
import {
  normalizeUserKey,
  setActiveUserKey,
  clearActiveUserSession,
  getUserScansStorageKey,
  getUserTasksStorageKey,
} from '../utils/userSession';
import {
  SUPPORTED_LANGUAGES,
  getTranslations,
} from '../i18n/translations';
import {
  FIELD_PLOTS,
  INITIAL_NOTIFICATIONS,
} from '../data/dashboardMockData';
import {
  ResilienceGaugeCard,
  CropDiseaseBreakdownCard,
  HealthDistributionChart,
  ScanTrendChart,
} from './dashboard/DashboardCharts';
import {
  WeatherConditionsCard,
  FieldHealthMapPanel,
  DailyTasksGlassCard,
  RecentLeafScansCard,
  RecentScansGlassList,
  MonitoredCropsGlassGrid,
  KnowledgeHubGlassGrid,
  DashboardModal,
} from './dashboard/DashboardWidgets';

const ZOOM_LEVELS = [
  { id: 'in', scale: 1.12, percent: '112%' },
  { id: 'base', scale: 1.0, percent: '100%' },
  { id: 'out', scale: 1.0, percent: '90%' },
];

/**
 * Plant Doctor AI — Dark-Olive Glassmorphic Perimeter Dashboard
 * Layered over a full-bleed aerial farmland backdrop with open-center composition
 * on desktop and clean glass stack on mobile (viewport-fit=cover safe-area friendly).
 * Supports synced English, Kannada, and Hindi translations and live scan history.
 *
 * @param {{
 *   user?: { identifier?: string, isGuest?: boolean },
 *   language?: string,
 *   onLanguageChange?: (code: string) => void,
 *   onOpenScanner: (source?: 'camera' | 'gallery') => void,
 *   onLogout?: () => void
 * }} props
 */
export default function DashboardPage({
  user,
  userKey,
  language = 'en',
  onLanguageChange,
  onOpenScanner,
  onLogout,
}) {
  const resolvedUserKey = userKey || normalizeUserKey(user);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [activePlotIdx, setActivePlotIdx] = useState(0);
  const [activeCam, setActiveCam] = useState('Cam 1');
  const [zoomIdx, setZoomIdx] = useState(1); // 0=In, 1=100%, 2=Out
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [unreadAlerts, setUnreadAlerts] = useState(true);
  const [tasks, setTasks] = useState(() => getUserTasks(resolvedUserKey));
  const [savedScans, setSavedScans] = useState(() => getSavedScans(resolvedUserKey));
  const [modelStatus, setModelStatus] = useState({ checking: true, ready: false });
  const [selectedReport, setSelectedReport] = useState(null);
  const [selectedTip, setSelectedTip] = useState(null);
  const [now, setNow] = useState(() => new Date());
  const [liveData, setLiveData] = useState(() => getCachedLocationData());
  const [isLocating, setIsLocating] = useState(() => !getCachedLocationData());
  const [locationError, setLocationError] = useState(false);

  const liveDataRef = useRef(liveData);
  const languageRef = useRef(language);
  useEffect(() => {
    liveDataRef.current = liveData;
  }, [liveData]);
  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  const refreshLiveLocation = useCallback(async () => {
    setIsLocating(true);
    setLocationError(false);

    try {
      const { lat, lon } = await detectCurrentPosition();
      const prev = liveDataRef.current;
      const movedSignificantly =
        !prev ||
        Math.abs(lat - prev.lat) > 0.005 ||
        Math.abs(lon - prev.lon) > 0.005;

      const baseState = {
        lat,
        lon,
        places: movedSignificantly ? {} : { ...(prev?.places || {}) },
        weather: movedSignificantly ? null : prev?.weather || null,
        updatedAt: Date.now(),
      };
      liveDataRef.current = baseState;
      setLiveData(baseState);
      saveCachedLocationData(baseState);

      const reqLang = languageRef.current || 'en';
      const [geoRes, weatherRes] = await Promise.allSettled([
        fetchReverseGeocode(lat, lon, reqLang),
        fetchOpenMeteoWeather(lat, lon),
      ]);

      const merged = {
        ...baseState,
        places:
          geoRes.status === 'fulfilled' && geoRes.value
            ? { ...baseState.places, [reqLang]: geoRes.value }
            : baseState.places,
        weather:
          weatherRes.status === 'fulfilled' && weatherRes.value
            ? weatherRes.value
            : baseState.weather,
        updatedAt: Date.now(),
      };
      liveDataRef.current = merged;
      setLiveData(merged);
      saveCachedLocationData(merged);
    } catch {
      if (!liveDataRef.current) {
        setLocationError(true);
      }
    } finally {
      setIsLocating(false);
    }
  }, []);

  useEffect(() => {
    refreshLiveLocation();
  }, [refreshLiveLocation]);

  useEffect(() => {
    const current = liveDataRef.current;
    if (!current || typeof current.lat !== 'number' || typeof current.lon !== 'number') {
      return;
    }
    if (current.places?.[language]) {
      return;
    }

    let cancelled = false;
    fetchReverseGeocode(current.lat, current.lon, language)
      .then((geoInfo) => {
        if (cancelled || !geoInfo) return;
        const prev = liveDataRef.current;
        if (!prev) return;
        const updated = {
          ...prev,
          places: { ...(prev.places || {}), [language]: geoInfo },
        };
        liveDataRef.current = updated;
        setLiveData(updated);
        saveCachedLocationData(updated);
      })
      .catch(() => {
        // Offline or blocked: keep existing cached place name cleanly
      });

    return () => {
      cancelled = true;
    };
  }, [language]);

  const tr = getTranslations(language);
  const langMeta =
    SUPPORTED_LANGUAGES.find((item) => item.code === language) || SUPPORTED_LANGUAGES[0];

  const topTabs = [
    { id: 'dashboard', label: tr.tabs.dashboard },
    { id: 'crops', label: tr.tabs.crops },
    { id: 'report', label: tr.tabs.report },
    { id: 'pest', label: tr.tabs.pest },
  ];

  // Keep in-memory session synced and reload isolated user scans & tasks whenever active account changes
  useEffect(() => {
    setActiveUserKey(resolvedUserKey);
    setSavedScans(getSavedScans(resolvedUserKey));
    setTasks(getUserTasks(resolvedUserKey));
    setSelectedReport(null);
    setSelectedTip(null);
    setSearchQuery('');
    setShowNotifications(false);
    setShowProfileMenu(false);
    setActiveTab('dashboard');
  }, [resolvedUserKey]);

  // Refresh saved scans & tasks for active user when dashboard regains focus or storage changes
  useEffect(() => {
    const scansKey = getUserScansStorageKey(resolvedUserKey);
    const tasksKey = getUserTasksStorageKey(resolvedUserKey);

    const syncUserData = (event) => {
      if (event?.type === 'storage' && event.key && event.key !== scansKey && event.key !== tasksKey) {
        return;
      }
      setSavedScans(getSavedScans(resolvedUserKey));
      setTasks(getUserTasks(resolvedUserKey));
    };

    syncUserData();
    window.addEventListener('focus', syncUserData);
    window.addEventListener('storage', syncUserData);
    return () => {
      window.removeEventListener('focus', syncUserData);
      window.removeEventListener('storage', syncUserData);
    };
  }, [resolvedUserKey]);

  // Warm up on-device TFLite model while dashboard loads
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await initModel();
        if (active) setModelStatus({ checking: false, ready: Boolean(res?.modelLoaded) });
      } catch {
        if (active) setModelStatus({ checking: false, ready: false });
      }
    })();
    return () => { active = false; };
  }, []);

  // Update live date/time every 30s
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const rawPlot = FIELD_PLOTS[activePlotIdx] || FIELD_PLOTS[0];
  const plotText = tr.plots[rawPlot.id] || {};
  const isLivePlot = activePlotIdx === 0;
  const hasLiveCoords =
    typeof liveData?.lat === 'number' && typeof liveData?.lon === 'number';
  const liveCoordsStr = hasLiveCoords ? formatGpsCoords(liveData.lat, liveData.lon) : '';
  const localizedPlace =
    liveData?.places?.[language] ||
    liveData?.places?.en ||
    Object.values(liveData?.places || {})[0] ||
    null;
  const liveWeather = liveData?.weather || null;

  let plot = { ...rawPlot, ...plotText, highWindWarning: false };
  if (isLivePlot) {
    const hasWind = typeof liveWeather?.windKmh === 'number';
    const highWindWarning = hasWind && liveWeather.windKmh >= 15;
    const windDesc = highWindWarning ? tr.weather.strongWind : tr.weather.calmWind;

    const liveFieldName =
      isLocating && !hasLiveCoords
        ? tr.location.locating
        : localizedPlace?.locality
          ? `${localizedPlace.locality} ${tr.location.fieldSuffix}`
          : tr.location.myFarmTitle;

    const liveLocationLabel =
      isLocating && !hasLiveCoords
        ? tr.location.detecting
        : localizedPlace?.fullLocation
          ? localizedPlace.fullLocation
          : hasLiveCoords
            ? liveCoordsStr
            : locationError
              ? tr.location.unavailableRetry
              : tr.location.detecting;

    plot = {
      ...plot,
      name: liveFieldName,
      gps: hasLiveCoords
        ? liveCoordsStr
        : isLocating
          ? tr.location.locating
          : '--° --, --° --',
      location: liveLocationLabel,
      tempC: typeof liveWeather?.tempC === 'number' ? liveWeather.tempC : '--',
      humidity: typeof liveWeather?.humidity === 'number' ? liveWeather.humidity : '--',
      highWindWarning,
      weatherRisk: highWindWarning ? tr.weather.highWindSpray : tr.weather.optimalSpray,
      weatherCondition: hasWind
        ? `${windDesc} • ${liveWeather.windKmh} ${tr.weather.windUnit}`
        : isLocating
          ? tr.location.locating
          : tr.weather.fetchingWeather,
    };
  }
  const scanMetrics = getScanSummaryMetrics(savedScans);
  const healthScoreMetrics = getUserHealthScoreMetrics(savedScans, language);

  const displayName =
    user?.identifier && user.identifier !== 'Guest'
      ? user.identifier.split('@')[0]
      : tr.nav.grower;
  const displayRole = user?.isGuest ? tr.nav.fieldExplorer : tr.nav.leadAgronomist;
  const avatarLetter = displayName.charAt(0).toUpperCase() || 'G';

  const dateText = now.toLocaleDateString(langMeta.dateLocale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timeText = now.toLocaleTimeString(langMeta.dateLocale, {
    hour: '2-digit',
    minute: '2-digit',
  });

  // Backdrop transform from Zoom + Camera angle selection
  const zoomScale = ZOOM_LEVELS[zoomIdx]?.scale ?? 1.0;
  const camShift = activeCam === 'Cam 1' ? '0px, 0px' : activeCam === 'Cam 2' ? '-12px, 6px' : '12px, -6px';

  const handleToggleTask = (id) => {
    setTasks((prev) => {
      const next = prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
      saveUserTasks(next, resolvedUserKey);
      return next;
    });
  };

  const handleSignOutClick = () => {
    setShowProfileMenu(false);
    setShowNotifications(false);
    setSelectedReport(null);
    setSelectedTip(null);
    setSearchQuery('');
    setSavedScans([]);
    setTasks(getStarterTasks());
    clearActiveUserSession();
    onLogout?.();
  };

  return (
    <div className="olive-dash-root flex flex-col">
      {/* ===== 1. Fixed Full-Bleed Aerial Farmland Backdrop + Vignette ===== */}
      <div className="olive-backdrop-layer" aria-hidden="true">
        <div
          className="olive-backdrop-img"
          style={{ transform: `translate(${camShift}) scale(${zoomScale})` }}
        />
        <div className="olive-backdrop-vignette" />
      </div>

      {/* ===== Foreground Glass Interface ===== */}
      <div className="relative z-10 flex-1 flex flex-col justify-between max-w-[1440px] w-full mx-auto px-3 sm:px-5 lg:px-7 py-3 sm:py-4 gap-3 sm:gap-4">
        {/* ===== 3. Top Floating Navigation Bar ===== */}
        <header className="olive-glass rounded-2xl xl:rounded-full px-3.5 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          {/* Left: Glowing lime-green leaf logo + Plant Doctor AI */}
          <div className="order-1 flex items-center gap-2.5 flex-shrink-0">
            <div className="olive-logo-glow w-9 h-9 rounded-full flex items-center justify-center p-1.5">
              <img
                src="/leaf-icon.svg"
                alt="Plant Doctor AI logo"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="font-bold text-sm sm:text-base tracking-tight text-white whitespace-nowrap">
              {tr.brandName} <span className="text-[#A3E635]">AI</span>
            </span>
          </div>

          {/* Center: Search Button/Bar + Horizontal Navigation Tabs */}
          <div className="order-4 xl:order-2 w-full xl:w-auto flex items-center gap-2 overflow-x-auto olive-scroll-strip pt-1 xl:pt-0">
            {/* Compact Search Icon Toggle */}
            <div className="flex items-center flex-shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen((o) => !o)}
                aria-label={tr.nav.searchToggle}
                className={`w-8 h-8 rounded-full flex items-center justify-center border transition-colors ${searchOpen || searchQuery
                    ? 'bg-[#A3E635]/20 border-[#A3E635]/50 text-[#A3E635]'
                    : 'bg-white/10 border-white/15 text-white hover:bg-white/15'
                  }`}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                </svg>
              </button>
              {searchOpen && (
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={tr.nav.searchPlaceholder}
                  aria-label={tr.nav.searchAria}
                  className="ml-2 w-36 sm:w-44 px-3 py-1 rounded-full bg-black/45 border border-white/20 text-xs text-white placeholder:text-[#A8B5A8] focus:outline-none focus:border-[#A3E635]"
                />
              )}
            </div>

            <nav aria-label="Dashboard Navigation" className="flex items-center gap-1 sm:gap-1.5">
              {topTabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${isActive
                        ? 'olive-glass-pill text-white shadow-sm'
                        : 'text-[#A8B5A8] hover:text-white hover:bg-white/5'
                      }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Frosted-Glass Language Toggle Pill: English | ಕನ್ನಡ | हिंदी */}
          <div className="order-3 sm:order-2 xl:order-3 w-full sm:w-auto flex justify-center sm:justify-end flex-shrink-0">
            <div
              className="inline-flex items-center rounded-full bg-black/35 border border-white/15 backdrop-blur-md p-0.5 shadow-inner"
              role="group"
              aria-label="Language selector"
            >
              {SUPPORTED_LANGUAGES.map(({ code, label }) => {
                const isActive = language === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onLanguageChange?.(code)}
                    aria-label={`Switch to ${label}`}
                    aria-pressed={isActive}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635] ${
                      isActive
                        ? 'bg-[#A3E635] text-[#102008] font-bold shadow-[0_0_14px_rgba(163,230,53,0.45)]'
                        : 'text-[#D1DBD1] hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Glowing Lime "+" Scan CTA + Bell + Profile Pill */}
          <div className="order-2 sm:order-3 xl:order-4 flex items-center gap-2 sm:gap-2.5 flex-shrink-0">
            {/* Glowing Lime-Green Circular "+" Quick-Action Button wired to Scanner */}
            <button
              type="button"
              onClick={() => onOpenScanner('camera')}
              aria-label={tr.nav.scanQuickAria}
              title={tr.nav.scanQuickTitle}
              className="olive-lime-cta w-9 h-9 rounded-full flex items-center justify-center font-extrabold text-xl leading-none"
            >
              +
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowNotifications((prev) => !prev);
                  setShowProfileMenu(false);
                  setUnreadAlerts(false);
                }}
                aria-label={tr.nav.notificationsAria}
                className="relative w-9 h-9 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
                </svg>
                {unreadAlerts && (
                  <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-rose-400 ring-2 ring-[#101a0f]" />
                )}
              </button>

              {showNotifications && (
                <div
                  className="olive-glass absolute right-0 mt-2 w-72 p-3 z-50 border border-white/20 shadow-2xl"
                  style={{ background: 'rgba(14, 24, 13, 0.92)' }}
                >
                  <div className="flex items-center justify-between pb-2 border-b border-white/10 text-xs">
                    <span className="font-bold text-white">{tr.nav.cropAlerts}</span>
                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                      className="text-[#A8B5A8] hover:text-white"
                    >
                      {tr.nav.close}
                    </button>
                  </div>
                  <div className="divide-y divide-white/10 mt-1">
                    {INITIAL_NOTIFICATIONS.map((n) => {
                      const loc = tr.notificationsData[n.id] || {};
                      return (
                        <div key={n.id} className="py-2">
                          <div className="text-xs font-semibold text-white leading-snug">
                            {loc.title || n.title}
                          </div>
                          <div className="text-[10px] text-[#A8B5A8] mt-0.5">
                            {loc.time || n.time}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Pill (Avatar + Name + Role + Chevron) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowProfileMenu((prev) => !prev);
                  setShowNotifications(false);
                }}
                aria-label={tr.nav.userProfileAria}
                className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 transition-colors"
              >
                <span className="w-7 h-7 rounded-full bg-[#A3E635] text-[#102008] font-extrabold text-xs flex items-center justify-center">
                  {avatarLetter}
                </span>
                <span className="hidden sm:block text-left leading-tight">
                  <span className="block text-xs font-bold text-white max-w-[90px] truncate">
                    {displayName}
                  </span>
                  <span className="block text-[10px] text-[#A8B5A8]">{displayRole}</span>
                </span>
                <svg className="w-3.5 h-3.5 text-[#A8B5A8]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </button>

              {showProfileMenu && (
                <div
                  className="olive-glass absolute right-0 mt-2 w-60 p-3.5 z-50 border border-white/20 shadow-2xl space-y-2.5"
                  style={{ background: 'rgba(14, 24, 13, 0.94)' }}
                >
                  <div className="text-xs">
                    <div className="font-bold text-white truncate">
                      {user?.isGuest ? tr.nav.guestAgronomist : user?.identifier || displayName}
                    </div>
                    <div className="text-[11px] text-[#A3E635] mt-0.5">
                      {modelStatus.checking
                        ? tr.nav.aiChecking
                        : modelStatus.ready
                          ? tr.nav.aiReadyCompact
                          : tr.nav.aiScannerReadyCompact}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5 pt-2 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfileMenu(false);
                        onOpenScanner('camera');
                      }}
                      className="olive-lime-cta w-full py-1.5 rounded-lg text-xs font-bold"
                    >
                      {tr.nav.openLeafScanner}
                    </button>
                    {onLogout && (
                      <button
                        type="button"
                        onClick={handleSignOutClick}
                        className="w-full py-1.5 rounded-lg text-xs font-semibold bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-400/30 transition-colors"
                      >
                        {tr.nav.signOut}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ===== Main Perimeter Composition / Tab Views ===== */}
        {activeTab === 'dashboard' ? (
          <main className="flex-1 flex flex-col justify-between gap-4">
            {/* Upper Perimeter Row: Left Stack + Open Aerial Center + Right Tall Diagnostics Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              {/* Left Side: Floating Field Header + Left Column Glass Cards */}
              <div className="lg:col-span-4 xl:col-span-3 flex flex-col justify-between gap-3.5">
                {/* 4. Floating Field Header (Top-Left over open aerial view) */}
                <section aria-label="Active Field Header" className="px-1 pt-1 olive-text-shadow">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                    <h1 className="olive-heading text-xl sm:text-2xl font-extrabold leading-tight">
                      {plot.name}
                    </h1>
                    <span className="font-mono text-[11px] font-medium text-[#A3E635]">
                      {plot.gps}
                    </span>
                    {isLivePlot && hasLiveCoords && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#A3E635]/15 text-[#A3E635] border border-[#A3E635]/30">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#A3E635] animate-pulse" />
                        {tr.location.liveGps}
                      </span>
                    )}
                  </div>

                  {/* Metadata row: location, current date, live time */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-[#D1DBD1] mt-1.5">
                    <span className="inline-flex items-center gap-1">
                      <svg className="w-3.5 h-3.5 text-[#A3E635] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                      </svg>
                      {isLivePlot && locationError && !hasLiveCoords ? (
                        <button
                          type="button"
                          onClick={refreshLiveLocation}
                          className="text-amber-300 hover:text-amber-200 underline underline-offset-2 transition-colors"
                        >
                          {plot.location}
                        </button>
                      ) : (
                        <span>{plot.location}</span>
                      )}
                      {isLivePlot && (
                        <button
                          type="button"
                          onClick={refreshLiveLocation}
                          disabled={isLocating}
                          title={tr.location.refreshLabel}
                          aria-label={tr.location.refreshLabel}
                          className="ml-0.5 p-1 rounded-full text-[#A8B5A8] hover:text-[#A3E635] hover:bg-white/10 disabled:opacity-50 transition-colors"
                        >
                          <svg
                            className={`w-3 h-3 ${isLocating ? 'animate-spin text-[#A3E635]' : ''}`}
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2.2}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
                            />
                          </svg>
                        </button>
                      )}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <svg className="w-3.5 h-3.5 text-[#A3E635]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5" />
                      </svg>
                      {dateText}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <svg className="w-3.5 h-3.5 text-[#A3E635]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {timeText}
                    </span>
                  </div>

                  {/* Quick Camera & Gallery Scan Actions cleanly integrated */}
                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    <button
                      type="button"
                      onClick={() => onOpenScanner('camera')}
                      className="olive-lime-cta px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
                      </svg>
                      <span>{tr.hero.scanLeaf}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenScanner('gallery')}
                      className="olive-glass px-3 py-1.5 rounded-full text-xs font-semibold text-white hover:border-[#A3E635]/40 inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <span>{tr.hero.uploadPhoto}</span>
                    </button>
                  </div>
                </section>

                {/* 5. Left Column Glass Cards */}
                <ResilienceGaugeCard
                  score={healthScoreMetrics.score}
                  displayScore={healthScoreMetrics.displayScore}
                  status={healthScoreMetrics.statusText}
                  trendText={healthScoreMetrics.trendText}
                  language={language}
                  onOpenReport={() => setActiveTab('report')}
                />
                <WeatherConditionsCard plot={plot} language={language} />
              </div>

              {/* Open Upper-Center Aerial Farmland Showcase Space on Desktop */}
              <div className="hidden lg:flex lg:col-span-4 xl:col-span-5 pointer-events-none items-start justify-center pt-2">
                <div className="olive-glass-pill px-3.5 py-1.5 rounded-full inline-flex items-center gap-2 text-[11px] font-semibold text-white/95 shadow-lg text-center">
                  <span
                    className={`w-2 h-2 rounded-full flex-shrink-0 ${modelStatus.ready ? 'bg-[#A3E635]' : 'bg-amber-300 animate-pulse'
                      }`}
                  />
                  <span>
                    {modelStatus.checking
                      ? tr.hero.initializingAi
                      : modelStatus.ready
                        ? tr.hero.aiReadyPill
                        : tr.hero.scannerReadyPill}
                  </span>
                </div>
              </div>

              {/* 6. Right Column Tall Glass Panel (Field Health Map & AI Diagnostics) */}
              <div className="lg:col-span-4 xl:col-span-4">
                <FieldHealthMapPanel
                  plot={plot}
                  scanMetrics={scanMetrics}
                  language={language}
                  onOpenInsights={() => setActiveTab('pest')}
                  onOpenScanner={() => onOpenScanner('camera')}
                />
              </div>
            </div>

            {/* 7. Bottom Row — Three Glass Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-5">
                <DailyTasksGlassCard
                  tasks={tasks}
                  onToggleTask={handleToggleTask}
                  filterQuery={searchQuery}
                  language={language}
                />
              </div>
              <div className="lg:col-span-4">
                <CropDiseaseBreakdownCard
                  savedScans={savedScans}
                  filterQuery={searchQuery}
                  language={language}
                  onOpenPestDisease={() => setActiveTab('pest')}
                  onOpenScanner={() => onOpenScanner('camera')}
                />
              </div>
              <div className="lg:col-span-3">
                <RecentLeafScansCard
                  savedScans={savedScans}
                  language={language}
                  onViewReport={setSelectedReport}
                  onOpenScanner={() => onOpenScanner('camera')}
                />
              </div>
            </div>
          </main>
        ) : activeTab === 'crops' ? (
          <main className="flex-1 space-y-4">
            <MonitoredCropsGlassGrid
              filterQuery={searchQuery}
              language={language}
              onOpenScanner={() => onOpenScanner('camera')}
            />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-8">
                <DailyTasksGlassCard
                  tasks={tasks}
                  onToggleTask={handleToggleTask}
                  filterQuery={searchQuery}
                  language={language}
                />
              </div>
              <div className="lg:col-span-4">
                <RecentLeafScansCard
                  savedScans={savedScans}
                  language={language}
                  onViewReport={setSelectedReport}
                  onOpenScanner={() => onOpenScanner('camera')}
                />
              </div>
            </div>
          </main>
        ) : activeTab === 'report' ? (
          <main className="flex-1 space-y-4">
            <RecentScansGlassList
              savedScans={savedScans}
              filterQuery={searchQuery}
              language={language}
              onViewReport={setSelectedReport}
              onOpenScanner={() => onOpenScanner('camera')}
            />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5">
                <HealthDistributionChart savedScans={savedScans} language={language} />
              </div>
              <div className="lg:col-span-7">
                <ScanTrendChart savedScans={savedScans} language={language} />
              </div>
            </div>
          </main>
        ) : (
          <main className="flex-1 space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5">
                <CropDiseaseBreakdownCard
                  savedScans={savedScans}
                  filterQuery={searchQuery}
                  language={language}
                  onOpenPestDisease={() => onOpenScanner('camera')}
                  onOpenScanner={() => onOpenScanner('camera')}
                />
              </div>
              <div className="lg:col-span-7">
                <FieldHealthMapPanel
                  plot={plot}
                  scanMetrics={scanMetrics}
                  language={language}
                  onOpenInsights={() => onOpenScanner('camera')}
                  onOpenScanner={() => onOpenScanner('camera')}
                />
              </div>
            </div>
            <KnowledgeHubGlassGrid
              filterQuery={searchQuery}
              language={language}
              onSelectTip={setSelectedTip}
            />
          </main>
        )}

        {/* ===== 8. Bottom Floating Control Dock ===== */}
        <footer className="olive-glass rounded-2xl lg:rounded-full px-3.5 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2.5 text-xs">
          {/* Quick Camera Toggles */}
          <div className="flex items-center gap-1.5">
            {['Cam 1', 'Cam 2', 'Cam 3'].map((cam, idx) => (
              <button
                key={cam}
                type="button"
                onClick={() => setActiveCam(cam)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors ${activeCam === cam
                    ? 'bg-[#A3E635]/20 text-[#A3E635] border border-[#A3E635]/40'
                    : 'text-[#A8B5A8] hover:text-white hover:bg-white/5'
                  }`}
              >
                {tr.dock.camPrefix} {idx + 1}
              </button>
            ))}
          </div>

          {/* Field / Plot Switcher Tabs */}
          <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto olive-scroll-strip">
            {FIELD_PLOTS.map((p, idx) => {
              const pTabLabel =
                idx === 0
                  ? localizedPlace?.locality || tr.location.liveGps
                  : tr.plots[p.id]?.tabLabel || p.tabLabel;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActivePlotIdx(idx)}
                  className={`px-3 py-1 rounded-full text-[11px] whitespace-nowrap transition-all ${activePlotIdx === idx
                      ? 'bg-white/15 font-bold text-white border border-white/20'
                      : 'font-medium text-[#A8B5A8] hover:text-white'
                    }`}
                >
                  {pTabLabel}
                </button>
              );
            })}
          </div>

          {/* Zoom Indicator: In | 100% view | Out */}
          <div className="inline-flex items-center gap-1.5 bg-black/35 border border-white/10 rounded-full px-2.5 py-1 text-[11px] whitespace-nowrap">
            <button
              type="button"
              onClick={() => setZoomIdx(0)}
              className={`font-semibold transition-colors ${zoomIdx === 0 ? 'text-[#A3E635]' : 'text-[#A8B5A8] hover:text-white'
                }`}
            >
              {tr.dock.inLabel}
            </button>
            <span className="text-white/25">|</span>
            <button
              type="button"
              onClick={() => setZoomIdx(1)}
              className={`font-semibold transition-colors ${zoomIdx === 1 ? 'text-white' : 'text-[#A8B5A8] hover:text-white'
                }`}
            >
              {ZOOM_LEVELS[zoomIdx]?.percent || '100%'} {tr.dock.viewSuffix}
            </button>
            <span className="text-white/25">|</span>
            <button
              type="button"
              onClick={() => setZoomIdx(2)}
              className={`font-semibold transition-colors ${zoomIdx === 2 ? 'text-[#A3E635]' : 'text-[#A8B5A8] hover:text-white'
                }`}
            >
              {tr.dock.outLabel}
            </button>
          </div>
        </footer>
      </div>

      {/* Report / Knowledge Hub Modal */}
      <DashboardModal
        report={selectedReport}
        tip={selectedTip}
        language={language}
        onClose={() => {
          setSelectedReport(null);
          setSelectedTip(null);
        }}
        onRescan={() => onOpenScanner('camera')}
      />
    </div>
  );
}
