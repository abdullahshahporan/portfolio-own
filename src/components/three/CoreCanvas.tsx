'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Edges, Environment, Lightformer, useGLTF } from '@react-three/drei';
import type { MotionValue } from 'motion/react';
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { EXPLODE_SCALE, entranceAt, explodeAt, separationAt } from '@/lib/explode';
import { Glass } from './sceneKit';

export const MODEL_URL = '/models/computational_core.glb';
const MODULES = Array.from({ length: 8 }, (_, i) => `Module_0${i + 1}`);
// WebGL cannot read CSS variables cheaply per frame, so these mirror the tokens: --accent, and a neutral near --fg.
const ACCENT = new THREE.Color('#79ddf2');
const KEY = '#f1f3f6';
const CAMERA: [number, number, number] = [5.4, 3.7, 6.6];
// Turned so the camera looks straight down the vertical gap between the core's two halves. With the modules a
// little apart at rest, the glass centre and the SP etched on it show through from the resting angle.
const REST_YAW = Math.atan2(CAMERA[0], CAMERA[2]);
// Inside the glass, only these spin; the enclosure and its etching keep facing the camera.
const SPINS = /^(Central processor|Circuit wafer|Wafer edge)/;
const FLOOR_Y = -1.75;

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
    modules: THREE.Object3D[]; rest: THREE.Vector3[]; spinner: THREE.Group | null;
    guides: THREE.MeshStandardMaterial[]; guideBase: number[];
  } | null>(null);
  const motionState = useRef({ open: 0, t: 0, yaw: 0, pitch: 0 });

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

    // The GLB is cached and shared, so the spinner is added here and taken out again on cleanup.
    const optical = scene.getObjectByName('Optical_Core') ?? null;
    const spinner = optical ? new THREE.Group() : null;
    const spun = optical ? optical.children.filter((c) => SPINS.test(c.name)) : [];
    if (optical && spinner) {
      optical.add(spinner);
      spun.forEach((c) => spinner.attach(c));
    }

    // Start fully open so the first frames assemble the core: the entrance.
    modules.forEach((m, i) => m.position.copy(rest[i]).multiplyScalar(1 + EXPLODE_SCALE));
    parts.current = { modules, rest, spinner, guides, guideBase: guides.map((m) => m.emissiveIntensity || 1) };
    return () => {
      modules.forEach((m, i) => m.position.copy(rest[i]));
      if (optical && spinner) {
        spinner.rotation.set(0, 0, 0);
        spun.forEach((c) => optical.attach(c));
        optical.remove(spinner);
      }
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
    s.open = THREE.MathUtils.damp(s.open, explodeAt(progress.get()), 5, dt);
    // Entrance: the modules settle in staggered pairs over about 0.8 s; scrolling can hold them open.
    p.modules.forEach((m, i) => {
      const separation = separationAt(Math.max(s.open, entranceAt(s.t, i)));
      m.position.copy(p.rest[i]).multiplyScalar(1 + EXPLODE_SCALE * separation);
    });
    if (p.spinner) p.spinner.rotation.y += dt * (0.12 + 0.9 * s.open);
    const pulse = 0.82 + 0.18 * Math.sin(s.t * 1.7);
    p.guides.forEach((mat, i) => { mat.emissiveIntensity = p.guideBase[i] * pulse * (1 + 1.4 * s.open); });

    // Idle: ±4° yaw around the resting angle and a 0.05-unit bob at 0.25 Hz. A fine pointer adds up to ±4°,
    // smoothed with 1 - e^(-6dt). Kept small so the gap, and the centre, stay in view.
    const [px, py] = pointer.current ?? [0, 0];
    const k = 1 - Math.exp(-6 * dt);
    s.yaw += (px * 0.07 - s.yaw) * k;
    s.pitch += (py * 0.05 - s.pitch) * k;
    if (wrapper.current) {
      wrapper.current.rotation.y = REST_YAW + Math.sin(s.t * 0.35) * 0.07 + s.yaw;
      wrapper.current.rotation.x = s.pitch;
      wrapper.current.position.y = Math.sin(s.t * Math.PI * 0.5) * 0.05;
    }
  });

  return (
    <group ref={wrapper}>
      <primitive object={scene} />
      <Etch />
    </group>
  );
}

// "SP" etched on the front of the glass enclosure, lit from within. Drawn once in the site's display face.
function Etch() {
  const mesh = useRef<THREE.Mesh>(null);
  const material = useRef<THREE.MeshBasicMaterial>(null);

  useEffect(() => {
    const mat = material.current;
    const plate = mesh.current;
    if (!mat || !plate) return undefined;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    const family = getComputedStyle(document.documentElement).getPropertyValue('--font-display').trim() || 'sans-serif';
    let live = true;
    const draw = () => {
      const g = canvas.getContext('2d');
      if (!live || !g) return;
      g.clearRect(0, 0, 256, 256);
      g.fillStyle = '#ffffff'; // a mask: the material's colour tints it
      g.font = `700 128px ${family}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('SP', 128, 136);
      texture.needsUpdate = true;
    };
    draw();
    mat.map = texture;
    mat.needsUpdate = true;
    plate.visible = true;
    document.fonts?.load(`700 128px ${family}`).then(draw, () => {});
    return () => {
      live = false;
      plate.visible = false;
      mat.map = null;
      texture.dispose();
    };
  }, []);

  return (
    <mesh ref={mesh} position={[0, 0.02, 0.705]} visible={false}>
      <planeGeometry args={[0.6, 0.6]} />
      <meshBasicMaterial
        ref={material}
        color={ACCENT}
        transparent
        opacity={0.85}
        depthWrite={false}
        toneMapped={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

// Two orbit rings with a node each, kept barely visible so the core's silhouette reads first.
function Orbits() {
  const a = useRef<THREE.Group>(null);
  const b = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (a.current) a.current.rotation.z += dt * 0.25;
    if (b.current) b.current.rotation.z -= dt * 0.18;
  });
  const ring = (radius: number) => (
    <mesh>
      <torusGeometry args={[radius, 0.0055, 6, 160]} />
      <meshBasicMaterial color={ACCENT} transparent opacity={0.1} toneMapped={false} />
    </mesh>
  );
  const node = (radius: number) => (
    <mesh position={[radius, 0, 0]}>
      <sphereGeometry args={[0.035, 16, 16]} />
      <meshBasicMaterial color={ACCENT} transparent opacity={0.45} toneMapped={false} />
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
// a dotted floor ring with tick marks, and two small satellite blocks.
const SATELLITES = [
  { r: 2.05, y: 0.95, speed: 0.32, size: 0.14, phase: 0.4 },
  { r: 1.95, y: -1.15, speed: 0.21, size: 0.16, phase: 4.0 },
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
            <Glass tint="#c9d6e2" opacity={0.05} />
            <Edges color={ACCENT} lineWidth={1} threshold={15} transparent opacity={0.22} />
          </mesh>
        ))}
      </group>
      <group ref={floor} position={[0, FLOOR_Y, 0]}>
        <points geometry={dots}>
          <pointsMaterial color={ACCENT} size={0.035} transparent opacity={0.5} toneMapped={false} />
        </points>
        <lineSegments geometry={ticks}>
          <lineBasicMaterial color="#8aa2b8" transparent opacity={0.35} />
        </lineSegments>
      </group>
      {SATELLITES.map((sat, i) => (
        <group key={sat.phase} ref={(g) => { sats.current[i] = g; }} rotation={[0, sat.phase, 0]}>
          <mesh ref={(m) => { cubes.current[i] = m; }} position={[sat.r, sat.y, 0]}>
            <boxGeometry args={[sat.size, sat.size, sat.size]} />
            <meshStandardMaterial color="#c3ccd6" metalness={0.9} roughness={0.3} />
            <Edges color={ACCENT} lineWidth={1} transparent opacity={0.5} />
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
      camera={{ position: CAMERA, fov: 38, near: 0.1, far: 60 }}
      gl={{ antialias: !lowPower, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ camera }) => camera.lookAt(0, -0.05, 0)}
      style={{ pointerEvents: 'none' }}
    >
      <ambientLight intensity={0.2} />
      {/* A broad neutral key above the metal and one cool rim from behind. */}
      <directionalLight position={[1, 9, 4]} intensity={2.4} color={KEY} />
      <directionalLight position={[-6, 2.5, -6]} intensity={2.4} color={ACCENT} />
      <Environment resolution={lowPower ? 64 : 128} frames={1}>
        {/* Studio lightformers instead of a downloaded HDRI. The small disc gives the glass a restrained glint. */}
        <Lightformer form="rect" intensity={2.2} color={KEY} position={[0, 6, 1]} scale={[12, 6, 1]} />
        <Lightformer form="rect" intensity={2.6} color={ACCENT} position={[-5, 1.5, -4]} scale={[2, 8, 1]} />
        <Lightformer form="circle" intensity={6} color={KEY} position={[3, 4.5, 5]} scale={0.7} />
      </Environment>
      <Suspense fallback={null}>
        <Core progress={progress} pointer={pointer} lowPower={lowPower} onReady={onReady} />
        <Orbits />
        <StudioSet />
        {/* A tight contact shadow under the core. It re-renders every frame, so weak GPUs skip it. */}
        {!lowPower && <ContactShadows position={[0, FLOOR_Y + 0.01, 0]} scale={5} far={1} blur={2} opacity={0.7} resolution={512} />}
      </Suspense>
    </Canvas>
  );
}
