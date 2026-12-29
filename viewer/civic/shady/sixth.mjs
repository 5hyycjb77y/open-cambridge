// Shady Hill VI, facing the brick court. The stairs on the far side
// reach the upper classrooms, a different level from the main entrance.
import { glazing } from "../glazing.mjs";
import { sectionShell } from "../survey-section.mjs";
import { backSteps, court, deckHeight } from "./sixth-court.mjs";
import fitted from "./sixth-roof.json" with { type: "json" };

const shingles = 0xa19e93,
  metal = 0x5b594f,
  trim = 0xccc8ba,
  board = 0xbab5a8,
  frame = 0x3e3c35;
export const sixth = {
  name: "Shady Hill School · Grade VI",
  kind: "shingle",
  tone: shingles,
  roof: 0x515354,
  bearing: 166.7749,
  frontWidth: 16.7063,
  floors: 2,
  minH: 2.52,
  groundSection: true,
  peak: 27.869,
  surveyBase: 5.767,
  terrace: true,
  brickAxis: [0.9735, 0.2288],
  displayShape: (shape, size) =>
    sectionShell(
      shape,
      size,
      fitted,
      [32, 62],
      [
        [0, -16.435, -25.961, 26.506],
        [4, 33.09, -35.585, 21.106],
        [8, 0, 0, 9.771],
        [15, 46.87, -12.05, 15.03],
        [23, 0, -53.33, 13.17],
        [27, -30.47, -49.16, 15.03],
      ],
    ),
  shapeNote:
    "The illustration follows 2021 laser sections across the hip roof, raised strip of windows and two projections above the entrances. The City shell remains in Geometry.",
  draw,
};

function panel(f, p, x, y, w, h, cols = 1, kind = 5) {
  glazing(f, p, x, y, w, h, { z: 0.332, bar: 0.178, cols, tint: frame, kind });
}
function lip(f, p, depth = 1.86) {
  const { w, h } = f;
  p.box(w / 2, h - 0.595, 0.181, w + depth, 0.316, depth, trim);
  p.box(w / 2, h - 0.38, 0.232, w + depth + 0.047, 0.411, depth + 0.167, metal);
  if (f.base || w < 9 || f.dist > 140) return;
  const n = Math.floor(w / 3.83);
  for (let i = 0; i < n; i++) p.box(((i + 0.5) * w) / n, h - 0.881, 0.47, 0.119, 0.32, depth * 0.72, metal);
}
function monitor(f, p) {
  // The long monitor lights the rooms at its ends. Each short one
  // above an entrance has three or four square lights.
  const { base, w, h, bearing: a } = f;
  f.kind = "stucco";
  f.tone = board;
  if (w < 9 || h < 2.44) return;
  if (w > 40) {
    for (const x of [4.019, w - 4.019]) panel(f, p, x, 0.535, 6.33, 2.48, 2, 4);
    if (f.dist < 264) {
      p.box(w / 2, 1, 0.16, 4.79, 2.112, 0.157, metal);
      for (let j = 0; j < 8; j++) p.box(w / 2, 1.112 + j * 0.252, 0.277, 4.66, 0.079, 0.113, shingles);
      for (let i = 1; i < 9; i++) p.box(w / 2 - 16 + i * 3.2, 0, 0.122, 0.048, h - 0.42, 0.102, shingles);
    }
  } else if (base < 22 && w > 13 && (Math.abs(a - 166.77) < 2 || Math.abs(a - 346.77) < 2)) {
    const n = w < 15 ? 3 : 4,
      d = (w - 1.53) / n;
    for (let i = 0; i < n; i++) panel(f, p, 0.765 + d * (i + 0.5), 0.463, d - 0.492, h - 1.22, 1, 4);
  }
  if (w > 13 || base > 23) lip(f, p, 1.86);
}

function surround(f, p) {
  const { w, h } = f,
    upper = h - 7.025;
  p.box(w / 2, upper, 0.076, w - 0.212, 6.49, 0.183, board);
  p.box(w / 2, upper - 0.354, 0.16, w, 0.252, 0.498, trim);
  for (const x of [0.134, w - 0.134]) p.box(x, 0.1, 0.134, 0.255, h - 0.419, 0.294, shingles);
}
function banks(f, p, x, y) {
  let start = x - 12.29;
  for (const width of [3.14, 8.51, 8.51, 3.14]) {
    panel(f, p, start + width / 2, y, width, 5.02, width > 6 ? 2 : 1);
    start += width + 0.411;
  }
}
function bay(f, p) {
  const { w, h, bearing: a } = f;
  const isLeft = w > 30.4;
  const x = w / 2;
  surround(f, p);
  banks(f, p, x, 11.725);
  if (a < 200) {
    // The classroom walks step down into wells either side of the plaza.
    // Keep the frames visible where Walk smooths that break in grade.
    const floor = (f.rise?.(x, 1) ?? 0) + 0.386;
    const mid = x + (isLeft ? 3.247 : -3.247);
    const wide = 9.09,
      flank = 3.49;
    for (const d of [-1, 0, 1]) {
      const a = mid + d * (wide / 2 + flank / 2 + 0.427);
      glazing(f, p, a, floor, d ? flank : wide, 8.64 - floor, {
        z: 0.344,
        tint: frame,
        kind: (d === -1 && !isLeft) || (d === 1 && isLeft) ? 3 : 5,
        transom: 1.23,
      });
    }
    for (const a of [mid - 9.87, mid + 9.87]) {
      p.box(a, 7.45, 0.257, 0.44, 1.312, 0.489, metal);
      p.box(a, 7.63, 0.478, 0.42, 0.454, 0.083, 0xf7e2ae);
    }
    if (f.fine) for (let j = 1; j < 4; j++) p.box(x, 8.94 + j * 0.49, 0.106, w - 0.4, 0.047, 0.149, 0x7e786e);
  } else {
    p.box(x, 0.14, 0.115, w - 0.09, 3.411, 0.255, 0xaca695);
    for (const a of [6.73, 15.1, 23.38]) panel(f, p, a, 5.07, 7.485, 1.742, 2, 4);
  }
  lip(f, p, 2.31);
}
function end(f, p) {
  const { w, h } = f;
  surround(f, p);
  p.box(w / 2, 0.04, 0.105, w - 0.12, 3.35, 0.238, 0xada592);
  for (const a of [4.14, w - 4.14]) panel(f, p, a, 11.76, 5.33, 5.24, 2);
  for (const x of [w / 2 - 8.265, w / 2, w / 2 + 8.265]) panel(f, p, x, 5.29, 7.32, 1.827, 2, 4);
  for (let i = -4; i <= 4; i++) p.box(w / 2 + i * 2.52, 11.52, 0.175, 0.084, 5.995, 0.153, metal);
  for (const x of [1.914, w - 1.914]) p.column(x, 0.01, 0.467, 0.339, h - 0.65, metal);
  lip(f, p, 2.27);
}

function entrance(f, p) {
  const { w, h } = f,
    x = w / 2,
    y = (f.rise?.(x, 1) ?? 0) + 0.407;
  p.box(x, y - 0.278, 0.123, w - 0.174, h - y - 0.078, 0.366, frame);
  p.box(x, y - 0.216, 0.387, 4.593, 0.24, 0.75, 0xaba79c);
  for (let i = -2; i <= 2; i++) {
    const u = x + i * 3.161;
    panel(f, p, u, y + 0.275, 2.89, 7.44, 1, i === 0 ? 3 : 5);
    panel(f, p, u, y + 8.029, 2.89, Math.max(0.588, h - y - 8.885), 1, 4);
  }
  p.box(x - 1.014, y + 2.59, 0.587, 0.112, 1.872, 0.172, trim);
  for (const a of [0.17, w - 0.17]) p.box(a, y, 0.165, 0.45, h - y, 0.755, trim);
  lip(f, p, 3.82);
  court(f, p, y);
  backSteps(f, p);
}

function draw(f, p) {
  const { base, w, h, bearing: a } = f;
  if (base) return monitor(f, p);
  if (f.front) return entrance(f, p);
  if (w > 34) return end(f, p);
  if (w > 28) return bay(f, p);
  if (w > 15) {
    const level = deckHeight(f);
    for (const u of [3.11, 8.351, 13.59])
      panel(f, p, u, level + 0.28, 4.717, h - level - 0.817, 1, u === 8.351 ? 3 : 4);
    lip(f, p, 1.967);
  } else if (w > 8) {
    const y = (f.rise?.(w / 2, 0.52) ?? 0) + 0.583;
    for (const t of [0.248, 0.753]) panel(f, p, w * t, y, 5.351, h - y - 0.985, 1, 4);
  } else p.box(w / 2, 0.126, 0.1, w - 0.22, h - 0.4, 0.247, shingles);
}
