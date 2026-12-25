'use client';

import { Canvas, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { Suspense, useEffect, type ReactNode } from 'react';
import * as THREE from 'three';
import { frameloopFor } from './gate';
import type { SceneProps } from './LazyScene';

// WebGL cannot read CSS custom properties per frame, so these mirror the :root tokens in globals.css.
export const C = {
  accent: new THREE.Color('#79ddf2'), // --accent
  warn: new THREE.Color('#f2c879'), // --warn
  steel: new THREE.Color('#647f99'), // --steel
  steelSoft: new THREE.Color('#8aa2b8'), // --steel-soft
  platinum: new THREE.Color('#e5e7eb'), // --fg
  carbon: new THREE.Color('#11151b'), // --surface
  ink: new THREE.Color('#05070a'), // --bg-deep
};

/** Label rendered as HTML over the canvas; kept under the site header and the robot. */
export const LABEL_Z = [2, 0];

// Renders one frame when a demand-mode (reduced motion) view becomes visible, then signals ready.
export function Kick({ active, onReady }: { active: boolean; onReady: () => void }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (!active) return undefined;
    invalidate();
    // A second frame so the environment map, rendered on the first, also lights the still image.
    const raf = requestAnimationFrame(() => invalidate());
    return () => cancelAnimationFrame(raf);
  }, [active, invalidate]);
  useEffect(() => {
    let raf = requestAnimationFrame(() => { raf = requestAnimationFrame(onReady); });
    return () => cancelAnimationFrame(raf);
  }, [onReady]);
  return null;
}

/** Studio lighting from lightformers: no HDRI download. */
export function Studio({ lowPower }: { lowPower: boolean }) {
  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[4, 6, 5]} intensity={2} color="#eef4ff" />
      <directionalLight position={[-5, 1, -4]} intensity={2.2} color="#79ddf2" />
      <Environment resolution={lowPower ? 32 : 64} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#dbe9ff" position={[0, 5, 2]} scale={[10, 4, 1]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="rect" intensity={2.6} color="#79ddf2" position={[-5, 1, -3]} scale={[2, 8, 1]} rotation={[0, Math.PI / 3, 0]} />
        <Lightformer form="rect" intensity={0.8} color="#647f99" position={[5, 0, 4]} scale={[6, 6, 1]} rotation={[0, -Math.PI / 4, 0]} />
      </Environment>
    </>
  );
}

type CanvasProps = SceneProps & {
  camera: { position: [number, number, number]; fov: number };
  lookAt?: [number, number, number];
  children: ReactNode;
};

export function SceneCanvas({ active, reduced, lowPower, onReady, camera, lookAt = [0, 0, 0], children }: CanvasProps) {
  return (
    <Canvas
      dpr={lowPower ? [1, 1.25] : [1, 1.75]}
      frameloop={frameloopFor(active, reduced)}
      camera={{ ...camera, near: 0.1, far: 50 }}
      gl={{ antialias: !lowPower, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ camera: cam }) => cam.lookAt(...lookAt)}
      style={{ pointerEvents: 'none' }}
    >
      <Studio lowPower={lowPower} />
      <Kick active={active} onReady={onReady} />
      <Suspense fallback={null}>{children}</Suspense>
    </Canvas>
  );
}

/**
 * Glass as a translucent clear-coated tint. Real transmission samples what is behind it, and these canvases are
 * transparent, so it would read as nearly invisible while costing an extra render pass.
 */
export function Glass({ tint = '#bfe9f5', opacity = 0.16 }: { tint?: string; opacity?: number }) {
  return (
    <meshPhysicalMaterial
      color={tint} transparent opacity={opacity} roughness={0.08} metalness={0.2}
      clearcoat={1} clearcoatRoughness={0.1} envMapIntensity={1.6} side={THREE.DoubleSide} depthWrite={false}
    />
  );
}

/** Time for a scene: advances normally, frozen at a composed moment under reduced motion. */
export const tick = (t: number, dt: number, reduced: boolean) => (reduced ? t : t + Math.min(dt, 0.05));
