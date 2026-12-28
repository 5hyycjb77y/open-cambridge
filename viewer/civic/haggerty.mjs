// Haggerty has classrooms below the entry. Walk puts the lowest model
// vertex at street level. The City model then leaves an 8.81 ft wall
// under the bottom tread. Keep the elevations behind the terrace intact.
import { arc, archTrim, stroke } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { glazing } from "./glazing.mjs";

const sail = 0xc3c4b3,
  oxblood = 0x86423c,
  steel = 0x949899,
  dark = 0x703834,
  brick = 0x9a4d38,
  cream = 0xddcca9,
  stone = 0xb8aea0,
  shadow = 0x474944;
const deck = 5.28,
  foot = 1.31;
export const haggerty = {
  name: "Haggerty School",
  kind: "brick",
  tone: 0xa6543e,
  roof: 0x444541,
  use: "academic",
  floors: 3,
  frontWidth: 56.68,
  bearing: 79.5956,
  frontBase: 12,
  minH: 1.08,
  minW: 3,
  groundSection: true,
  terrace: true,
  displayShape,
  draw,
};

function displayShape(shape, { base }) {
  // Only the ten plan points of the entry apron on the pinned 2010 mesh.
  // All coincident triangle corners move together. Leave the source array,
  // roof heights, slope below the building and navigation hull untouched.
  const vertices = shape.vertices.slice(),
    points = new Set();
  for (let j = 0; j < vertices.length; j += 3) {
    const X = vertices[j] + 10860.1602,
      Y = vertices[j + 1] + 19.1189;
    const x = -0.1806 * X + 0.9836 * Y,
      z = 0.9836 * X + 0.1806 * Y,
      h = vertices[j + 2] - base;
    if (x < -7.56 || x > 49.4 || z < -30.13 || z > 2.25) continue;
    if (Math.abs(h - 11.7382) < 0.018) vertices[j + 2] = base + deck;
    else if (Math.abs(h - 8.8068) < 0.018) vertices[j + 2] = base + foot;
    else continue;
    points.add(vertices[j] + "/" + vertices[j + 1]);
  }
  return points.size === 10 ? { ...shape, vertices } : shape;
}

function lesson(f, p, x, y, w, h, cols = 2) {
  p.box(x, y - 0.13, 0.063, w + 0.46, h + 0.29, 0.24, cream);
  glazing(f, p, x, y, w, h, { z: 0.323, cols, bar: 0.162, tint: sail, kind: 1 });
  p.box(x, y + h * 0.48, 0.394, w, 0.21, 0.16, oxblood);
  p.box(x, y - 0.31, 0.19, w + 0.61, 0.34, 0.62, stone);
  if (f.fine) for (const s of [-1, 1]) p.box(x + s * (w / 2 + 0.26), y + h + 0.03, 0.116, 0.85, 0.83, 0.34, cream);
}

function wings(f, p, x, y) {
  // Glass block flanked by two large lights and resting on short red
  // vents. The ten vertical bands line up at both levels.
  const w = 24.19;
  p.box(x, y - 0.13, 0.072, w + 0.48, 8.47, 0.23, sail);
  for (const d of [-10.13, 10.13]) glazing(f, p, x + d, y, 3.21, 8.02, { tint: sail, z: 0.341 });
  glazing(f, p, x, y + 1.81, 15.84, 6.19, { cols: 10, rows: 3, tint: sail, z: 0.341, bar: 0.206 });
  glazing(f, p, x, y, 15.87, 1.59, { cols: 5, tint: oxblood, z: 0.346, bar: 0.24 });
  p.box(x, y - 0.28, 0.236, w + 0.53, 0.31, 0.58, dark);
  for (const d of [-12.38, 12.38])
    for (const a of [y - 0.54, y + 7.99]) p.box(x + d, a, 0.144, 0.81, 0.88, 0.42, cream);
}
function main(f, p) {
  const x = f.w / 2,
    h = f.h;
  p.box(x, h - 0.34, 0.17, f.w, 0.36, 0.68, steel);
  p.box(x, h - 0.05, 0.02, 38.65, 1.13, 0.82, brick);
  p.box(x, h + 1.03, 0.016, 39, 0.24, 1.18, steel);
  p.form(
    [
      [x - 4, h - 1.27],
      [x - 4, h + 1.42],
      [x, h + 2.84],
      [x + 4, h + 1.42],
      [x + 4, h - 1.27],
      [x + 0.93, h - 1.27],
      [x + 0.93, h - 3.11],
      [x - 0.93, h - 3.11],
      [x - 0.93, h - 1.27],
    ],
    0.43,
    cream,
  );
  if (f.dist < 235) {
    for (const s of [-1, 1])
      for (let k = 0; k < 3; k++)
        stroke(p, x + s * 0.17, h + 1.59 - k * 0.57, x + s * 3.42, h + 0.48 - k * 0.57, 0.48, 0.156, stone);
    stroke(p, x, h + 1.99, x, h - 2.81, 0.49, 0.39, stone);
  }
  for (let j = -2; j <= 2; j++) {
    const a = x + j * 8.43,
      spring = h - 11.93;
    if (j) lesson(f, p, a, 2.77, 6.04, 6.42);
    lesson(f, p, a, h - 27.43, 6.04, 8.52);
    p.box(a, h - 18.45, 0.181, 6.24, 4.49, 0.41, steel);
    p.box(a, h - 18.39, 0.31, 6.03, 4.18, 0.173, 0x777978);
    // Round upper light above a shallow, opaque spandrel.
    p.form(arc(a, spring, 3.08, 3.4), 0.202, 0x465d6b);
    glazing(f, p, a, h - 13.86, 6.02, 1.91, { cols: 2, z: 0.29, tint: oxblood });
    archTrim(p, a, spring, 0.229, 3.09, 3.43, 0.29, oxblood);
    archTrim(p, a, spring, 0.27, 3.39, 3.71, 0.42, dark);
    archTrim(p, a, spring, 0.35, 3.72, 4.06, 0.41, brick);
    if (f.fine) {
      stroke(p, a, spring, a, spring + 3.49, 0.381, 0.116, sail);
      stroke(p, a - 2.82, spring + 1.28, a + 2.82, spring + 1.28, 0.37, 0.11, sail);
    }
  }
  p.box(x, 0.12, 0.081, 7.66, 9.62, 0.27, shadow);
  glazing(f, p, x, 0.3, 5.81, 8.66, { z: 0.41, kind: 3, cols: 2, tint: 0xa33330, bar: 0.29, transom: 2.14 });
  p.box(x, 0.03, 0.56, 7.61, 0.31, 1.41, stone);
  p.box(x, 10.39, 0.19, 8.61, 2.73, 0.45, cream);
  for (const a of [x - 4.61, x + 4.61]) p.box(a, 0.08, 0.17, 1.33, 9.72, 0.68, brick);
}

function stairs(f, p) {
  const n = 7,
    top = f.h < 3 ? deck : 11.74,
    low = f.h,
    run = 6.42,
    front = 0.69;
  const step = (top - low) / n,
    x = f.w / 2;
  for (let i = 0; i < n; i++) {
    const z = front - ((i + 0.5) * run) / n,
      y = low + (i + 1) * step;
    p.box(x, low - 0.57, z, f.w, y - low + 0.67, run / n + 0.04, stone);
    p.box(x, y + 0.02, z + 0.13, f.w, 0.15, run / n + 0.28, 0xdcd2bd);
  }
  p.box(x, -0.42, 0.98, f.w, low + 0.49, 1.09, stone);
  p.box(x, top - 0.15, -17.83, f.w + 1, 0.34, 24.32, 0xc6bca9);
  for (const a of [0.32, 8.74, 17.18, 25.73, 34.12, 42.59]) {
    // Rotate into the direction of the flight for the sloping rail.
    const r = pivot(p, a, front, Math.PI / 2);
    for (const t of [0.04, 0.5, 0.97]) r.box(t * run, low + t * (top - low), 0, 0.15, 3.43, 0.15, steel);
    for (const y of [1.86, 3.23]) {
      const d = top - low;
      r.box(run / 2, low + d / 2 + y - 0.08, 0, Math.hypot(run, d), 0.16, 0.16, steel, Math.atan2(d, run));
      r.box(run + 0.89, top + y - 0.08, 0, 1.81, 0.16, 0.16, steel);
    }
    r.box(run + 1.77, top + 0.12, 0, 0.15, 3.21, 0.15, steel);
  }
  p.apron(
    [
      [-1, 0],
      [44, 0],
      [44, 3.5],
      [-1, 4.28],
    ],
    0xd4ccba,
  );
}
function draw(f, p) {
  const { w, h, bearing: a, base } = f,
    x = w / 2;
  if (f.front) main(f, p);
  else if (a > 77 && a < 82 && Math.abs(w - 43) < 0.1 && !base) stairs(f, p);
  else if (a > 77 && a < 82 && !base && w < 9) {
    p.box(x, 0.17, 0.26, w - 0.13, h + 2.17, 0.51, brick);
    for (const u of [0.83, w - 0.83]) {
      p.box(u, 0.11, 0.48, 1.5, h + 2.66, 1.1, brick);
      p.box(u, h + 2.74, 0.46, 1.72, 0.26, 1.35, stone);
    }
    p.box(x, 2.81, 0.61, w - 2.91, h - 0.53, 0.29, stone);
    p.sign(x, h + 0.4, 0.79, w - 3.02, 1.43, "HAGGERTY", shadow, cream);
  } else if (!base && h > 40) {
    if (a < 100) for (const y of [12.49, 26.26]) wings(f, p, x, y);
    else
      for (let k = 0; k < 3; k++) for (const y of [12.49, 26.26]) lesson(f, p, 10.64 + 21.27 * k, y, 14.4, 7.94, 5);
    p.box(x, 8.29, 0.15, w, 0.58, 0.63, dark);
    p.box(x, 35.67, 0.1, w, 0.51, 0.49, dark);
    p.box(x, 42.63, 0.09, w + 0.32, 0.42, 0.61, steel);
  } else if (!base && h > 13) {
    const count = Math.round(w / 14.21);
    for (let i = 0; i < count; i++) lesson(f, p, ((i + 0.5) * w) / count, 3.16, 8.21, 6.51, 3);
    p.box(x, h - 0.41, 0.08, w, 0.42, 0.63, steel);
    glazing(f, p, x, h - 2.77, w - 0.34, 2.01, { cols: count * 6, tint: sail });
  } else if (!base && w > 29) {
    p.box(x, h, 0.08, w, 1.78, 0.45, brick);
    p.box(x, h + 1.71, 0.11, w, 0.29, 0.66, stone);
    for (let j = 0; j < 7; j++) p.box(1.1 + j * 4.47, h + 1.93, 0.13, 0.14, 1.54, 0.14, steel);
    p.box(x, h + 3.33, 0.12, w, 0.14, 0.14, steel);
  } else if (base > 12 && h > 24 && w > 20) {
    for (const y of [1.74, 14.19]) lesson(f, p, x, y, w - 8, 7.21, 5);
  }
  return true;
}

// A separate 10 ft footprint covers the same landing and part of the stairs.
// Retain the selected solid below its paving, gated on the matching school.
export const plaza = {
  name: "Haggerty School entrance plaza",
  kind: "stone",
  tone: 0xb5ad9f,
  roof: stone,
  use: "academic",
  frontWidth: 40.17,
  bearing: 79.53,
  floors: 1,
  minH: 3.1,
  height: 4.03,
  dependsOn: 8998,
  draw(f, p) {
    if (f.front) {
      const y = deck - 0.21; // Allow for the 0.29 ft difference between the two site bases.
      for (const x of [-1.46, 43.49]) {
        p.box(x, y - 0.34, -12.74, 0.71, 1.65, 21.26, brick);
        p.box(x, y + 1.27, -12.74, 0.85, 0.21, 21.33, cream);
        for (let j = 0; j < 6; j++) p.box(x, y + 1.39, -2.19 - 4.17 * j, 0.11, 1.97, 0.11, steel);
        p.box(x, y + 3.26, -12.74, 0.152, 0.15, 21.33, steel);
      }
    }
    return true;
  },
};
