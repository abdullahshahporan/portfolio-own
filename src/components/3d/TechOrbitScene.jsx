import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

export const ORBIT_COLORS = ['#a78bfa', '#67e8f9', '#bef264'];
const SYSTEM_RADIUS = 4.2;
const NODE_RADIUS = 1.75;

/** Shortest-path angle damping so the system never spins the long way round. */
function dampAngle(current, target, lambda, delta) {
  const diff = Math.atan2(Math.sin(target - current), Math.cos(target - current));
  return current + diff * (1 - Math.exp(-lambda * delta));
}

function Cluster({ category, index, total, active, low, onSelect, hovered, setHovered }) {
  const ring = useRef();
  const core = useRef();
  const color = ORBIT_COLORS[index % ORBIT_COLORS.length];
  const angle = (index / total) * Math.PI * 2;
  const position = [Math.sin(angle) * SYSTEM_RADIUS, 0, Math.cos(angle) * SYSTEM_RADIUS];

  const nodes = useMemo(
    () =>
      category.items.map((item, i) => {
        const a = (i / category.items.length) * Math.PI * 2;
        // Slight vertical wave gives the ring an organic, orbital feel.
        return { item, position: [Math.cos(a) * NODE_RADIUS, Math.sin(a * 2) * 0.28, Math.sin(a) * NODE_RADIUS] };
      }),
    [category.items]
  );

  const linkGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(nodes.flatMap((node) => [0, 0, 0, ...node.position]), 3));
    return geometry;
  }, [nodes]);

  useFrame((state, delta) => {
    if (ring.current) ring.current.rotation.y += delta * (active ? 0.22 : 0.08);
    if (core.current) {
      const target = active ? 1 : 0.7;
      const s = THREE.MathUtils.damp(core.current.scale.x, target, 4, delta) ;
      core.current.scale.setScalar(s * (1 + Math.sin(state.clock.elapsedTime * 2 + index) * 0.04));
    }
  });

  const showLabels = active || !low;

  return (
    <group position={position}>
      <group rotation={[0.38, 0, 0.12 * (index - 1)]}>
        <mesh
          ref={core}
          onClick={(event) => { event.stopPropagation(); onSelect(index); }}
          onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { document.body.style.cursor = ''; }}
        >
          <icosahedronGeometry args={[0.48, low ? 1 : 3]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={active ? 1.4 : 0.35} roughness={0.25} metalness={0.4} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[NODE_RADIUS, 0.008, 6, low ? 64 : 128]} />
          <meshBasicMaterial color={color} transparent opacity={active ? 0.5 : 0.12} />
        </mesh>
        <group ref={ring}>
          <lineSegments geometry={linkGeometry}>
            <lineBasicMaterial color={color} transparent opacity={active ? 0.28 : 0.06} depthWrite={false} />
          </lineSegments>
          {nodes.map(({ item, position: nodePosition }) => {
            const isHovered = hovered === item.name;
            return (
              <group key={item.name} position={nodePosition}>
                <mesh
                  onPointerOver={(event) => { event.stopPropagation(); setHovered(item.name); }}
                  onPointerOut={() => setHovered(null)}
                  scale={isHovered ? 1.6 : 1}
                >
                  <sphereGeometry args={[0.11, low ? 10 : 18, low ? 10 : 18]} />
                  <meshStandardMaterial color={color} emissive={color} emissiveIntensity={active ? (isHovered ? 2.4 : 1.1) : 0.2} />
                </mesh>
                {showLabels && (
                  <Html center distanceFactor={9} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
                    <span className={`orbit-label ${active ? 'is-active' : ''} ${isHovered ? 'is-hovered' : ''}`} style={{ '--orbit-color': color }}>
                      {item.name}
                    </span>
                  </Html>
                )}
              </group>
            );
          })}
        </group>
      </group>
    </group>
  );
}

function OrbitSystem({ categories, activeIndex, onSelect, low, hovered, setHovered }) {
  const system = useRef();

  useFrame((state, delta) => {
    if (!system.current) return;
    // Rotate the active cluster to the front (+z faces the camera).
    const target = -(activeIndex / categories.length) * Math.PI * 2;
    system.current.rotation.y = dampAngle(system.current.rotation.y, target + state.pointer.x * 0.12, 3.2, delta);
    // Camera dolly + parallax toward the focused cluster.
    const cam = state.camera;
    cam.position.x = THREE.MathUtils.damp(cam.position.x, state.pointer.x * 0.6, 2.5, delta);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, 1.6 + state.pointer.y * 0.4, 2.5, delta);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, SYSTEM_RADIUS + 5.2, 2.5, delta);
    cam.lookAt(0, 0, SYSTEM_RADIUS - 0.6);
  });

  return (
    <group ref={system}>
      {categories.map((category, index) => (
        <Cluster
          key={category.category}
          category={category}
          index={index}
          total={categories.length}
          active={index === activeIndex}
          low={low}
          onSelect={onSelect}
          hovered={hovered}
          setHovered={setHovered}
        />
      ))}
    </group>
  );
}

export default function TechOrbitScene({ active = true, tier, categories, activeIndex, onSelect, highlight = null }) {
  const low = tier?.tier === 'low';
  const [hovered, setHovered] = useState(null);
  const effectiveHover = hovered || highlight;

  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={low ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 3, SYSTEM_RADIUS + 9], fov: 42 }}
      gl={{ antialias: !low, alpha: true, powerPreference: 'high-performance' }}
    >
      <fog attach="fog" args={['#07070a', 8, 18]} />
      <ambientLight intensity={0.4} />
      <pointLight position={[0, 4, SYSTEM_RADIUS + 3]} intensity={45} color="#ffffff" />
      <OrbitSystem
        categories={categories}
        activeIndex={activeIndex}
        onSelect={onSelect}
        low={low}
        hovered={effectiveHover}
        setHovered={setHovered}
      />
    </Canvas>
  );
}
