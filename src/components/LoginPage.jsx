import React, { useState, useEffect, useRef } from 'react';
import './LoginPage.css';

const REMEMBERED_ID_KEY = 'plant_doctor_remembered_id';

// 9 stacked elliptical scan ring definitions (y-offset + radii) wrapping around the leaf
const SCAN_RINGS = [
  { cy: 298, rx: 112, ry: 20, opacity: 0.8, delay: '0s' },
  { cy: 274, rx: 122, ry: 21, opacity: 0.65, delay: '0.25s' },
  { cy: 250, rx: 128, ry: 22, opacity: 0.55, delay: '0.5s' },
  { cy: 226, rx: 132, ry: 22, opacity: 0.72, delay: '0.75s' },
  { cy: 202, rx: 132, ry: 22, opacity: 0.85, delay: '1.0s' },
  { cy: 178, rx: 128, ry: 21, opacity: 0.72, delay: '1.25s' },
  { cy: 154, rx: 120, ry: 20, opacity: 0.6, delay: '1.5s' },
  { cy: 130, rx: 108, ry: 18, opacity: 0.5, delay: '1.75s' },
  { cy: 106, rx: 92, ry: 16, opacity: 0.42, delay: '2.0s' },
];

const AI_CODE_SNIPPETS = [
  'INIT_LITERT_WASM [XNNPACK]',
  'INPUT [1, 224, 224, 3] FP32',
  'POLY_MESH_EXTRACT >> OK',
  'LESION_HSV_SEG -> 0.031',
  'SOFTMAX_CONF :: 0.984',
];

/**
 * Lightweight HTML5 Canvas particle emitter for rising glowing mint micro-particles
 * inside the holographic leaf scanner beam.
 */
function HoloParticlesCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = (canvas.width = 380);
    const height = (canvas.height = 400);

    const particles = Array.from({ length: 30 }, () => ({
      x: width * 0.25 + Math.random() * (width * 0.5),
      y: height * 0.2 + Math.random() * (height * 0.68),
      r: 0.8 + Math.random() * 1.9,
      vy: 0.28 + Math.random() * 0.55,
      vx: (Math.random() - 0.5) * 0.22,
      alpha: 0.25 + Math.random() * 0.65,
    }));

    let rafId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.y -= p.vy;
        p.x += p.vx;
        if (p.y < height * 0.08) {
          p.y = height * 0.86;
          p.x = width * 0.28 + Math.random() * (width * 0.44);
        }
        const fade = Math.min(1, (p.y - height * 0.08) / 60) *
          Math.min(1, (height * 0.88 - p.y) / 40);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(134, 239, 172, ${(p.alpha * fade).toFixed(3)})`;
        ctx.shadowColor = 'rgba(74, 222, 128, 0.85)';
        ctx.shadowBlur = 8;
        ctx.fill();
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
    />
  );
}

/**
 * Futuristic Holographic Leaf Scanner visual showcase.
 * Renders the circular sci-fi pedestal, volumetric green beam,
 * back & front elliptical scan rings, floating 3D low-poly wireframe leaf
 * with upper-right highlight patch, HUD telemetry, faint AI log code,
 * rising micro-particles, and "38 Classes" connector badge.
 */
function HolographicScannerShowcase({ compact = false }) {
  return (
    <div
      className={`relative mx-auto select-none aspect-square ${
        compact ? 'w-[260px]' : 'w-[430px]'
      }`}
    >
      {/* Top-Left HUD Telemetry */}
      <div
        className={`holo-telemetry absolute left-0 top-1 z-20 font-mono leading-relaxed ${
          compact ? 'text-[9.5px] -left-6' : 'text-xs'
        }`}
      >
        <div className="flex items-center gap-1.5 mb-0.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="tracking-wider uppercase text-emerald-300/90 font-semibold">
            Telemetry Active
          </span>
        </div>
        <div>Species ID: 1S83S078-6BASCDS4</div>
        <div>Disease Risk: 3%</div>
        <div>Nutrient levels: 2+</div>
      </div>

      {/* Faint Translucent Monospace AI Code Snippets Behind Leaf */}
      <div
        aria-hidden="true"
        className={`holo-code-bg absolute inset-x-0 top-24 flex flex-col gap-2 ${
          compact ? 'text-[8.5px] top-16' : 'text-[10.5px]'
        }`}
      >
        {AI_CODE_SNIPPETS.map((line, i) => (
          <div
            key={line}
            className={i % 2 === 0 ? 'self-end pr-2' : 'self-start pl-1'}
          >
            {line}
          </div>
        ))}
      </div>

      {/* Upward Volumetric Green Light Beam */}
      <div className="holo-volumetric-beam" aria-hidden="true" />

      {/* Rising Glowing Micro-Particles */}
      <HoloParticlesCanvas />

      {/* Layered SVG: Pedestal + Back Rings + Low-Poly Leaf + Front Rings + Connector */}
      <svg
        viewBox="0 0 420 420"
        className="relative z-10 w-full h-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="pedestalGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#4ADE80" stopOpacity="0.65" />
            <stop offset="45%" stopColor="#10B981" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#06110C" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="leafBodyGrad" x1="150" y1="75" x2="270" y2="305" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6EE7B7" stopOpacity="0.52" />
            <stop offset="50%" stopColor="#10B981" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#064E3B" stopOpacity="0.48" />
          </linearGradient>

          <radialGradient id="leafHighlightPatch" cx="68%" cy="34%" r="34%">
            <stop offset="0%" stopColor="#A7F3D0" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#4ADE80" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
          </radialGradient>

          <filter id="neonGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* === Circular Sci-Fi Scanner Pedestal at Bottom === */}
        <g transform="translate(210, 354)">
          <ellipse cx="0" cy="0" rx="164" ry="40" fill="url(#pedestalGlow)" />
          {/* Dashed outer tick ring */}
          <ellipse
            cx="0"
            cy="0"
            rx="154"
            ry="34"
            fill="none"
            stroke="#34D399"
            strokeOpacity="0.5"
            strokeWidth="1.4"
            strokeDasharray="3 7"
          />
          {/* Rotating dashed inner ticks */}
          <g className="holo-pedestal-ticks">
            <ellipse
              cx="0"
              cy="0"
              rx="132"
              ry="28"
              fill="none"
              stroke="#4ADE80"
              strokeOpacity="0.72"
              strokeWidth="1.5"
              strokeDasharray="10 8 2 8"
            />
          </g>
          {/* Solid concentric pedestal rings */}
          <ellipse
            cx="0"
            cy="0"
            rx="106"
            ry="22"
            fill="none"
            stroke="#6EE7B7"
            strokeOpacity="0.82"
            strokeWidth="1.6"
          />
          <ellipse
            cx="0"
            cy="0"
            rx="72"
            ry="14"
            fill="#10B981"
            fillOpacity="0.18"
            stroke="#A7F3D0"
            strokeOpacity="0.9"
            strokeWidth="1.4"
          />
        </g>

        {/* === Back Halves of 9 Elliptical Scan Rings (Behind Leaf) === */}
        <g>
          {SCAN_RINGS.map((ring, idx) => (
            <path
              key={`back-${idx}`}
              d={`M ${210 - ring.rx} ${ring.cy} A ${ring.rx} ${ring.ry} 0 0 1 ${210 + ring.rx} ${ring.cy}`}
              fill="none"
              stroke="#34D399"
              strokeWidth="1.15"
              strokeOpacity={ring.opacity * 0.45}
              className="holo-scan-ring"
              style={{ animationDelay: ring.delay }}
            />
          ))}
        </g>

        {/* === Floating Animated 3D Low-Poly Wireframe Leaf === */}
        <g className="holo-leaf-float" filter="url(#neonGlow)">
          {/* Base translucent leaf silhouette */}
          <path
            d="M210 66 C158 106 136 168 148 228 C156 266 180 292 210 302 C240 292 264 266 272 228 C284 168 262 106 210 66 Z"
            fill="url(#leafBodyGrad)"
            stroke="#6EE7B7"
            strokeWidth="1.6"
          />

          {/* Low-poly triangular mesh facets */}
          <g stroke="#6EE7B7" strokeOpacity="0.72" strokeWidth="1" fill="none">
            {/* Left blade triangles */}
            <polygon points="210,66 178,108 210,122" fill="rgba(52,211,153,0.08)" />
            <polygon points="178,108 152,158 182,162" fill="rgba(16,185,129,0.1)" />
            <polygon points="178,108 210,122 182,162" fill="rgba(74,222,128,0.06)" />
            <polygon points="210,122 210,174 182,162" fill="rgba(52,211,153,0.11)" />
            <polygon points="152,158 145,212 178,208" fill="rgba(16,185,129,0.12)" />
            <polygon points="152,158 182,162 178,208" fill="rgba(52,211,153,0.07)" />
            <polygon points="182,162 210,174 178,208" fill="rgba(16,185,129,0.09)" />
            <polygon points="210,174 210,230 178,208" fill="rgba(52,211,153,0.13)" />
            <polygon points="145,212 162,260 184,248" fill="rgba(6,78,59,0.18)" />
            <polygon points="145,212 178,208 184,248" fill="rgba(16,185,129,0.1)" />
            <polygon points="178,208 210,230 184,248" fill="rgba(52,211,153,0.08)" />
            <polygon points="210,230 210,286 184,248" fill="rgba(16,185,129,0.11)" />
            <polygon points="162,260 210,302 184,248" fill="rgba(6,78,59,0.2)" />
            <polygon points="184,248 210,286 210,302" fill="rgba(16,185,129,0.14)" />

            {/* Right blade triangles */}
            <polygon points="210,66 242,108 210,122" fill="rgba(167,243,208,0.22)" />
            <polygon points="242,108 268,158 238,162" fill="rgba(74,222,128,0.28)" />
            <polygon points="242,108 210,122 238,162" fill="rgba(110,231,183,0.24)" />
            <polygon points="210,122 210,174 238,162" fill="rgba(74,222,128,0.16)" />
            <polygon points="268,158 275,212 242,208" fill="rgba(52,211,153,0.16)" />
            <polygon points="268,158 238,162 242,208" fill="rgba(74,222,128,0.22)" />
            <polygon points="238,162 210,174 242,208" fill="rgba(52,211,153,0.12)" />
            <polygon points="210,174 210,230 242,208" fill="rgba(16,185,129,0.1)" />
            <polygon points="275,212 258,260 236,248" fill="rgba(6,78,59,0.18)" />
            <polygon points="275,212 242,208 236,248" fill="rgba(16,185,129,0.1)" />
            <polygon points="242,208 210,230 236,248" fill="rgba(52,211,153,0.08)" />
            <polygon points="210,230 210,286 236,248" fill="rgba(16,185,129,0.11)" />
            <polygon points="258,260 210,302 236,248" fill="rgba(6,78,59,0.2)" />
            <polygon points="236,248 210,286 210,302" fill="rgba(16,185,129,0.14)" />
          </g>

          {/* Luminous emerald highlight patch on upper-right section of leaf */}
          <path
            d="M210 66 C262 106 284 168 272 228 L238 162 L210 174 Z"
            fill="url(#leafHighlightPatch)"
          />

          {/* Crisp glowing mint-green midrib, stem & lateral veins */}
          <g stroke="#A7F3D0" strokeLinecap="round">
            <line x1="210" y1="74" x2="210" y2="330" strokeWidth="2.1" />
            <path d="M210 122 L178 108 M210 122 L242 108" strokeWidth="1.4" />
            <path d="M210 174 L152 158 M210 174 L268 158" strokeWidth="1.4" />
            <path d="M210 230 L145 212 M210 230 L275 212" strokeWidth="1.4" />
            <path d="M210 286 L162 260 M210 286 L258 260" strokeWidth="1.3" />
          </g>

          {/* Bright wireframe mesh vertex nodes */}
          <g fill="#D1FAE5">
            <circle cx="210" cy="66" r="2.2" />
            <circle cx="242" cy="108" r="2.2" />
            <circle cx="268" cy="158" r="2.2" />
            <circle cx="178" cy="108" r="1.8" />
            <circle cx="152" cy="158" r="1.8" />
            <circle cx="210" cy="174" r="2" />
            <circle cx="238" cy="162" r="2.1" />
            <circle cx="182" cy="162" r="1.8" />
          </g>
        </g>

        {/* === Front Halves of 9 Elliptical Scan Rings (In Front of Leaf for 3D Depth) === */}
        <g>
          {SCAN_RINGS.map((ring, idx) => (
            <path
              key={`front-${idx}`}
              d={`M ${210 - ring.rx} ${ring.cy} A ${ring.rx} ${ring.ry} 0 0 0 ${210 + ring.rx} ${ring.cy}`}
              fill="none"
              stroke="#4ADE80"
              strokeWidth="1.4"
              strokeOpacity={ring.opacity}
              className="holo-scan-ring"
              style={{ animationDelay: ring.delay }}
            />
          ))}
        </g>

        {/* === Thin Connector Line from Scan Rings to Lower-Right "38 Classes" Pill === */}
        <g>
          <polyline
            points="338,236 356,282 362,282"
            fill="none"
            stroke="#4ADE80"
            strokeOpacity="0.72"
            strokeWidth="1.3"
          />
          <circle cx="338" cy="236" r="2.8" fill="#4ADE80" />
        </g>
      </svg>

      {/* Floating Frosted-Glass Pill Badge: "38 Classes" anchored cleanly to connector endpoint */}
      <div
        style={{ top: '67.1%', left: '84.5%' }}
        className={`holo-pill-badge absolute -translate-y-1/2 z-20 inline-flex items-center gap-2 rounded-full font-semibold whitespace-nowrap ${
          compact
            ? 'px-2.5 py-1 text-[10px]'
            : 'px-3.5 py-1.5 text-xs'
        }`}
      >
        <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#4ADE80]" />
        <span>38 Classes</span>
      </div>
    </div>
  );
}

/**
 * Futuristic Dark-Emerald Holographic Login Page for Plant Doctor AI.
 * Preserves all existing login validation, Remember me persistence,
 * Forgot Password / Sign Up notices, Continue as Guest, and onLogin routing.
 *
 * @param {{ onLogin: (userInfo: { identifier: string, isGuest: boolean, rememberMe: boolean }) => void }} props
 */
export default function LoginPage({ onLogin }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [helperNotice, setHelperNotice] = useState('');

  // Pre-fill remembered identifier if previously saved
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(REMEMBERED_ID_KEY);
      if (saved) {
        setIdentifier(saved);
        setRememberMe(true);
      }
    } catch (_) {
      // Ignore storage access errors in restricted environments
    }
  }, []);

  const handleIdentifierChange = (e) => {
    setIdentifier(e.target.value);
    if (errors.identifier) {
      setErrors((prev) => ({ ...prev, identifier: '' }));
    }
    if (helperNotice) setHelperNotice('');
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (errors.password) {
      setErrors((prev) => ({ ...prev, password: '' }));
    }
    if (helperNotice) setHelperNotice('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLoading) return;

    const trimmedId = identifier.trim();
    const nextErrors = {};

    if (!trimmedId) {
      nextErrors.identifier = 'Please enter your email or phone number.';
    }
    if (!password) {
      nextErrors.password = 'Please enter your password.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setHelperNotice('');
    setIsLoading(true);

    try {
      if (rememberMe) {
        window.localStorage.setItem(REMEMBERED_ID_KEY, trimmedId);
      } else {
        window.localStorage.removeItem(REMEMBERED_ID_KEY);
      }
    } catch (_) {
      // Ignore storage access errors
    }

    setTimeout(() => {
      setIsLoading(false);
      onLogin({ identifier: trimmedId, isGuest: false, rememberMe });
    }, 550);
  };

  const handleGuestContinue = () => {
    if (isLoading) return;
    onLogin({ identifier: 'Guest', isGuest: true, rememberMe: false });
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    setHelperNotice(
      'Offline mode: no server password reset needed. Enter your credentials or tap "Continue as Guest" to scan right away.'
    );
  };

  const handleSignUpClick = (e) => {
    e.preventDefault();
    setHelperNotice(
      'All AI scanning runs 100% offline on your device — sign in with any email/phone or tap "Continue as Guest" to begin.'
    );
  };

  return (
    <div className="holo-page-shell">
      {/* CSS 3D Perspective Neon-Green Floor Grid */}
      <div className="holo-floor-perspective" aria-hidden="true">
        <div className="holo-floor-grid" />
      </div>

      {/* Main Responsive Split-Screen / Mobile Stacked Container */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-4 lg:py-6">
        {/* Mobile Compact Holographic Scanner Hero (< lg) */}
        <header className="lg:hidden mb-3">
          <HolographicScannerShowcase compact />
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Desktop Left Side — Futuristic Holographic Leaf Scanner Visual (>= lg) */}
          <aside className="hidden lg:flex lg:col-span-6 items-center justify-center pr-6">
            <HolographicScannerShowcase />
          </aside>

          {/* Right Side — Dark Glassmorphic Login Card */}
          <main className="lg:col-span-6 w-full max-w-md mx-auto">
            <section
              aria-label="Sign in"
              className="holo-glass-card holo-card-enter rounded-2xl p-6 sm:p-7"
            >
              {/* Brand Header */}
              <div className="flex items-center gap-3 mb-5">
                <div className="holo-brand-badge w-11 h-11 rounded-xl flex items-center justify-center p-2 flex-shrink-0">
                  <img
                    src="/leaf-icon.svg"
                    alt="Plant Doctor AI logo"
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="holo-brand-text text-lg font-bold tracking-tight">
                  Plant Doctor <span className="holo-brand-ai">AI</span>
                </span>
              </div>

              {/* Bold 2-Line Title & Subtitle */}
              <div className="mb-5">
                <h1 className="holo-card-title text-2xl font-bold leading-snug">
                  Sign in to start
                  <br />
                  scanning your crops
                </h1>
                <p className="holo-card-subtitle text-xs sm:text-sm mt-2 leading-relaxed">
                  Securely manage your crop diagnoses with automated disease
                  detection and personalized treatment plans.
                </p>
              </div>

              {helperNotice && (
                <div
                  role="status"
                  className="mb-4 rounded-xl bg-emerald-950/70 border border-emerald-400/35 px-3.5 py-2.5 text-xs font-medium text-emerald-200 leading-relaxed"
                >
                  {helperNotice}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {/* 1. Email or Phone Number */}
                <div>
                  <label
                    htmlFor="login-identifier"
                    className="holo-label block text-[11px] font-semibold uppercase tracking-wider mb-1.5"
                  >
                    EMAIL OR PHONE NUMBER
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-emerald-400/75">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.8}
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                        />
                      </svg>
                    </span>
                    <input
                      id="login-identifier"
                      name="identifier"
                      type="text"
                      inputMode="email"
                      autoComplete="username"
                      value={identifier}
                      onChange={handleIdentifierChange}
                      placeholder="farmer@example.com or +91 98765 43210"
                      aria-invalid={Boolean(errors.identifier)}
                      className={`holo-input pl-11 pr-4 py-3 text-sm ${
                        errors.identifier ? 'holo-input--error' : ''
                      }`}
                    />
                  </div>
                  {errors.identifier && (
                    <p className="text-xs font-medium text-red-400 mt-1.5">
                      {errors.identifier}
                    </p>
                  )}
                </div>

                {/* 2. Password with Eye Toggle */}
                <div>
                  <label
                    htmlFor="login-password"
                    className="holo-label block text-[11px] font-semibold uppercase tracking-wider mb-1.5"
                  >
                    PASSWORD
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-emerald-400/75">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.8}
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
                        />
                      </svg>
                    </span>
                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={handlePasswordChange}
                      placeholder="Enter your password"
                      aria-invalid={Boolean(errors.password)}
                      className={`holo-input pl-11 pr-12 py-3 text-sm ${
                        errors.password ? 'holo-input--error' : ''
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-emerald-300/60 hover:text-emerald-300 transition-colors focus:outline-none"
                    >
                      {showPassword ? (
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={1.8}
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"
                          />
                        </svg>
                      ) : (
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={1.8}
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                        </svg>
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-xs font-medium text-red-400 mt-1.5">
                      {errors.password}
                    </p>
                  )}
                </div>

                {/* 3. Remember me + Forgot Password */}
                <div className="flex items-center justify-between pt-0.5">
                  <label
                    htmlFor="remember-me"
                    className="inline-flex items-center gap-2 cursor-pointer select-none"
                  >
                    <input
                      id="remember-me"
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="holo-checkbox"
                    />
                    <span className="text-xs sm:text-sm text-emerald-100/85 font-medium">
                      Remember me
                    </span>
                  </label>

                  <a
                    href="#forgot-password"
                    onClick={handleForgotPassword}
                    className="text-xs sm:text-sm font-semibold text-[#4ADE80] hover:text-emerald-300 hover:underline underline-offset-2 transition-colors"
                  >
                    Forgot Password?
                  </a>
                </div>

                {/* 4. Luminous Horizontal Emerald Gradient Primary Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="holo-primary-btn w-full py-3.5 px-5 rounded-xl text-base flex items-center justify-center gap-2.5 disabled:opacity-75 disabled:cursor-not-allowed mt-1"
                >
                  {isLoading ? (
                    <>
                      <svg
                        className="animate-spin h-5 w-5 text-[#052E16]"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <circle
                          className="opacity-30"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-90"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                        />
                      </svg>
                      <span>Signing In…</span>
                    </>
                  ) : (
                    <span>Sign In</span>
                  )}
                </button>
              </form>

              {/* 5. Horizontal Divider + Continue as Guest */}
              <div className="relative my-5 flex items-center">
                <div className="flex-grow border-t border-emerald-400/20" />
                <span className="mx-3 text-xs font-semibold uppercase tracking-wider text-emerald-200/50">
                  OR
                </span>
                <div className="flex-grow border-t border-emerald-400/20" />
              </div>

              <button
                type="button"
                onClick={handleGuestContinue}
                disabled={isLoading}
                className="holo-guest-btn w-full py-3 px-5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z"
                  />
                </svg>
                <span>Continue as Guest</span>
              </button>

              {/* 6. Footer Sign Up Link */}
              <p className="holo-footer-text text-center text-xs sm:text-sm mt-5">
                Don&apos;t have an account?{' '}
                <a
                  href="#sign-up"
                  onClick={handleSignUpClick}
                  className="font-bold text-[#4ADE80] hover:text-emerald-300 hover:underline underline-offset-2 transition-colors"
                >
                  Sign Up
                </a>
              </p>
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}
