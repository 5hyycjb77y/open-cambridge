// The porch floor is behind the front of the City solid. Only the
// approach can be walked. Keep both the footprint and the curb intact.
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";

const base = 0x999792,
  light = 0xc6c3ba,
  edge = 0xcfcabd,
  dark = 0x716c66,
  grey = 0xb2afa8,
  iron = 0x383534;
const mid = 14.35,
  left = 3.62,
  right = 25.08,
  top = 7.05,
  rear = -3.18,
  toe = 8.087;

function banister(f, p, x, y) {
  const r = pivot(p, x, 0, Math.PI / 2);
  for (const [h, d] of [
    [0.47, 0.071],
    [2.89, 0.141],
  ]) {
    rail(r, -toe, y + h, -rear, top + h, 0, d, d, iron);
    r.box(3.647, top + h - d / 2, 0, 0.94, d, d, iron);
  }
  const count = f.dist < 172 ? 24 : 8;
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const size = i % 4 ? 0.068 : 0.116;
    r.box(-toe + (toe - rear) * t, y + (top - y) * t - 0.156, 0, size, 3.11, size, iron);
  }
  r.box(-toe, y, 0.008, 0.182, 3.042, 0.179, iron);
}
function cheek(f, p, s) {
  const x = s < 0 ? 1.74 : 26.96,
    y = s < 0 ? 5.25 : 5.28;
  p.box(x, -0.59, 3.47, 3.76, y + 0.56, 7.95, grey);
  p.box(x, y - 0.19, 3.505, 3.815, 0.218, 8.064, edge);
  p.box(x, -0.59, -3.719, 3.76, 7.555, 6.54, grey);
  p.box(x, 6.865, -3.73, 3.876, 0.192, 6.653, light);
  const q = pivot(p, x, -2.119, (s * Math.PI) / 2);
  for (const z of [-1.831, 1.821]) {
    const a = pivot(q, 0, z, 0);
    for (const level of [0.232, 2.443]) a.box(0, top + level, 0.006, 3.37, 0.114, 0.123, iron);
    for (let i = -4; i <= 4; i++) a.box(i * 0.373, top, 0.006, 0.076, 2.5, 0.074, iron);
  }
  for (const h of [0.234, 2.412]) p.box(x, top + h, -0.375, 3.78, 0.123, 0.121, iron);
  for (let i = -5; i <= 5; i++) p.box(x + i * 0.347, top, -0.375, 0.065, 2.445, 0.069, iron);
  // Low opening in the outer face of each podium.
  glazing(f, p, x + 1.976 * s, 2.025, 2.414, 1.858, {
    z: -3.79,
    turn: (s * Math.PI) / 2,
    cols: 2,
    kind: 4,
    tint: edge,
  });
}
export function steps(f, p) {
  const low = (f.rise?.(mid, toe) ?? 0) + 0.378;
  f.walkLevel = (x, z) => {
    if (x < left || x > right || z > toe || z < -6.926) return;
    return z < rear ? top : low + ((top - low) * (toe - z)) / (toe - rear);
  };
  const n = 12,
    rise = (top - low) / n,
    run = (toe - rear) / n;
  const width = right - left;
  for (let i = 0; i < n; i++) {
    const z = toe - (i + 0.5) * run,
      h = low + rise * (i + 1);
    p.box(mid, -0.63, z, width, h + 0.541, run + 0.012, i % 3 ? base : 0xa29d95);
    p.box(mid, h - 0.149, z + 0.026, width + 0.065, 0.148, run + 0.067, light);
    p.box(mid, h - 0.202, z + run / 2 + 0.023, width, 0.061, 0.039, dark);
    if (f.fine)
      for (const a of [-2, -1, 0, 1, 2])
        p.box(mid + 4.07 * a + (i % 2 ? 1.2 : -1.2), h - 0.023, z, 0.038, 0.03, run + 0.03, base);
  }
  p.box(mid, -0.42, -5.073, width, 7.334, 3.841, base);
  p.box(mid, 6.888, -5.083, width + 0.185, 0.162, 3.918, light);
  for (const s of [-1, 1]) {
    cheek(f, p, s);
    banister(f, p, mid + s * 2.79, low);
  }
}
