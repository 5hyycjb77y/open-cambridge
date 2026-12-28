// Saint Mary of the Annunciation. The nave faces Norfolk Street
// from the east gable. Its copper frieze sits above both aisle roofs.
import { arched, archTrim, rail } from "../district-stonework.mjs";
import {
  gableLights,
  light,
  red,
  deep,
  shade,
  edge,
  stone,
  buff,
  granite,
  lead,
  copper,
} from "./annunciation-glass.mjs";
import { cross, norfolk, sideDoor } from "./annunciation-steps.mjs";
import { glazing } from "./glazing.mjs";
export const annunciation = {
  name: "Saint Mary of the Annunciation",
  bearing: 116.2419,
  frontWidth: 37.05,
  groundSection: true,
  kind: "brick",
  tone: red,
  roof: 0x4f504e,
  floors: 2,
  minH: 6.21,
  draw,
};
function foot(f, p, high = 6.26) {
  const x = f.w / 2;
  p.box(x, high - 0.4, 0.163, f.w + 0.28, 0.43, 0.51, stone);
  p.box(x, 0.16, 0.07, f.w + 0.14, 0.89, 0.32, granite);
}
function pier(p, x, h, w = 1.74) {
  p.box(x, -0.39, 0.61, w, h + 0.39, 1.38, edge);
  for (const a of [5.89, 16.43, h * 0.69, h - 2.19]) {
    if (a > h - 0.36) continue;
    p.box(x, a, 0.78, w + 0.24, 0.424, 1.73, stone);
    p.box(x, a + 0.428, 0.592, w + 0.09, 0.23, 1.37, buff);
  }
  p.box(x, h, 0.74, w + 0.29, 0.52, 1.86, stone);
}
function eaves(f, p) {
  // Raised clerestory panels remain separate from the aisle wall below.
  const { w, h } = f,
    x = w / 2;
  p.box(x, h - 0.82, 0.64, w + 0.3, 0.79, 1.63, lead);
  p.box(x, h - 0.42, 0.93, w + 0.54, 0.375, 2.08, copper);
  if (h > 9 || w < 34) return;
  p.box(x, 0.34, 0.261, w, h - 1.12, 0.65, 0x446b64);
  p.box(x, 0.13, 0.5, w, 0.34, 1.13, lead);
  const n = Math.round(w / 6.94);
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) * w) / n;
    arched(p, a, 1.1, 0.692, 2.79, 4.16, 0.58, 0x324a46, true);
    arched(p, a, 1.13, 0.724, 2.33, 3.38, 0.56, 0x5f8980, true);
    archTrim(p, a, 1.21, 0.819, 2.77, 4.13, 0.281, copper, true);
    if (i % 3 === 0) p.box((i * w) / n, 0.21, 0.64, 0.92, h - 0.91, 1.05, copper);
  }
}
function front(f, p) {
  const { w, h } = f;
  foot(f, p);
  norfolk(f, p);
  gableLights(f, p);
  for (const a of [0, w]) {
    pier(p, a + (a === 0 ? 0.74 : -0.74), h - 0.78, 1.58);
    rail(p, a, h, 18.23, 75.84, 0.28, 0.7, 1.38, copper);
    rail(p, a, h + 0.38, 18.23, 76.22, 0.24, 0.173, 1.45, buff);
  }
  p.box(18.23, 75.14, 0.29, 1.16, 1.83, 1.56, stone);
  cross(p, 18.23, 76.83, 0.35, 1.08, lead);
}
function triplet(f, p, x, y, three = false) {
  for (const s of [-1, 0, 1]) light(f, p, x + s * 2.78, y, 1.028, y + (s ? 4.43 : 5.21), 1.43, 0.284, false, three);
}
function chancel(f, p) {
  const x = f.w / 2;
  foot(f, p);
  if (f.w < 11) return;
  const n = Math.max(1, Math.floor(f.w / 11.73));
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) * f.w) / n;
    if (f.w > 40 || f.w < 30) {
      for (const s of [-1, 1]) light(f, p, a + s * 2.39, 11.3, 1.84, 17.32, 3.21, 0.25, false, false);
    } else light(f, p, a, 11.3, 2.41, 17.48, 3.82, 0.25);
    glazing(f, p, a, 2.19, 4.52, 3.1, { kind: 4, cols: 2, tint: lead });
  }
  p.box(x, f.h - 0.61, 0.49, f.w + 0.33, 0.64, 1.17, copper);
}
function nave(f, p) {
  const { w, h, bearing } = f,
    x = w / 2;
  const aisle = Math.abs(w - 44.73) < 0.14;
  foot(f, p);
  if (w < 9.3) return;
  if (w > 16.9 && w < 18.4) {
    // Transept window and sloping trim across the two flanking walls.
    light(f, p, x, 12.83, 5.2, 32.46, 8.25, 0.34, true);
    archTrim(p, x, 32.46, 0.27, 5.41, 8.55, 0.71, stone, true);
    p.box(x, 12.36, 0.42, 11.97, 0.53, 0.86, buff);
    for (const s of [-1, 1]) rail(p, x, 54.11, x + s * 24.7, 35.64, -0.65, 1.13, 2.65, copper);
  } else if ((w > 15 && w < 16.8) || w > 26) {
    const n = aisle ? 3 : w > 25 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) * w) / n;
      if (aisle && !i) triplet(f, p, a, 25.77);
      else {
        light(f, p, a, 14.39, 2.75, 27.31, 4.86, 0.24, true);
        archTrim(p, a, 27.31, 0.139, 2.93, 5.11, 0.51, edge, true);
      }
      glazing(f, p, a, 2.09, 3.57, 3.11, { cols: 2, tint: lead, kind: 4 });
      if (i) pier(p, (i * w) / n, 34.95, 2.12);
    }
  } else if (w > 12) {
    light(f, p, x, 14.35, 2.16, 26.42, 3.72, 0.257);
  }
  if (aisle || w > 28 || (bearing > 110 && bearing < 119)) p.box(x, h - 0.71, 0.44, w + 0.44, 0.69, 1.37, copper);
}
function draw(f, p) {
  const { w, h, bearing, base } = f,
    x = w / 2;
  if (f.front) front(f, p);
  else if (base) {
    if (base > 47 && h < 8.3) eaves(f, p);
    else if (base > 24 && base < 25 && Math.abs(w - 8) < 0.05) {
      light(f, p, x, 3.21, 2.61, 14.7, 4.39, 0.23, true);
      for (const side of [-1, 1]) rail(p, x, 25.28, x + side * 8.4, 10.91, -0.141, 0.67, 1.64, copper);
    } else if (w > 24 && base > 20) light(f, p, x, 5.72, 3.3, 19.51, 5.81, 0.26, true);
  } else if (bearing > 116 && bearing < 117 && Math.abs(w - 13.65) < 0.37) {
    sideDoor(f, p);
    triplet(f, p, x, 25.6);
    pier(p, f.left > f.right ? w - 0.96 : 0.96, 35.16, 1.83);
    rail(p, 0, f.left, x * 2, f.right, 0.92, 0.64, 1.96, copper);
  } else if (h > 48) {
    for (const y of [15.41, 32.44, 50.13]) p.box(x, y, 0.18, w, 0.36, 0.45, stone);
  } else if (h > 33) nave(f, p);
  else if (h > 20) chancel(f, p);
  else if (h > 18 && w < 6) {
    foot(f, p);
    light(f, p, x, 8.18, 1.161, 13.32, 2.16, 0.244, false, false);
    p.box(x, h - 0.46, 0.137, w + 0.19, 0.44, 0.51, copper);
  } else if (w > 9) {
    p.box(x, h - 0.42, 0.37, w + 0.18, 0.54, 1.17, buff);
    if (bearing > 117 && bearing < 121) {
      glazing(f, p, x, 0.69, 5.16, 8.52, { kind: 3, cols: 2, tint: lead });
      p.box(x, 0.062, 0.77, 6.37, 0.611, 1.77, granite);
      // The small white awning appears on the 2026 aerial. The
      // earlier laser data do not show an extension to grade.
      p.box(x, 10.91, 5.77, 10.74, 0.55, 11.74, 0xefeae0);
      for (const side of [-1, 1]) p.box(x + side * 4.98, 0, 11.17, 0.292, 10.97, 0.33, stone);
    } else for (const d of [-1, 1]) glazing(f, p, x + d * 2.44, 4.76, 3.89, 5.59, { cols: 2, tint: lead });
  }
}
