import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Lightformer, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

/* ------------------------------------------------------------------ */
/* Procedural screen artwork — crisp, offline, and unique per project. */
/* ------------------------------------------------------------------ */

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 2) {
  const words = text.split(' ');
  let line = '';
  let lines = 0;
  for (let i = 0; i < words.length; i += 1) {
    const test = `${line}${words[i]} `;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line.trim(), x, y + lines * lineHeight);
      line = `${words[i]} `;
      lines += 1;
      if (lines >= maxLines) return;
    } else {
      line = test;
    }
  }
  ctx.fillText(line.trim(), x, y + lines * lineHeight);
}

function drawPhoneScreen(ctx, w, h, { title, accent, tags }) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#12111c');
  bg.addColorStop(1, '#07070b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.8, h * 0.12, 0, w * 0.8, h * 0.12, w);
  glow.addColorStop(0, `${accent.primary}55`);
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Status bar
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  ctx.font = '600 22px Manrope, sans-serif';
  ctx.fillText('9:41', 44, 62);
  roundRect(ctx, w - 96, 44, 52, 22, 6);
  ctx.fill();

  // Header
  ctx.fillStyle = accent.primary;
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText((tags[0] || 'APP').toUpperCase(), 44, 140);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 40px Sora, sans-serif';
  wrapText(ctx, title.split(' - ')[0], 44, 196, w - 88, 48, 3);

  // Hero card with ring progress
  const cardY = 360;
  roundRect(ctx, 36, cardY, w - 72, 250, 32);
  const card = ctx.createLinearGradient(36, cardY, w - 36, cardY + 250);
  card.addColorStop(0, `${accent.primary}40`);
  card.addColorStop(1, `${accent.secondary}22`);
  ctx.fillStyle = card;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.12)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.lineWidth = 16;
  ctx.strokeStyle = 'rgba(255,255,255,.08)';
  ctx.beginPath();
  ctx.arc(w - 140, cardY + 125, 66, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = accent.secondary;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(w - 140, cardY + 125, 66, -Math.PI / 2, Math.PI * 1.1);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = '700 54px Sora, sans-serif';
  ctx.fillText('86%', 70, cardY + 120);
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  ctx.font = '500 22px Manrope, sans-serif';
  ctx.fillText('Synced today', 70, cardY + 160);

  // List rows
  for (let i = 0; i < 4; i += 1) {
    const y = 650 + i * 96;
    roundRect(ctx, 36, y, w - 72, 80, 22);
    ctx.fillStyle = 'rgba(255,255,255,.05)';
    ctx.fill();
    ctx.fillStyle = i % 2 ? accent.secondary : accent.primary;
    roundRect(ctx, 56, y + 18, 44, 44, 14);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    roundRect(ctx, 120, y + 24, 170 + (i % 3) * 40, 12, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    roundRect(ctx, 120, y + 46, 110, 10, 5);
    ctx.fill();
  }

  // Tab bar
  roundRect(ctx, 60, h - 110, w - 120, 70, 35);
  ctx.fillStyle = 'rgba(255,255,255,.08)';
  ctx.fill();
  [0, 1, 2, 3].forEach((i) => {
    ctx.fillStyle = i === 0 ? accent.primary : 'rgba(255,255,255,.35)';
    ctx.beginPath();
    ctx.arc(120 + i * ((w - 240) / 3), h - 75, 10, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawLaptopScreen(ctx, w, h, { title, accent, tags }) {
  ctx.fillStyle = '#0a0a10';
  ctx.fillRect(0, 0, w, h);
  const glow = ctx.createRadialGradient(w * 0.15, 0, 0, w * 0.15, 0, w * 0.7);
  glow.addColorStop(0, `${accent.primary}44`);
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Browser chrome
  ctx.fillStyle = 'rgba(255,255,255,.05)';
  ctx.fillRect(0, 0, w, 56);
  ['#fb7185', '#fcd34d', '#6ee7b7'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(32 + i * 26, 28, 8, 0, Math.PI * 2);
    ctx.fill();
  });
  roundRect(ctx, w * 0.3, 14, w * 0.4, 28, 14);
  ctx.fillStyle = 'rgba(255,255,255,.07)';
  ctx.fill();

  // Sidebar
  ctx.fillStyle = 'rgba(255,255,255,.03)';
  ctx.fillRect(0, 56, 220, h - 56);
  ctx.fillStyle = accent.primary;
  roundRect(ctx, 28, 88, 44, 44, 12);
  ctx.fill();
  for (let i = 0; i < 6; i += 1) {
    ctx.fillStyle = i === 0 ? 'rgba(255,255,255,.6)' : 'rgba(255,255,255,.14)';
    roundRect(ctx, 28, 170 + i * 52, i === 0 ? 150 : 120, 14, 7);
    ctx.fill();
  }

  // Title
  ctx.fillStyle = accent.secondary;
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText(tags.slice(0, 3).join('  ·  ').toUpperCase(), 260, 112);
  ctx.fillStyle = '#fff';
  ctx.font = '700 46px Sora, sans-serif';
  wrapText(ctx, title, 260, 170, w - 320, 54, 1);

  // KPI cards
  const kpiW = (w - 260 - 40 - 48) / 3;
  ['Active users', 'Requests', 'Uptime'].forEach((label, i) => {
    const x = 260 + i * (kpiW + 24);
    roundRect(ctx, x, 220, kpiW, 130, 22);
    ctx.fillStyle = 'rgba(255,255,255,.05)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.08)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.font = '500 20px Manrope, sans-serif';
    ctx.fillText(label, x + 24, 262);
    ctx.fillStyle = '#fff';
    ctx.font = '700 40px Sora, sans-serif';
    ctx.fillText(['2.4k', '18.9k', '99.9%'][i], x + 24, 318);
  });

  // Chart
  const chartX = 260;
  const chartY = 380;
  const chartW = w - 300;
  const chartH = h - chartY - 40;
  roundRect(ctx, chartX, chartY, chartW, chartH, 24);
  ctx.fillStyle = 'rgba(255,255,255,.035)';
  ctx.fill();
  const bars = 14;
  for (let i = 0; i < bars; i += 1) {
    const value = 0.3 + Math.abs(Math.sin(i * 1.7 + title.length)) * 0.6;
    const bw = (chartW - 80) / bars - 12;
    const bx = chartX + 40 + i * (bw + 12);
    const bh = (chartH - 80) * value;
    const grad = ctx.createLinearGradient(0, chartY + chartH - 40 - bh, 0, chartY + chartH - 40);
    grad.addColorStop(0, accent.secondary);
    grad.addColorStop(1, `${accent.primary}33`);
    ctx.fillStyle = grad;
    roundRect(ctx, bx, chartY + chartH - 40 - bh, bw, bh, 6);
    ctx.fill();
  }
}

function useScreenTexture(project, device, accent) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    const [w, h] = device === 'phone' ? [540, 1140] : [1280, 800];
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const payload = { title: project.title, accent, tags: project.tags || [] };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      if (device === 'phone') drawPhoneScreen(ctx, w, h, payload);
      else drawLaptopScreen(ctx, w, h, payload);
    };
    draw();
    const result = new THREE.CanvasTexture(canvas);
    result.colorSpace = THREE.SRGBColorSpace;
    result.anisotropy = 4;
    result.userData.redraw = draw;
    return result;
  }, [project.title, project.tags, device, accent]);

  useEffect(() => {
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (cancelled) return;
      texture.userData.redraw();
      texture.needsUpdate = true;
    });
    return () => { cancelled = true; };
  }, [texture]);

  return texture;
}

/* ------------------------------------------------------------------ */
/* Devices                                                             */
/* ------------------------------------------------------------------ */

const chassisMaterial = { color: '#1a1a22', metalness: 0.85, roughness: 0.28 };

function Scanline({ width, height, color }) {
  const ref = useRef();
  useFrame((state) => {
    if (!ref.current) return;
    const t = (state.clock.elapsedTime * 0.25) % 1;
    ref.current.position.y = height / 2 - t * height;
    ref.current.material.opacity = 0.18 * Math.sin(t * Math.PI);
  });
  return (
    <mesh ref={ref} position={[0, 0, 0.002]}>
      <planeGeometry args={[width, height * 0.08]} />
      <meshBasicMaterial color={color} transparent opacity={0.15} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

function Phone({ texture, accent, low }) {
  return (
    <group>
      <RoundedBox args={[1.62, 3.3, 0.17]} radius={0.22} smoothness={low ? 3 : 6}>
        <meshStandardMaterial {...chassisMaterial} />
      </RoundedBox>
      {/* Titanium edge highlight */}
      <RoundedBox args={[1.66, 3.34, 0.12]} radius={0.23} smoothness={low ? 3 : 6}>
        <meshStandardMaterial color={accent.primary} metalness={1} roughness={0.35} transparent opacity={0.35} />
      </RoundedBox>
      <group position={[0, 0, 0.088]}>
        <mesh>
          <planeGeometry args={[1.48, 3.14]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
        <Scanline width={1.48} height={3.14} color={accent.secondary} />
        {/* Dynamic island */}
        <RoundedBox args={[0.46, 0.12, 0.01]} radius={0.05} position={[0, 1.42, 0.004]}>
          <meshBasicMaterial color="#000" />
        </RoundedBox>
      </group>
      {/* Side buttons */}
      <mesh position={[0.83, 0.7, 0]}>
        <boxGeometry args={[0.03, 0.42, 0.06]} />
        <meshStandardMaterial {...chassisMaterial} />
      </mesh>
      <mesh position={[-0.83, 0.85, 0]}>
        <boxGeometry args={[0.03, 0.26, 0.06]} />
        <meshStandardMaterial {...chassisMaterial} />
      </mesh>
    </group>
  );
}

function Laptop({ texture, accent, low }) {
  const lid = useRef();
  return (
    <group position={[0, -0.75, 0]} rotation={[0.08, 0, 0]}>
      {/* Base */}
      <RoundedBox args={[4.2, 0.12, 2.8]} radius={0.06} smoothness={low ? 2 : 4} position={[0, 0, 0]}>
        <meshStandardMaterial {...chassisMaterial} />
      </RoundedBox>
      <mesh position={[0, 0.062, -0.15]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.7, 1.6]} />
        <meshStandardMaterial color="#0d0d12" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.063, 0.98]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.3, 0.6]} />
        <meshStandardMaterial color="#22222c" roughness={0.5} metalness={0.4} />
      </mesh>
      {/* Lid — hinged at the back edge */}
      <group ref={lid} position={[0, 0.06, -1.38]} rotation={[-0.2, 0, 0]}>
        <RoundedBox args={[4.2, 2.72, 0.08]} radius={0.06} smoothness={low ? 2 : 4} position={[0, 1.36, 0]}>
          <meshStandardMaterial {...chassisMaterial} />
        </RoundedBox>
        <group position={[0, 1.38, 0.042]}>
          <mesh>
            <planeGeometry args={[3.96, 2.48]} />
            <meshBasicMaterial map={texture} toneMapped={false} />
          </mesh>
          <Scanline width={3.96} height={2.48} color={accent.secondary} />
        </group>
        {/* Holographic projection halo above the screen */}
        <mesh position={[0, 1.38, 0.2]}>
          <planeGeometry args={[4.6, 3.1]} />
          <meshBasicMaterial color={accent.primary} transparent opacity={0.05} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}

/** Floating glass HUD chips orbiting the device for a holographic feel. */
function HoloChips({ accent, device }) {
  const group = useRef();
  useFrame((state) => {
    if (group.current) group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.15;
  });
  const spread = device === 'phone' ? 1.45 : 2.6;
  return (
    <group ref={group}>
      {[
        { position: [-spread, 0.9, 0.5], size: [0.9, 0.42], color: accent.primary },
        { position: [spread, -0.4, 0.7], size: [0.8, 0.36], color: accent.secondary },
      ].map((chip, i) => (
        <Float key={i} speed={2 + i} rotationIntensity={0.3} floatIntensity={0.6}>
          <mesh position={chip.position}>
            <planeGeometry args={chip.size} />
            <meshPhysicalMaterial color={chip.color} transparent opacity={0.22} roughness={0.15} metalness={0.1} side={THREE.DoubleSide} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

function Rig({ children, hoverRef, device }) {
  const group = useRef();
  useFrame((state, delta) => {
    if (!group.current) return;
    const hovering = hoverRef.current;
    const baseY = device === 'phone' ? -0.35 : -0.25;
    const ty = hovering ? state.pointer.x * 0.55 + baseY : baseY + Math.sin(state.clock.elapsedTime * 0.5) * 0.12;
    const tx = hovering ? -state.pointer.y * 0.3 : 0.06;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, ty, 4, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, tx, 4, delta);
    const s = THREE.MathUtils.damp(group.current.scale.x, hovering ? 1.05 : 1, 4, delta);
    group.current.scale.setScalar(s);
  });
  return <group ref={group}>{children}</group>;
}

export default function DeviceScene({ active = true, tier, project, device = 'laptop', accent, playing = true }) {
  const low = tier?.tier === 'low';
  const hoverRef = useRef(false);
  const texture = useScreenTexture(project, device, accent);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <Canvas
      frameloop={active && playing ? 'always' : 'demand'}
      dpr={low ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 0.2, device === 'phone' ? 6 : 7.4], fov: 38 }}
      gl={{ antialias: !low, alpha: true, powerPreference: 'high-performance' }}
      onPointerEnter={() => { hoverRef.current = true; }}
      onPointerLeave={() => { hoverRef.current = false; }}
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} />
      <pointLight position={[-3, 1, 3]} intensity={18} color={accent.primary} />
      <pointLight position={[3, -1, 2]} intensity={14} color={accent.secondary} />
      {!low && (
        <Environment resolution={64} frames={1}>
          <Lightformer form="rect" intensity={2} position={[0, 3, 4]} scale={[6, 2, 1]} />
          <Lightformer form="rect" intensity={1.2} color={accent.primary} position={[-4, 0, 2]} scale={[2, 4, 1]} />
          <Lightformer form="rect" intensity={1.2} color={accent.secondary} position={[4, 0, 2]} scale={[2, 4, 1]} />
        </Environment>
      )}
      <Rig hoverRef={hoverRef} device={device}>
        <Float speed={playing ? 1.4 : 0} rotationIntensity={0.15} floatIntensity={0.35}>
          {device === 'phone' ? <Phone texture={texture} accent={accent} low={low} /> : <Laptop texture={texture} accent={accent} low={low} />}
        </Float>
        {!low && <HoloChips accent={accent} device={device} />}
      </Rig>
    </Canvas>
  );
}
