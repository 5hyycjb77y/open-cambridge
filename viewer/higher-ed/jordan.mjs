// Jordan North and South at the Radcliffe Quadrangle. The two Walker
// elevations have different spans, bay spacing and patterns of thin
// concrete fins. Both sit between three continuous floor plates.
import { arcade } from "../shopfronts/arcade.mjs";
import { rail } from "../district-stonework.mjs";
import { pair } from "../district-harvard-stone.mjs";
import { corner, offset, panel } from "./panels.mjs";
import { site } from "./site.mjs";

const white = 0xe7e3d9, limestone = 0xdbd6c7, arris = 0xc5c1b4, reveal = 0x75675c;
const red = 0x812b2f, lacquer = 0x9b3435, dark = 0x421c1e, steel = 0x9f9f96;
const stone = 0xb3aba0, roof = 0x454447, curb = 0x494a50, shutter = 0x565b60;
const shade = 2.63;

export const studies = {
  9988: site(9988, "Jordan South · Pforzheimer House", "stucco", white, roof, 3, 237.42, 72.14),
  10047: site(10047, "Jordan North · Pforzheimer House", "stucco", white, roof, 3, 237.72, 39.73),
};

// Stations read from Walker Street, ordered by floor. A negative
// station indicates a two-light unit in place of the three-light one.
const southWalk = [
  [[7.23, 28.68, 44.95, 64.56], [], [16.74, 36.82, 54.35]],
  [[-14.32, 24.51, -47.77, 57.08], [17.91, 31.53, 52.35], [40.44]],
  [[7.24, -27.83, 45.98, 65.08], [13.52, 31.17, 55.42], [37.9]],
];
const northWalk = [
  [[7.14, 32.59], [], [19.87]],
  [[14.68, 25.06], [9.57, 29.94], [19.87]],
  [[7.14, 32.59], [11.48, 28.25], [19.87]],
];
// Courtyard windows cluster next to the red entry, with broad blind
// panels at the corners. Stations start at the Walker end of each side.
const court = [
  [[31.24, 39.41, 47.57, 55.71, 69.58], [], [11.58, 60.92]],
  [[22.69, 32.41, -39.92, 46.81, 57.03, 68.25], [13.19, 27.58, 43.32, 53.02, 63.11], [6.98]],
  [[-21.91, 29.28, 38.22, 48.19, -56.01, 65.12], [18.71, 34.64, 52.71, 70.11], [11.49]],
];
const shepard = [
  [[6.81, 22.77, 30.43, -41.14, 54.18, 71.53], [], [48.04, 62.74]],
  [[6.94, 14.66, -26.91, 43.29, 58.26, 66.34], [19.79, 32.72, 39.13, 53.4, 70.43], [49.64]],
  [[7.34, -21.92, -36.11, 45.22, 54.92, 71.49], [12.62, 26.01, 40.46, 59.87], [64.9]],
];

function unit(f, p, x, y, h, narrow, wide = false) {
  const w = narrow ? 4.54 : wide ? 7.46 : 6.67;
  panel(p, x, y, 0.041, w + 0.28, h, dark);
  p.box(x, y + 0.04, 0.111, w, h - 0.08, 0.16, red);
  p.glass(x, y + 0.26, 0.216, w - 0.4, h - 0.47, 1);
  const sill = y + h * 0.245;
  p.box(x, sill, 0.255, w, 0.22, 0.12, lacquer);
  const bars = narrow ? [0.48] : [-1.66, 1.66];
  for (const u of bars) p.box(x + u, y, 0.246, 0.179, h, 0.147, red);
  if (f.dist > 262) return;
  if ((Math.floor(x) + f.row) % 3 !== 2)
    panel(p, x, y + 0.245, 0.246, w - 0.39, sill - y - 0.249, wide ? 0x5b5552 : 0xb6baba);
  if (f.fine) {
    for (const a of pair) {
      panel(p, x + a * (w / 2 - 0.09), y + 0.07, 0.231, 0.081, h - 0.14, lacquer);
      if (narrow && a > 0) continue;
      const u = x + (narrow ? 0.48 : a * 1.66);
      panel(p, u + 0.25 * a, sill + 1.26, 0.311, 0.105, 0.81, reveal);
      for (const v of [1.26, 2.01]) panel(p, u + 0.12 * a, sill + v, 0.323, 0.31, 0.079, dark);
    }
  }
}

function door(f, p, x, y, h, dir) {
  p.box(x, y, 0.091, 6.53, h, 0.23, dark);
  for (const s of pair) p.glass(x + s * 2.42, y + 0.27, 0.24, 1, h - 0.53, 3);
  p.box(x, y, 0.187, 3.66, h - 0.14, 0.255, red);
  p.glass(x, y + 0.66, 0.341, 2.92, h - 1.29, 3);
  p.box(x, y, 0.361, 3.41, 0.32, 0.11, steel);
  const u = x + 1.37 * dir;
  p.box(u, y + 2.94, 0.457, 0.14, 1.58, 0.13, steel);
  p.box(x + 3.89 * dir, y + 2.88, 0.141, 0.55, 1.44, 0.34, 0x2d2d31);
  p.box(x + 3.89 * dir, y + 5.08, 0.141, 0.67, 1.62, 0.39, shutter);
  p.box(x + 3.89 * dir, y + 5.18, 0.369, 0.46, 1.4, 0.15, 0xf7f3d7);
  if (f.fine) for (let i = 0; i < 3; i++)
    panel(p, x + 3.89 * dir, y + 3.09 + 0.16 * i, 0.326, 0.36, 0.05, steel);
}

function courtLanding(p, w, south, level) {
  // The stepped approach turns toward Walker between the existing
  // retaining walls. Leave the separate planter walls alone.
  const d = south ? 1 : -1, x = south ? w - 21.31 : 20.18;
  const top = south ? 3.89 : 5.83, run = south ? 4 : 2;
  p.box(x - d * 5.12, -0.31, (top + 2.29) / 2, 10.24, level + 0.32, top + 7.65, stone);
  p.box(x - d * 5.12, level - 0.21, (top + 2.29) / 2, 10.37, 0.23, top + 7.75, limestone);
  p.box(x - d * 0.45, -0.31, top + 2.29, 1.14, level + 0.3, 4.71, stone);
  for (let i = 0; i < run; i++) {
    const h = level * (1 - (i + 1) / (run + 1));
    p.box(x + d * (i + 0.58), -0.28, top + 2.31, 1.02, h + 0.28, 4.51, stone);
    p.box(x + d * (i + 0.64), h - 0.143, top + 2.31, 1.18, 0.15, 4.59, limestone);
  }
  for (const z of [top + 0.17, top + 4.43]) {
    const end = x + d * (run + 0.19);
    p.column(x - d * 1.11, level, z, 0.127, 2.71, steel);
    p.column(end, 0, z, 0.132, 2.83, steel);
    p.box(x - d * 0.56, level + 2.67, z, 1.22, 0.158, 0.162, steel);
    rail(p, x, level + 2.74, end, 2.81, z, 0.157, 0.165, steel);
  }
}

function shepardStair(p, level) {
  // Side entrance at the Walker corner. The rail turns down between
  // two low concrete cheeks before the separate street fence.
  const x = 14.43, z = 3.91;
  p.box(17.48, -0.37, 0.59, 20.01, level + 0.37, 6.88, stone);
  for (let i = 0; i < 5; i++) {
    const h = level * (5 - i) / 6;
    p.box(x, -0.33, z + 0.48 + i, 6.87, h + 0.33, 1.03, stone);
    p.box(x, h - 0.122, z + 0.6 + i, 6.95, 0.13, 1.13, limestone);
  }
  const q = corner(p, x, z, -1);
  for (const a of pair) {
    const d = a * 3.29;
    p.box(x - d * 1.13, -0.28, z + 1.31, 0.52, level + 0.16, 2.74, arris);
    for (const [u, y] of [[-1.32, level], [4.71, 0]]) q.column(u, y, d, 0.159, 2.93, steel);
    q.box(-0.69, level + 2.81, d, 1.54, 0.179, 0.18, steel);
    rail(q, 0, level + 2.88, 4.82, 2.91, d, 0.186, 0.18, steel);
  }
}

function equipment(f, p, north) {
  const top = f.h;
  const duct = (x, z, w, d, h) => {
    p.box(x, top, z, w, h, d, shutter);
    p.box(x, top + h - 0.18, z, w + 0.21, 0.22, d + 0.21, steel);
  };
  if (north) {
    duct(16.01, -60.05, 3.94, 8.82, 4.86);
    duct(17.16, -44.11, 2.29, 23.51, 3.69);
    duct(8.13, -26.33, 3.01, 3.18, 0.88);
    duct(6.7, -21.58, 3.12, 3.11, 0.91);
  } else {
    p.box(41.01, top, -39.06, 11.51, 6.81, 8.16, curb);
    p.box(41.01, 33.91, -39.06, 11.83, 0.31, 8.42, 0x69686b);
    duct(43.33, -59.43, 5.59, 9.02, 6.02);
    duct(43.33, -49.01, 2.47, 12.13, 4.07);
    for (const [x, z] of [[36.44, -21.64], [34.61, -27.72], [41.02, -28.28]]) {
      duct(x, z, 3.3, 3.43, 1.56);
      p.column(x, top + 1.57, z, 2.57, 0.11, shutter);
    }
  }
  if (f.dist < 390) {
    const vents = north ? [[14.31, -18.42], [9.13, -41.44], [10.09, -52.51], [22.71, -11.01]]
      : [[31.24, -16.83], [29.61, -34.04], [24.89, -61.26], [60.63, -59.34]];
    for (const [x, z] of vents) {
      p.column(x, top, z, 1.22, 2.67, steel);
      p.column(x, top + 2.25, z, 1.67, 0.31, shutter);
      p.column(x, top + 2.56, z, 1.96, 0.38, limestone);
    }
    for (const [x, z, w, d] of north
      ? [[20.11, -36.15, 0.47, 39.6], [20.51, -70.01, 0.46, 10.69], [17.1, -74.94, 7.28, 0.45]]
      : [[29.69, -38.95, 0.57, 43.41], [48.71, -53.12, 0.56, 16.15], [53.56, -61.22, 10.19, 0.51]])
      p.box(x, top + 0.05, z, w, 0.25, d, 0xb5b6b6);
  }
}

function plates(f, p, north, level, middle, upper) {
  const w = f.w, d = north ? 79.24 : 79.31;
  for (const h of [middle, upper]) {
    p.box(w / 2, h - 0.51, -d / 2, w + 0.12, 0.52, d + 0.16, limestone);
    p.box(w / 2, h - 0.116, -d / 2, w + 0.17, 0.126, d + 0.21, arris);
  }
  p.box(w / 2, f.h - 1.22, -d / 2, w + 0.19, 1.17, d + 0.19, white);
  p.box(w / 2, f.h - 0.31, -d / 2, w + 0.27, 0.41, d + 0.27, curb);
  p.box(w / 2, -0.59, -d / 2, w - 4.89, level + 0.59, d - 4.89, stone);
  p.box(w / 2, level - 0.64, -d / 2, w - 4.71, 0.66, d - 4.71, arris);
  equipment(f, p, north);
}

// Decks 3718, part 1. Only the rim is legible through the
// branches. Keep the interior of the frame open under the eave.
function deckFrame(f, p) {
  const x = f.w - 55.67;
  p.box(x, 24.93, 3.11, 8.94, 0.27, 0.26, steel);
  for (const a of [-4.41, 0, 4.41])
    p.box(x + a, 24.93, 1.13, 0.21, 0.27, 4.02, steel);
  for (const a of pair) {
    const q = corner(p, x + 4.41 * a, 0, -1);
    rail(q, -2.54, 22.76, 2.98, 25.07, 0, 0.16, 0.16, shutter);
  }
}

export function draw(f, p) {
  const north = f.row === 10047, b = f.bearing;
  const walk = f.front, along = f.w > 76, left = b < 180;
  const courtyard = along && north === left, street = along && !north && left;
  const level = north ? 1.04 : 2.13, middle = north ? 9.07 : 10.48, upper = north ? 17.08 : 18.49;
  // The City box follows the outer edges of the slabs. Clip and recess
  // each display face to meet the next one beneath the projecting eave.
  f.recess = arcade(f, f.h + 1, [[shade, f.w - shade, shade]]);
  if (walk) plates(f, p, north, level, middle, upper);
  const q = offset(p, 0, 0, -shade);
  const mirror = !walk && (!along || !left);
  const at = x => mirror ? f.w - x : x;
  const pattern = !along ? (north ? northWalk : southWalk) : street ? shepard : court;
  const floors = [level, middle, upper];
  for (const [i, [units, fins, joints]] of pattern.entries()) {
    const y = floors[i], h = (i === 2 ? f.h - 1.22 : floors[i + 1] - 0.51) - y;
    for (const a of units) unit(f, q, at(Math.abs(a)), y, h, a < 0, along && !i);
    for (const a of fins)
      q.box(at(a), y - 0.03, shade / 2 - 0.04, 0.271, h + 0.08, shade, white);
    if (f.dist < 305) for (const a of joints) panel(q, at(a), y, 0.04, 0.059, h, arris);
  }
  if (walk && !north && f.fine) {
    q.sign(13.64, 7.18, 0.137, 4.77, 0.48, "PFORZHEIMER HOUSE", null, 0x554d44);
    q.sign(12.86, 6.73, 0.131, 3.19, 0.39, "JORDAN SOUTH", null, 0x554d44);
    q.sign(11.61, 6.15, 0.149, 0.69, 0.56, "91", null, 0x554d44);
  }
  if (courtyard) {
    door(f, q, at(22.61), level, middle - 0.51 - level, north ? 1 : -1);
    courtLanding(p, f.w, !north, level);
  } else if (street) {
    door(f, q, 14.39, level, middle - 0.51 - level, 1);
    shepardStair(p, level);
  } else if (north && along) {
    unit(f, q, at(22.61), level, middle - 0.51 - level, false);
    deckFrame(f, p);
  }
  return true;
}
