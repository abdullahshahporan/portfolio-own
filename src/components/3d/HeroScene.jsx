import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const VIOLET = new THREE.Color('#8b5cf6');
const CYAN = new THREE.Color('#67e8f9');
const LIME = new THREE.Color('#bef264');
const EMERALD = new THREE.Color('#10b981');
const MAGENTA = new THREE.Color('#f43f5e');

/** Soft round sprite so points render as glowing dots */
function useDotTexture() {
  return useMemo(() => {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.3, 'rgba(255,255,255,.9)');
    gradient.addColorStop(0.7, 'rgba(255,255,255,.3)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);
}

/** Canvas texture for PC monitor displaying animated matrix green code */
function useCodeScreenTexture() {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, canvas.width, 36);

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(20, 18, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(38, 18, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(56, 18, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('kuet_workstation.ts — bash', 80, 23);

    ctx.font = '13px monospace';
    ctx.fillStyle = '#67e8f9';
    ctx.fillText('// Abdullah Md. ShahPoran — KUET CSE', 20, 68);
    ctx.fillStyle = '#8b5cf6';
    ctx.fillText('import { NeuralEngine } from "@kuet/core";', 20, 95);
    ctx.fillStyle = '#bef264';
    ctx.fillText('const cluster = await NeuralEngine.init({', 20, 122);
    ctx.fillStyle = '#f43f5e';
    ctx.fillText('  workers: 8, precision: "fp16", fps: 60', 20, 149);
    ctx.fillStyle = '#bef264';
    ctx.fillText('});', 20, 176);
    ctx.fillStyle = '#10b981';
    ctx.fillText('> [PASS] 3D Neural Weights Synchronized', 20, 220);
    ctx.fillText('> [PASS] Latency: 12ms · Cluster Ready 🚀', 20, 248);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);
}

/** Window-level pointer + scroll tracking */
function useWindowSignals() {
  const signals = useRef({ x: 0, y: 0, scroll: 0 });
  useEffect(() => {
    const onMove = (event) => {
      signals.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      signals.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const onScroll = () => {
      signals.current.scroll = Math.min(1.5, window.scrollY / window.innerHeight);
    };
    onScroll();
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);
  return signals;
}

/** 1. 3D Procedural Cyber Robot Model (Floating, Head Tilting, Glowing Visor) */
function CyberRobot({ position = [2.8, 0.4, 0], signals }) {
  const robotRef = useRef();
  const headRef = useRef();
  const leftEyeRef = useRef();
  const rightEyeRef = useRef();
  const antennaBeaconRef = useRef();
  const heartCoreRef = useRef();

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const { x, y } = signals.current;
    if (!robotRef.current) return;

    // Floating bobbing wave
    robotRef.current.position.y = position[1] + Math.sin(t * 1.8) * 0.25;
    robotRef.current.position.x = position[0] + x * 0.35;
    robotRef.current.rotation.y = THREE.MathUtils.damp(robotRef.current.rotation.y, x * 0.6 + Math.sin(t * 0.8) * 0.15, 3, delta);

    // Head tracks pointer with lively curiosity
    if (headRef.current) {
      headRef.current.rotation.y = THREE.MathUtils.damp(headRef.current.rotation.y, x * 0.8, 4, delta);
      headRef.current.rotation.x = THREE.MathUtils.damp(headRef.current.rotation.x, -y * 0.5, 4, delta);
    }

    // Blinking eye pupils
    const blink = Math.sin(t * 3.5) > 0.96 ? 0.1 : 1.0;
    if (leftEyeRef.current) leftEyeRef.current.scale.y = blink;
    if (rightEyeRef.current) rightEyeRef.current.scale.y = blink;

    // Pulsing heart core & antenna beacon
    const pulse = 1 + Math.sin(t * 4) * 0.15;
    if (heartCoreRef.current) heartCoreRef.current.scale.set(pulse, pulse, pulse);
    if (antennaBeaconRef.current) antennaBeaconRef.current.scale.set(pulse, pulse, pulse);
  });

  return (
    <group ref={robotRef} position={position} scale={0.78}>
      {/* Robot Torso / Body */}
      <mesh position={[0, -0.6, 0]}>
        <boxGeometry args={[1.3, 1.3, 0.9]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.2} emissive="#1e1b4b" emissiveIntensity={0.6} />
      </mesh>

      {/* Torso Edge Wireframe */}
      <mesh position={[0, -0.6, 0]}>
        <boxGeometry args={[1.32, 1.32, 0.92]} />
        <meshBasicMaterial color={CYAN} wireframe transparent opacity={0.4} />
      </mesh>

      {/* Pulsing Arc Reactor / Heart Core in Chest */}
      <mesh ref={heartCoreRef} position={[0, -0.55, 0.48]}>
        <cylinderGeometry args={[0.22, 0.22, 0.08, 16]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial color="#0891b2" emissive={CYAN} emissiveIntensity={3.5} />
      </mesh>

      {/* Robot Neck */}
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.22, 0.26, 0.25, 16]} />
        <meshStandardMaterial color="#334155" metalness={0.9} roughness={0.3} />
      </mesh>

      {/* Robot Head Group */}
      <group ref={headRef} position={[0, 0.7, 0]}>
        {/* Head Chassis */}
        <mesh>
          <boxGeometry args={[1.2, 0.95, 0.9]} />
          <meshStandardMaterial color="#1e1b4b" metalness={0.8} roughness={0.2} emissive="#0f172a" />
        </mesh>
        <mesh>
          <boxGeometry args={[1.22, 0.97, 0.92]} />
          <meshBasicMaterial color={VIOLET} wireframe transparent opacity={0.6} />
        </mesh>

        {/* Visor Faceplate */}
        <mesh position={[0, 0.02, 0.46]}>
          <planeGeometry args={[0.95, 0.55]} />
          <meshStandardMaterial color="#020617" roughness={0.1} metalness={0.95} />
        </mesh>

        {/* Glowing Eyes */}
        <mesh ref={leftEyeRef} position={[-0.24, 0.05, 0.48]}>
          <planeGeometry args={[0.22, 0.16]} />
          <meshBasicMaterial color={CYAN} />
        </mesh>
        <mesh ref={rightEyeRef} position={[0.24, 0.05, 0.48]}>
          <planeGeometry args={[0.22, 0.16]} />
          <meshBasicMaterial color={CYAN} />
        </mesh>

        {/* Cute Blushing Cheeks */}
        <mesh position={[-0.28, -0.12, 0.475]}>
          <planeGeometry args={[0.15, 0.06]} />
          <meshBasicMaterial color={MAGENTA} transparent opacity={0.7} />
        </mesh>
        <mesh position={[0.28, -0.12, 0.475]}>
          <planeGeometry args={[0.15, 0.06]} />
          <meshBasicMaterial color={MAGENTA} transparent opacity={0.7} />
        </mesh>

        {/* Cute Ears / Side Bolts */}
        <mesh position={[-0.64, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.14, 0.14, 0.12, 12]} />
          <meshStandardMaterial color="#475569" metalness={0.9} roughness={0.2} emissive={CYAN} emissiveIntensity={0.8} />
        </mesh>
        <mesh position={[0.64, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.14, 0.14, 0.12, 12]} />
          <meshStandardMaterial color="#475569" metalness={0.9} roughness={0.2} emissive={CYAN} emissiveIntensity={0.8} />
        </mesh>

        {/* Antenna Mast */}
        <mesh position={[0, 0.62, 0]}>
          <cylinderGeometry args={[0.025, 0.035, 0.35, 8]} />
          <meshStandardMaterial color="#64748b" metalness={0.9} />
        </mesh>

        {/* Antenna Beacon Sphere (Blinking Star) */}
        <mesh ref={antennaBeaconRef} position={[0, 0.84, 0]}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial color="#bef264" emissive={LIME} emissiveIntensity={3.5} />
        </mesh>
      </group>

      {/* Floating Cybernetic Arms */}
      <mesh position={[-0.85, -0.5, 0]} rotation={[0, 0, 0.2]}>
        <cylinderGeometry args={[0.1, 0.1, 0.7, 12]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} />
      </mesh>
      <mesh position={[0.85, -0.5, 0]} rotation={[0, 0, -0.2]}>
        <cylinderGeometry args={[0.1, 0.1, 0.7, 12]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} />
      </mesh>

      {/* Glowing Orbit Rings around Robot */}
      <mesh rotation={[Math.PI / 2.3, 0.4, 0]}>
        <torusGeometry args={[1.5, 0.02, 12, 48]} />
        <meshBasicMaterial color={CYAN} transparent opacity={0.65} />
      </mesh>
    </group>
  );
}

/** 2. 3D Procedural Desktop Computer / PC Workstation (Floating with glowing code screen) */
function ComputerWorkstation({ position = [-3.8, -1.0, 0.4], signals }) {
  const pcRef = useRef();
  const screenTexture = useCodeScreenTexture();

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const { x, y } = signals.current;
    if (!pcRef.current) return;

    // Gentle float wave
    pcRef.current.position.y = position[1] + Math.sin(t * 1.5 + 1) * 0.22;
    pcRef.current.position.x = position[0] + x * 0.25;
    pcRef.current.rotation.y = THREE.MathUtils.damp(pcRef.current.rotation.y, 0.4 + x * 0.4, 3, delta);
    pcRef.current.rotation.x = THREE.MathUtils.damp(pcRef.current.rotation.x, -0.05 + -y * 0.3, 3, delta);
  });

  return (
    <group ref={pcRef} position={position} scale={0.75}>
      {/* Monitor Screen Frame */}
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[2.4, 1.55, 0.12]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[2.42, 1.57, 0.13]} />
        <meshBasicMaterial color={CYAN} wireframe transparent opacity={0.35} />
      </mesh>

      {/* Monitor Display Screen (Live Code Texture) */}
      <mesh position={[0, 0.5, 0.065]}>
        <planeGeometry args={[2.28, 1.42]} />
        <meshBasicMaterial map={screenTexture} />
      </mesh>

      {/* Monitor Stand */}
      <mesh position={[0, -0.4, -0.05]}>
        <cylinderGeometry args={[0.07, 0.09, 0.6, 12]} />
        <meshStandardMaterial color="#475569" metalness={0.9} />
      </mesh>
      <mesh position={[0, -0.7, 0.05]}>
        <boxGeometry args={[0.8, 0.05, 0.6]} />
        <meshStandardMaterial color="#1e293b" metalness={0.85} />
      </mesh>

      {/* Keyboard Base */}
      <mesh position={[0, -0.72, 0.8]} rotation={[-0.1, 0, 0]}>
        <boxGeometry args={[1.7, 0.05, 0.7]} />
        <meshStandardMaterial color="#090d16" metalness={0.8} />
      </mesh>
      {/* Keyboard Glowing Keys Matrix */}
      <mesh position={[0, -0.69, 0.8]} rotation={[-0.1, 0, 0]}>
        <planeGeometry args={[1.55, 0.55]} />
        <meshBasicMaterial color={CYAN} wireframe transparent opacity={0.7} />
      </mesh>

      {/* Computer Tower (Mini PC) on Right Side */}
      <mesh position={[1.75, 0.1, -0.1]}>
        <boxGeometry args={[0.65, 1.6, 1.3]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[1.75, 0.1, -0.1]}>
        <boxGeometry args={[0.66, 1.62, 1.32]} />
        <meshBasicMaterial color={VIOLET} wireframe transparent opacity={0.4} />
      </mesh>
      {/* PC Tower Glowing Front Fan / Vents */}
      <mesh position={[1.75, 0.25, 0.56]}>
        <circleGeometry args={[0.22, 16]} />
        <meshBasicMaterial color={VIOLET} />
      </mesh>
      <mesh position={[1.75, -0.35, 0.56]}>
        <circleGeometry args={[0.22, 16]} />
        <meshBasicMaterial color={CYAN} />
      </mesh>
    </group>
  );
}

/** 3. 3D Floating Silicon CPU Microchip Processor */
function FloatingCPU({ position = [-1.5, 2.3, -0.4], signals }) {
  const chipRef = useRef();

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const { x, y } = signals.current;
    if (!chipRef.current) return;

    chipRef.current.position.y = position[1] + Math.sin(t * 1.6 + 2) * 0.25;
    chipRef.current.position.x = position[0] + x * 0.2;
    chipRef.current.rotation.x = t * 0.4 + -y * 0.3;
    chipRef.current.rotation.y = t * 0.5 + x * 0.3;
  });

  return (
    <group ref={chipRef} position={position} scale={0.55}>
      {/* Silicon Wafer Substrate */}
      <mesh>
        <boxGeometry args={[1.8, 1.8, 0.15]} />
        <meshStandardMaterial color="#022c22" metalness={0.8} roughness={0.2} emissive="#064e3b" emissiveIntensity={0.5} />
      </mesh>
      <mesh>
        <boxGeometry args={[1.82, 1.82, 0.16]} />
        <meshBasicMaterial color={LIME} wireframe transparent opacity={0.5} />
      </mesh>

      {/* Central Heat Spreader Die (Golden) */}
      <mesh position={[0, 0, 0.1]}>
        <boxGeometry args={[1.1, 1.1, 0.08]} />
        <meshStandardMaterial color="#eab308" metalness={0.95} roughness={0.15} emissive="#ca8a04" emissiveIntensity={0.8} />
      </mesh>

      {/* Central Processor Core Glow */}
      <mesh position={[0, 0, 0.15]}>
        <boxGeometry args={[0.6, 0.6, 0.02]} />
        <meshBasicMaterial color={CYAN} />
      </mesh>

      {/* Metallic Contact Pins on 4 Edges */}
      {[-0.7, -0.35, 0, 0.35, 0.7].map((offset, i) => (
        <group key={i}>
          <mesh position={[offset, 0.98, 0]}>
            <boxGeometry args={[0.1, 0.18, 0.08]} />
            <meshStandardMaterial color="#facc15" metalness={0.95} />
          </mesh>
          <mesh position={[offset, -0.98, 0]}>
            <boxGeometry args={[0.1, 0.18, 0.08]} />
            <meshStandardMaterial color="#facc15" metalness={0.95} />
          </mesh>
          <mesh position={[0.98, offset, 0]}>
            <boxGeometry args={[0.18, 0.1, 0.08]} />
            <meshStandardMaterial color="#facc15" metalness={0.95} />
          </mesh>
          <mesh position={[-0.98, offset, 0]}>
            <boxGeometry args={[0.18, 0.1, 0.08]} />
            <meshStandardMaterial color="#facc15" metalness={0.95} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** 4. Floating 3D Geometric CS Nodes (Brackets / Octahedrons / Crystals) */
function FloatingCSNodes({ signals }) {
  const group = useRef();

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const { x, y } = signals.current;
    if (!group.current) return;
    group.current.rotation.y += delta * 0.04;
    group.current.position.x = x * 0.3;
    group.current.position.y = -y * 0.2;
  });

  const nodes = [
    { pos: [0.6, 2.6, 0.2], geom: 'octa', color: CYAN, scale: 0.35 },
    { pos: [4.4, -1.8, 0.5], geom: 'tetra', color: LIME, scale: 0.4 },
    { pos: [-4.6, 2.0, -0.5], geom: 'icosa', color: VIOLET, scale: 0.38 },
    { pos: [1.2, -2.8, 0.3], geom: 'octa', color: MAGENTA, scale: 0.32 },
  ];

  return (
    <group ref={group}>
      {nodes.map((n, i) => (
        <group key={i} position={n.pos} scale={n.scale}>
          <mesh>
            {n.geom === 'octa' && <octahedronGeometry args={[1, 0]} />}
            {n.geom === 'tetra' && <tetrahedronGeometry args={[1, 0]} />}
            {n.geom === 'icosa' && <icosahedronGeometry args={[1, 0]} />}
            <meshStandardMaterial color="#090915" emissive={n.color} emissiveIntensity={2.2} metalness={0.8} />
          </mesh>
          <mesh>
            {n.geom === 'octa' && <octahedronGeometry args={[1.02, 0]} />}
            {n.geom === 'tetra' && <tetrahedronGeometry args={[1.02, 0]} />}
            {n.geom === 'icosa' && <icosahedronGeometry args={[1.02, 0]} />}
            <meshBasicMaterial color={n.color} wireframe transparent opacity={0.75} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** 5. Starfield & Constellation Network */
function Starfield({ count = 1800, signals, low }) {
  const group = useRef();
  const dotTexture = useDotTexture();

  const { pointGeometry, lineGeometry } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const color = new THREE.Color();
    const linkCount = low ? 50 : 120;

    for (let i = 0; i < count; i += 1) {
      const radius = 3.5 + Math.random() * 8.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.7;
      positions[i * 3 + 2] = radius * Math.cos(phi);

      const r = Math.random();
      if (r < 0.45) color.copy(CYAN);
      else if (r < 0.8) color.copy(VIOLET);
      else color.copy(LIME);

      colors.set([color.r, color.g, color.b], i * 3);
    }

    const points = new THREE.BufferGeometry();
    points.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    points.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const segments = [];
    const threshold = 2.2;
    for (let a = 0; a < linkCount; a += 1) {
      for (let b = a + 1; b < linkCount; b += 1) {
        const dx = positions[a * 3] - positions[b * 3];
        const dy = positions[a * 3 + 1] - positions[b * 3 + 1];
        const dz = positions[a * 3 + 2] - positions[b * 3 + 2];
        if (dx * dx + dy * dy + dz * dz < threshold * threshold) {
          segments.push(
            positions[a * 3], positions[a * 3 + 1], positions[a * 3 + 2],
            positions[b * 3], positions[b * 3 + 1], positions[b * 3 + 2]
          );
        }
      }
    }
    const lines = new THREE.BufferGeometry();
    lines.setAttribute('position', new THREE.Float32BufferAttribute(segments, 3));
    return { pointGeometry: points, lineGeometry: lines };
  }, [count, low]);

  useFrame((state, delta) => {
    if (!group.current) return;
    const { x, y, scroll } = signals.current;
    group.current.rotation.y += delta * 0.025;
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -y * 0.18 + scroll * 0.25, 2, delta);
    group.current.position.x = THREE.MathUtils.damp(group.current.position.x, x * 0.4, 2, delta);
  });

  return (
    <group ref={group}>
      <points geometry={pointGeometry}>
        <pointsMaterial
          map={dotTexture}
          vertexColors
          size={0.13}
          sizeAttenuation
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <lineSegments geometry={lineGeometry}>
        <lineBasicMaterial color={CYAN} transparent opacity={0.25} depthWrite={false} />
      </lineSegments>
    </group>
  );
}

/** Camera Rig responding to user pointer & scroll */
function CameraRig({ signals }) {
  const { camera } = useThree();
  useFrame((_, delta) => {
    const { x, y, scroll } = signals.current;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, x * 0.65, 2.5, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, -y * 0.4 - scroll * 0.9, 2.5, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, 8.5 - Math.min(scroll, 1) * 2.5, 2.5, delta);
    camera.lookAt(0, -scroll * 0.35, 0);
  });
  return null;
}

export default function HeroScene({ active = true, tier }) {
  console.log('[HeroScene mounting/rendering]', { active, tier });
  const low = tier?.tier === 'low';
  const signals = useWindowSignals();

  return (
    <Canvas
      className="!absolute inset-0"
      frameloop={active ? 'always' : 'never'}
      dpr={low ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 0, 8.5], fov: 48, near: 0.1, far: 50 }}
      gl={{ antialias: !low, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl, scene, camera }) => {
        console.log('[HeroScene Canvas created!]', { gl, scene, camera });
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          console.warn('[HeroScene WebGL context lost!]', e);
          e.preventDefault();
        });
      }}
      style={{ pointerEvents: 'none' }}
    >
      <ambientLight intensity={1.5} />
      <directionalLight position={[6, 8, 6]} intensity={3.5} color={CYAN} />
      <directionalLight position={[-6, -4, 5]} intensity={3.0} color={VIOLET} />
      <pointLight position={[1.4, 2.5, 3]} intensity={6.0} color={CYAN} decay={0} />
      <pointLight position={[-4.5, 2.0, 3]} intensity={5.5} color={LIME} decay={0} />
      <pointLight position={[4.2, 2.5, 3]} intensity={5.0} color={VIOLET} decay={0} />

      <CameraRig signals={signals} />

      {/* 1. 3D Cyber Robot Model (Floating center-top between headline and card) */}
      <CyberRobot position={[1.4, 2.0, 0.4]} signals={signals} />

      {/* 2. 3D Computer Workstation (Floating top-left above headline) */}
      <ComputerWorkstation position={[-4.5, 1.4, 0.2]} signals={signals} />

      {/* 3. 3D Computer Workstation (Floating bottom-left) */}
      <ComputerWorkstation position={[-4.0, -2.4, 0.3]} signals={signals} />

      {/* 4. 3D Floating CPU Silicon Processor (Floating top-right above card) */}
      <FloatingCPU position={[4.2, 2.2, 0.2]} signals={signals} />

      {/* 5. Floating 3D CS Polyhedral Nodes */}
      <FloatingCSNodes signals={signals} />

      {/* 6. Radiant Particle Constellation */}
      <Starfield count={low ? 600 : 1800} signals={signals} low={low} />
    </Canvas>
  );
}
