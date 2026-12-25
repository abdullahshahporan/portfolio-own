'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { Edges, Environment, Lightformer, useGLTF } from '@react-three/drei';
import type { MotionValue } from 'motion/react';
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { EXPLODE_SCALE, explodeAt } from '@/lib/explode';
import { Glass } from './sceneKit';

export const MODEL_URL = '/models/computational_core.glb';
const MODULES = Array.from({ length: 8 }, (_, i) => `Module_0${i + 1}`);
const ACCENT = new THREE.Color('#79ddf2'); // mirrors --accent; WebGL cannot read CSS variables cheaply per frame

export type CoreCanvasProps = {
  progress: MotionValue<number>;
  pointer: RefObject<[number, number]>;
  active: boolean;
  lowPower: boolean;
  onReady: () => void;
};

// Per-node interpolation of the eight Module_XX groups found in the GLB. The GLB's own clips are not played,
// so there is exactly one source of motion (the kit forbids mixing clip scrubbing with node interpolation).
function Core({ progress, pointer, lowPower, onReady }: Omit<CoreCanvasProps, 'active'>) {
  const { scene } = useGLTF(MODEL_URL, false); // false: no Draco decoder fetched from a CDN
  const wrapper = useRef<THREE.Group>(null);

  // Handles into the loaded scene, kept in a ref because useFrame mutates them every frame.
  const parts = useRef<{
    modules: THREE.Object3D[]; rest: THREE.Vector3[]; optical: THREE.Object3D | null;
    guides: THREE.MeshStandardMaterial[]; guideBase: number[];
  } | null>(null);
  const motionState = useRef({ e: 1, entrance: 1, t: 0, yaw: 0, pitch: 0 });

  useLayoutEffect(() => {
    const modules = MODULES.map((name) => scene.getObjectByName(name)).filter((o): o is THREE.Object3D => Boolean(o));
    const rest = modules.map((m) => m.position.clone());
    const guides: THREE.MeshStandardMaterial[] = [];
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mat = mesh.material as THREE.MeshPhysicalMaterial;
      if (mat.name?.toLowerCase().includes('lightguide') && !guides.includes(mat)) guides.push(mat);
      if (lowPower && mat.transmission > 0) {
        // Transmission needs an extra render pass. Weak GPUs get a translucent smoked glass instead.
        mat.transmission = 0;
        mat.transparent = true;
        mat.opacity = 0.32;
        mat.depthWrite = false;
      }
    });
    // Start fully exploded so the first frames assemble the core: the entrance animation.
    modules.forEach((m, i) => m.position.copy(rest[i]).multiplyScalar(1 + EXPLODE_SCALE));
    parts.current = { modules, rest, optical: scene.getObjectByName('Optical_Core') ?? null, guides, guideBase: guides.map((m) => m.emissiveIntensity || 1) };
    return () => {
      modules.forEach((m, i) => m.position.copy(rest[i]));
      parts.current = null;
    };
  }, [scene, lowPower]);

  useEffect(() => {
    let raf = requestAnimationFrame(() => { raf = requestAnimationFrame(onReady); });
    return () => cancelAnimationFrame(raf);
  }, [onReady]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const s = motionState.current;
    const p = parts.current;
    if (!p) return;
    s.t += dt;
    s.entrance = THREE.MathUtils.damp(s.entrance, 0, 1.8, dt);
    const target = Math.max(explodeAt(progress.get()), s.entrance);
    s.e = THREE.MathUtils.damp(s.e, target, 5, dt);
    p.modules.forEach((m, i) => m.position.copy(p.rest[i]).multiplyScalar(1 + EXPLODE_SCALE * s.e));
    if (p.optical) p.optical.rotation.y += dt * (0.12 + 0.9 * s.e);
    const pulse = 0.82 + 0.18 * Math.sin(s.t * 1.7);
    p.guides.forEach((mat, i) => { mat.emissiveIntensity = p.guideBase[i] * pulse * (1 + 1.4 * s.e); });

    // Idle: ±8° yaw oscillation and a 0.05-unit bob at 0.25 Hz. Pointer adds up to ±6°, smoothed with 1 - e^(-6dt).
    const [px, py] = pointer.current ?? [0, 0];
    const k = 1 - Math.exp(-6 * dt);
    s.yaw += (px * 0.105 - s.yaw) * k;
    s.pitch += (py * 0.105 - s.pitch) * k;
    if (wrapper.current) {
      wrapper.current.rotation.y = Math.sin(s.t * 0.35) * 0.14 + s.yaw;
      wrapper.current.rotation.x = s.pitch;
      wrapper.current.position.y = Math.sin(s.t * Math.PI * 0.5) * 0.05;
    }
  });

  return (
    <group ref={wrapper}>
      <primitive object={scene} />
    </group>
  );
}

// Two thin orbit rings with a travelling node each: the "data in motion" accent around the core.
function Orbits() {
  const a = useRef<THREE.Group>(null);
  const b = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (a.current) a.current.rotation.z += dt * 0.25;
    if (b.current) b.current.rotation.z -= dt * 0.18;
  });
  const ring = (radius: number) => (
    <mesh>
      <torusGeometry args={[radius, 0.0065, 6, 160]} />
      <meshBasicMaterial color={ACCENT} transparent opacity={0.32} toneMapped={false} />
    </mesh>
  );
  const node = (radius: number) => (
    <mesh position={[radius, 0, 0]}>
      <sphereGeometry args={[0.05, 16, 16]} />
      <meshBasicMaterial color={ACCENT} toneMapped={false} />
    </mesh>
  );
  return (
    <>
      <group rotation={[Math.PI / 2.3, 0.2, 0]}><group ref={a}>{ring(2.75)}{node(2.75)}</group></group>
      <group rotation={[Math.PI / 1.75, -0.5, 0.3]}><group ref={b}>{ring(3.1)}{node(3.1)}</group></group>
    </>
  );
}

// The studio set around the core, after reference board 01: curved glass panels on a slow turn,
// a dotted floor ring with tick marks, and small satellite blocks on their own orbits.
const SATELLITES = [
  { r: 2.05, y: 0.95, speed: 0.32, size: 0.14, phase: 0.4 },
  { r: 2.35, y: -0.55, speed: -0.26, size: 0.11, phase: 2.1 },
  { r: 1.95, y: -1.15, speed: 0.21, size: 0.16, phase: 4.0 },
  { r: 2.4, y: 0.4, speed: -0.38, size: 0.09, phase: 1.2 },
  { r: 2.15, y: 1.35, speed: 0.27, size: 0.1, phase: 5.2 },
];

function StudioSet() {
  const panels = useRef<THREE.Group>(null);
  const floor = useRef<THREE.Group>(null);
  const sats = useRef<(THREE.Group | null)[]>([]);
  const cubes = useRef<(THREE.Mesh | null)[]>([]);

  const { dots, ticks } = useMemo(() => {
    const d: number[] = [];
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      d.push(Math.cos(a) * 2.25, 0, Math.sin(a) * 2.25);
    }
    const tk: number[] = [];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const outer = i % 4 === 0 ? 2.02 : 1.95;
      tk.push(Math.cos(a) * 1.84, 0, Math.sin(a) * 1.84, Math.cos(a) * outer, 0, Math.sin(a) * outer);
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute('position', new THREE.Float32BufferAttribute(d, 3));
    const tg = new THREE.BufferGeometry();
    tg.setAttribute('position', new THREE.Float32BufferAttribute(tk, 3));
    return { dots: dg, ticks: tg };
  }, []);
  useEffect(() => () => { dots.dispose(); ticks.dispose(); }, [dots, ticks]);

  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05);
    if (panels.current) panels.current.rotation.y += dt * 0.08;
    if (floor.current) floor.current.rotation.y -= dt * 0.05;
    sats.current.forEach((g, i) => { if (g) g.rotation.y += dt * SATELLITES[i].speed; });
    cubes.current.forEach((m) => { if (m) { m.rotation.x += dt * 0.6; m.rotation.y += dt * 0.9; } });
  });

  return (
    <>
      <group ref={panels}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]} position={[0, 0.1, 0]}>
            <cylinderGeometry args={[2.6, 2.6, 1.45, 24, 1, true, 0, 0.9]} />
            <Glass tint="#c9d6e2" opacity={0.07} />
            <Edges color={ACCENT} lineWidth={1.2} threshold={15} transparent opacity={0.45} />
          </mesh>
        ))}
      </group>
      <group ref={floor} position={[0, -1.75, 0]}>
        <points geometry={dots}>
          <pointsMaterial color={ACCENT} size={0.035} transparent opacity={0.7} toneMapped={false} />
        </points>
        <lineSegments geometry={ticks}>
          <lineBasicMaterial color="#8aa2b8" transparent opacity={0.5} />
        </lineSegments>
      </group>
      {SATELLITES.map((sat, i) => (
        <group key={sat.phase} ref={(g) => { sats.current[i] = g; }} rotation={[0, sat.phase, 0]}>
          <mesh ref={(m) => { cubes.current[i] = m; }} position={[sat.r, sat.y, 0]}>
            <boxGeometry args={[sat.size, sat.size, sat.size]} />
            <meshStandardMaterial color="#c3ccd6" metalness={0.9} roughness={0.3} />
            <Edges color={ACCENT} lineWidth={1} transparent opacity={0.7} />
          </mesh>
        </group>
      ))}
    </>
  );
}

export default function CoreCanvas({ progress, pointer, active, lowPower, onReady }: CoreCanvasProps) {
  return (
    <Canvas
      dpr={lowPower ? [1, 1.25] : [1, 1.75]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [5.4, 3.7, 6.6], fov: 38, near: 0.1, far: 60 }}
      gl={{ antialias: !lowPower, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ camera }) => camera.lookAt(0, -0.05, 0)}
      style={{ pointerEvents: 'none' }}
    >
      <ambientLight intensity={0.25} />
      <directionalLight position={[5, 8, 6]} intensity={2.2} color="#eef4ff" />
      <directionalLight position={[-6, 2, -5]} intensity={2.6} color="#79ddf2" />
      <directionalLight position={[-3, -4, 6]} intensity={0.6} color="#9fb6cc" />
      <Environment resolution={lowPower ? 64 : 128} frames={1}>
        {/* Studio lightformers instead of a downloaded HDRI: wide cool key, blue rim, soft fill. */}
        <Lightformer form="rect" intensity={2.4} color="#dbe9ff" position={[0, 5, 2]} scale={[10, 4, 1]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="rect" intensity={3} color="#79ddf2" position={[-5, 1, -3]} scale={[2, 8, 1]} rotation={[0, Math.PI / 3, 0]} />
        <Lightformer form="rect" intensity={0.8} color="#647f99" position={[5, 0, 4]} scale={[6, 6, 1]} rotation={[0, -Math.PI / 4, 0]} />
      </Environment>
      <Suspense fallback={null}>
        <Core progress={progress} pointer={pointer} lowPower={lowPower} onReady={onReady} />
        <Orbits />
        <StudioSet />
      </Suspense>
    </Canvas>
  );
}
