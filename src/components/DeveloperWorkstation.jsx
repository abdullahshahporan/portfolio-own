import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { FaTerminal } from 'react-icons/fa';
import { HiCode, HiSparkles } from 'react-icons/hi';
import { VscFileCode, VscPulse, VscSourceControl } from 'react-icons/vsc';

const WORKSPACE_DATA = [
  {
    category: 'Programming Languages',
    badge: 'C / C++ / TypeScript / Python / Java',
    color: '#a78bfa',
    tabs: [
      { name: 'algorithm.ts', icon: 'ts', active: true },
      { name: 'neural_core.py', icon: 'py' },
      { name: 'engine.cpp', icon: 'cpp' },
    ],
    breadcrumb: 'src > core > distributed_kernel.ts',
    lines: [
      { num: 1, text: '// Abdullah Md. ShahPoran — KUET CSE', type: 'comment' },
      { num: 2, text: '// Distributed Neural Engine & Algorithm Pipeline', type: 'comment' },
      { num: 3, text: 'interface EngineConfig {', type: 'keyword' },
      { num: 4, text: '  threads: number; precision: "fp16" | "fp32"; acceleration: "webgl";', type: 'code', indent: 1 },
      { num: 5, text: '}', type: 'keyword' },
      { num: 6, text: '', type: 'empty' },
      { num: 7, text: 'export async function dispatchKernel(stream: DataStream): Promise<EngineResult> {', type: 'func' },
      { num: 8, text: '  const kernel = await WebGLAccelerator.initialize({', type: 'code', indent: 1 },
      { num: 9, text: '    threads: navigator.hardwareConcurrency || 8,', type: 'highlight', indent: 2 },
      { num: 10, text: '    precision: "fp16", acceleration: "webgl",', type: 'code', indent: 2 },
      { num: 11, text: '  });', type: 'code', indent: 1 },
      { num: 12, text: '  const tensor = stream.pipeThrough(kernel.quantize());', type: 'code', indent: 1 },
      { num: 13, text: '  await tensor.converge({ tolerance: 1e-5, maxEpochs: 1000 });', type: 'code', indent: 1 },
      { num: 14, text: '  return { status: 200, latency: "1.2ms", throughput: "4.8 GB/s" };', type: 'return', indent: 1 },
      { num: 15, text: '}', type: 'func' },
    ],
    terminal: [
      { prompt: 'abdullah@kuet-pc:~/dev$', cmd: 'g++ -O3 -std=c++20 engine.cpp -o build/kernel' },
      { out: '✓ [clang++] Compilation completed in 184ms' },
      { prompt: 'abdullah@kuet-pc:~/dev$', cmd: 'deno run --allow-net algorithm.ts' },
      { out: '✦ Neural core dispatch: 8 workers connected' },
      { out: '✓ Vector convergence reached (MSE: 0.000042) [PASS]' },
    ],
    stats: { cpu: '14%', ram: '1.2 GB', fps: '60 FPS', git: 'main ✦ clean' },
  },
  {
    category: 'Frameworks & Libraries',
    badge: 'React / Next.js / Flutter / Node / Spring',
    color: '#67e8f9',
    tabs: [
      { name: 'App.tsx', icon: 'tsx', active: true },
      { name: 'feed_screen.dart', icon: 'dart' },
      { name: 'api_server.js', icon: 'js' },
    ],
    breadcrumb: 'src > components > InteractiveWorkspace.tsx',
    lines: [
      { num: 1, text: '// Full-Stack Reactive Architecture — Web & Mobile', type: 'comment' },
      { num: 2, text: 'import { Canvas } from "@react-three/fiber";', type: 'import' },
      { num: 3, text: 'import { motion, useSpring } from "framer-motion";', type: 'import' },
      { num: 4, text: '', type: 'empty' },
      { num: 5, text: 'export function DigitalExperience({ user, realtime }: WorkspaceProps) {', type: 'func' },
      { num: 6, text: '  const { stream, syncState } = useRealtimeSocket(user.id);', type: 'code', indent: 1 },
      { num: 7, text: '  const beamProgress = useSpring(stream.loadFactor, { stiffness: 120 });', type: 'highlight', indent: 1 },
      { num: 8, text: '', type: 'empty' },
      { num: 9, text: '  useEffect(() => {', type: 'keyword', indent: 1 },
      { num: 10, text: '    const ws = new WebSocket("wss://api.abdullah.dev/v2/stream");', type: 'code', indent: 2 },
      { num: 11, text: '    ws.onmessage = (e) => syncState(JSON.parse(e.data));', type: 'code', indent: 2 },
      { num: 12, text: '    return () => ws.close();', type: 'code', indent: 2 },
      { num: 13, text: '  }, [user.id]);', type: 'keyword', indent: 1 },
      { num: 14, text: '  return <ResponsiveHologram telemetry={stream} beam={beamProgress} />;', type: 'return', indent: 1 },
      { num: 15, text: '}', type: 'func' },
    ],
    terminal: [
      { prompt: 'abdullah@kuet-pc:~/app$', cmd: 'pnpm dev --host --port 3000' },
      { out: '✓ Vite 6.4 ready in 142ms' },
      { prompt: 'abdullah@kuet-pc:~/app$', cmd: 'flutter analyze && npm test' },
      { out: '✓ 0 issues found across 28 Dart files' },
      { out: '✓ 36 React component suites passed (100% coverage)' },
    ],
    stats: { cpu: '22%', ram: '1.8 GB', fps: '60 FPS', git: 'v2.4-stable' },
  },
  {
    category: 'Databases & Tools',
    badge: 'MongoDB / MySQL / Firebase / Git / Docker',
    color: '#bef264',
    tabs: [
      { name: 'schema.sql', icon: 'sql', active: true },
      { name: 'docker-compose.yml', icon: 'yml' },
      { name: 'pipeline.sh', icon: 'sh' },
    ],
    breadcrumb: 'infrastructure > database > replication_schema.sql',
    lines: [
      { num: 1, text: '-- High-Throughput Sharded Cluster Schema', type: 'comment' },
      { num: 2, text: '-- Engineered for zero-downtime replication', type: 'comment' },
      { num: 3, text: 'CREATE TABLE telemetry_streams (', type: 'keyword' },
      { num: 4, text: '  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),', type: 'code', indent: 1 },
      { num: 5, text: '  client_id VARCHAR(64) NOT NULL,', type: 'code', indent: 1 },
      { num: 6, text: '  metrics JSONB NOT NULL,', type: 'highlight', indent: 1 },
      { num: 7, text: '  latency_ms REAL NOT NULL,', type: 'code', indent: 1 },
      { num: 8, text: '  created_at TIMESTAMPTZ DEFAULT clock_timestamp()', type: 'code', indent: 1 },
      { num: 9, text: ') PARTITION BY RANGE (created_at);', type: 'keyword' },
      { num: 10, text: '', type: 'empty' },
      { num: 11, text: 'CREATE INDEX idx_telemetry_metrics ON telemetry_streams USING GIN (metrics);', type: 'func' },
      { num: 12, text: '-- Replica state: 3 nodes active | WAL sync latency: 0.3ms', type: 'comment' },
      { num: 13, text: 'EXPLAIN ANALYZE SELECT * FROM telemetry_streams WHERE latency_ms < 2.0;', type: 'return' },
    ],
    terminal: [
      { prompt: 'abdullah@kuet-pc:~/infra$', cmd: 'docker compose up -d mongo redis postgres' },
      { out: '✓ Container postgres-primary Healthy (5432)' },
      { out: '✓ Container mongo-replica-1 Healthy (27017)' },
      { prompt: 'abdullah@kuet-pc:~/infra$', cmd: 'pg_isready -h 127.0.0.1 -p 5432' },
      { out: '✓ 127.0.0.1:5432 - accepting connections [LATENCY 0.2ms]' },
    ],
    stats: { cpu: '9%', ram: '2.1 GB', fps: '60 FPS', git: 'prod-cluster' },
  },
];

function formatLine(line, accentColor) {
  if (line.type === 'comment') {
    return <span className="text-zinc-500 italic">{line.text}</span>;
  }
  if (line.type === 'keyword') {
    return <span className="text-purple-400 font-semibold">{line.text}</span>;
  }
  if (line.type === 'import') {
    return (
      <span>
        <span className="text-rose-400 font-semibold">import </span>
        <span className="text-zinc-200">{line.text.slice(7)}</span>
      </span>
    );
  }
  if (line.type === 'func') {
    return <span className="text-cyan-300 font-semibold">{line.text}</span>;
  }
  if (line.type === 'return') {
    return <span className="text-lime-300 font-medium">{line.text}</span>;
  }
  if (line.type === 'highlight') {
    return (
      <span className="rounded px-1.5 py-0.5" style={{ background: `${accentColor}18`, color: accentColor }}>
        {line.text}
      </span>
    );
  }
  return <span className="text-zinc-300">{line.text}</span>;
}

export default function DeveloperWorkstation({ activeIndex = 0 }) {
  const containerRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const current = WORKSPACE_DATA[activeIndex % WORKSPACE_DATA.length];

  // 3D Tilt springs
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [8, -8]), { stiffness: 240, damping: 28 });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-10, 10]), { stiffness: 240, damping: 28 });

  // Floating window offset springs for parallax depth
  const winZ = useSpring(useTransform(mouseY, [-0.5, 0.5], [15, 35]), { stiffness: 240, damping: 28 });
  const termZ = useSpring(useTransform(mouseX, [-0.5, 0.5], [30, 50]), { stiffness: 240, damping: 28 });

  const handlePointerMove = (e) => {
    if (reduceMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Streaming code animation: line pointer moves down, highlighting active line
  const [activeLine, setActiveLine] = useState(7);
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveLine((prev) => (prev >= current.lines.length ? 3 : prev + 1));
    }, 1200);
    return () => clearInterval(interval);
  }, [current.lines.length]);

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="developer-workstation relative h-full w-full overflow-hidden select-none"
      style={{ perspective: 1200 }}
    >
      {/* Dynamic Cybernetic Ambient Glow */}
      <div
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full blur-[100px] transition-colors duration-700 opacity-25"
        style={{ backgroundColor: current.color }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full blur-[100px] transition-colors duration-700 opacity-20"
        style={{ backgroundColor: current.color }}
        aria-hidden="true"
      />

      {/* Cyber grid lines */}
      <div
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
        aria-hidden="true"
      />

      {/* 3D Tilted Workstation Stage */}
      <motion.div
        className="relative h-full w-full p-3 sm:p-5 flex flex-col justify-between"
        style={{
          rotateX: reduceMotion ? 0 : rotateX,
          rotateY: reduceMotion ? 0 : rotateY,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Top Floating Bar: Status & Hardware Telemetry */}
        <div
          className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/45 px-3 py-2 text-[11px] backdrop-blur-xl sm:px-4"
          style={{ transform: 'translateZ(25px)' }}
        >
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75" style={{ backgroundColor: current.color }} />
              <span className="relative inline-flex h-2 w-2 rounded-full" style={{ backgroundColor: current.color }} />
            </span>
            <span className="font-mono text-[10px] font-bold uppercase tracking-[.18em] text-white">
              PC WORKSTATION · KUET CSE
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 font-mono text-[9px] text-zinc-400">
            <span className="flex items-center gap-1">
              <VscPulse className="text-zinc-500" />
              <span className="text-zinc-300">{current.stats.cpu}</span> CPU
            </span>
            <span className="hidden sm:inline-flex items-center gap-1">
              <span className="text-zinc-300">{current.stats.ram}</span> RAM
            </span>
            <span className="flex items-center gap-1">
              <span className="text-emerald-400">●</span> {current.stats.fps}
            </span>
            <span className="hidden md:inline-flex items-center gap-1 text-zinc-400">
              <VscSourceControl className="text-zinc-500" />
              <span style={{ color: current.color }}>{current.stats.git}</span>
            </span>
          </div>
        </div>

        {/* Main Floating IDE Code Window */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.category}
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="ide-window relative my-2 flex-1 overflow-hidden rounded-2xl border border-white/15 bg-[#0a0a10]/90 shadow-2xl backdrop-blur-2xl flex flex-col"
            style={{
              transform: 'translateZ(20px)',
              boxShadow: `0 24px 60px rgba(0,0,0,0.65), 0 0 30px ${current.color}15`,
            }}
          >
            {/* Window Titlebar */}
            <div className="flex items-center justify-between border-b border-white/[.08] bg-black/40 px-3 py-2.5 sm:px-4">
              {/* Traffic Lights */}
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80 shadow-[0_0_6px_rgba(244,63,94,0.4)]" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80 shadow-[0_0_6px_rgba(251,191,36,0.4)]" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80 shadow-[0_0_6px_rgba(52,211,153,0.4)]" />
              </div>

              {/* File Tabs */}
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-[70%]">
                {current.tabs.map((tab) => (
                  <span
                    key={tab.name}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10px] font-mono font-medium transition-colors ${
                      tab.active
                        ? 'bg-white/[.09] text-white border border-white/10'
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    <VscFileCode className="text-xs" style={{ color: tab.active ? current.color : undefined }} />
                    <span className="truncate">{tab.name}</span>
                  </span>
                ))}
              </div>

              {/* Status pill */}
              <span
                className="hidden sm:inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider"
                style={{ background: `${current.color}18`, color: current.color }}
              >
                <HiSparkles className="text-[10px]" />
                Live Editor
              </span>
            </div>

            {/* Breadcrumb Path */}
            <div className="border-b border-white/[.04] bg-white/[.015] px-4 py-1 text-[9px] font-mono text-zinc-500">
              {current.breadcrumb}
            </div>

            {/* Code Body with Auto-Scrolling / Moving Code */}
            <div className="relative flex-1 overflow-hidden p-3 font-mono text-[11px] leading-5 sm:p-4 sm:text-[12px] sm:leading-6">
              {/* Animated scanline */}
              <div
                className="pointer-events-none absolute inset-x-0 h-10 -translate-y-full opacity-20"
                style={{
                  background: `linear-gradient(180deg, transparent, ${current.color}40, transparent)`,
                  animation: 'code-scan 4s linear infinite',
                }}
              />

              <div className="space-y-0.5">
                {current.lines.slice(0, 11).map((line) => {
                  const isActive = line.num === activeLine;
                  return (
                    <motion.div
                      key={line.num}
                      className={`flex items-start gap-3 rounded px-1.5 py-0.5 transition-colors duration-200 ${
                        isActive ? 'bg-white/[.06] border-l-2' : ''
                      }`}
                      style={{ borderLeftColor: isActive ? current.color : 'transparent' }}
                      animate={isActive ? { x: [0, 2, 0] } : {}}
                      transition={{ duration: 0.3 }}
                    >
                      <span className={`w-5 shrink-0 select-none text-right font-mono text-[10px] ${isActive ? 'text-zinc-300 font-bold' : 'text-zinc-600'}`}>
                        {line.num}
                      </span>
                      <div className="min-w-0 flex-1 truncate">
                        {line.indent ? <span className="inline-block" style={{ width: `${line.indent * 14}px` }} /> : null}
                        {formatLine(line, current.color)}
                        {isActive && (
                          <span
                            className="inline-block w-1.5 h-3.5 ml-1 align-middle animate-pulse"
                            style={{ backgroundColor: current.color }}
                          />
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Code Editor Status Bar */}
            <div className="flex items-center justify-between border-t border-white/[.06] bg-black/50 px-3 py-1.5 font-mono text-[9px] text-zinc-500">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-zinc-400">
                  <HiCode className="text-[11px]" style={{ color: current.color }} />
                  {current.badge}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span>Ln {activeLine}, Col 34</span>
                <span>UTF-8</span>
                <span className="text-emerald-400">Prettier ✓</span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Floating Mini Terminal Window (Stacked in 3D in front) */}
        <motion.div
          className="terminal-float relative rounded-xl border border-white/15 bg-black/85 p-3 shadow-2xl backdrop-blur-xl"
          style={{
            transform: 'translateZ(45px)',
            boxShadow: '0 16px 40px rgba(0,0,0,0.7)',
          }}
          whileHover={{ y: -3, scale: 1.01 }}
        >
          <div className="mb-2 flex items-center justify-between border-b border-white/[.08] pb-1.5">
            <div className="flex items-center gap-2">
              <FaTerminal className="text-[10px]" style={{ color: current.color }} />
              <span className="font-mono text-[9px] font-bold text-zinc-300">Terminal — kuet-worker</span>
            </div>
            <span className="font-mono text-[8px] text-zinc-600">bash · 80x24</span>
          </div>

          <div className="space-y-1 font-mono text-[10px] leading-relaxed">
            {current.terminal.slice(-3).map((term, i) => (
              <div key={i} className="truncate">
                {term.prompt ? (
                  <div className="flex items-center gap-1.5 text-zinc-400">
                    <span className="text-emerald-400">❯</span>
                    <span className="text-zinc-500">{term.prompt.split(':')[0]}:</span>
                    <span className="text-white font-medium">{term.cmd}</span>
                  </div>
                ) : (
                  <div className="text-zinc-400 pl-3 flex items-center gap-1.5">
                    <span style={{ color: current.color }}>✦</span>
                    <span className="text-zinc-300">{term.out}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
