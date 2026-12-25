'use client';

import { useFrame } from '@react-three/fiber';
import { Edges } from '@react-three/drei';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { SceneProps } from './LazyScene';
import { C, Glass, SceneCanvas, tick } from './sceneKit';

// A glass crystal with a paper plane looping around it: a message on its way.

const TRAIL = 10;
const path = (a: number, out: THREE.Vector3) => out.set(Math.cos(a) * 2.05, 0.1 + Math.sin(a * 2) * 0.32, Math.sin(a) * 1.15);

function planeGeometry() {
  // Nose points along +z so lookAt() aims it along the path.
  const n = [0, 0, 0.42];
  const l = [-0.3, 0.03, -0.26];
  const r = [0.3, 0.03, -0.26];
  const c = [0, 0.03, -0.26];
  const k = [0, -0.1, -0.26];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([...n, ...l, ...c, ...n, ...c, ...r, ...n, ...k, ...c], 3));
  g.computeVertexNormals();
  return g;
}

function Crystal({ reduced, pointer }: Pick<SceneProps, 'reduced' | 'pointer'>) {
  const root = useRef<THREE.Group>(null);
  const gem = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const plane = useRef<THREE.Group>(null);
  const trail = useRef<(THREE.Mesh | null)[]>([]);
  const state = useRef({ t: 1.6, yaw: 0 });
  const geo = useMemo(() => planeGeometry(), []);
  useEffect(() => () => geo.dispose(), [geo]);
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), q: new THREE.Vector3() }), []);

  useFrame((_, dt) => {
    const s = state.current;
    s.t = tick(s.t, dt, reduced);
    const t = s.t;
    if (gem.current) { gem.current.rotation.y = t * 0.35; gem.current.position.y = Math.sin(t * 1.1) * 0.1; }
    if (core.current) { core.current.rotation.set(t * 0.8, -t * 0.6, 0); core.current.scale.setScalar(1 + Math.sin(t * 2.2) * 0.1); }
    const a = t * 0.7;
    if (plane.current) {
      path(a, tmp.p);
      path(a + 0.05, tmp.q);
      plane.current.position.copy(tmp.p);
      plane.current.lookAt(tmp.q);
      plane.current.rotateZ(-0.45); // bank into the turn
    }
    trail.current.forEach((m, i) => { if (m) path(a - (i + 1) * 0.075, m.position); });
    const [px] = pointer.current ?? [0, 0];
    const k = 1 - Math.exp(-4 * Math.min(dt, 0.05));
    s.yaw += (px * 0.2 - s.yaw) * k;
    if (root.current) root.current.rotation.y = s.yaw;
  });

  return (
    <group ref={root} rotation={[0.08, 0, 0]}>
      <group ref={gem}>
        <mesh scale={[1, 1.35, 1]}>
          <octahedronGeometry args={[0.95]} />
          <Glass tint="#a8ecf8" opacity={0.18} />
          <Edges color={C.accent} lineWidth={1.6} />
        </mesh>
        <mesh ref={core}>
          <octahedronGeometry args={[0.28]} />
          <meshBasicMaterial color={C.accent} toneMapped={false} />
        </mesh>
      </group>
      <mesh position={[0, -1.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.05, 1.1, 64]} />
        <meshBasicMaterial color={C.steelSoft} transparent opacity={0.35} side={THREE.DoubleSide} />
      </mesh>
      <group ref={plane}>
        <mesh geometry={geo}>
          <meshStandardMaterial color={C.platinum} roughness={0.45} metalness={0.1} side={THREE.DoubleSide} flatShading />
        </mesh>
      </group>
      {Array.from({ length: TRAIL }, (_, i) => (
        <mesh key={i} ref={(m) => { trail.current[i] = m; }}>
          <sphereGeometry args={[0.028 * (1 - i / TRAIL) + 0.008, 8, 8]} />
          <meshBasicMaterial color={C.accent} transparent opacity={0.8 * (1 - i / TRAIL)} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

export default function ContactCanvas(props: SceneProps) {
  return (
    <SceneCanvas {...props} camera={{ position: [0, 0.6, 6], fov: 38 }} lookAt={[0, -0.05, 0]}>
      <Crystal reduced={props.reduced} pointer={props.pointer} />
    </SceneCanvas>
  );
}
