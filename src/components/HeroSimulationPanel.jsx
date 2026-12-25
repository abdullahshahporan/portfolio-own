import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  HiCheckCircle,
  HiCode,
  HiHeart,
  HiLightningBolt,
  HiOutlineGlobeAlt,
  HiOutlineTerminal,
  HiPlay,
  HiRefresh,
  HiSparkles,
} from 'react-icons/hi';
import { FaLaptopCode, FaNodeJs, FaReact, FaRobot } from 'react-icons/fa';
import { TiltCard } from './VisualEffects';

const CODE_LINES = [
  '// 1. Initializing reactive 3D product',
  'const app = await createProduct({',
  '  name: "Sparky Bot",',
  '  vibe: "playful & cute",',
  '  experience: "fullstack-3d",',
  '  aiPowered: true,',
  '});',
  '',
  '// 2. Dispatching payload to backend...',
  'const res = await api.post("/v1/launch", app);',
  'renderCuteOutput(res.data);',
];

const BOT_QUIPS = [
  'Yay! Abdullah wrote me and deployed me live! ( ◕ ‿ ◕ )',
  'Backend answered in 14ms! Abdullah’s stack is lightning fast! ⚡',
  'Full-stack engineering with real heart & 3D flair! 💖',
  'KUET CSE algorithms running inside my neural core! 🚀',
  'Tap me again! I love floating hearts & sparkles! ✨',
];

export default function HeroSimulationPanel({ personal }) {
  const reduceMotion = useReducedMotion();
  const [activeStep, setActiveStep] = useState(0); // 0: code, 1: backend, 2: cute web output
  const [viewMode, setViewMode] = useState('simulation'); // 'simulation' | 'profile'
  const [isPaused, setIsPaused] = useState(false);

  // Typewriter state for Phase 0
  const [typedChars, setTypedChars] = useState(0);
  const fullCodeText = useMemo(() => CODE_LINES.join('\n'), []);

  // Cute output state for Phase 2
  const [hearts, setHearts] = useState(48);
  const [heartParticles, setHeartParticles] = useState([]);
  const [mood, setMood] = useState('happy'); // 'happy' | 'turbo' | 'sleepy' | 'party'
  const [botQuipIndex, setBotQuipIndex] = useState(0);
  const [isBotPoked, setIsBotPoked] = useState(false);

  // Typewriter effect when step === 0
  useEffect(() => {
    if (viewMode !== 'simulation' || activeStep !== 0) return;
    setTypedChars(0);
    const interval = setInterval(() => {
      setTypedChars((prev) => {
        if (prev >= fullCodeText.length) {
          clearInterval(interval);
          // When typing finishes, wait 900ms then hit backend
          if (!isPaused) {
            setTimeout(() => setActiveStep(1), 900);
          }
          return prev;
        }
        return prev + 3; // Fast, smooth typing cadence
      });
    }, 28);
    return () => clearInterval(interval);
  }, [activeStep, viewMode, fullCodeText, isPaused]);

  // Phase 1 (Backend Hit) timer: runs 2.2s then transitions to Cute Web Output
  useEffect(() => {
    if (viewMode !== 'simulation' || activeStep !== 1 || isPaused) return;
    const timer = setTimeout(() => {
      setActiveStep(2);
    }, 2400);
    return () => clearTimeout(timer);
  }, [activeStep, viewMode, isPaused]);

  // Phase 2 (Cute Web Output) timer: stays for 9s then smoothly loops back to 0
  useEffect(() => {
    if (viewMode !== 'simulation' || activeStep !== 2 || isPaused || reduceMotion) return;
    const timer = setTimeout(() => {
      setActiveStep(0);
    }, 9500);
    return () => clearTimeout(timer);
  }, [activeStep, viewMode, isPaused, reduceMotion]);

  const displayedCode = useMemo(() => {
    return fullCodeText.slice(0, typedChars);
  }, [fullCodeText, typedChars]);

  const addHeart = (e) => {
    e?.stopPropagation();
    setHearts((h) => h + 1);
    setIsBotPoked(true);
    setTimeout(() => setIsBotPoked(false), 500);

    const newId = Date.now() + Math.random();
    const xOffset = (Math.random() - 0.5) * 80;
    setHeartParticles((prev) => [...prev.slice(-8), { id: newId, x: xOffset }]);
  };

  const cycleBotQuip = (e) => {
    e?.stopPropagation();
    addHeart();
    setBotQuipIndex((prev) => (prev + 1) % BOT_QUIPS.length);
  };

  const rerunSimulation = (step = 0) => {
    setTypedChars(0);
    setActiveStep(step);
  };

  // Ambient backlight color changes with phase
  const ambientGlow =
    activeStep === 0
      ? 'from-violet-600/30 via-indigo-500/20 to-cyan-500/15'
      : activeStep === 1
      ? 'from-cyan-500/35 via-blue-600/25 to-emerald-400/20'
      : 'from-pink-500/35 via-fuchsia-500/25 to-lime-400/25';

  return (
    <div
      className="relative mx-auto w-full max-w-[440px] sm:max-w-[500px] lg:mx-0 lg:ml-auto"
      onPointerEnter={() => setIsPaused(true)}
      onPointerLeave={() => setIsPaused(false)}
    >
      {/* Dynamic ambient backlight with smooth gradient shift */}
      <div
        className={`absolute -inset-10 rounded-full bg-gradient-to-tr ${ambientGlow} blur-[85px] pointer-events-none transition-all duration-700`}
      />

      {/* Top Controller Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
        {/* Mode Switch: Simulation vs Profile */}
        <div className="inline-flex rounded-full border border-white/10 bg-black/60 p-1 backdrop-blur-xl shadow-lg">
          <button
            type="button"
            onClick={() => setViewMode('simulation')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-wider transition-all ${
              viewMode === 'simulation'
                ? 'bg-gradient-to-r from-violet-500 via-cyan-400 to-lime-300 text-black shadow-[0_0_18px_rgba(103,232,249,0.6)]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <HiSparkles className="text-xs" />
            <span>3D Live Simulation</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('profile')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-wider transition-all ${
              viewMode === 'profile'
                ? 'bg-white text-zinc-950 font-bold shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <span>👤 Profile</span>
          </button>
        </div>

        {/* Live Status indicator & Re-run */}
        {viewMode === 'simulation' && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => rerunSimulation(0)}
              title="Restart Simulation"
              className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-mono text-zinc-300 hover:bg-white/15 hover:text-white transition-colors"
            >
              <HiRefresh className="text-xs" />
              <span className="hidden sm:inline">Re-run</span>
            </button>
            <span className="inline-flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-[.18em] text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Realtime</span>
            </span>
          </div>
        )}
      </div>

      {/* Main 3D Chassis with Tilt and Depth Layers */}
      <TiltCard
        intensity={10}
        className="hero-sim-card glass-panel-strong edge-glow relative z-10 overflow-hidden rounded-[2.2rem] p-3.5 sm:p-5 shadow-2xl"
        style={{ perspective: 1200, transformStyle: 'preserve-3d' }}
      >
        <AnimatePresence mode="wait">
          {viewMode === 'profile' ? (
            /* Traditional Profile View */
            <motion.div
              key="profile"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="relative aspect-[4/5] overflow-hidden rounded-[1.8rem] bg-zinc-900"
            >
              <img
                src={personal.avatar}
                alt={personal.name}
                className="h-full w-full object-cover object-top grayscale-[5%] contrast-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c12] via-transparent to-primary-500/10" />
              <div className="absolute inset-x-3 bottom-3 rounded-2xl border border-white/10 bg-black/70 p-4 text-left backdrop-blur-xl">
                <p className="text-xs font-bold uppercase tracking-[.16em] text-primary-300">Identity</p>
                <p className="mt-1 font-display text-lg font-semibold text-white">
                  Abdullah Md. ShahPoran
                </p>
                <p className="text-xs text-zinc-400">Full-Stack Developer · KUET CSE</p>
              </div>
            </motion.div>
          ) : (
            /* 3D Full-Stack Interactive Simulation */
            <motion.div
              key="simulation"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3 }}
              className="relative flex flex-col gap-3"
            >
              {/* Step Navigation Pipeline Tabs */}
              <div
                className="grid grid-cols-3 gap-1 rounded-xl border border-white/10 bg-black/50 p-1 text-[10px] font-mono"
                style={{ transform: 'translateZ(15px)' }}
              >
                {[
                  { step: 0, label: '1. Writing Code', icon: FaLaptopCode, color: '#a78bfa' },
                  { step: 1, label: '2. Hit Backend', icon: FaNodeJs, color: '#67e8f9' },
                  { step: 2, label: '3. Cute Web Output', icon: HiOutlineGlobeAlt, color: '#bef264' },
                ].map(({ step, label, icon: Icon, color }) => (
                  <button
                    key={step}
                    type="button"
                    onClick={() => rerunSimulation(step)}
                    className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 px-2 font-semibold transition-all ${
                      activeStep === step
                        ? 'bg-white/15 text-white shadow-md'
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                    style={activeStep === step ? { borderBottom: `2px solid ${color}`, color } : undefined}
                  >
                    <Icon className="text-xs shrink-0" />
                    <span className="truncate">{label}</span>
                  </button>
                ))}
              </div>

              {/* STAGE 0: CODE WRITING (LIVE TYPEWRITER) */}
              <div
                className={`relative rounded-2xl border transition-all duration-300 ${
                  activeStep === 0
                    ? 'border-violet-500/50 bg-[#0a0a14]/95 shadow-[0_0_30px_rgba(139,92,246,0.25)]'
                    : 'border-white/10 bg-[#09090f]/75 opacity-70 hover:opacity-100'
                } p-3.5`}
                style={{ transform: 'translateZ(25px)' }}
                onClick={() => activeStep !== 0 && rerunSimulation(0)}
              >
                {/* Editor Header */}
                <div className="mb-2.5 flex items-center justify-between border-b border-white/[.08] pb-2">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                    </div>
                    <span className="ml-2 font-mono text-[10px] font-semibold text-zinc-300">
                      sparky_engine.ts
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {activeStep === 0 && (
                      <span className="inline-flex items-center gap-1 font-mono text-[8px] font-bold uppercase tracking-wider text-violet-300 bg-violet-500/20 px-2 py-0.5 rounded-full animate-pulse border border-violet-500/30">
                        <span>Writing</span>
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-violet-400 animate-ping" />
                      </span>
                    )}
                    <span className="font-mono text-[9px] text-zinc-500">TypeScript</span>
                  </div>
                </div>

                {/* Animated Code Content with Line Numbers */}
                <div className="flex font-mono text-[10px] sm:text-[11px] leading-relaxed">
                  {/* Line numbers */}
                  <div className="select-none pr-3 text-right text-zinc-600 border-r border-white/5 mr-3">
                    {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                      <div key={n}>{n}</div>
                    ))}
                  </div>

                  {/* Highlighted Live Code */}
                  <div className="flex-1 overflow-x-auto no-scrollbar text-zinc-300 min-h-[110px]">
                    <pre className="font-mono">
                      <code>
                        {activeStep === 0 ? (
                          <>
                            {displayedCode}
                            <span className="inline-block w-2 h-3.5 ml-0.5 bg-cyan-300 animate-pulse align-middle" />
                          </>
                        ) : (
                          <>
                            <span className="text-zinc-500 italic">// 1. Client product logic</span>{'\n'}
                            <span className="text-purple-400">const</span> app = <span className="text-purple-400">await</span>{' '}
                            <span className="text-cyan-300">createProduct</span>({'{'}{'\n'}
                            {'  '}name: <span className="text-lime-300">"Sparky Bot"</span>,{'\n'}
                            {'  '}vibe: <span className="text-lime-300">"playful & cute"</span>{'\n'}
                            {'}'});{'\n'}
                            <span className="text-zinc-500 italic">// 2. Hit backend endpoint</span>{'\n'}
                            <span className="text-purple-400">const</span> res = <span className="text-purple-400">await</span>{' '}
                            <span className="text-cyan-300">api.post</span>(<span className="text-lime-300">"/v1/launch"</span>, app);
                          </>
                        )}
                      </code>
                    </pre>
                  </div>
                </div>

                {activeStep === 0 && (
                  <div className="mt-2.5 flex items-center justify-between border-t border-white/[.06] pt-2 text-[9px] font-mono text-zinc-400">
                    <span className="text-violet-300">⚡ Client synthesizing payload...</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveStep(1);
                      }}
                      className="text-cyan-300 hover:underline font-bold"
                    >
                      Skip to Backend ➔
                    </button>
                  </div>
                )}
              </div>

              {/* STAGE 1: HITTING BACKEND (DATA PULSE & ENGINE HIGHWAY) */}
              <div
                className={`relative rounded-2xl border transition-all duration-300 overflow-hidden ${
                  activeStep === 1
                    ? 'border-cyan-400/60 bg-[#081320]/95 shadow-[0_0_35px_rgba(103,232,249,0.35)]'
                    : 'border-white/10 bg-black/60 opacity-75 hover:opacity-100'
                } p-3`}
                style={{ transform: 'translateZ(35px)' }}
                onClick={() => activeStep !== 1 && rerunSimulation(1)}
              >
                {/* Laser Pulse Traveling Across */}
                {activeStep === 1 && (
                  <motion.div
                    className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-transparent via-cyan-300/50 to-transparent pointer-events-none"
                    animate={{ x: ['-100%', '450%'] }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                  />
                )}

                <div className="relative z-10 flex items-center justify-between font-mono text-[10px]">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-cyan-400/20 text-cyan-300 border border-cyan-400/30">
                      <HiLightningBolt className="text-sm animate-bounce" />
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-white">POST</span>
                        <span className="text-cyan-300 font-semibold">/v1/launch</span>
                      </div>
                      <p className="text-[9px] text-zinc-400">api.abdullah.dev · Node.js Cluster</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 px-2 py-0.5 font-bold text-emerald-300 border border-emerald-500/35">
                      <HiCheckCircle className="text-xs" />
                      200 OK
                    </span>
                    <p className="mt-0.5 text-[9px] text-zinc-400">12ms · TLS 1.3</p>
                  </div>
                </div>

                {/* Realtime Backend Logs when active */}
                {activeStep === 1 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-2.5 rounded-lg bg-black/80 p-2 font-mono text-[9px] text-zinc-300 border border-white/5 space-y-1"
                  >
                    <div className="text-emerald-400 flex items-center gap-1">
                      <span>✓ Auth token verified (KUET CSE Engineer)</span>
                    </div>
                    <div className="text-cyan-300 flex items-center gap-1">
                      <span>✦ Sparky Neural Model initialized (FP16)</span>
                    </div>
                    <div className="text-lime-300 flex items-center justify-between">
                      <span>✦ 3D WebGL bundle dispatched</span>
                      <span className="text-zinc-500">Streaming UI ➔</span>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* STAGE 2: CUTE WEB SCREEN OUTPUT (MINI BROWSER PREVIEW) */}
              <motion.div
                className={`relative rounded-2xl border transition-all duration-300 overflow-hidden ${
                  activeStep === 2
                    ? 'border-pink-500/50 bg-gradient-to-b from-[#170e24] via-[#100d1a] to-[#0a0812] shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_40px_rgba(244,114,182,0.3)]'
                    : 'border-white/10 bg-[#0d0c16]/80 opacity-80 hover:opacity-100'
                } p-3.5`}
                style={{ transform: 'translateZ(48px)' }}
                onClick={() => activeStep !== 2 && rerunSimulation(2)}
              >
                {/* Mini Browser Chrome Header */}
                <div className="mb-3 flex items-center justify-between border-b border-white/[.08] pb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  </div>

                  <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/55 px-3 py-0.5 text-[9px] font-mono text-zinc-300 shadow-inner">
                    <span className="text-emerald-400">🔒</span>
                    <span className="font-semibold text-white">sparky.abdullah.live</span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      rerunSimulation(2);
                    }}
                    className="text-zinc-400 hover:text-white transition-colors"
                    title="Reload Mini Screen"
                  >
                    <HiRefresh className="text-xs" />
                  </button>
                </div>

                {/* Cute Rendered Screen Window */}
                <div className="relative rounded-xl border border-white/10 bg-black/50 p-3 sm:p-4 overflow-hidden">
                  {/* Floating Heart Confetti Particles */}
                  <div className="pointer-events-none absolute inset-0 overflow-hidden z-30">
                    {heartParticles.map((p) => (
                      <motion.span
                        key={p.id}
                        initial={{ opacity: 1, y: 30, x: p.x, scale: 0.6 }}
                        animate={{ opacity: 0, y: -80, scale: 1.5 }}
                        transition={{ duration: 1.3, ease: 'easeOut' }}
                        className="absolute bottom-6 left-1/2 text-rose-400 text-xl"
                      >
                        💖
                      </motion.span>
                    ))}
                  </div>

                  {/* Interactive Cute Sparky Bot UI */}
                  <div className="flex items-start gap-3.5">
                    {/* Sparky Bot Avatar Frame */}
                    <motion.div
                      onClick={cycleBotQuip}
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.92 }}
                      className={`relative h-20 w-20 shrink-0 cursor-pointer select-none rounded-2xl p-0.5 transition-all shadow-xl ${
                        mood === 'turbo'
                          ? 'bg-gradient-to-tr from-cyan-400 via-blue-500 to-indigo-500 shadow-[0_0_25px_rgba(103,232,249,0.7)]'
                          : mood === 'party'
                          ? 'bg-gradient-to-tr from-amber-400 via-pink-500 to-violet-500 shadow-[0_0_25px_rgba(244,114,182,0.7)]'
                          : mood === 'sleepy'
                          ? 'bg-gradient-to-tr from-indigo-700 via-purple-800 to-zinc-700'
                          : 'bg-gradient-to-tr from-violet-500 via-fuchsia-400 to-cyan-300 shadow-[0_0_25px_rgba(217,70,239,0.5)]'
                      }`}
                      animate={{
                        y: isBotPoked ? [0, -12, 0] : [0, -5, 0],
                        rotate: isBotPoked ? [0, -8, 8, 0] : [0, 1.5, -1.5, 0],
                      }}
                      transition={{ duration: isBotPoked ? 0.4 : 3.2, repeat: isBotPoked ? 0 : Infinity, ease: 'easeInOut' }}
                    >
                      <div className="relative flex h-full w-full flex-col items-center justify-center rounded-[14px] bg-[#0c0a18] overflow-hidden">
                        {/* Antenna with Animated Sparkle or Mood Indicator */}
                        <motion.span
                          className="absolute -top-1 right-2 text-xs"
                          animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.25, 1] }}
                          transition={{ duration: 1.8, repeat: Infinity }}
                        >
                          {mood === 'turbo' ? '⚡' : mood === 'party' ? '🪩' : mood === 'sleepy' ? '💤' : '✨'}
                        </motion.span>

                        {/* Cute Anime Cyber Eyes */}
                        <div className="flex items-center gap-2.5 mt-1">
                          {mood === 'sleepy' ? (
                            <>
                              <span className="font-mono text-xs text-indigo-300 font-bold">-_-</span>
                            </>
                          ) : mood === 'turbo' ? (
                            <>
                              <span className="font-mono text-sm text-cyan-300 font-bold">★</span>
                              <span className="font-mono text-sm text-cyan-300 font-bold">★</span>
                            </>
                          ) : mood === 'party' ? (
                            <>
                              <span className="font-mono text-sm text-amber-300 font-bold">^</span>
                              <span className="font-mono text-sm text-amber-300 font-bold">^</span>
                            </>
                          ) : (
                            <>
                              <motion.span
                                className="h-3 w-3 rounded-full bg-cyan-300 shadow-[0_0_10px_#67e8f9]"
                                animate={{ scaleY: [1, 1, 0.15, 1] }}
                                transition={{ duration: 3.2, repeat: Infinity, times: [0, 0.88, 0.92, 1] }}
                              />
                              <motion.span
                                className="h-3 w-3 rounded-full bg-cyan-300 shadow-[0_0_10px_#67e8f9]"
                                animate={{ scaleY: [1, 1, 0.15, 1] }}
                                transition={{ duration: 3.2, repeat: Infinity, times: [0, 0.88, 0.92, 1] }}
                              />
                            </>
                          )}
                        </div>

                        {/* Cute Smile & Rosy Blushing Cheeks */}
                        <div className="mt-1.5 flex flex-col items-center">
                          <span className="h-1.5 w-3.5 rounded-full border-b-2 border-pink-400" />
                        </div>
                        <span className="absolute bottom-3 left-2.5 h-1.5 w-2.5 rounded-full bg-rose-400/70 blur-[0.6px]" />
                        <span className="absolute bottom-3 right-2.5 h-1.5 w-2.5 rounded-full bg-rose-400/70 blur-[0.6px]" />
                      </div>
                    </motion.div>

                    {/* Cute Bot Speech Bubble & Controls */}
                    <div className="min-w-0 flex-1">
                      {/* Speech Bubble */}
                      <div
                        onClick={cycleBotQuip}
                        className="cursor-pointer select-none rounded-xl border border-pink-500/25 bg-pink-500/10 p-2.5 text-[11px] leading-snug text-pink-100 shadow-sm hover:bg-pink-500/15 transition-colors"
                      >
                        <p>{BOT_QUIPS[botQuipIndex]}</p>
                      </div>

                      {/* Mood Selector Buttons */}
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className="text-[9px] font-mono text-zinc-500 uppercase">Mood:</span>
                        {[
                          { id: 'happy', label: '🌸 Happy' },
                          { id: 'turbo', label: '⚡ Turbo' },
                          { id: 'party', label: '🪩 Party' },
                          { id: 'sleepy', label: '💤 Sleepy' },
                        ].map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setMood(m.id);
                              addHeart();
                            }}
                            className={`rounded-full px-2 py-0.5 text-[9px] font-semibold transition-all ${
                              mood === m.id
                                ? 'bg-white text-zinc-950 font-bold shadow-sm'
                                : 'bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10'
                            }`}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>

                      {/* Interactive Heart Button & FPS */}
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <motion.button
                          type="button"
                          onClick={addHeart}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.94 }}
                          className="inline-flex items-center gap-1.5 rounded-full border border-pink-500/40 bg-pink-500/25 px-3 py-1 text-[11px] font-bold text-pink-200 shadow-[0_0_14px_rgba(244,114,182,0.35)] transition-all hover:bg-pink-500/35"
                        >
                          <HiHeart className="text-xs text-pink-400 animate-pulse" />
                          <span>Send Love</span>
                          <span className="font-mono text-[10px] text-white">({hearts})</span>
                        </motion.button>

                        <span className="font-mono text-[9px] text-emerald-400 flex items-center gap-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          60 FPS · React 18
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Output Summary Toast */}
                <div className="mt-2.5 flex items-center justify-between text-[9px] font-mono text-zinc-400 px-1">
                  <span className="flex items-center gap-1 text-lime-300 font-semibold">
                    <HiCheckCircle className="text-xs" />
                    <span>Alive · Click Sparky or Moods ↗</span>
                  </span>
                  <span className="text-zinc-500">Pipeline Loop: 60 FPS</span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </TiltCard>

      {/* Floating 3D Holographic Badges with High Z-Depth */}
      <motion.div
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.8, duration: 0.7 }}
        className="glass-panel absolute -right-3 top-8 z-20 hidden rounded-2xl px-4 py-2.5 sm:-right-8 sm:block shadow-xl border border-white/10"
        style={{ transform: 'translateZ(45px)' }}
      >
        <p className="text-[10px] font-bold uppercase tracking-[.16em] text-zinc-500">Focus</p>
        <p className="mt-0.5 text-xs font-semibold text-white">Full-Stack × 3D ✦</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1, duration: 0.7 }}
        className="glass-panel absolute -left-3 -bottom-4 z-20 hidden rounded-2xl px-4 py-2.5 sm:-left-8 sm:block shadow-xl border border-white/10"
        style={{ transform: 'translateZ(45px)' }}
      >
        <p className="text-[10px] font-bold uppercase tracking-[.16em] text-cyan-300">KUET CSE</p>
        <p className="mt-0.5 text-xs font-medium text-zinc-300">Khulna, Bangladesh</p>
      </motion.div>
    </div>
  );
}
