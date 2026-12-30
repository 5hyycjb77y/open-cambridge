// 7 Inman Place, across the yard from 352–354 Broadway. Measurements
// in feet. The two long blue walls have different patterns of openings.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, brass, ink } from "./neighborhood-east-joinery.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { finishes } from "./district-wall.mjs";
import { wallSections } from "./shopfronts/arcade.mjs";
import { rail } from "./district-stonework.mjs";
import { light, letters } from "./shopfronts/joinery.mjs";

const blue = 0x586f86, linen = 0xe5e3da, grey = 0x929ca0, cedar = 0x916044, honey = 0xb67d53;
const brick = 0x895041, ash = 0x725242, lead = 0x565759, chalk = 0xf0ede1, flue = 0xa6a4a1;
const width = 22.666, left = 21.35, right = 21.815, ridge = 11.58, peak = 30.84;
const floor = 4.5;

export const place = {
  5654: site("473-8", "7 Inman Place", "wood", blue, 2, 206.78, "residential", {
    sourceParcels: "[[11620,100]]", sourceDate: "2010-04-14", sourcePeak: 33.858, sourceHeight: 33,
    displayShape: pitched, frontWidth: width, requiresTerrain: true, roof: 0x716f6a,
    // Leave space behind the walker for the camera to clear the wall at 484-2.
    address: "7 Inman Place", courtView: [2138, -2867, 2159, -2855],
    exteriorSource: {
      label: "City of Cambridge · Inman Place in 2023 and 2024",
      url: "https://experience.arcgis.com/experience/a787915721824e38bacf603ba05df035",
    },
    exteriorNote: "The house on Inman Place shares a lot with 352–354 Broadway. City views show blue siding and white sash on the long walls. The laser scan picks out the two decks, steps and a flue off the ridge. The gable windows, doors, rails and colors are estimates.",
  }),
};

// Preserve the four surveyed corners. The 2010 block piercing the
// ridge is absent from the 2021 scan and later views. Close both slopes
// above the original walls, then draw the smaller flue farther south.
function pitched(shape, { base }) {
  if (base !== 21.736553192138672 || signature(shape) !== 937741637) return shape;
  const v = shape.vertices, vertices = Array.from(v.slice(24, 54));
  for (const i of [1, 6]) vertices[i * 3 + 2] = base + right;
  for (const i of [3, 8]) vertices[i * 3 + 2] = base + left;
  for (const [a, b, c] of [[3, 1, 4], [8, 6, 9]]) {
    for (const axis of [0, 1]) {
      const l = vertices[a * 3 + axis], r = vertices[b * 3 + axis];
      vertices[c * 3 + axis] = l + (r - l) * ridge / width;
    }
    vertices[c * 3 + 2] = base + peak;
  }
  const index = [
    0, 1, 2, 2, 1, 3, 1, 4, 3,
    0, 5, 6, 0, 6, 1,
    5, 7, 6, 7, 8, 6, 6, 8, 9,
    8, 7, 2, 8, 2, 3,
    3, 4, 9, 3, 9, 8, 4, 1, 6, 4, 6, 9,
    2, 5, 0, 2, 7, 5,
  ];
  return { vertices, index, floor: shape.floor };
}

// The boards end above the red foundation on both visible walls.
// Keep their cut on the original plane, including below the decks.
function foundation(f) {
  f.recess = (face) => {
    const wall = face[2].district;
    if (!wall) return [face];
    const lower = {
      ...wall, color: wall.color.clone().setHex(brick),
      uv: wall.uv.map(([, offset]) => [finishes.indexOf("brick"), offset]),
    };
    return wallSections(f, [
      [-Infinity, Infinity, -Infinity, 4.23, 0, lower],
      [-Infinity, Infinity, 4.23, Infinity, 0],
    ])(face);
  };
}

function windowAt(f, p, x, h, w = 2.53, height = 4.28) {
  light(f, p, x, h, w, height, { frame: chalk, rows: 2, split: 0.45, kind: 0, bar: 0.106, z: 0.188 });
  if (!f.fine && f.dist > 245) return;
  for (const side of [-1, 1]) p.box(x + side * (w / 2 + 0.23), h - 0.19, 0.124, 0.262, height + 0.411, 0.225, linen);
  p.box(x, h + height + 0.115, 0.12, w + 0.75, 0.275, 0.256, linen);
  p.box(x, h - 0.249, 0.161, w + 0.86, 0.188, 0.413, chalk);
  if (f.fine) {
    p.box(x, h - 0.405, 0.086, w + 0.619, 0.157, 0.182, linen);
    p.box(x, h + height + 0.39, 0.159, w + 0.87, 0.045, 0.33, grey);
  }
}

function door(f, p) {
  const x = 4.18, y = floor + 0.106;
  p.box(x, y - 0.12, 0.089, 3.63, 7.418, 0.253, linen);
  p.box(x, y, 0.197, 3.009, 6.994, 0.146, 0x2f484d);
  p.box(x, floor - 0.041, 0.224, 3.69, 0.154, 0.643, grey);
  light(f, p, x, y + 3.21, 2.196, 3.211, { rows: 2, cols: 3, kind: 0, frame: linen, bar: 0.066, z: 0.324 });
  letters(f, p, x + 2.32, y + 4.92, 0.173, 0.612, 0.776, "7", chalk, ink);
  if (!f.fine) return;
  for (const a of [x - 0.59, x + 0.59]) {
    p.box(a, y + 0.42, 0.272, 0.924, 2.234, 0.089, 0x476462);
    p.box(a, y + 0.54, 0.31, 0.704, 2.012, 0.062, 0x2f484d);
  }
  p.box(x + 1.22, y + 2.72, 0.364, 0.154, 0.529, 0.215, brass);
  p.box(x + 1.081, y + 2.985, 0.487, 0.369, 0.083, 0.069, brass);
  p.box(x + 2.31, y + 5.96, 0.264, 0.462, 0.736, 0.453, 0xffe6ba);
  for (const h of [5.872, 6.693]) p.box(x + 2.31, y + h, 0.28, 0.591, 0.102, 0.547, ink);
}

function deck(f, p, start, end, from, to) {
  const w = end - start, depth = to - from, x = (start + end) / 2;
  p.box(x, floor - 0.186, (from + to) / 2, w, 0.186, depth, honey);
  for (const d of [from + 0.124, to - 0.124])
    p.box(x, floor - 0.734, d, w, 0.55, 0.227, cedar);
  if (f.fine) {
    const n = Math.ceil(depth / 0.46);
    for (let i = 1; i < n; i++)
      p.box(x, floor - 0.015, from + i * depth / n, w, 0.026, 0.024, ash);
    const count = Math.ceil(w / 1.6);
    for (let i = 0; i <= count; i++)
      p.box(start + 0.093 + (w - 0.186) * i / count, floor - 0.72, (from + to) / 2, 0.173, 0.535, depth - 0.49, ash);
  }
}

function balustrade(f, p, a, b, z) {
  const length = b - a, n = Math.ceil(length / 5);
  for (let i = 0; i <= n; i++) {
    const x = a + length * i / n;
    p.box(x, floor - 0.613, z, 0.286, 3.8, 0.286, cedar);
    if (f.fine) p.box(x, floor + 3.151, z, 0.366, 0.109, 0.366, honey);
  }
  p.box((a + b) / 2, floor + 2.887, z, length + 0.21, 0.188, 0.346, honey);
  if (!f.fine) return;
  p.box((a + b) / 2, floor + 0.166, z, length, 0.207, 0.178, cedar);
  const pickets = Math.ceil(length / n / (f.mobile ? 0.652 : 0.438));
  for (let i = 0; i < n; i++) for (let j = 1; j < pickets; j++)
    p.box(a + (i + j / pickets) * length / n, floor + 0.368, z, 0.114, 2.524, 0.106, cedar);
}

// Both flights start on the same deck level. Their lengths differ by
// almost four feet. Sample the terrain independently at the two feet.
function flight(f, p, run, span, count, ground) {
  const pitch = run / count, drop = (floor - ground) / (count + 1);
  for (let i = 1; i <= count; i++) {
    const y = floor - drop * i;
    p.box((i - 0.5) * pitch, y - 0.146, span / 2, pitch + 0.066, 0.146, span, honey);
    p.box(i * pitch - 0.135, y - drop - 0.072, span / 2, 0.157, drop - 0.068, span - 0.124, cedar);
  }
  for (const z of [0.14, span - 0.14]) {
    rail(p, 0, floor - 0.42, run - 0.27, ground + 0.221, z, 0.491, 0.201, ash);
    rail(p, 0, floor + 3.04, run, ground + drop + 3.04, z, 0.163, 0.278, honey);
    for (const x of [0.04, run - 0.169]) {
      const y = x < 1 ? floor : ground + drop;
      p.box(x, y - 0.479, z, 0.271, 3.687, 0.271, cedar);
    }
    if (!f.fine) continue;
    for (let j = 1; j < count * 2; j++) {
      const x = j * pitch / 2, y = floor - drop * Math.ceil(j / 2);
      p.box(x, y - 0.131, z, 0.112, floor + 3.07 - y - x * drop / pitch, 0.114, cedar);
    }
  }
}

function frontSteps(f, p) {
  const edge = 3.401;
  deck(f, p, 1.73, 10.24, 0, edge);
  for (const x of [1.914, 6.182, 10.05]) p.box(x, -0.28, 3.206, 0.332, floor + 0.09, 0.332, cedar);
  balustrade(f, p, 6.52, 10.09, edge - 0.14);
  for (const x of [1.874, 10.09]) balustrade(f, pivot(p, x, 0, -Math.PI / 2), 0.29, edge - 0.455, 0);
  flight(f, pivot(p, 6.412, edge, -Math.PI / 2), 5.958, 4.68, 6, (f.rise?.(4.07, 9.36) ?? 0) + 0.357);
}

function backSteps(f, p) {
  // The mapped outside corner turns along the southeast wall.
  const z = 4.185;
  deck(f, p, -5.51, 8.988, 0, z);
  deck(f, p, -5.51, 0, -6.211, 0);
  for (const [x, d] of [[-5.291,-5.977], [-5.291,-0.326], [-5.291,3.93], [0.27,3.93], [4.26,3.93], [8.782,3.93]])
    p.box(x, -0.635, d, 0.353, floor + 0.445, 0.353, cedar);
  balustrade(f, p, -5.366, 8.681, z - 0.145);
  balustrade(f, p, -5.366, -0.264, -6.072);
  balustrade(f, pivot(p, -5.368, 0, -Math.PI / 2), -5.741, z - 0.464, 0);
  flight(f, pivot(p, 8.988, 0, 0), 9.69, z, 9, (f.rise?.(18.678, 2.1) ?? 0) + 0.357);
}

function rake(p, rear) {
  const x = rear ? width - ridge : ridge;
  for (const [a, h, b, k] of [[0, rear ? right : left, x, peak], [x, peak, width, rear ? left : right]]) {
    rail(p, a, h - 0.282, b, k - 0.282, 0.194, 0.502, 0.453, linen);
    rail(p, a, h - 0.015, b, k - 0.015, 0.199, 0.102, 0.546, lead);
  }
}

function vent(p) {
  const slope = (peak - left) / ridge;
  const height = x => left + slope * x;
  // One bright cap stands clear of the west pitch in successive flights.
  const x = 8.98, d = -11.075, h = height(x);
  p.form([[-1,-1], [1,-1], [1,1], [-1,1]].map(([a, b]) =>
    [x + 0.651 * a, height(x + 0.651 * a) + 0.063, d + 0.652 * b]), 0, 0x686566, "plan");
  p.column(x, h - 0.41, d, 0.75, 0.882, lead);
  p.column(x, h, d, 0.566, 31.78 - h, flue);
  p.column(x, 31.497, d, 0.589, 0.188, ink);
  p.column(x, 31.681, d, 0.762, 0.128, chalk);
}

export function drawPlace(f, p) {
  const w = f.w;
  // A changed or missing tile keeps the ordinary Walk drawing.
  if (f.base || Math.min(Math.abs(f.h - left), Math.abs(f.h - right)) > 0.01) return false;
  foundation(f);
  p.box(w / 2, 4.125, 0.096, w, 0.249, 0.242, grey);
  p.box(w / 2, 4.355, 0.105, w, 0.236, 0.273, linen);
  if (f.fine) for (const x of [0.17, w - 0.17]) {
    const h = x < 1 ? f.left : f.right;
    p.box(x, 4.55, 0.077, 0.34, h - 4.82, 0.19, linen);
  }
  if (f.front) {
    frontSteps(f, p);
    door(f, p);
    for (const x of [14.35, 17.71]) windowAt(f, p, x, 7.21, 2.57, 4.53);
    for (const x of [5.16, 16.02]) windowAt(f, p, x, 16.06, 2.665, 4.17);
    windowAt(f, p, ridge, 23.38, 2.4, 3.52);
    rake(p, false);
    vent(p);
  } else if (facing(f, 26.79)) {
    backSteps(f, p);
    // A door toward the return of the deck, clear of the long flight.
    p.box(4.86, floor + 0.037, 0.14, 6.143, 7.242, 0.244, linen);
    for (const x of [3.446, 6.274])
      light(f, p, x, floor + 0.511, 2.513, 6.36, { kind: 0, frame: linen, z: 0.391 });
    p.box(4.86, floor + 0.012, 0.197, 6.34, 0.123, 0.467, grey);
    windowAt(f, p, 16.74, 8.215, 2.59, 3.48);
    for (const x of [4.832, 16.74]) windowAt(f, p, x, 16.17);
    windowAt(f, p, width - ridge, 23.38, 2.4, 3.52);
    rake(p, true);
  } else {
    // The pair below the second sash on the drive side reaches the
    // corner of the return. Across the house the front half is blind.
    if (facing(f, 116.79)) {
      windowAt(f, p, 6.16, 9.21, 2.45, 2.51);
      for (const x of [18.62, 22.3]) windowAt(f, p, x, 8.72, 2.49, 2.97);
      // One white casing between the two short lower sashes.
      p.box(20.46, 8.568, 0.133, 0.585, 3.35, 0.183, linen);
      for (const x of [6.16, 18.62]) windowAt(f, p, x, 16.916, 2.53, 4.08);
      if (f.fine) p.box(9.22, 10.621, 0.103, 0.83, 0.479, 0.219, grey);
    } else {
      windowAt(f, p, 5.297, 8.397, 2.49, 2.995);
      for (const x of [5.297, 13.486]) windowAt(f, p, x, 16.46, 2.453, 3.808);
      if (f.fine) for (const x of [1.38, 8.91]) p.box(x, 4.79, 0.106, 0.728, 0.473, 0.242, grey);
    }
    p.box(w / 2, f.h - 0.472, 0.214, w + 0.71, 0.458, 0.533, linen);
    p.box(w / 2, f.h - 0.144, 0.505, w + 0.821, 0.169, 0.216, grey);
    if (f.fine) {
      const bottom = (f.rise?.(0.637, 0.773) ?? 0) + 0.782;
      p.box(0.637, bottom, 0.285, 0.193, f.h - 0.324 - bottom, 0.238, grey);
      rail(pivot(p, 0.637, 0, -Math.PI / 2), 0.267, bottom + 0.068, 0.819, bottom - 0.152, 0, 0.221, 0.193, grey);
      for (const y of [1.62, 9.43, 18.56]) p.box(0.637, y, 0.209, 0.275, 0.083, 0.457, linen);
    }
  }
  return true;
}
