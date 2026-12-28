// The little building behind the former community garden. Leave both
// utility yards, all perimeter fences and the other Mt Auburn row alone.
import { centres, pair, rail } from "../district-harvard-stone.mjs";
import { corner, panel } from "./panels.mjs";
import { slateRoof } from "./roof.mjs";
import { site } from "./site.mjs";

const brick = 0x995844, red = 0x864431, warm = 0xb27456, shade = 0x55382f;
const pale = 0xe5ded0, zinc = 0x9ca09c, steel = 0x45464a, iron = 0x292b30;
const grey = 0x6d7073, stone = 0x927f70, slate = 0x5b626a, copper = 0x86a49d;

export const studies = {
  6322: site(6322, "Holyoke Place · garden site outbuilding", "brick", brick,
    slate, 1, 113.65, 42.15, { minW: 1.8, seams: true }),
};

function lamp(p, x, y) {
  p.box(x, y, 0.186, 0.98, 0.785, 0.418, iron);
  p.box(x, y + 0.136, 0.427, 0.764, 0.44, 0.293, 0xdbc995);
  p.box(x, y + 0.544, 0.331, 1.023, 0.21, 0.79, steel);
}

function vent(p, x, y, w, h) {
  panel(p, x, y, 0.103, w, h, shade);
  for (let i = 0; i < 5; i++) {
    const b = y + i * h / 5;
    panel(p, x, b, 0.166, w - 0.08, h * 0.106, iron);
    p.box(x, b + h * 0.107, 0.149, w, h * 0.093, 0.298, i % 2 ? red : warm);
  }
}

function leaf(p, x, y, w, h) {
  p.box(x, y, 0.061, w + 0.51, h + 0.29, 0.37, iron);
  p.box(x, y + 0.12, 0.264, w, h - 0.05, 0.15, steel);
  p.box(x + w * 0.34, y + 2.76, 0.38, 0.12, 0.82, 0.178, zinc);
  p.box(x, y + h + 0.28, 0.12, w + 1.01, 0.33, 0.54, stone);
}

// The north landing fills the measured return. The stair rises parallel
// to the wall and clears the fence at the west end. Use the narrow
// side of the mapped porch for the platform behind the flight.
function guard(f, p, x, end, y, top, z) {
  const run = end - x, dy = top - y, n = Math.max(1, Math.ceil(run / 4.24));
  for (let i = 0; i <= n; i++)
    p.box(x + run * i / n, y + dy * i / n - 0.27, z, 0.147, 3.71, 0.148, steel);
  for (const h of [0.14, 3.41]) rail(p, x, y + h, end, top + h, z, 0.143, 0.14, steel);
  if (f.fine && !f.mobile && y === top) {
    for (let a = 0.56; a < 3.31; a += 0.46) panel(p, (x + end) / 2, y + a, z + 0.02, run, 0.041, iron);
  }
  const bars = Math.round(run / (f.fine ? 0.394 : 0.67));
  for (let i = 1; i < bars; i++)
    panel(p, x + run * i / bars, y + dy * i / bars + 0.154, z, 0.073, 3.253, iron);
}

function stairs(f, p) {
  const x = 0.55, join = 10.94, end = 16.97, level = 8.64;
  const foot = (f.rise?.(x, 5.43) ?? -0.33) + 0.17;
  for (const [a, b, d] of [[0.15, join, 3.65], [join, end, 7.09]]) {
    const w = b - a, c = (a + b) / 2;
    p.box(c, level - 0.41, d / 2, w, 0.41, d, steel);
    for (const z of [0.56, d - 0.156]) {
      p.box(c, level - 0.84, z, w, 0.46, 0.277, iron);
      for (const u of [a + 0.14, b - 0.14]) p.box(u, -1.48, z, 0.225, level + 1.11, 0.225, iron);
    }
  }
  const count = 14, pitch = (join - x) / count, rise = (level - foot) / count;
  for (let i = 0; i < count; i++) {
    const a = x + (i + 0.5) * pitch, b = foot + (i + 1) * rise;
    p.box(a, b - 0.148, 5.39, pitch + 0.12, 0.147, 3.46, steel);
    if (f.fine) p.box(a - pitch / 2, b - 0.08, 5.39, 0.11, 0.08, 3.47, grey);
  }
  for (const z of [3.69, 7.07]) {
    rail(p, x, foot - 0.15, join, level - 0.21, z, 0.54, 0.16, iron);
    guard(f, p, x, join, foot + rise, level, z);
  }
  guard(f, p, 0.21, join, level, level, 3.53);
  guard(f, p, join, end, level, level, 7.09);
  guard(f, corner(p, end, 7.09, 1), 0, 6.94, level, level, 0);
  guard(f, corner(p, 0.17, 3.65, 1), 0, 3.39, level, level, 0);
  leaf(p, 13.41, level, 3.65, 6.42);
  lamp(p, 10.62, 12.41);
  vent(p, 13.64, 16.88, 1.61, 2.16);
  for (const [l, r] of [[0, 11.33], [15.49, f.w]])
    p.box((l + r) / 2, 14.52, 0.076, r - l, 0.38, 0.52, pale);
}

function gable(f, p) {
  const north = f.bearing < 50, peak = north ? 13.67 : 11.96;
  for (const [x, eave] of [[0, f.left], [f.w, f.right]]) {
    rail(p, x, eave - 0.352, peak, 22.27, 0.245, 0.44, 0.679, pale);
    rail(p, x, eave - 0.036, peak, 22.58, 0.298, 0.164, 0.781, zinc);
  }
  if (north) stairs(f, p);
  else {
    p.box(f.w / 2, 15.26, 0.082, f.w, 0.39, 0.45, pale);
    vent(p, peak, 17.42, 1.48, 1.73);
  }
}

export function draw(f, p) {
  const { w, h, bearing } = f;
  if (w < 3) return true;
  p.box(w / 2, -0.78, 0.021, w + 0.035, 1.59, 0.243, stone);
  if (w < 28) gable(f, p);
  else {
    p.box(w / 2, h - 0.69, 0.067, w + 0.14, 0.39, 0.67, pale);
    p.box(w / 2, h - 0.31, 0.194, w + 0.21, 0.29, 0.74, zinc);
    if (f.front) {
      slateRoof(f, p, 0.515, 0x424750, zinc, 14);
      p.box(21.02, 22.38, -13.67, 42.32, 0.36, 1.09, copper);
      p.box(-14.91, 22.41, -13.67, 29.82, 0.26, 0.93, grey);
      for (const x of centres(7, 21, 6.03)) p.box(x, 22.74, -13.67, 0.106, 0.063, 1.12, zinc);
      for (const x of [5.24, 23.41, 35.39]) lamp(p, x, 11.58);
      vent(p, 9.56, 9.16, 2.44, 3.22);
      // The pale-edged rectangular infill below the last wall pack.
      p.box(36.92, 0.72, 0.12, 3.52, 6.84, 0.316, shade);
      p.box(36.92, 0.87, 0.287, 3.11, 6.51, 0.11, 0x775549);
    } else if (bearing < 150) {
      for (const x of [2.17, 24.69]) lamp(p, x, 11.97);
      leaf(p, 27.51, 0.47, 3.37, 8.69);
      for (const side of pair) p.box(27.51 + side * 1.826, 0.41, 0.294, 0.186, 8.95, 0.198, pale);
    }
  }
  return true;
}
