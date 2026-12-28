// The City address point at 52 Russell and the 204 Elm St North parcel
// refer to the same brick church. The 30.19 ft porch is the front frame.
import { rail, archTrim, arched, roundHead, stroke } from "../district-stonework.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { sectionShell } from "./survey-section.mjs";
import { seamedPlane } from "./standing-seams.mjs";
import { glazing } from "./glazing.mjs";
import { steps } from "./elm-steps.mjs";
import section from "./elm-section.json" with { type: "json" };

const brick = 0x904938,
  sun = 0xa9634c,
  deep = 0x693932,
  chalk = 0xf8f5e9,
  white = 0xedeae3,
  ivory = 0xe6e1d5,
  ash = 0xbfbab0,
  silver = 0xcccfc9,
  dark = 0x48403a,
  slate = 0x797c7d,
  plinth = 0x97938a,
  glass = 0x48545b;
export const elmChurch = {
  name: "West Somerville Church of the Nazarene",
  kind: "brick",
  tone: brick,
  roof: 0x9b9d9e,
  bearing: 47.426,
  frontWidth: 30.19,
  floors: 1,
  minH: 5.1,
  minW: 5.76,
  groundSection: true,
  terrace: true,
  seams: true,
  peak: 43.276,
  displayShape: (shape, size) =>
    sectionShell(
      shape,
      size,
      section,
      [30, 50],
      [
        [3, 20.49, -8.03, 42.82],
        [12, 15.21, 0, 34.53],
        [24, 15.18, -6.92, 37.64],
        [19, 14.85, -69.97, 37.64],
      ],
    ),
  shapeNote:
    "Laser sections locate the four porch columns, the landing and the two roof ridges. The railings and window divisions are illustrated.",
  draw,
};

function shaft(p, x) {
  const z = -1.542;
  // The two pairs of short stepped plinths land beside the high treads.
  p.box(x, -0.289, z, 2.246, 7.338, 2.338, plinth);
  p.box(x, 6.938, z, 2.354, 0.273, 2.456, silver);
  p.column(x, 7.19, z, 1.935, 0.159, ivory);
  p.column(x, 7.331, z, 1.766, 0.146, ash);
  p.column(x, 7.452, z, 1.623, 0.175, chalk);
  p.column(x, 7.61, z, 1.396, 14.695, white);
  p.column(x, 22.264, z, 1.507, 0.149, ash);
  p.column(x, 22.405, z, 1.663, 0.29, white);
  p.column(x, 22.676, z, 1.902, 0.176, chalk);
  p.box(x, 22.806, z, 2.093, 0.294, 2.11, ivory);
  p.box(x, 23.074, z, 2.191, 0.341, 2.243, chalk);
  // Pilasters on the brick wall behind the free-standing columns.
  p.box(x, 7.024, -6.773, 1.426, 16.374, 0.545, ivory);
  p.box(x, 22.579, -6.613, 1.944, 0.384, 0.735, chalk);
  p.box(x, 22.968, -6.619, 2.123, 0.414, 0.782, ivory);
}
function opening(f, p, x, y, r, h, z, door = false) {
  const spring = y + h,
    H = door ? 1.6 : r * 0.95;
  roundHead(p, x, spring, z + 0.057, r + 0.258, H + 0.267, 0.693, sun, brick, 15);
  arched(p, x, spring, z + 0.104, r + 0.104, H + 0.132, y - 0.17, dark);
  arched(p, x, spring, z + 0.125, r, H, y, glass);
  archTrim(p, x, spring, z + 0.198, r, H, 0.246, chalk);
  for (const s of [-1, 1]) p.box(x + s * (r + 0.126), y - 0.177, z + 0.161, 0.262, h + 0.196, 0.233, ivory);
  const w = r * 2;
  p.box(x, spring - 0.06, z + 0.186, w + 0.183, 0.159, 0.251, white);
  const count = r > 2.35 ? 5 : 4;
  for (let i = 1; i < count; i++) {
    const dx = (w * i) / count - r;
    const high = H * Math.sqrt(1 - (dx / r) ** 2);
    stroke(p, x + dx, spring, x + dx, spring + high, z + 0.213, 0.086, white);
  }
  if (door) {
    for (const s of [-1, 1]) {
      const a = x + s * (r / 2);
      p.box(a, y, z + 0.267, r - 0.056, h, 0.218, white);
      if (f.fine)
        for (const k of [-1, 1])
          for (let i = 0; i < 4; i++) {
            const u = a + k * 0.593,
              Y = y + (i * h) / 4 + 0.194;
            p.box(u, Y, z + 0.393, 0.971, 1.271, 0.068, ash);
            p.box(u, Y + 0.091, z + 0.449, 0.847, 1.127, 0.071, chalk);
          }
      p.box(x + s * 0.267, y + 3.18, z + 0.571, 0.147, 0.493, 0.167, dark);
    }
  } else {
    glazing(f, p, x, y, w, h, { kind: 1, tint: ivory, bar: 0.109, cols: count, rows: h > 8 ? 6 : 4, z: z + 0.22 });
    p.box(x, y - 0.293, z + 0.247, w + 0.79, 0.279, 0.526, ash);
  }
}
function rake(p, x, y, X, Y, z, width = 0.367) {
  rail(p, x, y - 0.366, X, Y - 0.366, z - 0.07, width + 0.319, 0.854, ash);
  rail(p, x, y - 0.137, X, Y - 0.137, z + 0.094, width + 0.071, 0.728, white);
  rail(p, x, y + 0.071, X, Y + 0.071, z + 0.111, 0.162, 0.883, chalk);
  rail(p, x, y + 0.237, X, Y + 0.237, z - 0.016, 0.137, 0.992, slate);
}
function portico(f, p) {
  f.recess = arcade(f, 23.438, [[-Infinity, Infinity, 6.994]]);
  p.box(14.845, 23.301, -3.495, 30.58, 0.21, 7.38, ivory);
  steps(f, p);
  for (let j = 0; j < 4; j++) shaft(p, 1.153 + 8.796 * j);
  const center = 14.347;
  for (const j of [-1, 0, 1]) {
    const x = center + j * 8.796;
    opening(f, p, x, j === 0 ? 7.083 : 9.029, j === 0 ? 2.677 : 1.906, j === 0 ? 6.907 : 5.34, -6.984, j === 0);
    // Small horizontal panels in the upper band.
    p.box(x, 18.68, -6.951, 2.625, 2.24, 0.231, sun);
    p.box(x, 18.893, -6.787, 2.209, 1.824, 0.202, j === 0 ? dark : 0x9d7662);
    if (j && f.fine) for (let i = 0; i < 6; i++) p.box(x, 18.947 + 0.31 * i, -6.647, 2.007, 0.132, 0.103, 0xb58e77);
  }
  p.box(center, 13.164, -6.892, 31.006, 0.383, 0.235, 0xad7961);
  for (const [y, h, d, color] of [
    [23.302, 0.193, 0.984, ash],
    [23.472, 0.339, 1.086, chalk],
    [23.774, 0.248, 0.864, ash],
    [24, 1.055, 0.691, white],
    [25.026, 0.228, 0.906, ivory],
    [25.213, 0.162, 1.008, ash],
    [25.364, 0.264, 1.285, chalk],
    [25.617, 0.224, 1.485, white],
  ]) {
    p.box(14.92, y, -0.028, 30.89, h, d, color);
  }
  p.form(
    [
      [-0.35, 25.73],
      [30.17, 25.73],
      [14.366, 34.449],
    ],
    0.376,
    white,
  );
  for (let i = 0; i < 13; i++) {
    const half = 13.383 - i * 1.059;
    p.box(14.673, 26.112 + i * 0.582, 0.409, half * 2, 0.058, 0.084, ash);
  }
  rake(p, -0.557, 25.882, 14.366, 34.448, 0.532, 0.52);
  rake(p, 14.366, 34.448, 30.412, 25.62, 0.532, 0.52);
  rake(p, -6.56, 26.38, 14.201, 38.093, -6.68);
  rake(p, 14.201, 38.093, 36.976, 25.187, -6.829);
}

function lantern(f, p) {
  f.kind = "wood";
  f.tone = white;
  const w = f.w;
  for (const [h, d, tint] of [
    [42.28, 0.372, ivory],
    [42.63, 0.441, ash],
    [42.818, 0.624, chalk],
    [43.112, 0.642, white],
    [43.311, 0.664, slate],
  ]) {
    p.box(w / 2, h - f.base, d / 2 - 0.118, w + 2 * d - 0.218, 0.236, d, tint);
  }
  for (const x of [0.191, w - 0.191]) p.box(x, 0, 0.064, 0.371, 42.606 - f.base, 0.21, chalk);
}
function roof(f, p) {
  if (f.roof?.length !== 14) return;
  for (const t of f.roof) {
    const tri = t.map(([a, b, y]) => [(a - f.X) * f.u + (b - f.Y) * f.v, (a - f.X) * f.v - (b - f.Y) * f.u, y]);
    if (tri[0][2] < 42)
      seamedPlane(f, p, tri, () => ({ tone: 0x90918d, spacing: 0.715, seam: 0x6b6e6b, courses: true }));
  }
  // The high dark rectangle near the rear eave has a separate cap.
  p.box(4.472, 29.332, -66.428, 7.766, 10.563, 3.966, deep);
  p.box(4.472, 39.344, -66.428, 8.023, 0.477, 4.201, brick);
  p.box(4.472, 39.817, -66.428, 8.117, 0.343, 4.278, plinth);
  for (const x of [2.48, 6.272]) p.box(x, 40.154, -66.428, 2.812, 0.086, 2.443, 0x363433);
}
function hood(f, p, x) {
  const base = (f.rise?.(x, 3.41) ?? 0) + 0.593;
  p.box(x, base - 0.61, 1.919, 7.77, 0.627, 4.326, plinth);
  p.box(x, base, 0.118, 4.276, 8.18, 0.222, ivory);
  p.box(x, base + 0.066, 0.292, 3.587, 7.574, 0.211, white);
  for (const s of [-1, 1]) {
    const a = x + s * 2.881;
    p.box(a, base, 0.236, 0.496, 8.132, 0.397, white);
    p.box(a, base, 3.187, 0.661, 8.122, 0.618, chalk);
    p.box(a, 8.729, 3.187, 0.905, 0.29, 0.888, ash);
    p.box(a, base, 3.187, 0.893, 0.491, 0.865, ash);
    if (f.fine)
      for (let j = 0; j < 4; j++) {
        p.box(x + s * 0.763, base + 0.892 + j * 1.578, 0.423, 1.316, 1.342, 0.106, silver);
        p.box(x + s * 0.763, base + 1.036 + j * 1.578, 0.492, 1.078, 1.083, 0.121, ivory);
      }
    p.box(x + s * 1.329, base + 3.773, 0.702, 0.205, 0.17, 0.329, dark);
    const edge = x + s * 3.755;
    rail(p, x, 11.658, edge, 9.469, 1.974, 0.246, 4.068, slate);
    vergeSide(p, x, edge);
  }
  p.box(x, 8.899, 1.917, 7.663, 0.624, 3.982, white);
  p.form(
    [
      [x - 3.68, 9.417],
      [x + 3.68, 9.417],
      [x, 11.687],
    ],
    3.849,
    ivory,
  );
}
function vergeSide(p, x, edge) {
  rail(p, x, 11.658, edge, 9.469, 4.046, 0.274, 0.319, chalk);
  rail(p, x, 11.297, edge, 9.123, 3.974, 0.203, 0.273, ash);
}
function side(f, p) {
  const left = f.bearing < 200,
    pos = (x) => (left ? x : f.w - x);
  const eave = f.h;
  p.box(f.w / 2, eave - 0.563, 0.131, f.w + 0.692, 0.321, 0.478, ash);
  p.box(f.w / 2, eave - 0.341, 0.289, f.w + 0.727, 0.663, 0.669, white);
  p.box(f.w / 2, eave + 0.181, 0.381, f.w + 0.794, 0.248, 0.867, chalk);
  p.box(f.w / 2, 6.836, 0.068, f.w, 0.394, 0.226, 0xbaa78e);
  const axis = pos(54.02);
  for (const t of [13.87, 28.469, 42.606]) {
    const x = pos(t);
    p.box(x, 1.589, 0.181, 5.365, 4.111, 0.292, sun);
    glazing(f, p, x, 1.677, 4.597, 3.541, { kind: 4, cols: 3, rows: 2, z: 0.391, tint: white });
    opening(f, p, x, 9.278, 2.483, 11.021, 0);
  }
  glazing(f, p, axis, 14.138, 3.153, 6.217, { rows: 2, cols: 2, tint: white, bar: 0.241 });
  p.box(axis, 13.841, 0.197, 3.965, 0.259, 0.462, ash);
  for (const x of [pos(5.419), pos(47.164)]) {
    p.column(x, 0.437, 0.267, 0.273, eave - 0.506, ivory);
    p.box(x, eave - 0.814, 0.394, 0.497, 0.497, 0.342, white);
  }
  hood(f, p, axis);
}
function draw(f, p) {
  if (f.front) {
    roof(f, p);
    portico(f, p);
  } else if (f.base > 30) lantern(f, p);
  else if (f.w > 6.7 && f.w < 7.22) {
    f.recess = arcade(f, 23.44, [[-Infinity, Infinity, null]]);
    f.tone = white;
    f.kind = "wood";
    p.box(f.w / 2, 23.292, 0.048, f.w + 0.162, 1.809, 0.413, ivory);
    p.box(f.w / 2, 24.973, 0.239, f.w + 0.281, 0.767, 0.682, chalk);
  } else {
    p.box(f.w / 2, -0.368, 0.074, f.w, 2.998, 0.197, plinth);
    if (f.w > 60) side(f, p);
    else if (f.w > 40) {
      rake(p, 0, 25.35, 22.318, 38.039, 0.239);
      rake(p, 22.318, 38.039, f.w, 26.259, 0.239);
      p.box(f.w / 2, 6.824, 0.063, f.w, 0.314, 0.232, ash);
      for (const x of [8.145, 21.3, 34.578])
        glazing(f, p, x, 1.376, 4.283, 3.811, { cols: 3, rows: 2, kind: 4, tint: ivory });
    } else {
      p.box(f.w / 2, 6.836, 0.053, f.w, 0.408, 0.307, ash);
      p.box(f.w / 2, 13.178, 0.082, f.w, 0.409, 0.276, sun);
    }
  }
  return true;
}
