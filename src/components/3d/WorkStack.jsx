import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Float, Lightformer, RoundedBox, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import caseStudies from '../../data/caseStudies';

// Real material only: two portal screenshots plus the README code sample and feature map, drawn as text.
const SPP_KEYWORDS = /\b(purno|shuru|shesh|ferot|jog|dekhao)\b/;
const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

function drawCode(ctx, w, h, code) {
  ctx.fillStyle = token('--surface');
  ctx.fillRect(0, 0, w, h);
  ctx.font = '400 26px "IBM Plex Sans", sans-serif';
  ctx.fillStyle = token('--fg-faint');
  ctx.fillText('S++ example program', 56, 70);
  ctx.font = '500 30px "IBM Plex Mono", monospace';
  code.split('\n').forEach((line, row) => {
    let x = 56;
    line.split(SPP_KEYWORDS).forEach((part, i) => {
      ctx.fillStyle = i % 2 ? token('--accent') : token('--fg');
      ctx.fillText(part, x, 140 + row * 44);
      x += ctx.measureText(part).width;
    });
  });
}

function drawSpec(ctx, w, h, title, rows) {
  ctx.fillStyle = token('--surface');
  ctx.fillRect(0, 0, w, h);
  ctx.font = '500 34px "IBM Plex Sans", sans-serif';
  ctx.fillStyle = token('--fg');
  ctx.fillText(title, 48, 84);
  rows.forEach(([term, detail], row) => {
    const y = 170 + row * 118;
    ctx.fillStyle = token('--line-strong');
    ctx.fillRect(48, y - 50, w - 96, 2);
    ctx.font = '500 26px "IBM Plex Mono", monospace';
    ctx.fillStyle = token('--accent');
    ctx.fillText(term, 48, y);
    ctx.font = '400 26px "IBM Plex Sans", sans-serif';
    ctx.fillStyle = token('--fg-muted');
    ctx.fillText(detail.length > 34 ? `${detail.slice(0, 32).trimEnd()}…` : detail, 48, y + 40);
  });
}

function useDrawnTexture(width, height, draw) {
  const invalidate = useThree((state) => state.invalidate);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    return map;
  }, [width, height]);

  useEffect(() => {
    let cancelled = false;
    // Canvas text needs the web fonts loaded first, or it silently falls back.
    Promise.all([document.fonts.load('500 30px "IBM Plex Mono"'), document.fonts.load('500 30px "IBM Plex Sans"')])
      .catch(() => {})
      .finally(() => {
        if (cancelled) return;
        drawRef.current(texture.image.getContext('2d'), width, height);
        texture.needsUpdate = true;
        invalidate();
      });
    return () => { cancelled = true; };
  }, [texture, width, height, invalidate]);

  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function Screen({ map, width, aspect, position, rotation, delay, still, frameColor }) {
  const ref = useRef(null);
  const born = useRef(null);
  const height = width / aspect;

  useFrame((state) => {
    if (still || !ref.current) return;
    if (born.current === null) born.current = state.clock.elapsedTime;
    const t = THREE.MathUtils.clamp((state.clock.elapsedTime - born.current - delay) / 1.4, 0, 1);
    const eased = 1 - (1 - t) ** 3;
    ref.current.position.z = position[2] - (1 - eased) * 5;
    ref.current.scale.setScalar(0.55 + 0.45 * eased);
  });

  return (
    <group ref={ref} position={position} rotation={rotation} scale={still ? 1 : 0.55}>
      <RoundedBox args={[width + 0.14, height + 0.14, 0.1]} radius={0.05} smoothness={4} position={[0, 0, -0.06]}>
        <meshStandardMaterial color={frameColor} metalness={0.7} roughness={0.3} />
      </RoundedBox>
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={map} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Rig({ children, still }) {
  const ref = useRef(null);
  const pointer = useRef([0, 0]);

  useEffect(() => {
    if (still) return undefined;
    const onMove = (event) => {
      pointer.current = [(event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1];
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [still]);

  useFrame((state, delta) => {
    if (still || !ref.current) return;
    const [x, y] = pointer.current;
    const drift = Math.sin(state.clock.elapsedTime * 0.3) * 0.08;
    ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, x * 0.32 + drift - 0.12, 3, delta);
    ref.current.rotation.x = THREE.MathUtils.damp(ref.current.rotation.x, y * 0.16 + 0.04, 3, delta);
  });

  return <group ref={ref} rotation={[0.04, -0.12, 0]}>{children}</group>;
}

function Stack({ still, low }) {
  const [landing, signin] = useTexture(['/projects/kuet-portal-landing.webp', '/projects/kuet-portal-signin.webp'], (maps) => {
    maps.forEach((map) => { map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; });
  });

  const studies = Object.values(caseStudies);
  const compiler = studies.find((study) => study.plate?.kind === 'code');
  const mobile = studies.find((study) => study.reel === 2);
  const code = useDrawnTexture(900, 720, (ctx, w, h) => drawCode(ctx, w, h, compiler.plate.code));
  const spec = useDrawnTexture(720, 800, (ctx, w, h) => drawSpec(ctx, w, h, 'Mobile app', mobile.plate.rows));
  const frameColor = useMemo(() => token('--surface-2'), []);

  const screens = [
    { map: signin, width: 3.1, aspect: 1920 / 945, position: [-2.05, 1.15, -1.4], rotation: [0, 0.42, 0], delay: 0.15 },
    { map: spec, width: 1.55, aspect: 720 / 800, position: [-2.35, -1.05, -0.5], rotation: [0, 0.5, 0], delay: 0.3 },
    { map: landing, width: 4.3, aspect: 1920 / 945, position: [0.1, 0.1, 0], rotation: [0, 0, 0], delay: 0 },
    { map: code, width: 2.2, aspect: 900 / 720, position: [2.25, -0.95, 0.7], rotation: [0, -0.48, 0], delay: 0.45 },
  ];

  return (
    <Rig still={still}>
      {screens.map((screen, index) => (
        <Float key={index} speed={still ? 0 : 1.2 + index * 0.2} rotationIntensity={still ? 0 : 0.12} floatIntensity={still ? 0 : 0.35}>
          <Screen {...screen} still={still} frameColor={frameColor} />
        </Float>
      ))}
      <ContactShadows position={[0, -2.35, 0]} opacity={0.55} scale={12} blur={2.6} far={4.5} frames={low || still ? 1 : Infinity} />
    </Rig>
  );
}

export default function WorkStack({ active = true, tier }) {
  const still = Boolean(tier?.reducedMotion);
  const low = tier?.tier === 'low';

  return (
    <Canvas
      dpr={[1, low ? 1.5 : 2]}
      camera={{ position: [0, 0, 9], fov: 34 }}
      gl={{ antialias: true, alpha: true }}
      frameloop={active && !still ? 'always' : 'demand'}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 4, 6]} intensity={1.4} />
      <Environment resolution={256}>
        <Lightformer intensity={2} position={[0, 4, 4]} scale={[10, 2, 1]} />
        <Lightformer intensity={1} position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
      </Environment>
      <Stack still={still} low={low} />
    </Canvas>
  );
}
