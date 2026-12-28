// The porch at 211 Columbia is the gap between two different front
// gables. Use the 7.92 ft span bounded by the two roof returns.
import { arcade } from "../shopfronts/arcade.mjs";
import { rail, stroke } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { glazing } from "./glazing.mjs";

const cream = 0xf3ecdc,
  pale = 0xfffaed,
  siding = 0xd8d0bb,
  shadow = 0x81786a,
  grey = 0x928b80,
  iron = 0x292625,
  dark = 0x51483a,
  gate = 0x231f1e,
  navy = 0x202f42,
  center = 3.96,
  half = 2.71;

function ironwork(f, p, level) {
  for (const s of [-1, 1]) {
    const a = center + s * (half - 0.14),
      mid = center + (s * (half - 0.12)) / 2;
    for (const y of [level + 0.18, level + 1.08, level + 3.52, level + 3.72])
      p.box(mid, y, 0.041, half - 0.12, 0.071, 0.084, iron);
    p.box(a, level, 0.043, 0.127, 3.85, 0.14, gate);
    p.box(center + s * 0.057, level, 0.043, 0.087, 3.79, 0.105, gate);
    if (f.dist < 181)
      for (let j = 1; j < 6; j++) {
        const x = center + (s * j * (half - 0.12)) / 6;
        p.box(x, level + 0.17, 0.04, 0.056, 3.44, 0.059, iron);
        if (f.fine && j < 5) {
          const start = x + s * 0.215;
          for (const side of [-1, 1]) {
            stroke(p, start, level + 2.54, start + 0.215 * side, level + 2, 0.095, 0.051, iron);
            stroke(p, start + 0.215 * side, level + 2, start, level + 1.46, 0.095, 0.051, iron);
          }
        }
      }
    const r = pivot(p, a, -0.2, Math.PI / 2);
    rail(r, 0, level + 2.92, 4.36, level + 5.31, 0, 0.13, 0.15, iron);
    r.box(5.95, level + 5.24, 0, 3.22, 0.142, 0.15, iron);
    for (const x of [0.28, 2.62, 4.64]) r.box(x, level + x * 0.494, 0, 0.105, 2.97, 0.112, iron);
  }
}
export function porch(f, p) {
  const a = center - half,
    b = center + half,
    top = 11.57,
    y = (f.rise?.(center, 2) ?? 0) + 0.365;
  const d = 8.25;
  f.recess = arcade(f, top, [
    [-Infinity, a, 0],
    [a, b, d],
    [b, Infinity, 0],
  ]);
  p.box(center, top - 0.113, -d / 2, 2 * half, 0.133, d + 0.03, shadow);
  p.box(center, y, -d + 0.039, 2 * half, top - y, 0.081, dark);
  for (const s of [-1, 1]) {
    const x = center + half * s;
    p.box(x + s * 0.07, -0.29, -d / 2, 0.181, top + 0.38, d + 0.091, 0xaa9f8b);
    if (f.fine)
      for (let j = 0; j < 23; j++) p.box(x - s * 0.026, 1.82 + j * 0.41, -d / 2, 0.041, 0.052, d - 0.071, shadow);
    p.box(x + s * 0.142, 1.55, 0.105, 0.309, 9.08, 0.217, cream);
    p.box(x + s * 0.19, 1.27, 0.18, 0.451, 0.353, 0.414, pale);
    p.box(x + s * 0.344, -0.29, 0.038, 0.738, 3.53, 0.266, grey);
    p.form(
      [
        [x, 10.42],
        [center, 11.51],
        [center, 11.7],
        [x, 11.7],
      ],
      0.026,
      siding,
    );
    rail(p, x + s * 0.12, 10.45, center, 11.63, 0.14, 0.38, 0.211, cream);
    stroke(p, x + s * 0.04, 10.28, center, 11.418, 0.224, 0.114, shadow);
    rail(p, x + s * 0.37, 3.32, x + s * 0.82, 2.41, 0.19, 0.239, 0.396, cream);
    p.box(x + s * 0.682, 2.44, 0.093, 0.727, 1.12, 0.297, siding);
    p.box(x + s * 0.6, 2.42, 0.24, 0.689, 0.131, 0.32, cream);
  }
  p.box(center, 3.87, -6.26, 2 * half, 0.221, 4.02, grey);
  for (const s of [-1, 1])
    glazing(f, p, center + s * 1.09, 4.08, 1.96, 6.78, { z: -d + 0.172, kind: 3, tint: dark, transom: 1.28 });
  p.box(center, y - 0.82, 0.06, 2 * half + 0.24, 1.25, 3.76, grey);
  for (let i = 0; i < 8; i++) {
    const width = i < 2 ? 6.22 - i * 0.38 : 5.42,
      z = i < 2 ? 1.51 - i * 0.897 : -0.467 - (i - 2) * 0.698;
    const t = y + ((4.06 - y) * (i + 1)) / 8;
    p.box(center, y - 0.213, z, width, t - y + 0.204, i < 2 ? 0.902 : 1.03, grey);
    p.box(center, t - 0.093, z + 0.037, width + 0.114, 0.128, i < 2 ? 1.102 : 1.12, 0x6a6259);
  }
  ironwork(f, p, y + 0.955);
  for (const [t, h, d, tint] of [
    [11.84, 0.188, 0.91, shadow],
    [12.02, 0.381, 1.19, cream],
    [12.43, 0.148, 1.36, pale],
    [12.58, 0.166, 1.22, grey],
  ])
    p.box(center, t, 0.31, 8.65, h, d, tint);
  p.box(center, 12.68, 0.041, 7.32, 0.399, 0.689, siding);
  p.box(center, 12.86, 0.115, 0.402, 4.166, 0.351, pale);
  p.box(center, 15.49, 0.128, 2.876, 0.412, 0.372, pale);
  p.box(b + 0.668, 4.64, 0.158, 0.56, 0.447, 0.198, iron);
  if (f.dist < 125)
    for (let i = 0; i < 3; i++) p.sign(b + 0.158, 6.732 - i * 0.43, 0.256, 0.304, 0.421, "211"[i], null, navy);
}
export function board(f, p) {
  p.box(19.768, 6.362, 0.167, 3.884, 3.274, 0.391, 0xa0927e);
  p.box(19.768, 6.525, 0.381, 3.643, 2.908, 0.134, navy);
  p.sign(19.768, 8.819, 0.521, 3.591, 0.56, "KINGDOM", 0x2b4c75, pale);
  p.sign(19.768, 8.399, 0.521, 3.369, 0.357, "EMPOWERMENT", null, pale);
  p.sign(19.768, 7.954, 0.521, 2.416, 0.363, "CENTER", null, pale);
  if (f.fine)
    for (const [i, w] of [2.3, 2.7, 2.02, 2.61].entries())
      p.box(19.768, 7.51 - i * 0.222, 0.472, w, 0.049, 0.052, grey);
}
