// 385-53 behind 284 Norfolk. The existing dock is on AT&T Z-4,
// separate from the brick tower. Its five clipped heads are visible
// in elevation. Verizon C-1 labels the off-centre ridge and storage.
import { signature } from "../homes/roof-levels.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { facing } from "./joinery.mjs";
import { arcade } from "./arcade.mjs";

const brick = 0x8a4a3c,
  rim = 0x4a4643,
  deck = 0x918b81,
  zinc = 0xb3b1a4,
  steel = 0x55554d,
  shade = 0x3e3b38,
  foot = 4.195;
export const norfolkDock = {
  725: {
    bearing: 294.74,
    // Inside the mapped parking area, looking back at the dock.
    courtView: [4044, -2357, 4091, -2382],
    frontWidth: 51.75,
    minH: 6,
    kind: "brick",
    tone: brick,
    roof: 0x4d4b49,
    seams: true,
    floors: 1,
    requiresTerrain: true,
    displayShape: ridge,
    paint: dock,
    exteriorNote:
      "The loading wing appears in a 2018 west elevation with five clipped openings and a landing. The 2022 plan, 2021 scan and later aerials guide the vent and uneven roof slopes. The platform meets Walk’s grade. The depth behind it, loading panels, finishes and step detail are estimates.",
  },
};

// Keep the four wall lines and the open bottom. There are two
// eave heights and a shallow rise only 8.71 ft back from the yard.
function ridge(shape, size) {
  if (signature(shape) !== 885458665) return shape;
  const vertices = new Float32Array(30),
    v = shape.vertices;
  vertices.set(v);
  for (const j of [1, 3]) vertices[3 * j + 2] = size.base + 16.07;
  for (const j of [4, 7]) vertices[3 * j + 2] = size.base + 15.505;
  for (const [a, b, k] of [
    [1, 7, 8],
    [3, 4, 9],
  ]) {
    for (let c = 0; c < 2; c++)
      vertices[3 * k + c] = v[3 * a + c] + ((v[3 * b + c] - v[3 * a + c]) * 8.709) / 24.09;
    vertices[3 * k + 2] = size.base + 16.931;
  }
  // Split both gable ends at the same vertices as the roof.
  const index = new Uint32Array([
    0, 1, 2, 0, 3, 1, 4, 9, 0, 9, 3, 0, 5, 4, 0, 6, 4, 5, 6, 7, 4, 2, 7, 6, 2, 1, 8, 2, 8, 7, 9, 8, 1, 3, 9, 1, 4,
    7, 8, 9, 4, 8,
  ]);
  return { ...shape, index, vertices };
}

function dock(f, p) {
  const w = f.w;
  if (f.front) {
    // Stop short of the tower at the right return.
    const end = 49.926;
    p.box(end / 2, f.h - 0.714, 0.142, end, 0.716, 0.407, steel);
    p.box(end / 2, f.h - 0.22, 0.17, end, 0.269, 0.601, rim);
    p.box(end / 2, f.h - 0.527, 0.356, end, 0.121, 0.124, zinc);
    p.box(end / 2, 16.841, -8.709, end, 0.157, 0.41, rim);
    ventilation(f, p);
    loading(f, p);
  } else if (facing(f, 23.82, 0.18)) {
    const peak = w * (1 - 8.709 / 24.09);
    for (const [x, y, u, v] of [
      [0, 15.505, peak, 16.931],
      [peak, 16.931, w, 16.07],
    ]) {
      rail(p, x, y - 0.109, u, v - 0.109, 0.171, 0.304, 0.409, rim);
      if (f.fine) rail(p, x, y - 0.486, u, v - 0.486, 0.124, 0.329, 0.309, steel);
    }
  } else if (facing(f, 114.74, 0.16)) {
    // Leave the short shared corner at the foot of the tower bare.
    const start = 0.943;
    p.box((w + start) / 2, 15.136, 0.07, w - start, 0.377, 0.177, rim);
  }
  return true;
}

function ventilation(f, p) {
  // The only front projection on the plan is a short grille on the
  // storage end. The proposed condenser screen is absent in the scan.
  p.box(5.624, 8.298, 0.334, 3.03, 3.932, 1.022, steel);
  p.box(5.624, 8.485, 0.857, 2.68, 3.505, 0.098, shade);
  p.box(5.624, 12.149, 0.369, 3.269, 0.219, 1.261, zinc);
  const n = f.fine ? 14 : 5;
  for (let i = 0; i < n; i++) p.box(5.624, 8.598 + (3.229 * i) / n, 0.949, 2.642, 1.868 / n, 0.157, 0x7d8079);
}
// Z-4 gives the spacing and cut corners viewed from the yard.
// The front of the platform is clear in the scan. Its top is close
// to four feet above the drive. The shadow behind the beam, the
// backs of the bays and the short access flight are illustrative.
const spans = [
  [9.935, 16.581],
  [17.183, 24.243],
  [24.936, 32.031],
  [32.754, 39.883],
  [40.569, 47.466],
];
function loading(f, p) {
  const head = 11.174,
    back = 2.478;
  const zones = [];
  let prev = -Infinity;
  for (const [a, b] of spans) {
    zones.push([prev, a, 0], [a, b, back, head, foot - 0.3]);
    prev = b;
  }
  zones.push([prev, Infinity, 0]);
  f.recess = arcade(f, head, zones);
  p.box(28.781, 11.294, 0.088, 39.236, 1.147, 0.413, 0x908d82);
  p.box(28.781, 12.383, 0.222, 39.414, 0.201, 0.333, zinc);
  p.box(28.781, 11.186, 0.303, 39.418, 0.162, 0.336, steel);
  for (const [a, b] of spans) {
    const w = b - a,
      x = (a + b) / 2;
    p.box(x, foot - 0.138, 0.139 - back, w - 0.041, head - foot + 0.159, 0.22, shade);
    p.box(x, head - 0.153, -back / 2, w, 0.201, back + 0.133, steel);
    for (const [u, sign] of [
      [a, 1],
      [b, -1],
    ]) {
      p.box(u, foot - 0.078, -1.089, 0.168, head - foot + 0.192, back + 0.248, 0x6d655a);
      p.box(u - sign * 0.141, foot - 0.026, 0.158, 0.345, head - foot + 0.135, 0.347, deck);
      p.box(u - sign * 0.171, foot + 0.071, 0.364, 0.115, head - foot + 0.063, 0.134, zinc);
      // Deep haunches below the leading edge. Keep both ends at distance.
      rail(p, u, head - 0.753, u + sign * 0.647, head, 0.077, 0.244, 0.521, deck);
      if (f.fine) rail(p, u, head - 0.834, u + sign * 0.694, head - 0.071, 0.297, 0.097, 0.117, zinc);
    }
    if (f.fine)
      for (let j = 1; j < 6; j++) p.box(x, foot + j * 1.089, 0.261 - back, w - 0.29, 0.045, 0.073, 0x55514b);
  }
  // Stair returns across the right end of the platform. Nothing is
  // drawn on 385-56. The low wall on the other side stays unbroken.
  const a = 9.248,
    b = 33.159,
    stop = 48.133;
  p.box((a + stop) / 2, -0.229, 0.365, stop - a, foot - 0.063, 1.008, deck);
  p.box((a + stop) / 2, foot - 0.318, -0.701, stop - a, 0.318, 3.289, 0xaca698);
  p.box((a + b) / 2, foot - 0.381, 0.875, b - a, 0.211, 0.193, steel);
  p.box((a + b) / 2, foot - 0.238, 1.277, b - a, 0.24, 0.856, deck);
  // Three full panels and the start of a fourth are visible below
  // the lip of the dock. The rising flight covers the rest.
  for (const u of [9.593, 16.882, 24.589, 32.393]) {
    p.box(u, -0.117, 0.898, 0.601, foot - 0.271, 0.181, 0xa9a298);
    p.box(u, foot - 1.638, 1.067, 0.418, 1.247, 0.356, rim);
  }
  const last = 41.477,
    width = 4.053,
    center = 2.968,
    base = ground(f, b, center);
  for (let i = 0; i < 7; i++) {
    const top = base + ((i + 1) * (foot - base)) / 7,
      run = (last - b) / 7;
    p.box(b + (i + 0.5) * run, -0.205, center, run + 0.009, top + 0.205 - (f.fine ? 0.117 : 0), width, deck);
    if (f.fine) p.box(b + (i + 0.5) * run, top - 0.124, center, run + 0.03, 0.124, width + 0.022, 0xaaa79c);
  }
  p.box((stop + last) / 2, -0.228, center, stop - last, foot + 0.228, width, deck);
}
