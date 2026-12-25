import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import caseStudies from '../../data/caseStudies';
import toolGraph from '../../data/toolGraph';
import { SHAPES, rng, ARM_SHOULDER, ARM_ELBOW, ROBOT_NECK } from './formations';

// One particle system behind the whole page. A section with data-formation="n" asks for formation n
// (the deepest one under the viewport centre wins). Every target shape lives in an attribute and the vertex
// shader mixes along the chain, so a morph is one uniform. Robot, arm and rain also move on their own.
const ORDER = ['robot', 'chip', 'rain', 'graph', 'brain', 'arm', 'shield', 'globe'];
const at = (name) => ORDER.indexOf(name).toFixed(1);
const GRAPH = ORDER.indexOf('graph');
const COUNT = ORDER.length;
// Per formation: turntable speed (rad/s), or a sway amplitude (rad) for shapes that look wrong edge-on,
// and camera distance. The graph stays still so its labels line up.
//                  robot chip  rain graph brain arm   shield globe
const SPIN =        [0,    0,    0,   0,    0.12, 0.16, 0,     0.1];
const SWAY =        [0.3,  0.35, 0,   0,    0,    0,    0.45,  0];
const CAMERA_Z =    [9.4,  9.6,  12,  10.5, 9.2,  10,   9.6,   9.4];
const SPIN_CENTRE = [3.2,  3.1,  0,   0,    3.2,  3.2,  3.2,   3.2];
// Shapes with their own motion; each reads one channel of the aTag attribute.
const POSE = { robot: 'robotPose', arm: 'armPose', rain: 'rainFall' };
const TAG_CHANNEL = { robot: 0, arm: 1, rain: 2 };
const vec2 = ([x, y]) => `vec2(${x.toFixed(2)}, ${y.toFixed(2)})`;

// Small force layout: linked tools pull together, every pair pushes apart.
function layoutGraph({ names, edges }, random) {
  const pos = names.map(() => new THREE.Vector3((random() - 0.5) * 10, (random() - 0.5) * 6, (random() - 0.5) * 3));
  const index = new Map(names.map((n, i) => [n, i]));
  for (let step = 0; step < 300; step += 1) {
    const force = pos.map(() => new THREE.Vector3());
    for (let i = 0; i < pos.length; i += 1) {
      for (let j = i + 1; j < pos.length; j += 1) {
        const push = pos[i].clone().sub(pos[j]).normalize().multiplyScalar(1.6 / Math.max(pos[i].distanceToSquared(pos[j]), 0.25));
        force[i].add(push);
        force[j].sub(push);
      }
    }
    edges.forEach(([a, b]) => {
      const i = index.get(a);
      const j = index.get(b);
      const pull = pos[j].clone().sub(pos[i]).multiplyScalar(0.04);
      force[i].add(pull);
      force[j].sub(pull);
    });
    pos.forEach((p, i) => p.add(force[i].multiplyScalar(0.12)).sub(p.clone().multiplyScalar(0.01)));
  }
  const box = new THREE.Box3().setFromPoints(pos);
  const size = box.getSize(new THREE.Vector3());
  const centre = box.getCenter(new THREE.Vector3());
  return pos.map((p) => new THREE.Vector3(
    ((p.x - centre.x) / Math.max(size.x, 1e-3)) * 8.5 + 2,
    ((p.y - centre.y) / Math.max(size.y, 1e-3)) * 5,
    ((p.z - centre.z) / Math.max(size.z, 1e-3)) * 2,
  ));
}

// Graph formation: a core and halo per tool, dotted edges, faint far dust for the rest.
function graphShape(out, count, random, graph, nodePos, nodeFlag) {
  const gauss = () => (random() + random() + random() - 1.5) / 1.5;
  const halo = Math.max(10, Math.round(count / 220));
  const perEdge = Math.max(12, Math.round(count / 170));
  const index = new Map(graph.names.map((n, i) => [n, i]));
  let n = 0;
  const put = (x, y, z, flag = 0) => {
    if (n >= count) return;
    out[n * 3] = x; out[n * 3 + 1] = y; out[n * 3 + 2] = z; nodeFlag[n] = flag; n += 1;
  };
  nodePos.forEach((p) => {
    put(p.x, p.y, p.z, 1);
    for (let h = 0; h < halo; h += 1) put(p.x + gauss() * 0.22, p.y + gauss() * 0.22, p.z + gauss() * 0.22);
  });
  graph.edges.forEach(([a, b]) => {
    const pa = nodePos[index.get(a)];
    const pb = nodePos[index.get(b)];
    for (let e = 0; e < perEdge; e += 1) {
      const p = pa.clone().lerp(pb, (e + 0.5) / perEdge);
      put(p.x, p.y, p.z);
    }
  });
  while (n < count) put((random() - 0.5) * 28, (random() - 0.5) * 16, -8 - random() * 6);
}

const attr = (i) => (i === 0 ? 'position' : `aF${i}`);
const chain = ORDER.map((name, i) => {
  const src = POSE[name] ? `${POSE[name]}(${attr(i)})` : attr(i);
  return i === 0 ? `vec3 p = turn(${src}, 0);` : `p = mix(p, turn(${src}, ${i}), clamp(uMorph - ${(i - 1).toFixed(1)}, 0.0, 1.0));`;
}).join('\n    ');

const vertexShader = /* glsl */ `
  ${ORDER.slice(1).map((_, i) => `attribute vec3 aF${i + 1};`).join(' ')}
  attribute vec3 aRand; attribute float aNode; attribute vec3 aTag;
  uniform float uMorph; uniform float uTime; uniform float uPixelRatio;
  uniform vec3 uColorA[${COUNT}]; uniform vec3 uColorB[${COUNT}]; uniform float uSize[${COUNT}]; uniform float uDim[${COUNT}];
  uniform float uSpin[${COUNT}]; uniform float uSway[${COUNT}]; uniform float uCentre[${COUNT}];
  varying vec3 vColor; varying float vAlpha;

  float weight(float i) { return clamp(1.0 - abs(uMorph - i), 0.0, 1.0); }
  vec3 rotY(vec3 q, float a) { float c = cos(a); float s = sin(a); return vec3(q.x * c + q.z * s, q.y, -q.x * s + q.z * c); }
  vec3 rotX(vec3 q, float a) { float c = cos(a); float s = sin(a); return vec3(q.x, q.y * c - q.z * s, q.y * s + q.z * c); }
  vec3 rotZ(vec3 q, float a) { float c = cos(a); float s = sin(a); return vec3(q.x * c - q.y * s, q.x * s + q.y * c, q.z); }
  vec3 turn(vec3 p, int i) {
    float a = uSway[i] > 0.0 ? sin(uTime * 0.35) * uSway[i] : uTime * uSpin[i];
    vec3 c = vec3(uCentre[i], 0.0, 0.0);
    return rotY(p - c, a) + c;
  }

  // Robot: the head looks around and nods on its neck.
  vec3 robotPose(vec3 p) {
    if (aTag.x < 0.5) return p;
    vec3 neck = vec3(${vec2(ROBOT_NECK)}, 0.0);
    float yaw = sin(uTime * 0.55) * 0.45 + sin(uTime * 0.21) * 0.25;
    return rotX(rotY(p - neck, yaw), sin(uTime * 0.37) * 0.09) + neck;
  }
  // Arm: shoulder and elbow swing; the forearm rides on the upper arm.
  vec3 armPose(vec3 p) {
    if (aTag.y < 0.5) return p;
    vec3 s = vec3(${vec2(ARM_SHOULDER)}, 0.0);
    float a1 = sin(uTime * 0.7) * 0.35;
    p = rotZ(p - s, a1) + s;
    if (aTag.y > 1.5) {
      vec3 e = rotZ(vec3(${vec2(ARM_ELBOW)}, 0.0) - s, a1) + s;
      p = rotZ(p - e, sin(uTime * 1.1 + 1.0) * 0.55) + e;
    }
    return p;
  }
  // Rain: each column falls at its own speed and wraps.
  vec3 rainFall(vec3 p) {
    if (aTag.z < 0.5) return p;
    float speed = 0.8 + fract(sin(p.x * 12.9898) * 43758.5453) * 1.6;
    p.y = mod(p.y + 7.0 - uTime * speed, 14.0) - 7.0;
    return p;
  }

  void main() {
    ${chain}
    float between = 1.0 - abs(fract(uMorph) - 0.5) * 2.0;
    p += (aRand - 0.5) * between * 1.6;
    p.y += sin(uTime * 0.5 + aRand.z * 6.2831) * 0.03;

    vec3 col = vec3(0.0); float size = 0.0; float dim = 0.0;
    for (int i = 0; i < ${COUNT}; i++) {
      float w = weight(float(i));
      col += w * mix(uColorA[i], uColorB[i], step(0.7, aRand.y));
      size += w * uSize[i];
      dim += w * uDim[i];
    }
    float nodeGlow = aNode * weight(${GRAPH.toFixed(1)});
    float eyes = step(1.5, aTag.x) * weight(${at('robot')}) * (0.7 + 0.3 * sin(uTime * 3.0));
    float pulse = pow(0.5 + 0.5 * sin(p.x * 2.5 - uTime * 2.4), 10.0) * weight(${at('chip')});
    float scan = smoothstep(0.3, 0.0, abs(p.y - (mod(uTime * 1.2, 7.0) - 3.5))) * weight(${at('shield')});
    float boost = 1.0 + nodeGlow + eyes * 2.5 + pulse * 1.8 + scan * 1.8;
    float twinkle = 0.6 + 0.4 * sin(uTime * 1.6 + aRand.z * 6.2831);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = size * (0.55 + aRand.x) * (1.0 + nodeGlow * 3.5 + eyes * 1.2) * uPixelRatio * (10.0 / -mv.z);
    vColor = col;
    vAlpha = dim * twinkle * boost;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor; varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor, a * a * vAlpha);
  }
`;

const token = (name) => new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim());

function useFormationTarget(still) {
  const target = useRef(0);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    const read = () => {
      const mid = window.innerHeight / 2;
      // Document order puts parents before children, so the last hit is the deepest.
      for (const section of document.querySelectorAll('[data-formation]')) {
        const r = section.getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid) target.current = Number(section.dataset.formation);
      }
      if (still) invalidate();
    };
    read();
    window.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    return () => {
      window.removeEventListener('scroll', read);
      window.removeEventListener('resize', read);
    };
  }, [still, invalidate]);
  return target;
}

function Field({ count, still }) {
  const group = useRef(null);
  const labels = useRef([]);
  const pointer = useRef([0, 0]);
  const target = useFormationTarget(still);
  const dpr = useThree((state) => state.viewport.dpr);

  const graph = useMemo(() => toolGraph(Object.values(caseStudies)), []);
  const nodePos = useMemo(() => layoutGraph(graph, rng(11)), [graph]);
  const geometry = useMemo(() => {
    const random = rng(7);
    const node = new Float32Array(count);
    const tag = new Float32Array(count * 3);
    const shapes = ORDER.map((name) => {
      const out = new Float32Array(count * 3);
      const tags = new Float32Array(count);
      if (name === 'graph') graphShape(out, count, random, graph, nodePos, node);
      else SHAPES[name](out, count, random, tags);
      if (name in TAG_CHANNEL) tags.forEach((t, i) => { tag[i * 3 + TAG_CHANNEL[name]] = t; });
      return out;
    });
    const rand = new Float32Array(count * 3).map(() => random());
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(shapes[0], 3));
    shapes.slice(1).forEach((shape, i) => g.setAttribute(`aF${i + 1}`, new THREE.BufferAttribute(shape, 3)));
    g.setAttribute('aRand', new THREE.BufferAttribute(rand, 3));
    g.setAttribute('aNode', new THREE.BufferAttribute(node, 1));
    g.setAttribute('aTag', new THREE.BufferAttribute(tag, 3));
    return g;
  }, [count, graph, nodePos]);

  const material = useMemo(() => {
    const green = token('--accent');
    const cyan = token('--cyan');
    const node = token('--node');
    const strand = token('--accent-2');
    const muted = token('--fg-muted');
    return new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uMorph: { value: 0 },
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
        //                 robot  chip   rain   graph  brain  arm    shield globe
        uColorA: { value: [cyan, green, green, green, cyan, cyan, green, cyan] },
        uColorB: { value: [green, strand, muted, node, green, green, node, green] },
        uSize: { value: [2.7, 2.7, 2.6, 2.8, 2.8, 2.8, 2.5, 2.7] },
        uDim: { value: [1, 1, 0.7, 0.95, 1, 0.7, 0.6, 0.9] },
        uSpin: { value: SPIN },
        uSway: { value: SWAY },
        uCentre: { value: SPIN_CENTRE },
      },
    });
  }, [dpr]);

  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);

  useEffect(() => {
    if (still) return undefined;
    const onMove = (event) => { pointer.current = [(event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1]; };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [still]);

  useFrame((state, delta) => {
    const u = material.uniforms;
    u.uMorph.value = still ? target.current : THREE.MathUtils.damp(u.uMorph.value, target.current, 1.6, delta);
    if (!still) u.uTime.value += delta;

    // Camera dolly between scenes, weighted the same way as the shader's colour mix.
    const m = u.uMorph.value;
    const lo = Math.floor(m);
    const z = THREE.MathUtils.lerp(CAMERA_Z[lo], CAMERA_Z[Math.min(lo + 1, COUNT - 1)], m - lo);
    // Narrow screens: pull shapes back to the centre and above the copy.
    const narrow = state.viewport.aspect < 0.9;
    state.camera.position.z = still ? z + (narrow ? 5.5 : 0) : THREE.MathUtils.damp(state.camera.position.z, z + (narrow ? 5.5 : 0), 2, delta);
    if (group.current) {
      group.current.position.x = narrow ? -3 : 0;
      group.current.position.y = narrow ? 1.9 : 0;
      if (!still) {
        const [x, y] = pointer.current;
        group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, x * 0.12, 2, delta);
        group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, y * 0.06, 2, delta);
      }
    }

    const show = Math.max(0, 1 - Math.abs(m - GRAPH));
    labels.current.forEach((el) => {
      if (!el) return;
      el.style.opacity = show.toFixed(3);
      el.style.visibility = show < 0.02 ? 'hidden' : 'visible';
    });
  });

  return (
    <group ref={group}>
      <points geometry={geometry} material={material} frustumCulled={false} />
      {graph.names.map((name, i) => (
        <Html key={name} position={[nodePos[i].x, nodePos[i].y + 0.32, nodePos[i].z]} center zIndexRange={[1, 0]}>
          <span ref={(el) => { labels.current[i] = el; }} className="field-label">{name}</span>
        </Html>
      ))}
    </group>
  );
}

export default function ParticleField({ active = true, tier }) {
  const still = Boolean(tier?.reducedMotion);
  const low = tier?.tier === 'low';
  return (
    <Canvas
      dpr={[1, low ? 1.5 : 2]}
      camera={{ position: [0, 0, CAMERA_Z[0]], fov: 45 }}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      frameloop={active && !still ? 'always' : 'demand'}
    >
      <Field count={low ? 3000 : 7000} still={still} />
    </Canvas>
  );
}
