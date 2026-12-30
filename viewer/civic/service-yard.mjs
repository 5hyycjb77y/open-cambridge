// Irregular patches of climbing plants. Each axis follows an observed
// height along one wall. The smaller shoots and individual leaves are
// illustrative. Keep the growth below the measured coping.
import { rail } from "../district-stonework.mjs";

const summer = [0x35461e, 0x657633, 0x445c26, 0x526c31, 0x657a3a, 0x415a20];
function leaf(face, x, y, z, size, i) {
  const side = (i % 2 ? 1 : -1) * size;
  face(
    [
      [x - side * 0.51, y + 0.27 * size],
      [x - side * 0.19, y + 0.79 * size, 0.05],
      [x + side * 0.53, y + 0.58 * size],
      [x + side * 0.8, y + 0.085 * size, 0.073],
      [x + side * 0.42, y - 0.608 * size],
      [x - side * 0.39, y - 0.31 * size, 0.067],
    ],
    z,
    summer[i % 6],
  );
}
export function climbers(f, p, profile) {
  if (f.dist > 370) return;
  // At Walden the soil lies below the building datum. A wall polygon
  // there would grow a separate brick foundation beneath each leaf.
  const face = p.object ?? p.form;
  for (const [j, [x, span, top]] of profile.entries()) {
    const floor = (f.rise?.(x, 0.46) ?? 0) + 0.267;
    const count = f.fine ? 12 : f.dist < 172 ? 7 : 4;
    const reach = (2 * span) / count;
    for (let i = 0; i < count; i++) {
      const at = (2 * i + 1 - count) / count;
      const l = x + at * span,
        k = 19 * j + i;
      const root = l - 0.266 * span * at + 0.227 * Math.sin(k * 7.38);
      const high = floor + (top - floor) * (0.92 - 0.352 * at * at + 0.08 * Math.sin(4.19 * k));
      const d = 0.188 + 0.086 * Math.cos(2.467 * k) + 0.12 * (j % 3);
      const middle = (floor + high) / 2;
      const lean = 0.296 * Math.cos(3.189 * k);
      face(
        [
          [root - reach * 0.68, floor],
          [l + lean - reach * 0.82, middle, 0.09],
          [l - reach * 0.62, high - 0.348],
          [l, high, 0.14],
          [l + reach * 0.64, high - 0.416],
          [l + lean + reach * 0.63, middle, 0.15],
          [root + reach * 0.72, floor + 0.139],
        ],
        d,
        summer[(i + j * 5) % 6],
      );
      if (f.dist >= 175) continue;
      if (f.fine) rail(p, root, floor, l + lean, high - 0.42, d + 0.15, 0.034, 0.036, 0x59492d);
      const n = f.fine ? Math.ceil((high - floor) * 1.86) : 5;
      for (let r = 0; r < n; r++) {
        const t = (r + 0.593 + 0.266 * Math.sin(5.19 * r + 3.67 * k)) / n;
        const a = root + t * (l - root) + lean * Math.sin(Math.PI * t) + 0.248 * Math.cos(7.217 * r + k);
        const b = floor + t * (high - floor) + 0.049 * Math.cos(2.13 * i);
        leaf(
          face,
          a,
          b,
          d + 0.192 + 0.12 * Math.sin(2 * r + k),
          0.318 + 0.114 * Math.cos(3.75 * r + 3.4 * k),
          k + 17 * r,
        );
      }
    }
  }
}
