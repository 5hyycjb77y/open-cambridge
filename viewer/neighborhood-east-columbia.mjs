// 299 Columbia, the smaller of the two gabled houses on 79-17.
// Feet from the court gable or along the long wall facing the drive.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, brass, ink } from "./neighborhood-east-joinery.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { finishes } from "./district-wall.mjs";
import { wallSections } from "./shopfronts/arcade.mjs";
import { rail } from "./district-stonework.mjs";
import { light, letters } from "./shopfronts/joinery.mjs";

const chalk = 0xeeeae1, linen = 0xd9ddda, blue = 0x8ba1ad, navy = 0x283b56;
const slate = 0x61666a, mortar = 0xa09588, iron = 0x393431, tread = 0xb4a695;
const width = 22.891, length = 30.476, sill = 2.39, floor = 2.31;
const front = [18.185, 13.287, 25.055, 17.847];
const rear = [17.775, 9.624, 24.997, 18.138];

export const columbia = {
  5904: site("434-22", "299 Columbia Street", "wood", blue, 2, 112.11, "residential", {
    sourceParcels: "[[6527,100]]", sourceDate: "2010-04-14", sourcePeak: 25.863, sourceHeight: 25.5,
    displayShape: gable, frontWidth: width, requiresTerrain: true, roof: 0x76716c,
    groundSection: "piers", address: "299 Columbia Street", courtView: [4298, -2695, 4280, -2676],
    exteriorSource: {
      label: "City of Cambridge · Columbia Street in 2023 and 2024",
      url: "https://experience.arcgis.com/experience/a787915721824e38bacf603ba05df035",
    },
    exteriorNote: "The smaller house behind 301 has a blue door with two tall panes. Its steps turn along the gable. The City footprint and laser scan trace a second, covered entrance on the drive side. The sheltered door, rear windows, railings and colors are estimates.",
  }),
};

// Keep the four surveyed corners. On this solid only, close the south
// wall across the short 2010 bump. The covered space is open below a
// much wider shed roof in the footprint, laser scan and both City views.
function gable(shape, { base }) {
  if (base !== 11.598785400390625 || signature(shape) !== 2470356788) return shape;
  const vertices = Array.from(shape.vertices.slice(15, 45));
  for (const [i, j, k, [l, x, h, r]] of [[2, 3, 4, front], [6, 8, 9, rear]]) {
    vertices[i * 3 + 2] = base + l;
    vertices[j * 3 + 2] = base + r;
    for (const a of [0, 1]) {
      const u = vertices[i * 3 + a], v = vertices[j * 3 + a];
      vertices[k * 3 + a] = u + (v - u) * x / width;
    }
    vertices[k * 3 + 2] = base + h;
  }
  const index = [
    0, 1, 2, 1, 3, 2, 3, 4, 2,
    3, 5, 6, 3, 1, 5,
    5, 7, 6, 7, 8, 6, 8, 9, 6,
    7, 0, 8, 8, 0, 2,
    2, 4, 9, 8, 2, 9, 9, 3, 6, 9, 4, 3,
    5, 1, 7, 7, 1, 0,
  ];
  return { vertices, index, floor: shape.floor };
}

function baseTrim(f, p) {
  f.recess = face => {
    const wall = face[2].district;
    if (!wall) return [face];
    const lower = {
      ...wall, color: wall.color.clone().setHex(mortar),
      uv: wall.uv.map(([, offset]) => [finishes.indexOf("concrete"), offset]),
    };
    return wallSections(f, [
      [-Infinity, Infinity, -Infinity, 2.22, 0, lower],
      [-Infinity, Infinity, 2.22, Infinity, 0],
    ])(face);
  };
  p.box(f.w / 2, 2.105, 0.082, f.w, 0.39, 0.207, linen);
  if (f.fine) {
    p.box(f.w / 2, 2.435, 0.1, f.w, 0.072, 0.298, chalk);
    for (const x of [0.169, f.w - 0.169])
      p.box(x, 2.47, 0.051, 0.356, (x < 1 ? f.left : f.right) - 2.64, 0.164, chalk);
  }
}

function sash(f, p, x, y, w, h, cols = 1, rows = 2) {
  light(f, p, x, y, w, h, { cols, rows, frame: chalk, z: 0.183, kind: 0, bar: 0.107 });
  if (!f.fine && f.dist > 270) return;
  for (const side of [-1, 1]) p.box(x + side * (w / 2 + 0.204), y - 0.189, 0.11, 0.218, h + 0.388, 0.241, linen);
  p.box(x, y + h + 0.135, 0.133, w + 0.686, 0.223, 0.261, linen);
  p.box(x, y - 0.218, 0.18, w + 0.745, 0.174, 0.424, chalk);
  if (f.fine) {
    p.box(x, y + h + 0.237, 0.139, w + 0.801, 0.062, 0.328, chalk);
    if (h > 2) p.box(x, y - 0.36, 0.095, w + 0.546, 0.134, 0.209, linen);
  }
}

function entrance(f, p, x, y, court) {
  const w = court ? 3.28 : 2.925;
  p.box(x, y, 0.117, w + 0.748, 7.032, 0.254, linen);
  p.box(x, y + 0.086, 0.216, w + 0.16, 6.718, 0.125, slate);
  p.box(x, y + 0.129, 0.283, w, 6.598, 0.121, navy);
  p.box(x, y - 0.04, 0.25, w + 0.751, 0.176, 0.578, tread);
  if (court) {
    for (const u of [x - 0.49, x + 0.73])
      light(f, p, u, y + 3.448, 0.594, 3.012, { frame: navy, kind: 0, z: 0.458 });
    letters(f, p, 2.46, y + 3.73, 0.157, 1.174, 0.72, "299", ink, chalk);
  } else {
    light(f, p, x, y + 3.04, 2.057, 3.134, { frame: linen, rows: 2, cols: 2, z: 0.49, kind: 0 });
  }
  if (!f.fine) return;
  p.box(x, y + 6.992, 0.163, w + 0.927, 0.11, 0.415, chalk);
  for (const u of [x - 0.214 * w, x + 0.214 * w]) {
    p.box(u, y + 0.656, 0.376, w * 0.32, 2.069, 0.084, 0x3c506a);
    p.box(u, y + 0.778, 0.411, w * 0.246, 1.839, 0.051, navy);
  }
  const edge = x - w / 2 + 0.241;
  p.box(edge, y + 2.705, 0.401, 0.184, 0.539, 0.154, brass);
  p.box(edge + 0.107, y + 2.866, 0.533, 0.342, 0.079, 0.105, brass);
  if (court) {
    // Narrow conduit and the lamp and box between it and the door.
    p.column(4.766, 2.486, 0.103, 0.078, 14.799, slate);
    p.box(4.766, 17.225, 0.119, 0.196, 0.35, 0.226, slate);
    p.box(5.431, 5.884, 0.22, 0.962, 1.133, 0.495, iron);
    p.box(5.431, 6.981, 0.216, 1.054, 0.131, 0.575, ink);
    p.box(5.431, 6.396, 0.475, 0.391, 0.183, 0.05, brass);
    p.box(5.49, 8.698, 0.273, 0.39, 0.68, 0.336, 0xffe1a4);
    for (const h of [8.573, 9.372]) p.box(5.49, h, 0.28, 0.536, 0.133, 0.524, ink);
  }
}

// Run in +x along the descending treads. On the court this turns left
// against the house. Under the shed it runs out from the long wall.
function flight(f, p, y, ground, run, width, both) {
  const rise = (y - ground) / 4, step = run / 3;
  for (let i = 0; i < 3; i++) {
    const x = (i + 0.5) * step, top = y - (i + 1) * rise;
    p.box(x, ground - 0.386, width / 2, step, top - ground + 0.211, width, mortar);
    p.box(x + 0.029, top - 0.176, width / 2, step + 0.062, 0.176, width + 0.059, tread);
    if (f.fine) p.box(x + step / 2 + 0.04, top - 0.125, width / 2, 0.052, 0.089, width + 0.064, linen);
  }
  for (const d of (both ? [0.132, width - 0.132] : [0.132])) {
    for (const [x, h] of [[0.09, y - rise], [run - 0.189, y - 3 * rise]])
      p.box(x, h - 0.069, d, 0.116, y + 3.172 - (0.52 + 2.89 * x / run) * rise - h, 0.119, iron);
    for (const k of [0.596, 3.058])
      rail(p, -0.126, y + k - 0.46 * rise, run - 0.061, ground + k + 0.616 * rise, d, 0.119, 0.149, iron);
  }
}

function barrier(f, p, left, right, d, base) {
  const span = right - left;
  for (const x of [left, right]) p.box(x, base - 0.054, d, 0.115, 2.981, 0.135, iron);
  for (const y of [0.375, 2.815]) p.box((left + right) / 2, base + y, d, span + 0.164, 0.118, 0.164, iron);
  if (!f.fine) return;
  const intervals = Math.ceil(span / 0.414);
  for (let i = 1; i < intervals; i++)
    p.box(left + span * i / intervals, base + 0.455, d, 0.056, 2.374, 0.057, iron);
}

function court(f, p) {
  // The drive ends on the southeast corner. Meet its last transverse
  // edge, then stop the court well short of the front house at 301.
  // The mapped drive sits at 0.33 ft, this surface at 0.357. Carry
  // the paving an inch and a half over the joint to hide the ground
  // at a grazing angle without moving either edge of the drive.
  const lap = 0.125;
  p.apron([
    [-9.04, 0.628 + lap], [2.474 - lap, 0.808 + lap], [2.342 - lap, 14.245], [3.884, 16.62],
    [20.862, 16.62], [22.062, 11.362], [22.062, 0], [-9.04, 0],
  ], 0x808080, false, "asphalt");
  p.box(8.419, -0.213, 1.909, 4.838, sill + 0.023, 3.818, mortar);
  p.box(8.413, sill - 0.191, 1.935, 4.973, 0.191, 3.87, tread);
  barrier(f, p, 6.052, 10.737, 3.668, sill);
  barrier(f, pivot(p, 10.737, 0, -Math.PI / 2), 0.386, 3.532, 0, sill);
  const bottom = (f.rise?.(2.674, 2.009) ?? 0) + 0.357;
  flight(f, pivot(p, 6, 3.8, Math.PI), sill, bottom, 3.326, 3.582, false);
}

function canopy(f, p) {
  // h in Walk feet from the three-term fit on the lower plane.
  const h = (x, d) => 11.816 + 0.00936 * x - 0.12875 * d;
  const a = 5.613, b = 20.664, edge = 6.709;
  const rim = [[a, 0], [b, 0], [b, edge], [a, edge]];
  const panel = drop => rim.map(([x, d]) => [x, h(x, d) - drop, d]);
  const top = panel(0), bottom = panel(0.384);
  p.form(top, 0, 0x706f6d, "plan");
  p.form(bottom, 0, 0xafa593, "plan");
  for (let i = 1; i <= 3; i++) {
    const j = (i + 1) % 4;
    p.form([top[i], top[j], bottom[j], bottom[i]], 0, linen, i === 2 ? "wall" : "side");
  }
  for (const x of [a + 0.464, 12.979, b - 0.445]) {
    const t = h(x, 6.2) - 0.759;
    p.box(x, floor, 6.2, 0.367, t - floor, 0.377, 0x8a7766);
    for (const y of [floor, t - 0.284]) p.box(x, y, 6.2, 0.47, 0.29, 0.48, linen);
  }
  rail(p, a, h(a, 6.2) - 0.571, b, h(b, 6.2) - 0.571, 6.2, 0.441, 0.418, linen);
  rail(p, a, h(a, edge) - 0.043, b, h(b, edge) - 0.043, edge, 0.134, 0.227, slate);
  if (f.fine) for (const x of [6.077, 8.388, 10.687, 12.979, 15.241, 17.716, 20.219])
    rail(pivot(p, x, 0, -Math.PI / 2), 0, h(x, 0) - 0.463, 6.029, h(x, 6.029) - 0.463, 0, 0.193, 0.146, 0x9d8775);
}

function porch(f, p) {
  // The platform projects farther than the eave on its western half.
  // The short return ends beside the stair rather than across its path.
  const pad = (a, b, depth) => {
    const x = (a + b) / 2;
    p.box(x, 0.034, depth / 2, b - a, floor - 0.225, depth - 0.063, mortar);
    p.box(x, floor - 0.192, depth / 2, b - a, 0.192, depth, tread);
  };
  pad(5.081, 15.665, 8.566);
  pad(15.665, 19.947, 5.409);
  pad(19.947, 20.835, 6.631);
  p.apron([[20.764, 0], [length, 0], [length, 9.039], [20.764, 9.039]], 0x808080, false, "asphalt");
  p.apron([
    [0.841, 0], [5.081, 0], [5.081, 8.566], [15.665, 8.566],
    [15.665, 5.409], [19.947, 5.409], [19.947, 6.631], [20.764, 6.631],
    [20.764, 9.039], [24.607, 9.039], [24.607, 12.129], [0.841, 12.129],
  ], 0xbeb7a9);
  const bottom = (f.rise?.(17.806, 8.283) ?? 0) + 0.357;
  flight(f, pivot(p, 19.947, 5.409, -Math.PI / 2), floor, bottom, 2.874, 4.282, true);
  barrier(f, p, 5.259, 15.468, 8.375, floor);
  p.box(10.382, floor, 8.375, 0.117, 2.957, 0.125, iron);
  barrier(f, pivot(p, 5.259, 0, -Math.PI / 2), 0.285, 8.269, 0, floor);
  entrance(f, p, 14.611, floor, false);
  sash(f, p, 8.766, 4.666, 3.006, 4.619);
  canopy(f, p);
}

function rake(p, [l, x, peak, r]) {
  for (const [a, h, b, k] of [[0, l, x, peak], [x, peak, width, r]]) {
    rail(p, a, h - 0.221, b, k - 0.221, 0.209, 0.496, 0.474, chalk);
    rail(p, a, h + 0.01, b, k + 0.01, 0.207, 0.118, 0.579, slate);
  }
  // Short horizontal returns under the rake.
  for (const [u, h] of [[0.733, l], [width - 0.733, r]]) {
    p.box(u, h - 0.578, 0.249, 2.243, 0.382, 0.574, linen);
    p.box(u, h - 0.228, 0.216, 2.346, 0.104, 0.644, slate);
  }
}

function vents(p) {
  // Three repeated bright points on the longer pitch, from above.
  const h = (x, d) => 18.185 + 0.51703 * x + 0.00155 * d;
  for (const [x, d, diameter, rise] of [
    [4.747, -1.785, 0.412, 0.817], [7.111, -11.048, 0.398, 0.923], [8.316, -9.255, 0.241, 0.574],
  ]) {
    const half = diameter / 2 + 0.138, y = h(x, d);
    p.form([[-1,-1], [1,-1], [1,1], [-1,1]].map(([a, b]) =>
      [x + a * half, h(x + a * half, d + b * half) + 0.046, d + b * half]), 0, slate, "plan");
    p.column(x, y - 0.22, d, diameter, 0.22 + rise, linen);
    p.column(x, y + rise - 0.127, d, diameter + 0.042, 0.099, iron);
    p.column(x, y + rise - 0.034, d, diameter + 0.138, 0.105, chalk);
  }
}

export function drawColumbia(f, p) {
  const end = facing(f, 292.11), drive = facing(f, 202.11);
  const [l, , , r] = f.front ? front : end ? rear
    : drive ? [rear[3], 0, 0, front[0]] : [front[3], 0, 0, rear[0]];
  if (f.base || Math.abs(f.left - l) > 0.003 || Math.abs(f.right - r) > 0.003) return false;
  baseTrim(f, p);
  if (f.front) {
    court(f, p);
    entrance(f, p, 8.671, sill, true);
    sash(f, p, 16.38, 4.98, 2.55, 4.6);
    sash(f, p, 6.657, 14.19, 2.569, 4.787);
    sash(f, p, 16.904, 14.301, 2.612, 4.487);
    sash(f, p, 13.64, 0.854, 2.68, 0.932, 2, 1);
    p.column(22.498, -0.037, 0.271, 0.244, 17.437, linen);
    rake(p, front);
    vents(p);
  } else if (end) {
    // Only a short section is visible through the trees here.
    sash(f, p, 5.66, 5.37, 2.345, 3.723);
    sash(f, p, 5.021, 13.235, 2.416, 4.13);
    rake(p, rear);
  } else {
    rail(p, 0, l - 0.194, length, r - 0.194, 0.193, 0.362, 0.426, linen);
    rail(p, 0, l - 0.017, length, r - 0.017, 0.213, 0.122, 0.534, slate);
    if (drive) {
      porch(f, p);
      sash(f, p, 8.38, 13.562, 4.81, 3.942, 2, 1);
      sash(f, p, 24.012, 13.726, 2.327, 3.781, 1, 1);
      sash(f, p, 24.576, 4.102, 3.564, 4.896, 1, 1);
    } else {
      // The visible light next to the court sits low. The wall above it is blank.
      sash(f, p, 5.391, 4.29, 2.834, 4.388, 1, 1);
    }
  }
  return true;
}
