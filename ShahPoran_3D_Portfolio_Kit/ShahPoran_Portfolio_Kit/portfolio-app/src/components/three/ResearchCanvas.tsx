'use client';

import { useFrame } from '@react-three/fiber';
import { Edges, Html } from '@react-three/drei';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import type { SceneProps } from './LazyScene';
import { C, Glass, LABEL_Z, SceneCanvas, tick } from './sceneKit';

// Conceptual RAG pipeline, matching the HTML diagram below it: documents feed packets through retrieval,
// a validation layer guarded by a shield, and generation. One packet carries planted text and is stopped.

const SLABS = [
  { y: 1.05, label: 'Retrieval', guard: false },
  { y: 0, label: 'Validation', guard: true },
  { y: -1.05, label: 'Generation', guard: false },
];
const DOC_X = [-0.85, 0, 0.85]; // the last document carries planted text
const TOP = 1.95;
const BOTTOM = -1.7;
const GUARD_TOP = 0.08;
const CLEAN = 4;

function shieldShape() {
  const s = new THREE.Shape();
  s.moveTo(0, 0.5);
  s.bezierCurveTo(0.22, 0.4, 0.36, 0.44, 0.42, 0.4);
  s.lineTo(0.42, 0.04);
  s.bezierCurveTo(0.42, -0.26, 0.2, -0.42, 0, -0.56);
  s.bezierCurveTo(-0.2, -0.42, -0.42, -0.26, -0.42, 0.04);
  s.lineTo(-0.42, 0.4);
  s.bezierCurveTo(-0.36, 0.44, -0.22, 0.4, 0, 0.5);
  return s;
}

function Doc({ x, planted, setRef }: { x: number; planted: boolean; setRef: (g: THREE.Group | null) => void }) {
  return (
    <group ref={setRef} position={[x, TOP, 0]} rotation={[-0.3, 0.55, 0]}>
      <mesh>
        <boxGeometry args={[0.5, 0.66, 0.03]} />
        <meshStandardMaterial color={C.platinum} roughness={0.55} metalness={0.15} />
        {planted && <Edges color={C.warn} lineWidth={1.4} />}
      </mesh>
      {[0.2, 0.1, 0, -0.1].map((y, i) => (
        <mesh key={y} position={[i === 3 ? -0.06 : 0, y, 0.02]}>
          <boxGeometry args={[i === 3 ? 0.2 : 0.32, 0.035, 0.01]} />
          {planted && i === 1
            ? <meshBasicMaterial color={C.warn} toneMapped={false} />
            : <meshStandardMaterial color={C.steel} roughness={0.6} />}
        </mesh>
      ))}
    </group>
  );
}

function Rag({ reduced, pointer, overlay }: Pick<SceneProps, 'reduced' | 'pointer' | 'overlay'>) {
  const root = useRef<THREE.Group>(null);
  const packets = useRef<(THREE.Mesh | null)[]>([]);
  const docs = useRef<(THREE.Group | null)[]>([]);
  const bad = useRef<THREE.Mesh>(null);
  const flash = useRef<THREE.Mesh>(null);
  const answer = useRef<THREE.Mesh>(null);
  const shieldGlow = useRef<THREE.MeshBasicMaterial>(null);
  const state = useRef({ t: 2.6, yaw: 0 }); // 2.6 s: a still where the planted packet is being blocked

  const { body, inner } = useMemo(() => {
    const shape = shieldShape();
    const b = new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 24 });
    b.center();
    const g = new THREE.ShapeGeometry(shape, 24);
    g.center();
    return { body: b, inner: g };
  }, []);
  useEffect(() => () => { body.dispose(); inner.dispose(); }, [body, inner]);

  useFrame((_, dt) => {
    const s = state.current;
    s.t = tick(s.t, dt, reduced);
    const t = s.t;

    packets.current.forEach((m, i) => {
      if (!m) return;
      const u = (t / 3.4 + i / CLEAN) % 1;
      const x0 = DOC_X[i % 2];
      m.position.set(x0 * (1 - u), THREE.MathUtils.lerp(TOP - 0.25, BOTTOM, u), 0.05);
      (m.material as THREE.MeshBasicMaterial).opacity = Math.min(1, u * 8, (1 - u) * 6);
    });

    // Planted packet: falls for half the cycle, then is held at the validation layer and dissolves.
    const v = (t / 4.2) % 1;
    const fall = Math.min(v / 0.5, 1);
    const blocked = THREE.MathUtils.clamp((v - 0.5) / 0.3, 0, 1);
    const bx = DOC_X[2] * (1 - fall * 0.55);
    if (bad.current) {
      bad.current.position.set(bx, THREE.MathUtils.lerp(TOP - 0.25, GUARD_TOP + 0.1, fall), 0.05);
      bad.current.scale.setScalar(1 + blocked * 1.2);
      (bad.current.material as THREE.MeshBasicMaterial).opacity = v < 0.5 ? Math.min(1, v * 10) : 1 - blocked;
    }
    if (flash.current) {
      flash.current.position.x = bx;
      flash.current.scale.setScalar(0.3 + blocked * 1.8);
      (flash.current.material as THREE.MeshBasicMaterial).opacity = v < 0.5 ? 0 : (1 - blocked) * 0.85;
    }
    if (shieldGlow.current) shieldGlow.current.opacity = 0.3 + (v >= 0.5 ? (1 - blocked) * 0.6 : 0);
    if (answer.current) answer.current.scale.setScalar(1 + Math.sin(t * 2.4) * 0.08);
    docs.current.forEach((g, i) => { if (g) g.position.y = TOP + Math.sin(t * 1.3 + i * 1.7) * 0.05; });

    const [px, py] = pointer.current ?? [0, 0];
    const k = 1 - Math.exp(-4 * Math.min(dt, 0.05));
    s.yaw += (px * 0.25 - s.yaw) * k;
    if (root.current) {
      root.current.rotation.y = Math.sin(t * 0.25) * 0.12 + s.yaw;
      root.current.rotation.x = py * 0.05;
    }
  });

  return (
    <group ref={root}>
      {DOC_X.map((x, i) => <Doc key={x} x={x} planted={i === 2} setRef={(g) => { docs.current[i] = g; }} />)}

      {SLABS.map((slab) => (
        <group key={slab.label} position={[0, slab.y, 0]}>
          <mesh>
            <boxGeometry args={[2.4, 0.14, 1.5]} />
            <Glass tint={slab.guard ? '#a8ecf8' : '#c9d6e2'} opacity={slab.guard ? 0.22 : 0.14} />
            <Edges color={slab.guard ? C.accent : C.steelSoft} lineWidth={slab.guard ? 1.8 : 1} transparent opacity={slab.guard ? 1 : 0.6} />
          </mesh>
          <Html portal={overlay as RefObject<HTMLElement>} position={[1.3, 0, 0.75]} zIndexRange={LABEL_Z} className="scene-label">{slab.label}</Html>
        </group>
      ))}

      {Array.from({ length: CLEAN }, (_, i) => (
        <mesh key={i} ref={(m) => { packets.current[i] = m; }}>
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshBasicMaterial color={C.accent} transparent toneMapped={false} />
        </mesh>
      ))}
      <mesh ref={bad}>
        <octahedronGeometry args={[0.075]} />
        <meshBasicMaterial color={C.warn} transparent toneMapped={false} />
      </mesh>
      <mesh ref={flash} position={[0, GUARD_TOP + 0.01, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.16, 0.22, 40]} />
        <meshBasicMaterial color={C.warn} transparent opacity={0} toneMapped={false} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      <group position={[-1.68, 0.02, 0.35]} rotation={[0, 0.75, 0]} scale={0.85}>
        <mesh geometry={body}>
          <meshStandardMaterial color={C.steelSoft} metalness={0.9} roughness={0.28} />
        </mesh>
        <mesh geometry={inner} position={[0, 0, 0.1]} scale={0.6}>
          <meshBasicMaterial ref={shieldGlow} color={C.accent} transparent opacity={0.3} toneMapped={false} />
        </mesh>
      </group>

      <mesh ref={answer} position={[0, BOTTOM - 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.2, 0.26, 48]} />
        <meshBasicMaterial color={C.accent} transparent opacity={0.85} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export default function ResearchCanvas(props: SceneProps) {
  return (
    <SceneCanvas {...props} camera={{ position: [4.4, 2.6, 5.6], fov: 36 }} lookAt={[0, 0.1, 0]}>
      <Rag reduced={props.reduced} pointer={props.pointer} overlay={props.overlay} />
    </SceneCanvas>
  );
}
