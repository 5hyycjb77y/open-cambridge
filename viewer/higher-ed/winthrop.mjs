// The darker dressings, flecked wall and graphite sash are common to
// the road and gable ends. Use the same axes for the back-to-back ranges
// of dormers so their unequal spacing follows the roof model.
import { archTrim, arched, disk, rail } from "../district-stonework.mjs";
import { pair, centres } from "../district-harvard-stone.mjs";
import { site } from "./site.mjs";
import { corner, panel } from "./panels.mjs";
import { slateRoof } from "./roof.mjs";

const brownstone = 0x65443b, shadow = 0x472f29, weathered = 0x745449, sill = 0x8c7565;
const base = 0x776861, grit = 0xaa9885, brass = 0xcdab68, copper = 0x7ca29b;
const sash = 0x241f1e, oak = 0xa36436, recess = 0x392c27, stone = 0xa3988f;
const accents = [0x928576, 0x7e7870, 0x948882, 0xb5a793, 0xac8462, 0x827468, 0xa78d76, 0xbbae98];
const streetDormers = [10.89, 31.24, 47.29, 67.66, 83.4, 103.85, 119.93, 140.39];
const entrances = [21.07, 57.48, 93.62, 130.16];
const courtDormers = [9.46, 34.41, 44.49, 70.72, 80.79, 107.13, 117.21, 142.41];

export const studies = {
  16774: site(16774, "Winthrop Hall", "stone", stone, 0x53565b, 3, 198.85, 152.16,
    { minW: 125, seams: true }),
};

// Localized runs of split face stone. Vary the length and sometimes
// split a course, leaving much of Walk's jointed stone in view.
function blocks(f, p, w, seed, end = false) {
  if (f.dist > (f.mobile ? 127 : 257)) return;
  const rand = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  for (let i = 1; i < (end ? 31 : 22); i++) {
    const inset = Math.max(0, (i + 1) * 1.65 - 37.84) * 1.09;
    let x = inset + 0.06;
    while (x < w - inset - 0.77) {
      const size = Math.min(w - x - inset - 0.06, 1.31 + rand() * 2.37);
      const split = rand() < 0.59;
      for (let j = 0; j < (split ? 2 : 1); j++) {
        const y = i * 1.65 + 0.04 + j * 0.81, h = split ? 0.74 : 1.56;
        const a = rand(), color = accents[Math.floor(rand() * accents.length)];
        if (a > (f.mobile ? 0.35 : 0.49)) continue;
        p.form([[x, y], [x + size - 0.11, y + 0.03], [x + size - 0.068, y + h * 0.86],
          [x + size - 0.23, y + h], [x + 0.01, y + h - 0.031]], 0.054, color);
      }
      x += size;
    }
  }
}

function windowBay(f, p, x, y, count, w = 2.89, h = 5.78) {
  const pitch = w + 0.72, span = pitch * count + 0.54;
  // A deep outer jamb, a dark reveal and one slim stone mullion between lights.
  p.box(x, y - 0.4, 0.123, span, h + 1.17, 0.33, brownstone);
  if (f.dist < 378) {
    p.box(x, y + h + 0.12, 0.248, span + 0.14, 0.66, 0.34, weathered);
    p.box(x, y - 0.48, 0.255, span + 0.23, 0.43, 0.56, sill);
  }
  for (const a of centres(count, x, pitch)) {
    if (f.dist < 340) panel(p, a, y - 0.24, 0.317, w + 0.37, h + 0.42, sash);
    p.glass(a, y, 0.363, w, h, 0);
    if (f.dist > 271) continue;
    panel(p, a, y + h / 2 - 0.116, 0.43, w + 0.12, 0.23, sash);
    if (!f.fine) continue;
    for (const s of pair) {
      panel(p, a + s * w / 6, y, 0.415, 0.068, h, sash);
      panel(p, a, y + h * (0.5 + s * 0.25), 0.41, w, 0.076, sash);
      p.box(a + s * (w / 2 + 0.278), y - 0.19, 0.32, 0.155, h + 0.36, 0.23, shadow);
    }
  }
  if (count === 2 && f.dist < 295) p.box(x, y - 0.21, 0.43, 0.43, h + 0.44, 0.37, weathered);
}

function entry(f, p, x) {
  const floor = 1.19, spring = 8.52;
  const ground = p.rise?.(x, 2.57) ?? 0;
  const n = Math.max(2, Math.round((floor - ground) / 0.54));
  for (let i = 0; i < n; i++) {
    const d = 1.67 + i * 1.01;
    const y = floor - i * (floor - ground) / n;
    p.box(x, ground - 0.53, d / 2, 6.16, y - ground + 0.53, d, i === 0 ? grit : sill);
    if (f.fine) p.box(x, y - 0.15, d, 6.27, 0.15, 0.18, stone);
  }
  p.box(x, floor, 0.14, 6.14, 10.96, 0.34, brownstone);
  for (const sign of pair) {
    p.box(x + sign * 3.12, floor, 0.31, 0.28, 11.04, 0.61, weathered);
    p.box(x + sign * 2.51, floor, 0.28, 0.3, spring - floor, 0.65, shadow);
  }
  p.box(x, 12.09, 0.41, 6.67, 0.32, 0.81, sill);
  arched(p, x, spring, 0.38, 2.16, 2.52, floor, recess, true);
  archTrim(p, x, spring, 0.54, 2.11, 2.43, 0.35, shadow, true);
  archTrim(p, x, spring, 0.57, 1.88, 2.17, 0.23, oak, true);
  p.box(x, floor, 0.41, 3.91, spring - floor - 0.28, 0.15, oak);
  p.box(x, spring - 0.29, 0.48, 4.02, 0.25, 0.24, sash);
  if (f.dist > 255) return;
  for (const s of pair) {
    for (const [a, h] of [[0.47, 1.96], [1.16, 1.62]])
      panel(p, x + s * a, spring - 0.11, 0.492, 0.108, h, oak);
    const u = x + s * 0.98;
    panel(p, u, floor + 0.27, 0.51, 1.41, 6.22, 0x84512d);
    for (const a of centres(4, u, 0.32))
      panel(p, a, floor + 0.37, 0.53, 0.29, 6.02, oak);
    p.box(x + s * 0.29, 4.05, 0.61, 0.097, 1.02, 0.19, brass);
    disk(p, x + s * 2.23, 11.38, 0.48, 0.39, shadow, 8);
    disk(p, x + s * 2.23, 11.38, 0.51, 0.29, weathered, 8);
  }
  p.box(x, floor, 0.53, 0.088, spring - floor - 0.38, 0.19, recess);
  p.box(x + 4.13, 5.24, 0.24, 1.33, 1.75, 0.26, 0x265151);
  p.box(x - 3.49, 6.04, 0.41, 0.26, 1.61, 0.42, shadow);
}

function edges(f, p, w, gable, front) {
  p.box(w / 2, -1.75, 0.098, w + 0.19, 3.39, 0.41, base);
  let left = -0.19;
  for (const x of [...(front ? entrances : []), w + 3.42]) {
    const right = x - 3.23;
    p.box((left + right) / 2, 1.51, 0.29, right - left, 0.24, 0.49, grit);
    left = x + 3.23;
  }
  if (f.dist < 340) for (let j = 0; j < 26; j++) {
    const size = j % 2 === 0 ? 2.07 : 1.25;
    const y = j * 1.33 + 1.78;
    for (const a of [size / 2, w - size / 2])
      p.box(a, y, 0.094, size + 0.18, 1.275, 0.22, j % 2 === 0 ? brownstone : shadow);
  }
  if (gable) return;
  p.box(w / 2, 35.45, 0.23, w + 0.44, 0.36, 0.83, shadow);
  p.box(w / 2, 35.76, 0.21, w + 0.33, 0.79, 0.65, brownstone);
  p.box(w / 2, 36.45, 0.41, w + 0.34, 0.29, 0.97, sill);
  if (f.fine) for (const a of centres(63, w / 2, w / 63)) {
    p.box(a, 35.74, 0.62, 0.42, 0.61, 0.37, shadow);
    p.box(a, 35.94, 0.76, 0.34, 0.36, 0.19, weathered);
  }
  p.box(w / 2, 37.65, 0.31, w + 0.28, 0.32, 0.84, 0x81796c);
  p.box(w / 2, 37.82, 0.68, w + 0.34, 0.21, 0.28, copper);
}

function dormer(f, p, x, end) {
  const peak = end ? 46.95 : 46.08;
  const width = end ? 10.32 : 8.52, r = width / 2;
  const low = 37.75, high = end ? 42.53 : 42.37;
  p.box(x, low, -0.34, width, high - low, 0.87, grit);
  p.form([[x - r, high - 0.04], [x + r, high - 0.04], [x, peak]], 0.119, grit);
  const spacing = (width - 1.14) / 3, w = spacing - 0.58;
  p.box(x, low + 0.19, 0.132, width + 0.048, high - low - 0.28, 0.27, brownstone);
  for (const a of centres(3, x, spacing)) {
    p.glass(a, low + 0.47, 0.32, w, high - low - 1, 0);
    if (f.dist < 270) panel(p, a, 40.13, 0.384, w + 0.15, 0.15, sash);
    if (f.fine) for (const s of pair)
      panel(p, a + s * w * 0.51, low + 0.41, 0.374, 0.105, high - low - 0.87, sash);
  }
  p.box(x, low - 0.22, 0.38, width + 0.26, 0.53, 0.62, sill);
  p.box(x, high - 0.51, 0.252, width, 0.47, 0.41, weathered);
  for (const s of pair) {
    const shoulder = x + s * (r - 0.21);
    p.box(shoulder, low + 0.11, 0.25, 0.54, high - low + 0.24, 0.61, brownstone);
    p.box(shoulder, high - 0.13, 0.22, 0.89, 0.56, 0.84, weathered);
    rail(p, shoulder, high + 0.14, x, peak, 0.22, 0.46, 0.67, shadow);
    if (f.fine) rail(p, shoulder, high + 0.25, x, peak + 0.19, 0.26, 0.14, 0.87, sill);
  }
  for (let j = 0; j < 3; j++)
    panel(p, x, high + 0.61 + j * 0.79, 0.18, (0.7 - 0.21 * j) * width, 0.048, sill);
  p.column(x, peak - 0.14, 0.21, 0.53, 0.46, brownstone);
  p.column(x, peak + 0.27, 0.21, 0.74, 0.49, shadow);
}

function gable(f, p, east) {
  const w = 34.01, mid = east ? 17.13 : w - 17.13;
  blocks(f, p, w, east ? 28 : 71, true);
  edges(f, p, w, true);
  if (f.dist < 340) {
    const cx = east ? 10.83 : 23.23;
    for (let j = 0; j < 9; j++) {
      for (const s of pair) {
        if ((east ? s : -s) > 0 && j < 4) continue;
        const width = j % 2 ? 0.93 : 1.38;
        p.box(cx + s * ((east ? 2.47 : 2.86) - width / 2), 45.51 + 1.22 * j,
          0.09, width + 0.12, 1.16, 0.22, brownstone);
      }
    }
  }
  for (const y of [3.21, 15.51, 27.65]) {
    for (const a of [5.27, 16.92, 28.74]) {
      windowBay(f, p, a, y, 1, 2.94, 5.89);
      if (!f.fine) continue;
      for (const s of pair) for (let i = 0; i < 3; i++)
        p.box(a + s * 2.21, y + i * 2.36 - 0.37, 0.137, 0.85, 1.11, 0.33, brownstone);
    }
  }
  windowBay(f, p, mid, 38.26, 1, 2.77, 4.52);
  for (const [r, z, color] of [[2.35, 0.17, brownstone], [1.93, 0.19, shadow],
    [1.72, 0.25, weathered], [1.53, 0.29, sash]])
    disk(p, mid, 47.33, z, r, color, 16);
  if (f.fine) for (let i = -4; i <= 4; i++) {
    const v = i * 0.32;
    panel(p, mid, 47.29 + v, 0.33, Math.sqrt(2.21 - v * v) * 2, 0.094, shadow);
  }
  for (const a of [0, w]) {
    rail(p, a, 37.98, mid, 54.13, 0.16, 0.81, 0.73, brownstone);
    rail(p, a, 38.46, mid, 54.61, 0.21, 0.26, 1.21, sill);
    p.box(a, 36.42, 0.16, 0.74, 2.61, 0.84, brownstone);
    p.box(a, 38.73, 0.26, 1.12, 0.54, 1.12, weathered);
  }
}

function chimneys(f, p) {
  for (const [x, d, w, depth, flues] of [
    [1.44, -10.77, 2.89, 5.72, 1], [39.47, -10.52, 4.65, 5.31, 2],
    [75.9, -11.25, 4.54, 6.13, 2], [111.98, -10.67, 4.03, 4.83, 2],
    [150.49, -10.81, 3.38, 4.98, 1],
  ]) {
    p.box(x, 56.34, d, w + 0.42, 0.44, depth + 0.39, brownstone);
    p.box(x, 56.79, d, w + 0.59, 0.97, depth + 0.68, weathered);
    p.box(x, 57.72, d, w + 0.65, 0.28, depth + 0.72, grit);
    if (f.dist > 330) continue;
    for (let j = 0; j < 8; j++) {
      for (const s of pair)
        p.box(x + s * (w / 2 - 0.49), 46.28 + j * 1.26, d + depth / 2,
          j % 2 ? 1.31 : 0.9, 1.16, 0.51, brownstone);
    }
    for (const a of centres(flues, x, 1.32))
      for (const b of centres(4, d, depth / 4.39))
        p.box(a, 57.94, b, 1.03, 0.13, depth / 5.79, recess);
  }
}

function range(f, p, back) {
  blocks(f, p, f.w, back ? 236 : 137);
  edges(f, p, f.w, false, !back);
  for (const x of (back ? courtDormers : streetDormers)) {
    const a = back ? f.w - x : x;
    for (const y of [3.21, 15.51, 27.65]) windowBay(f, p, a, y, 2);
    dormer(f, p, a, back && (x < 13 || x > 135));
  }
  if (!back) for (const a of entrances) {
    entry(f, p, a);
    for (const y of [15.51, 27.65]) windowBay(f, p, a, y, 1);
  }
  for (const a of (back ? [2.33, 58.1, 94.43, 149.61] : [39.46, 75.94, 111.98])) {
    p.box(a, 0.09, 0.79, 0.37, 37.72, 0.41, 0x57534b);
    p.box(a + 0.05, 0.08, 0.95, 0.23, 37.69, 0.11, copper);
    if (f.fine) for (const y of [3.93, 13.63, 24.05, 34.12])
      p.box(a, y, 0.81, 0.57, 0.17, 0.61, shadow);
  }
}

export function draw(f, p) {
  if (!f.front) return true;
  const { w } = f;
  range(f, { ...p, rise: f.rise }, false);
  range(f, corner(p, w, -34.01, 2), true);
  gable(f, corner(p, w, 0, 1), true);
  gable(f, corner(p, 0, -34.01, -1), false);
  slateRoof(f, p, 0.64, 0x3e4043, 0x697172);
  p.box(w / 2, 53.75, -17.13, w, 0.52, 1.49, copper);
  chimneys(f, p);
  return true;
}
