'use client';

import { useFrame } from '@react-three/fiber';
import { Edges, Line, RoundedBox, Sparkles } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { SceneProps } from './LazyScene';
import { C, Glass, SceneCanvas, tick } from './sceneKit';

// Shapes that orbit the portrait. The canvas sits behind the photo, so everything lives near the edges:
// a glass cube, a steel torus, a wire tetrahedron, a stack of layers, and an orbit with a travelling node.

const ORBIT = { rx: 2.35, ry: 0.52, tilt: -0.32 };

function Shapes({ reduced, pointer }: Pick<SceneProps, 'reduced' | 'pointer'>) {
  const root = useRef<THREE.Group>(null);
  const cube = useRef<THREE.Mesh>(null);
  const torus = useRef<THREE.Mesh>(null);
  const tetra = useRef<THREE.Mesh>(null);
  const layers = useRef<(THREE.Group | null)[]>([]);
  const nodes = useRef<(THREE.Mesh | null)[]>([]);
  const state = useRef({ t: 1.2, yaw: 0, pitch: 0 });

  const orbit = useMemo(
    () => Array.from({ length: 97 }, (_, i) => {
      const a = (i / 96) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * ORBIT.rx, Math.sin(a) * ORBIT.ry, 0);
    }),
    [],
  );

  useFrame((_, dt) => {
    const s = state.current;
    s.t = tick(s.t, dt, reduced);
    const t = s.t;
    if (cube.current) { cube.current.rotation.set(t * 0.4, t * 0.55, 0); cube.current.position.y = 1.55 + Math.sin(t * 1.1) * 0.06; }
    if (torus.current) { torus.current.rotation.set(t * 0.5, t * 0.3, 0); torus.current.position.y = 1.5 + Math.sin(t * 0.9 + 1) * 0.06; }
    if (tetra.current) { tetra.current.rotation.set(t * 0.3, t * 0.6, 0); tetra.current.position.y = -1.55 + Math.sin(t * 1.2 + 2) * 0.06; }
    layers.current.forEach((g, i) => {
      if (!g) return;
      g.position.y = (i - 1) * 0.2 + Math.sin(t * 1.4 + i * 0.9) * 0.035;
      g.rotation.y = 0.5 + Math.sin(t * 0.6 + i) * 0.12;
    });
    nodes.current.forEach((m, i) => {
      if (!m) return;
      const a = t * 0.55 + i * Math.PI;
      m.position.set(Math.cos(a) * ORBIT.rx, Math.sin(a) * ORBIT.ry, 0);
    });
    const [px, py] = pointer.current ?? [0, 0];
    const k = 1 - Math.exp(-4 * Math.min(dt, 0.05));
    s.yaw += (px * 0.18 - s.yaw) * k;
    s.pitch += (py * 0.12 - s.pitch) * k;
    if (root.current) root.current.rotation.set(s.pitch, s.yaw, 0);
  });

  return (
    <group ref={root}>
      <mesh ref={cube} position={[-1.85, 1.55, 0.3]}>
        <boxGeometry args={[0.55, 0.55, 0.55]} />
        <Glass tint={C.accentStrong} opacity={0.2} />
        <Edges color={C.accent} lineWidth={1.4} />
      </mesh>
      <mesh ref={torus} position={[1.88, 1.5, 0]}>
        <torusGeometry args={[0.3, 0.1, 24, 64]} />
        <meshStandardMaterial color={C.steelSoft} metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh ref={tetra} position={[1.88, -1.55, 0.3]}>
        <tetrahedronGeometry args={[0.45]} />
        <meshBasicMaterial color={C.accent} wireframe toneMapped={false} />
      </mesh>

      <group position={[-1.85, -1.5, 0]}>
        {[0, 1, 2].map((i) => (
          <group key={i} ref={(g) => { layers.current[i] = g; }}>
            <RoundedBox args={[0.72, 0.08, 0.5]} radius={0.025} smoothness={2}>
              <meshStandardMaterial color={i === 1 ? C.steelSoft : C.steel} metalness={0.85} roughness={0.3} />
            </RoundedBox>
            <mesh position={[0, 0, 0.255]}>
              <boxGeometry args={[0.56, 0.014, 0.01]} />
              <meshBasicMaterial color={C.accent} toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>

      <group rotation={[0, 0, ORBIT.tilt]}>
        <Line points={orbit} color={C.accent} lineWidth={1} transparent opacity={0.45} />
        {[0, 1].map((i) => (
          <mesh key={i} ref={(m) => { nodes.current[i] = m; }}>
            <sphereGeometry args={[i ? 0.05 : 0.08, 16, 16]} />
            <meshBasicMaterial color={i ? C.platinum : C.accent} toneMapped={false} />
          </mesh>
        ))}
      </group>

      <Sparkles count={30} scale={[4.6, 4.6, 1]} size={2.2} speed={reduced ? 0 : 0.3} color={C.accent} opacity={0.55} />
    </group>
  );
}

export default function AboutCanvas(props: SceneProps) {
  return (
    <SceneCanvas {...props} camera={{ position: [0, 0, 6.6], fov: 40 }}>
      <Shapes reduced={props.reduced} pointer={props.pointer} />
    </SceneCanvas>
  );
}
