// The story's foreground light, ported from the cinematic kit's cinema.js. The illustrations stay still; this
// layer adds light shafts, birds, river shimmer, rain and drifting motes over them while the story plays.
// Coordinates are in the kit's 1280 x 720 frame space, mapped onto the art as it is shown (ox, oy, iw, ih).
// The scene numbers follow the chapters: 0 today, 1 Dhaka, 2 Khulna, 3 college, 4 KUET, 5 media, 6 hackathons, 7 research.

type Ctx = CanvasRenderingContext2D;

const rand = (k: number) => {
  const z = Math.sin(23.72 * k + 7.25) * 3933.157;
  return z - Math.floor(z);
};

function light(g: Ctx, x: number, y: number, size: number, color: string, alpha: number, ratio = 1) {
  g.save();
  g.translate(x, y);
  g.scale(1, ratio);
  const glow = g.createRadialGradient(0, 0, 0, 0, 0, size);
  glow.addColorStop(0, `rgba(${color},${alpha})`);
  glow.addColorStop(1, `rgba(${color},0)`);
  g.fillStyle = glow;
  g.fillRect(-size, -size, size * 2, size * 2);
  g.restore();
}

function ray(g: Ctx, x: number, y: number, x2: number, bottom: number, width: number, alpha: number, color: string) {
  const lum = g.createLinearGradient(x, y, x2, bottom);
  lum.addColorStop(0, `rgba(${color},${alpha})`);
  lum.addColorStop(1, `rgba(${color},0)`);
  g.save();
  g.fillStyle = lum;
  g.beginPath();
  g.moveTo(x - 6, y);
  g.lineTo(x + 6, y);
  g.lineTo(x2 + width, bottom);
  g.lineTo(x2 - width, bottom);
  g.fill();
  g.restore();
}

/**
 * Draw one frame of the light layer over a canvas of `w` x `h`: `local` seconds into a chapter that lasts `shot`.
 * The light fades in at the start of each chapter and out before the next.
 */
export function cinematography(g: Ctx, local: number, shot: number, w: number, h: number, ox: number, oy: number, iw: number, ih: number, scene: number) {
  const { sin, cos, pow, min, PI } = Math;
  const fade = Math.max(0, min(1, local / 0.85, (shot - local) / 0.7));

  g.save();
  g.globalAlpha = fade;
  g.translate(ox, oy);
  g.scale(iw / 1280, ih / 720);

  if (scene === 0 || scene === 3 || scene === 5) {
    // Light shafts from a high window or a stage lamp.
    const x = [852, 0, 0, 1155, 0, 959][scene];
    const y = [200, 0, 0, 95, 0, 56][scene];
    const energy = 0.45 - 0.35 * cos(local * 0.98);
    light(g, x, y, scene === 0 ? 300 : 150, '255,206,151', energy * 0.21);
    for (let j = 0; j < 34; j++) {
      const end = scene === 3 ? 440 : scene === 5 ? 826 : 600;
      const offset = rand(j) * 120;
      ray(g, x + offset, y + offset * 0.45, end + offset * 2 + 65 * sin(local * 0.53 + j * 0.02), 655,
        25 + rand(3 * j) * 115, energy * (0.007 + 0.02 * rand(6 * j)), '255,227,195');
    }
  }
  if (scene === 1) {
    // Distant birds crossing above the skyline, each with its own wing phase.
    for (let j = 0; j < 5; j++) {
      const x = 880 + rand(j) * 180 - local * 35;
      const y = 136 + rand(8 + j) * 84 + sin(local * 1.2 + j) * 5;
      const phase = sin(local * (5.5 + rand(j)) + 0.9 * j);
      const s = 4 + rand(j + 23) * 6;
      g.strokeStyle = 'rgba(19,28,40,.72)';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(x - s, y + s * 0.48 * phase);
      g.quadraticCurveTo(x - s * 0.4, y - 2, x, y + 1);
      g.quadraticCurveTo(x + s * 0.5, y - 3, x + s, y + s * 0.48 * phase);
      g.stroke();
    }
  }
  if (scene === 2) {
    // Low sun on the river.
    light(g, 855, 339, 150, '255,176,137', 0.18 + 0.06 * sin(local));
    for (let j = 0; j < 172; j++) {
      const y = 491 + rand(3 * j) * 210;
      const x = 877 + (rand(4 * j) - 0.5) * (135 + (y - 490) * 0.64) + sin(j + local * 1.2) * 10;
      const intensity = pow(0.5 + 0.5 * sin(local * 2.1 + j * 8), 2);
      g.fillStyle = `rgba(255,205,164,${0.32 * intensity})`;
      g.fillRect(x, y + sin(j + 0.7 * local) * 2, 2 + rand(j) * 22, 0.5 + rand(j) * 1.2);
    }
  }
  if (scene === 4) {
    // Rain over the campus.
    for (let j = 0; j < 260; j++) {
      const z = 0.18 + rand(7 * j) * 0.88;
      const y = ((rand(j) * 765 + local * 440 * z) % 765) - 23;
      const x = rand(j * 3) * 1380 - y * 0.07;
      g.lineWidth = 0.35 + 0.65 * z;
      g.strokeStyle = `rgba(202,220,243,${0.035 + 0.16 * z})`;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - z, y + z * 14);
      g.stroke();
    }
  }
  if (scene === 6 || scene === 7) {
    // Screen light that drifts, and for the research chapter three floating glints.
    light(g, 790 + sin(local * 0.75) * 166, 492, 330, scene === 6 ? '153,185,255' : '166,209,250', 0.09 + 0.07 * sin(local * 1.5));
    if (scene === 7) {
      for (let j = 0; j < 3; j++) light(g, 554 + 186 * j, 155 + 58 * j + sin(local * 0.66 + j) * 65, 108, '196,213,255', 0.14, 0.4);
    }
  }
  g.restore();

  if (scene === 1 || scene === 2 || scene === 4) return;
  // Warm motes seen from a camera moving slowly forward. Deeper motes travel more slowly.
  g.save();
  g.globalAlpha = fade;
  for (let i = 0; i < 122; i++) {
    const depth = 1 + ((rand(2 * i) * 5 + 5 - local * 0.15) % 5);
    const x = w * (0.64 + ((rand(5 * i) - 0.52) * 2.3) / depth + 0.022 * sin(i + local * 0.6));
    const y = h * (0.47 + ((rand(i) - 0.48) * 2.6) / depth - (0.015 * local) / depth);
    const r = 2.35 / depth;
    const alpha = 0.09 + 0.19 * (0.5 + 0.5 * sin(i + local * 1.5));
    g.fillStyle = `rgba(255,231,189,${alpha})`;
    g.beginPath();
    g.arc(x, y, r, 0, 2 * PI);
    g.fill();
  }
  g.restore();
}

/** Where an image shown with object-fit: cover actually sits inside its box. */
export function coverRect(box: { x: number; y: number; w: number; h: number }, ratio: number, posX: number, posY: number) {
  const iw = Math.max(box.w, box.h * ratio);
  const ih = iw / ratio;
  return { x: box.x + (box.w - iw) * posX, y: box.y + (box.h - ih) * posY, w: iw, h: ih };
}
