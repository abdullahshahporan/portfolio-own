'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { frameloopFor } from './gate';
import { C, Kick, Studio } from './sceneKit';

/** What the robot is doing; written by the UI, read every frame. Times are performance.now() values. */
export type RobotMood = { sleeping: boolean; waveUntil: number; danceUntil: number; talkUntil: number };

export type RobotCanvasProps = {
  active: boolean;
  reduced: boolean;
  look: RefObject<[number, number]>;
  mood: RefObject<RobotMood>;
  onReady: () => void;
};

const SHELL = new THREE.Color('#d8d4ce'); // warm brushed alloy, lighter than --steel-soft so the head reads at 88 px

function Byte({ reduced, look, mood }: Pick<RobotCanvasProps, 'reduced' | 'look' | 'mood'>) {
  const root = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);
  const mouth = useRef<THREE.Mesh>(null);
  const tip = useRef<THREE.MeshBasicMaterial>(null);
  const chest = useRef<THREE.MeshBasicMaterial>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const jet = useRef<THREE.Mesh>(null);
  const s = useRef({ t: 0.4, yaw: 0, pitch: 0, spin: 0, wave: 0, sleep: 0 });

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const st = s.current;
    const m = mood.current;
    const now = performance.now();
    if (!reduced) st.t += dt;
    const t = st.t;
    const k = (rate: number) => 1 - Math.exp(-rate * dt);

    const sleeping = Boolean(m?.sleeping);
    const dancing = (m?.danceUntil ?? 0) > now;
    const waving = (m?.waveUntil ?? 0) > now;
    const talking = (m?.talkUntil ?? 0) > now;
    st.sleep += ((sleeping ? 1 : 0) - st.sleep) * k(3);
    st.wave += ((waving || dancing ? 1 : 0) - st.wave) * k(8);

    // Follow the pointer; drift slowly when there is none (touch) or while asleep.
    const [lx, ly] = look.current ?? [0, 0];
    const idle = lx === 0 && ly === 0;
    const tx = sleeping ? 0 : idle ? Math.sin(t * 0.45) * 0.35 : lx;
    const ty = sleeping ? 0.6 : idle ? Math.sin(t * 0.3) * 0.15 : ly;
    st.yaw += (tx - st.yaw) * k(6);
    st.pitch += (ty - st.pitch) * k(6);

    if (root.current) {
      const bob = Math.sin(t * (sleeping ? 1 : 2.2)) * (sleeping ? 0.03 : 0.06);
      root.current.position.y = bob + (dancing ? Math.abs(Math.sin(t * 9)) * 0.12 : 0);
      st.spin = dancing ? st.spin + dt * 5.2 : st.spin * (1 - k(5));
      root.current.rotation.y = st.spin;
      root.current.rotation.z = dancing ? Math.sin(t * 9) * 0.12 : Math.sin(t * 1.1) * 0.03;
    }
    if (head.current) {
      head.current.rotation.y = st.yaw * 0.55;
      head.current.rotation.x = st.pitch * 0.32 + st.sleep * 0.12;
      head.current.rotation.z = st.sleep * 0.18;
    }
    if (eyes.current) {
      // Blink about every 3.7 s, with a double blink every third time. Asleep: flat lines.
      const c = t % 3.7;
      const blink = c < 0.11 || (Math.floor(t / 3.7) % 3 === 2 && c > 0.22 && c < 0.33);
      const open = sleeping ? 0.12 : blink ? 0.1 : talking ? 0.85 + Math.sin(t * 18) * 0.1 : 1;
      eyes.current.scale.y += (open - eyes.current.scale.y) * k(sleeping ? 4 : 30);
      eyes.current.position.x = st.yaw * 0.07;
      eyes.current.position.y = -st.pitch * 0.05;
    }
    if (mouth.current) mouth.current.scale.y = talking ? 1 + Math.abs(Math.sin(t * 16)) * 1.4 : 1;
    if (tip.current) tip.current.opacity = sleeping ? 0.25 : 0.55 + 0.45 * Math.max(0, Math.sin(t * 3.2));
    if (chest.current) chest.current.opacity = 0.5 + 0.4 * Math.sin(t * (sleeping ? 0.9 : 2.4));
    // Arms hang from shoulder pivots; a positive z turn swings the right hand out and up, negative the left.
    if (armR.current) armR.current.rotation.z = THREE.MathUtils.lerp(0.18, 2.5 + Math.sin(t * 12) * 0.35, st.wave);
    if (armL.current) armL.current.rotation.z = THREE.MathUtils.lerp(-0.18, dancing ? -2.5 - Math.sin(t * 12 + 1) * 0.35 : -0.18, st.wave);
    if (jet.current) {
      jet.current.scale.set(1, 0.8 + Math.sin(t * 30) * 0.12 - st.sleep * 0.4, 1);
      (jet.current.material as THREE.MeshBasicMaterial).opacity = 0.75 - st.sleep * 0.45;
    }
  });

  const metal = <meshStandardMaterial color={SHELL} metalness={0.78} roughness={0.3} />;
  const dark = <meshStandardMaterial color={C.steel} metalness={0.7} roughness={0.35} />;

  return (
    <group ref={root}>
      <group ref={head} position={[0, 0.52, 0]}>
        <RoundedBox args={[1.25, 0.95, 0.95]} radius={0.24} smoothness={4}>{metal}</RoundedBox>
        <RoundedBox args={[1.02, 0.6, 0.12]} radius={0.12} smoothness={3} position={[0, -0.02, 0.44]}>
          <meshStandardMaterial color={C.ink} metalness={0.5} roughness={0.15} />
        </RoundedBox>
        <group ref={eyes} position={[0, 0.03, 0.52]}>
          {[-0.22, 0.22].map((x) => (
            <RoundedBox key={x} args={[0.2, 0.26, 0.04]} radius={0.06} smoothness={2} position={[x, 0, 0]}>
              <meshBasicMaterial color={C.accent} toneMapped={false} />
            </RoundedBox>
          ))}
        </group>
        <mesh ref={mouth} position={[0, -0.18, 0.51]}>
          <boxGeometry args={[0.18, 0.03, 0.02]} />
          <meshBasicMaterial color={C.accent} transparent opacity={0.7} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.3, 8]} />
          {dark}
        </mesh>
        <mesh position={[0, 0.78, 0]}>
          <sphereGeometry args={[0.075, 16, 16]} />
          <meshBasicMaterial ref={tip} color={C.accent} transparent toneMapped={false} />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.66, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <mesh><cylinderGeometry args={[0.15, 0.15, 0.1, 24]} />{dark}</mesh>
            <mesh position={[0, side * 0.055, 0]}>
              <torusGeometry args={[0.09, 0.018, 8, 24]} />
              <meshBasicMaterial color={C.accent} toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>

      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.13, 0.16, 0.16, 16]} />{dark}</mesh>

      <group position={[0, -0.42, 0]}>
        <RoundedBox args={[0.84, 0.62, 0.62]} radius={0.2} smoothness={4}>{metal}</RoundedBox>
        <mesh position={[0, 0.02, 0.315]}>
          <circleGeometry args={[0.1, 24]} />
          <meshBasicMaterial ref={chest} color={C.accent} transparent toneMapped={false} />
        </mesh>
        <group ref={armL} position={[-0.47, 0.14, 0]} rotation={[0, 0, -0.18]}>
          <mesh position={[0, -0.22, 0]}><capsuleGeometry args={[0.07, 0.26, 4, 12]} />{dark}</mesh>
          <mesh position={[0, -0.44, 0]}><sphereGeometry args={[0.1, 16, 16]} />{metal}</mesh>
        </group>
        <group ref={armR} position={[0.47, 0.14, 0]} rotation={[0, 0, 0.18]}>
          <mesh position={[0, -0.22, 0]}><capsuleGeometry args={[0.07, 0.26, 4, 12]} />{dark}</mesh>
          <mesh position={[0, -0.44, 0]}><sphereGeometry args={[0.1, 16, 16]} />{metal}</mesh>
        </group>
        <mesh position={[0, -0.36, 0]}><cylinderGeometry args={[0.2, 0.14, 0.12, 20]} />{dark}</mesh>
        <mesh ref={jet} position={[0, -0.62, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.13, 0.42, 20, 1, true]} />
          <meshBasicMaterial color={C.accent} transparent opacity={0.75} toneMapped={false} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}

export default function RobotCanvas({ active, reduced, look, mood, onReady }: RobotCanvasProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      frameloop={frameloopFor(active, reduced)}
      camera={{ position: [0, 0.15, 5.4], fov: 30, near: 0.1, far: 20 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      style={{ pointerEvents: 'none' }}
    >
      <Studio lowPower />
      <Kick active={active} onReady={onReady} />
      <Byte reduced={reduced} look={look} mood={mood} />
    </Canvas>
  );
}
