// The burst when Byte is tapped open: pieces fly out of the button, spin and fade. The button sits in the bottom-right
// corner, so they fly between a little below straight left (160°) and a little right of straight up (290°), and the
// shortest throws stay on screen. Screen angles: 0° points right, 90° points down.

export type Piece = { angle: number; distance: number; spin: number; delay: number };

export function burst(count = 14): Piece[] {
  return Array.from({ length: count }, (_, i) => {
    const t = count === 1 ? 0.5 : i / (count - 1);
    return {
      angle: Math.round(160 + t * 130),
      distance: 64 + ((i * 37) % 56), // 64 to 119 px, mixed so neighbours do not land in a line
      spin: (i % 2 ? -1 : 1) * (180 + ((i * 97) % 300)),
      delay: (i % 4) * 30, // ms
    };
  });
}
