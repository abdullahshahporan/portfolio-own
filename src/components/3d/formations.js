// Point-cloud shapes for the background field. Each builder fills `out` (count * 3 floats).
// Shapes sit right of centre (x around +3) so headlines on the left stay readable.

const TAU = Math.PI * 2;

export function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// `tags` (optional, one float per point) marks parts the shader animates, such as robot joints.
function writer(out, tags) {
  let n = 0;
  const cap = out.length / 3;
  const put = (x, y, z, tag = 0) => {
    if (n >= cap) return false;
    out[n * 3] = x; out[n * 3 + 1] = y; out[n * 3 + 2] = z;
    if (tags) tags[n] = tag;
    n += 1;
    return true;
  };
  return { put, left: () => cap - n, filled: () => n };
}

const unit = (random) => {
  const u = random() * 2 - 1;
  const t = random() * TAU;
  const s = Math.sqrt(1 - u * u);
  return [s * Math.cos(t), u, s * Math.sin(t)];
};

const share = (count, fraction) => Math.floor(count * fraction);

// Far, faint dust fills whatever a shape leaves over.
function dust(w, random, depth = -8) {
  while (w.left() > 0) w.put((random() - 0.5) * 28, (random() - 0.5) * 16, depth - random() * 6);
}

// AI: two folded hemispheres, cerebellum, stem, and a sparse glowing interior.
export function brain(out, count, random) {
  const w = writer(out);
  const cx = 3.2; const cy = 0.35;
  for (let i = 0; i < share(count, 0.78); i += 1) {
    const [ux, uy, uz] = unit(random);
    const fold = 1 + 0.07 * Math.sin(11 * ux + 3 * Math.sin(7 * uy)) * Math.sin(9 * uy + 4 * uz);
    const flat = uy < -0.35 ? 0.8 : 1;
    const side = uz >= 0 ? 1 : -1;
    w.put(cx + ux * 2.15 * fold, cy + uy * 1.45 * fold * flat, side * (Math.abs(uz) * 1.45 * fold + 0.1));
  }
  for (let i = 0; i < share(count, 0.07); i += 1) {
    const [ux, uy, uz] = unit(random);
    const ridge = 1 + 0.05 * Math.sin(26 * uy);
    w.put(cx - 1.45 + ux * 0.8 * ridge, cy - 1.05 + uy * 0.48 * ridge, uz * 1.05 * ridge);
  }
  for (let i = 0; i < share(count, 0.05); i += 1) {
    const t = random();
    const a = random() * TAU;
    w.put(cx - 0.55 - t * 0.35 + Math.cos(a) * 0.3, cy - 1.0 - t * 1.4, Math.sin(a) * 0.3);
  }
  for (let i = 0; i < share(count, 0.08); i += 1) {
    const [ux, uy, uz] = unit(random);
    const r = Math.cbrt(random()) * 0.85;
    w.put(cx + ux * 2 * r, cy + uy * 1.3 * r, uz * 1.3 * r);
  }
  dust(w, random);
}

// Computer: a CPU package seen at three quarters, with pins and right-angle traces ending in vias.
export function chip(out, count, random) {
  const w = writer(out);
  const tiltX = -0.95; const tiltY = 0.55;
  const place = (x, z, y = 0) => {
    const y1 = y * Math.cos(tiltX) - z * Math.sin(tiltX);
    const z1 = y * Math.sin(tiltX) + z * Math.cos(tiltX);
    const x2 = x * Math.cos(tiltY) + z1 * Math.sin(tiltY);
    const z2 = -x * Math.sin(tiltY) + z1 * Math.cos(tiltY);
    w.put(3.1 + x2, 0.1 + y1, z2);
  };
  const square = (half, n, y) => {
    for (let i = 0; i < n; i += 1) {
      const edge = Math.floor(random() * 4);
      const s = (random() * 2 - 1) * half;
      if (edge === 0) place(s, -half, y); else if (edge === 1) place(s, half, y);
      else if (edge === 2) place(-half, s, y); else place(half, s, y);
    }
  };
  square(1.25, share(count, 0.1), 0);
  square(0.7, share(count, 0.06), 0.12);
  for (let i = 0; i < share(count, 0.12); i += 1) {
    const g = Math.floor(random() * 6);
    const t = random() * 1.4 - 0.7;
    if (random() < 0.5) place(-0.7 + (g + 0.5) * (1.4 / 6), t, 0.12); else place(t, -0.7 + (g + 0.5) * (1.4 / 6), 0.12);
  }
  const pins = 12;
  const traces = [];
  for (let side = 0; side < 4; side += 1) {
    for (let p = 0; p < pins; p += 1) {
      const s = -1.1 + (p + 0.5) * (2.2 / pins);
      const dir = side < 2 ? [0, side === 0 ? -1 : 1] : [side === 2 ? -1 : 1, 0];
      const start = side < 2 ? [s, (side === 0 ? -1 : 1) * 1.25] : [(side === 2 ? -1 : 1) * 1.25, s];
      const first = 0.3 + random() * 1.4;
      const turn = (random() < 0.5 ? -1 : 1) * (0.2 + random() * 0.8);
      const corner = [start[0] + dir[0] * first, start[1] + dir[1] * first];
      const end = dir[0] === 0 ? [corner[0] + turn, corner[1] + dir[1] * 0.3] : [corner[0] + dir[0] * 0.3, corner[1] + turn];
      traces.push([start, corner, end]);
    }
  }
  const perTrace = Math.max(4, Math.floor(share(count, 0.52) / traces.length));
  traces.forEach(([a, b, c]) => {
    for (let i = 0; i < perTrace; i += 1) {
      const t = random();
      if (t < 0.6) { const k = t / 0.6; place(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k); } else { const k = (t - 0.6) / 0.4; place(b[0] + (c[0] - b[0]) * k, b[1] + (c[1] - b[1]) * k); }
    }
    for (let v = 0; v < 6; v += 1) { const a2 = random() * TAU; place(c[0] + Math.cos(a2) * 0.07, c[1] + Math.sin(a2) * 0.07); }
  });
  dust(w, random);
}

export function far(out, count, random) {
  dust(writer(out), random, -9);
}

// Robotics: a six-part arm, base to gripper, sampled on cylinder and sphere surfaces.
export const ARM_SHOULDER = [3.2, -1.4];
export const ARM_ELBOW = [1.7, 0.3];

export function arm(out, count, random, tags) {
  const w = writer(out, tags);
  const bx = 3.2; const by = -2.4;
  const capsule = (ax, ay, bx2, by2, r, n, tag) => {
    for (let i = 0; i < n; i += 1) {
      const t = random();
      const a = random() * TAU;
      const dx = bx2 - ax; const dy = by2 - ay;
      const len = Math.hypot(dx, dy);
      const nx = -dy / len; const ny = dx / len;
      w.put(ax + dx * t + nx * Math.cos(a) * r, ay + dy * t + ny * Math.cos(a) * r, Math.sin(a) * r, tag);
    }
  };
  const ball = (x, y, r, n, tag = 0) => { for (let i = 0; i < n; i += 1) { const [ux, uy, uz] = unit(random); w.put(x + ux * r, y + uy * r, uz * r, tag); } };
  const disc = (x, y, r, h, n) => {
    for (let i = 0; i < n; i += 1) {
      const a = random() * TAU;
      const top = random() < 0.35;
      const rr = top ? Math.sqrt(random()) * r : r;
      w.put(x + Math.cos(a) * rr, y + (top ? h : random() * h), Math.sin(a) * rr);
    }
  };
  const shoulder = ARM_SHOULDER; const elbow = ARM_ELBOW; const wrist = [bx + 1.1, by + 3.7];
  disc(bx, by, 1.0, 0.35, share(count, 0.13));
  disc(bx, by + 0.35, 0.55, 0.65, share(count, 0.09));
  ball(shoulder[0], shoulder[1], 0.42, share(count, 0.08));
  capsule(shoulder[0], shoulder[1], elbow[0], elbow[1], 0.27, share(count, 0.18), 1);
  ball(elbow[0], elbow[1], 0.36, share(count, 0.07), 1);
  capsule(elbow[0], elbow[1], wrist[0], wrist[1], 0.21, share(count, 0.15), 2);
  ball(wrist[0], wrist[1], 0.26, share(count, 0.05), 2);
  capsule(wrist[0], wrist[1], wrist[0] + 0.75, wrist[1] + 0.5, 0.09, share(count, 0.04), 2);
  capsule(wrist[0], wrist[1], wrist[0] + 0.85, wrist[1] - 0.25, 0.09, share(count, 0.04), 2);
  dust(w, random);
}

// Cybersecurity: a curved shield with a padlock and a honeycomb behind it.
export function shield(out, count, random) {
  const w = writer(out);
  const cx = 3.2; const cy = 0.2;
  const outline = (t) => {
    // t in [0,1): flat-ish top, sides curving into a point at the bottom
    if (t < 0.25) return [-1.7 + t * 4 * 3.4, 1.9 + Math.sin(t * 4 * Math.PI) * 0.12];
    const k = (t - 0.25) / 0.75;
    const side = k < 0.5 ? 1 : -1;
    const s = k < 0.5 ? k * 2 : (1 - k) * 2;
    return [side * 1.7 * Math.cos(s * Math.PI * 0.5) ** 0.7, 1.9 - s * 4.1];
  };
  const bend = (x) => -0.32 * x * x;
  for (let i = 0; i < share(count, 0.24); i += 1) { const [x, y] = outline(random()); w.put(cx + x, cy + y, bend(x)); }
  for (let i = 0; i < share(count, 0.14); i += 1) {
    const [x, y] = outline(random()); const k = Math.sqrt(random());
    w.put(cx + x * k, cy + (y - 0.1) * k + 0.1, bend(x * k));
  }
  for (let i = 0; i < share(count, 0.1); i += 1) { const a = Math.PI * random(); w.put(cx + Math.cos(a) * 0.48, cy + 0.15 + Math.sin(a) * 0.62, 0.25); }
  for (let i = 0; i < share(count, 0.14); i += 1) {
    const edge = random() < 0.55;
    const x = edge ? (random() < 0.5 ? -0.72 : 0.72) : random() * 1.44 - 0.72;
    const y = edge ? -random() : (random() < 0.5 ? 0 : -1);
    w.put(cx + x, cy + 0.15 + y, 0.3);
  }
  for (let i = 0; i < share(count, 0.04); i += 1) { const a = random() * TAU; w.put(cx + Math.cos(a) * 0.14, cy - 0.35 + Math.sin(a) * 0.14, 0.32); }
  const hex = share(count, 0.24);
  for (let i = 0; i < hex; i += 1) {
    const q = Math.floor(random() * 15) - 7; const r = Math.floor(random() * 9) - 4;
    const hx = 0.62 * (q + r / 2); const hy = 0.54 * r;
    const corner = Math.floor(random() * 6); const a1 = (corner / 6) * TAU + Math.PI / 6; const a2 = a1 + TAU / 6; const t = random();
    w.put(cx + hx + 0.36 * (Math.cos(a1) * (1 - t) + Math.cos(a2) * t), cy + hy + 0.36 * (Math.sin(a1) * (1 - t) + Math.sin(a2) * t), -2.2);
  }
  dust(w, random);
}

// Network: a globe with meridians, a few great-circle links lifted off the surface, and an orbit ring.
export function globe(out, count, random) {
  const w = writer(out);
  const cx = 3.2; const r = 2.5;
  const n = share(count, 0.42);
  for (let i = 0; i < n; i += 1) {
    const k = i + 0.5; const phi = Math.acos(1 - (2 * k) / n); const th = Math.PI * (1 + Math.sqrt(5)) * k;
    w.put(cx + r * Math.cos(th) * Math.sin(phi), r * Math.cos(phi), r * Math.sin(th) * Math.sin(phi));
  }
  for (let i = 0; i < share(count, 0.18); i += 1) {
    const meridian = random() < 0.5; const a = random() * TAU; const line = Math.floor(random() * 8);
    if (meridian) { const lon = (line / 8) * Math.PI; w.put(cx + r * Math.sin(a) * Math.cos(lon), r * Math.cos(a), r * Math.sin(a) * Math.sin(lon)); } else { const lat = -0.75 + line * 0.21; const rr = r * Math.cos(lat); w.put(cx + rr * Math.cos(a), r * Math.sin(lat), rr * Math.sin(a)); }
  }
  const arcs = 14; const perArc = Math.max(6, Math.floor(share(count, 0.28) / arcs));
  for (let k = 0; k < arcs; k += 1) {
    const a = unit(random); const b = unit(random);
    for (let i = 0; i < perArc; i += 1) {
      const t = i / perArc; const lift = 1 + 0.25 * Math.sin(Math.PI * t);
      const x = a[0] + (b[0] - a[0]) * t; const y = a[1] + (b[1] - a[1]) * t; const z = a[2] + (b[2] - a[2]) * t;
      const len = Math.hypot(x, y, z) || 1;
      w.put(cx + (x / len) * r * lift, (y / len) * r * lift, (z / len) * r * lift);
    }
  }
  for (let i = 0; i < share(count, 0.06); i += 1) { const a = random() * TAU; w.put(cx + Math.cos(a) * 3.6, Math.sin(a) * 0.5, Math.sin(a) * 3.4); }
  dust(w, random);
}

// Robotics: a robot bust. Tag 1 = head (turns), 2 = eyes and antenna tip (head + glow).
export const ROBOT_NECK = [3.2, 0];

export function robot(out, count, random, tags) {
  const w = writer(out, tags);
  const cx = ROBOT_NECK[0];
  const box = (x0, y0, z0, sx, sy, sz, n, tag, faces = [0, 1, 2, 3, 4, 5]) => {
    for (let i = 0; i < n; i += 1) {
      const face = faces[Math.floor(random() * faces.length)];
      const u = random() - 0.5; const v = random() - 0.5;
      const p = [[0.5, u, v], [-0.5, u, v], [u, 0.5, v], [u, -0.5, v], [u, v, 0.5], [u, v, -0.5]][face];
      w.put(x0 + p[0] * sx, y0 + p[1] * sy, z0 + p[2] * sz, tag);
    }
  };
  const line = (ax, ay, az, bx, by, bz, n, tag) => { for (let i = 0; i < n; i += 1) { const t = random(); w.put(ax + (bx - ax) * t, ay + (by - ay) * t, az + (bz - az) * t, tag); } };
  const disc = (x, y, z, r, n, tag) => { for (let i = 0; i < n; i += 1) { const a = random() * TAU; const rr = Math.sqrt(random()) * r; w.put(x + Math.cos(a) * rr, y + Math.sin(a) * rr, z, tag); } };
  const ring = (x, y, r, n, tag) => { for (let i = 0; i < n; i += 1) { const a = random() * TAU; w.put(x, y + Math.sin(a) * r, Math.cos(a) * r, tag); } };

  box(cx, 1.05, 0, 2.1, 1.7, 1.7, share(count, 0.3), 1);
  const vy = 1.15; const vz = 0.86;
  for (let i = 0; i < share(count, 0.06); i += 1) {
    const t = random(); const edge = Math.floor(random() * 4);
    const x = edge < 2 ? -0.82 + t * 1.64 : (edge === 2 ? -0.82 : 0.82);
    const y = edge < 2 ? (edge === 0 ? vy + 0.24 : vy - 0.24) : vy - 0.24 + t * 0.48;
    w.put(cx + x, y, vz, 1);
  }
  disc(cx - 0.42, vy, vz + 0.02, 0.15, share(count, 0.04), 2);
  disc(cx + 0.42, vy, vz + 0.02, 0.15, share(count, 0.04), 2);
  for (let g = 0; g < 4; g += 1) line(cx - 0.45, 0.55 - g * 0.1, vz, cx + 0.45, 0.55 - g * 0.1, vz, share(count, 0.01), 1);
  line(cx, 1.9, 0, cx + 0.1, 2.55, 0, share(count, 0.02), 1);
  disc(cx + 0.1, 2.6, 0, 0.1, share(count, 0.01), 2);
  ring(cx - 1.1, 1.05, 0.32, share(count, 0.025), 1);
  ring(cx + 1.1, 1.05, 0.32, share(count, 0.025), 1);
  for (let i = 0; i < share(count, 0.04); i += 1) { const a = random() * TAU; w.put(cx + Math.cos(a) * 0.32, 0.2 - random() * 0.45, Math.sin(a) * 0.32, 0); }
  box(cx, -1.05, 0, 3.4, 1.5, 1.4, share(count, 0.26), 0, [0, 1, 2, 4]);
  for (let i = 0; i < share(count, 0.04); i += 1) { const y = -0.55 - Math.floor(random() * 4) * 0.25; w.put(cx - 0.9 + random() * 1.8, y, 0.71, 0); }
  dust(w, random);
}

// Data rain: columns that fall forever (the shader moves tagged points), behind long text sections.
export function rain(out, count, random, tags) {
  const w = writer(out, tags);
  const columns = 60;
  for (let i = 0; i < share(count, 0.8); i += 1) {
    const c = Math.floor(random() * columns);
    w.put(-12 + c * (24 / columns), (random() - 0.5) * 14, -1.5 - (c % 4) * 0.8, 1);
  }
  dust(w, random);
}

export const SHAPES = { robot, brain, chip, far, arm, shield, rain, globe };
