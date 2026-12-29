// Nicholas Athletic Center, looking from the baseball diamond. The
// survey closes off the projecting eave. Move the wall, lights and door
// line together behind the folded brackets, leaving the bay above
// the entry in front of them.
import { wallSections } from "../shopfronts/arcade.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { disk, rail } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";

const steel = 0x8d8f8a,
  shade = 0x554e49,
  grout = 0xb19b85,
  light = 0xe2ded4,
  lintel = 0xd2c4b0,
  frame = 0xc7c7ba,
  ink = 0x454746;

const line = 8.4,
  head = 10.18,
  corner = 211.8,
  entry = 224.6;

function scoreboard(f, p) {
  const navy = 0x193d64,
    black = 0x121b27,
    ochre = 0xc0a36a;
  p.box(176.25, 11.38, 0.54, 18.1, 9.25, 0.99, ochre);
  p.box(176.25, 11.69, 1.05, 17.77, 8.76, 0.08, navy);
  p.box(176.25, 17.23, 1.13, 6.72, 3.1, 0.12, black);
  if (f.dist > 304) return;
  for (const x of [169.16, 172.57, 176.15, 179.67, 183.05]) p.box(x, 12.05, 1.14, 2.52, 2.59, 0.1, 0x172c43);
  // Leave the score and inning unlit.
  for (const [x, word] of [
    [169.82, "KNIGHTS"],
    [182.52, "GUEST"],
  ])
    p.sign(x, 18.76, 1.23, 4.53, 1.37, word, null, light);
  p.sign(176.25, 15.03, 1.214, 15.74, 1.47, "BALL   STRIKE   INNING   OUT", null, light);
}

function brackets(f, p) {
  const soffit = 21.48;
  p.box(f.w / 2, soffit, -line / 2, f.w + 0.24, 0.29, line + 0.35, shade);
  p.box(f.w / 2, soffit, 0.02, f.w + 0.51, 1.74, 0.54, 0x806d64);
  p.box(f.w / 2, 23.18, 0.21, f.w + 0.74, 0.58, 0.89, frame);
  p.box(f.w / 2, 21.42, 0.11, f.w + 0.65, 0.23, 0.74, ink);
  if (f.dist > 375) return;
  const fine = f.fine && f.dist < 146;
  for (let i = 0; i < 10; i++) {
    const x = 15.72 + i * 24.514;
    p.box(x, 21.15, 0.16, 0.82, 2.22, 0.82, steel);
    if (i === 9) continue;
    const level = f.rise?.(x, -line) ?? 0;
    p.box(x, level, -line + 0.21, 0.34, 21.46 - level, 0.51, steel);
    // The pairs of diagonal braces run *back* from the roof edge.
    const side = pivot(p, x, 0, Math.PI / 2);
    for (const offset of fine ? [-0.37, 0.37] : [0])
      rail(side, 0.07, 21.42, line - 0.36, 12.08, offset, 0.32, 0.26, steel);
    p.box(x, 21.09, -line / 2, 1.03, 0.46, line, steel);
    if (fine) {
      p.box(x, 11.87, -line + 0.43, 1.17, 0.22, 0.99, steel);
      p.box(x + 12.25, 21.11, -2.48, 1.53, 0.36, 1.13, light);
    }
  }
}

function service(f, p) {
  const q = pivot(p, 0, -line, 0);
  for (const h of [3.82, 7.94, 11.66]) {
    for (const [a, b] of [
      [0, 115.44],
      [124.13, corner],
    ])
      q.box((a + b) / 2, h, 0.08, b - a, 0.12, 0.22, grout);
  }
  for (const [a, b] of [
    [0, 115.44],
    [124.13, corner],
  ]) {
    q.box((a + b) / 2, 12.41, 0.236, b - a, 0.61, 0.69, lintel);
    q.box((a + b) / 2, 12.3, 0.134, b - a, 0.16, 0.43, shade);
  }
  for (const start of [16.9, 41.15, 65.5, 89.85, 139.72, 188.81])
    glazing(f, q, start + 11.52, 13.42, 22.97, 5.68, { z: 0.27, cols: 4, kind: 4, tint: frame, bar: 0.224 });
  for (const [x, w, vent] of [
    [29.5, 6, false],
    [50.18, 8.98, true],
    [83.9, 9.81, true],
    [102.86, 6.08, false],
    [152.44, 7.91, false],
    [201.2, 7.78, false],
  ]) {
    const floor = (f.rise?.(x, -line) ?? 0) + 0.28,
      h = Math.max(6.56, 9.22 - floor);
    q.box(x, floor, 0.23, w + 0.36, h + 0.26, 0.43, lintel);
    for (const s of [-1, 1]) {
      const mid = x + s * (w + 0.08) * 0.25;
      q.box(mid, floor, 0.48, w / 2 - 0.11, h, 0.22, vent ? 0x9e9990 : light);
      if (!vent && f.fine) q.box(mid - s * w * 0.163, floor + 2.67, 0.67, 0.12, 0.48, 0.27, ink);
      if (vent && f.fine)
        for (let y = floor + 0.45; y < floor + h - 0.28; y += 0.475)
          q.box(mid, y, 0.61, w / 2 - 0.41, 0.081, 0.12, steel);
    }
    if (!vent && w > 7) q.box(x, floor, 0.62, 0.41, h, 0.22, grout);
  }
  // Deep landing at the interrupted clerestory and the round-light door beside it.
  for (const x of [115.49, 124.08]) q.box(x, 7.84, -2.84, 0.18, 11.78, 5.84, 0xb8ab97);
  for (const y of [7.76, 19.44]) q.box(119.79, y, -2.85, 8.74, 0.21, 5.92, steel);
  q.box(119.79, 8.06, -5.61, 8.56, 11.34, 0.18, shade);
  const sill = (f.rise?.(135.22, -line) ?? 0) + 0.39;
  q.box(135.22, sill, 0.21, 8.38, 9.12 - sill, 0.36, shade);
  q.box(135.22, sill, 0.43, 5.72, 8.02 - sill, 0.15, light);
  disk(q, 135.22, 5.31, 0.543, 0.62, ink, 16);
  if (f.dist > 300) return;
  for (const x of [60.28, 97.96, 162.56, 211.08]) {
    q.box(x, 6.41, 0.46, 1.51, 1.65, 0.84, steel);
    q.box(x, 6.31, 0.53, 1.33, 0.25, 0.78, light);
  }
  for (const x of [70.12, 166.77, 185.61]) q.box(x, 7.53, 0.18, 3.41, 1.46, 0.29, steel);
}

function fieldLobby(f, p) {
  const w = f.w - corner,
    m = (f.w + corner) / 2;
  p.box(m, head - 0.18, -line / 2, w + 0.63, 0.87, line + 0.88, steel);
  p.box(m, head + 0.64, 0.21, w + 0.38, 0.34, 0.76, frame);
  glazing(f, p, m, head + 1.1, w - 0.51, 9.63, { z: 0.247, cols: 6, rows: 3, kind: 5, tint: frame, bar: 0.26 });
  const side = pivot(p, corner, 0, -Math.PI / 2);
  glazing(f, side, -line / 2, head + 1.07, line - 0.21, 9.71, {
    z: 0.28,
    cols: 2,
    rows: 3,
    kind: 5,
    tint: frame,
    bar: 0.28,
  });
  for (const x of [corner + 0.2, f.w - 0.29]) p.box(x, head, 0.21, 0.48, 11.91, 0.69, light);
  const column = f.w - 3.91;
  const ground = f.rise?.(column, -1.96) ?? 0;
  p.column(column, ground, -1.96, 1.96, head - ground, light);
  p.box((entry + f.w) / 2, head - 0.18, -line - 1.6, f.w - entry, 0.54, 3.37, grout);
  p.box(
    entry,
    (f.rise?.(entry, -line) ?? 0) - 0.2,
    -line - 1.63,
    0.29,
    head - (f.rise?.(entry, -line) ?? 0) + 0.36,
    3.4,
    lintel,
  );
  const threshold = (f.rise?.(235.22, -11.44) ?? 0) + 0.39;
  const top = Math.max(9.38, threshold + 6.56);
  glazing(f, p, 235.22, threshold, 14.39, top - threshold, {
    z: -11.24,
    cols: 4,
    kind: 3,
    tint: light,
    bar: 0.28,
    transom: 1.39,
  });
  if (f.dist < 193) {
    for (const x of [234.78, 235.66]) p.box(x, threshold + 2.09, -10.88, 0.14, 2.1, 0.29, frame);
    for (const x of [216.13, 217.34]) p.box(x, 4.81, -8.19, 1.03, 2.13, 0.22, ink);
  }
}

export function field(f, p) {
  f.recess = wallSections(f, [
    [-Infinity, corner, 21.54, Infinity, 0],
    [-Infinity, 115.44, -Infinity, 21.54, line],
    [115.44, 124.13, -Infinity, 7.87, line],
    [115.44, 124.13, 7.87, 19.48, line + 5.84],
    [115.44, 124.13, 19.48, 21.54, line],
    [124.13, corner, -Infinity, 21.54, line],
    [corner, Infinity, head, Infinity, 0],
    [corner, entry, -Infinity, head, line],
    [entry, Infinity, -Infinity, head, 11.64],
  ]);
  // Footpaths 226 and 230 stop at the surveyed eave. Continue the
  // concrete under the glass lobby to the door, following the grade.
  p.apron(
    [
      [0, 0.74],
      [0, -line],
      [entry, -line],
      [entry, -11.64],
      [f.w + 0.91, -11.64],
      [f.w + 0.91, 0.74],
    ],
    0xc5bfb3,
  );
  brackets(f, p);
  service(f, p);
  scoreboard(f, pivot(p, 0, -line, 0));
  fieldLobby(f, p);
}
