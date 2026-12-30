// City address points 7259 and 16801 are on the same solid. A single
// landing serves the pair. See walk/NEIGHBORHOOD-EAST.md for the two views.
import { site, facing, ink, granite, brass } from "./neighborhood-east-joinery.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { rail } from "./district-stonework.mjs";
import { light, flight } from "./shopfronts/joinery.mjs";

const ivory = 0xeeeae1, shadow = 0xb9b6ad, sage = 0x898f7f, oak = 0x773e25, brick = 0x8b503e;

export const windsor = {
  5754: site("459-11", "376–378 Windsor Street", "wood", sage, 2, 285.36, "residential", {
    sourceParcels: "[[4331,100]]", sourceDate: "2010-04-14", sourcePeak: 36.068, sourceHeight: 37,
    frontWidth: 15.65, section: true, minW: 2, requiresTerrain: true, roof: 0x5f5e5c,
    // Look between the street crowns from the north. Address searches,
    // Geometry and the overhead view keep their normal approach.
    streetView: [4832, -2739, 4859, -2771, 11.7],
    exteriorNote: "An assessor photo saved in 2019 guides the paired doors and bay windows. A Historical Commission view shows the north wall. The City maps both stairs. The back, hidden openings, trim and lower branches above the landing are estimates.",
  }),
};

// The first tier of the generated elm grows down through the stair.
// Narrow it only for this drawing. Keep all eight reaches, the other
// five widths and the original survey and tree card.
export function windsorElm(shape, point, study) {
  if (study !== windsor[5754] || point.join() !== "48396,-27821,13.5" ||
      shape?.seed !== 12097 || shape.scientific !== "Ulmus sp" ||
      shape.row?.join() !== "135,46,6,27,44,28,13,9,19,27,42,20,7,10,12,11,11" ||
      shape.near?.join() !== "27,44,28,11,9,19,27,42,0,0,0,52,52,0,0,0") return shape;
  return { ...shape, row: shape.row.with(11, 15), variant: "windsor" };
}

function sash(f, p, x, y, w, h, basement = false) {
  light(f, p, x, y, w, h, { frame: ivory, rows: basement ? 1 : 2, kind: 0, z: 0.225, bar: 0.095 });
  if (!f.fine && f.dist > 290) return;
  for (const side of [-1, 1]) {
    p.box(x + side * (w / 2 + 0.215), y - 0.14, 0.138, 0.245, h + 0.28, 0.32, ivory);
  }
  p.box(x, y + h + 0.085, 0.161, w + 0.74, 0.285, 0.36, ivory);
  p.box(x, y - 0.22, 0.21, w + 0.8, 0.17, 0.52, ivory);
}

// Each projecting bay has a broad face and two narrower bevels.
// Leave the little returns between the bays and side walls blank.
function bay(f, p) {
  const x = f.w / 2, full = f.w > 4.45;
  sash(f, p, x, 2.21, full ? 2.15 : 0.94, 2.16, true);
  sash(f, p, x, 7.47, full ? 2.77 : 1.32, 5.29);
  sash(f, p, x, 18.91, full ? 2.79 : 1.35, 4.89);
  if (f.fine) {
    p.box(x, 13.01, 0.119, f.w - 0.09, 0.32, 0.27, ivory);
    p.box(x, 18.36, 0.171, f.w - 0.06, 0.235, 0.39, ivory);
  }
}

function leaf(f, p, x, y, side) {
  const latch = x + side * 1.06, sidelight = x + side * 1.93;
  p.box(x, y, 0.12, 2.83, 6.77, 0.28, oak);
  p.box(sidelight, y, 0.121, 0.86, 6.77, 0.27, oak);
  p.box(x + side * 1.455, y, 0.29, 0.18, 6.87, 0.22, ivory);
  for (const [u, w, cols] of [[x, 2.03, 3], [sidelight, 0.62, 1]]) {
    light(f, p, u, y + 4.77, w, 1.48, { cols, rows: 2, bar: 0.104, frame: oak, z: 0.38, kind: 0 });
  }
  if (!f.fine) return;
  for (const u of [x - 0.577, x + 0.577, sidelight]) {
    const width = u === sidelight ? 0.5 : 0.87;
    p.box(u, y + 0.63, 0.28, width, 3.64, 0.082, 0x542915);
    p.box(u, y + 0.71, 0.33, width - 0.17, 3.48, 0.047, oak);
  }
  p.box(latch, y + 2.79, 0.32, 0.14, 0.52, 0.15, brass);
  p.box(latch, y + 3.05, 0.418, 0.17, 0.17, 0.16, 0xccc5b4);
}

function pilaster(p, x, sill, fine) {
  p.box(x, sill, 0.322, 0.83, 8.88, 0.696, ivory);
  if (!fine) return;
  p.box(x, sill + 0.67, 0.669, 0.53, 5.18, 0.072, 0xdad7cd);
  p.box(x, sill + 0.79, 0.718, 0.4, 4.93, 0.072, ivory);
  // Fluted lower block, necking and a stepped corbel under the cap.
  p.box(x, sill + 6.14, 0.744, 0.465, 1.22, 0.227, ivory);
  for (const dx of [-0.134, 0, 0.134]) p.box(x + dx, sill + 6.26, 0.866, 0.053, 1.02, 0.054, shadow);
  p.box(x, sill + 7.36, 0.79, 0.615, 0.18, 0.39, ivory);
  p.box(x, sill + 7.54, 0.785, 0.39, 0.52, 0.36, ivory);
  p.box(x, sill + 8.06, 1.06, 0.52, 0.47, 1.22, ivory);
  p.box(x, sill + 8.53, 1.24, 0.66, 0.25, 1.64, ivory);
}

// Guard the ends of the landing, leaving the width of the flight open.
function guard(p, left, right, y, d, fine, scroll = false) {
  const length = right - left;
  for (const h of [0.18, 2.91]) p.box((left + right) / 2, y + h, d, length + 0.1, 0.082, 0.1, ink);
  const count = fine ? (scroll ? 2 * Math.ceil(length / 1.12) : Math.ceil(length / 0.52)) : 1;
  for (let j = 0; j <= count; j++) {
    const w = j === 0 || j === count ? 0.1 : 0.05;
    p.box(left + length * j / count, y - 0.03, d, w, 2.97, w, ink);
  }
  if (!fine || !scroll) return;
  // Each pair of curls joins the two pickets next to the centre bar.
  const mid = (left + right) / 2, span = length / count;
  for (const k of [-1, 1]) for (const v of [-1, 1]) {
    const bar = (a, b, c, e) => rail(p, mid + k * a, y + 1.54 + v * b,
      mid + k * c, y + 1.54 + v * e, d, 0.043, 0.047, ink);
    bar(0, 0, span, 0.7);
    bar(span, 0.7, span - 0.04, 0.93);
    bar(span - 0.04, 0.93, span - 0.18, 1.03);
    bar(span - 0.18, 1.03, span - 0.27, 0.88);
  }
}

function stoop(f, p) {
  const top = 5.35, y = top + 0.085, landing = 2.42;
  // Mapped porch spans 1.6–13.54. The flight is narrower and offset
  // toward the south, from 4.71–11.55 to 4.90–11.51 at the sidewalk.
  p.box(8.05, -0.25, 1.052, 12.78, top + 0.022, 2.22, brick);
  p.box(8.05, top - 0.228, 1.18, 13.32, 0.228, 2.48, granite);
  flight(f, p, 8.16, 6.66, top, 9.61, 8, brick, landing, [4.94, 11.38]);
  p.apron([[4.68, 9.43], [11.68, 9.43], [11.68, 12.18], [4.68, 12.18]]);
  if (f.fine) {
    for (let h = 0.36; h < top - 0.28; h += 0.32) {
      for (const x of [3.24, 12.93]) p.box(x, h, 2.165, x < 5 ? 3.12 : 2.98, 0.027, 0.037, 0xb4886d);
    }
  }
  for (const [left, right] of [[1.63, 4.94], [11.38, 14.28]]) {
    guard(p, left, right, top, landing - 0.04, f.fine, true);
    guard(pivot(p, left < 2 ? left : right, 0, -Math.PI / 2), 0.67, landing - 0.04, top, 0, f.fine);
  }
  p.box(8.42, top, 0.32, 11.73, y - top, 0.673, ivory);
  p.box(8.42, y, 0.031, 11.54, 8.93, 0.125, ivory);
  leaf(f, p, 4.94, y, 1);
  leaf(f, p, 12.02, y, -1);
  for (const x of [5.9, 11.06]) {
    p.box(x, y + 6.99, 0.136, 4.22, 1.28, 0.103, shadow);
    p.box(x, y + 7.06, 0.214, 4.07, 1.14, 0.108, ivory);
  }
  for (const x of [3.07, 8.48, 13.86]) pilaster(p, x, y, f.fine);
  p.box(8.48, y + 8.73, 1.04, 11.68, 0.5, 2.21, ivory);
  p.box(8.48, y + 9.23, 1.06, 12.08, 0.291, 2.39, ivory);
  p.box(8.48, y + 9.521, 1.06, 12.16, 0.119, 2.46, shadow);
  p.box(8.48, y + 9.64, 1.04, 11.78, 0.35, 2.11, 0x525450);
}

function back(f, p) {
  // Rear coordinates run the other way. The City roof ends 1.6 ft
  // inside the footprint here. Bridge that gap to the mapped deck.
  const middle = 21.14, y = 5.9, d = 5.04;
  for (const x of [4.74, 10.21, 31.91, 37.38]) {
    sash(f, p, x, 6.97, 2.6, 5.16);
    sash(f, p, x, 18.46, 2.6, 4.87);
  }
  for (const x of [17.87, 24.42]) sash(f, p, x, 18.46, 2.48, 4.87);
  p.box(middle, y - 0.42, d / 2 - 0.03, 14.94, 0.42, d + 0.085, granite);
  for (const x of [14.12, 18.74, 23.36, 28.24]) {
    const base = (f.rise?.(x, d - 0.42) ?? 0) - 0.24;
    p.box(x, base, d - 0.42, 0.46, y - base - 0.42, 0.46, shadow);
  }
  p.box(middle, y, 0.1, 3.44, 6.76, 0.28, ivory);
  light(f, p, middle, y + 3.11, 2.68, 3.12, { rows: 2, frame: ivory, z: 0.369, kind: 0 });
  if (f.fine) {
    p.box(middle, y + 0.37, 0.26, 2.72, 2.38, 0.106, shadow);
    p.box(middle, y + 0.48, 0.328, 2.49, 2.16, 0.067, ivory);
    p.box(middle + 1.37, y + 2.87, 0.401, 0.26, 0.138, 0.22, brass);
  }
  for (const x of [13.87, 28.41]) guard(pivot(p, x, 0, -Math.PI / 2), 0.14, d, y, 0, f.fine);
  guard(p, 13.87, 18.9, y, d, f.fine);
  guard(p, 23.17, 28.41, y, d, f.fine);
  flight(f, p, 21.04, 4.4, y, 13.16, 9, shadow, d, [18.9, 23.17], false);
}

export function drawWindsor(f, p) {
  // Return boards and the eaves continue around the two short cheeks.
  const x = f.w / 2;
  p.box(x, f.h - 0.43, 0.31, f.w + 0.338, 0.42, 0.67, ivory);
  p.box(x, 5.44, 0.053, f.w - 0.03, 0.49, 0.173, ivory);
  const front = facing(f, 285.36), angled = facing(f, 323.5) || facing(f, 246);
  if (front || angled) p.box(x, 18.01, 0.215, f.w + 0.14, 0.56, 0.474, ivory);
  if (f.fine) {
    p.box(x, f.h - 0.65, 0.128, f.w - 0.026, 0.22, 0.312, shadow);
    for (const u of [0.122, f.w - 0.122]) p.box(u, 0, 0.068, 0.286, f.h - 0.65, 0.193, ivory);
  }
  if (f.front) {
    for (const u of [6.07, 9.68]) sash(f, p, u, 18.85, 2.59, 5.09);
    stoop(f, p);
  } else if (angled || (front && f.w > 4.4)) bay(f, p);
  else if (facing(f, 105) && f.w > 41) back(f, p);
  else if (f.w > 10) {
    const north = facing(f, 15);
    const centres = f.w > 16 ? [10.19] : f.w > 14.6 ? [7.53] : f.w > 12 ? [4.21, f.w - 4.21] : [x];
    for (const u of centres) {
      sash(f, p, u, north ? 7.36 : 7.4, 2.52, 5.46);
      sash(f, p, u, 18.55, 2.52, 5.12);
    }
  }
  return true;
}
