// The construction view on 94-61 is the street house at 7 Decatur.
// The finished rear house is the one with parking under its upper floor.
import { signature } from "./homes/roof-levels.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { rail } from "./district-stonework.mjs";
import { site, facing } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";

const chalk = 0xe6e5da, slate = 0x65686b, cedar = 0x98542e;
export const decatur = {
  4186: site("684-21", "9 Decatur Street", "wood", chalk, 2, 218.24, "residential", {
    sourceParcels: "[[4682,100]]",
    sourceDate: "2018-04-12",
    sourcePeak: 34.459,
    sourceHeight: 34.2,
    requiresTerrain: true,
    keepAutomatic: true,
    displayShape: cantilever,
    roof: 0x615f5d,
    frontWidth: 9.07,
    upper: true,
    section: true,
    groundSection: "piers",
    minH: 3,
    minW: 1.2,
    courtView: [1917, -6160, 1934, -6160],
    courtHeight: 9.4,
    exteriorSource: {
      label: "9 Decatur Street · 2019 exterior",
      url: "https://www.compass.com/homedetails/9-Decatur-St-Unit-2-Cambridge-MA-02139/1ZJVXO_pid/",
    },
    exteriorNote:
      "The rear house reaches over a parking bay. Three skylights sit above the recessed wood entrance and high kitchen window. The finished 2019 photograph and 2023–24 City views guide the openings. Roof heights follow the 2021 laser scan. The courtyard planting, steps, screens, terrace furnishings, finishes and trim are estimates. The City point identifies the house without assigning a unit.",
  }),
};

// Distances along and behind the front parapet, starting at City vertex 33.
// The left strip runs through to the yard. The smaller, shallower cut
// beneath the slope leaves a ceiling over the landing and side flight.
const bay = 11.793, width = 34.336, back = 23.604, tail = 26.486;
const edge = -8.447, end = 33.037, recess = -4.31, jamb = 20.86;
const soffit = 13.19, porch = 13.95, parapet = 27.61;
// The 2021 high returns stand beyond three of the small 2018 roof's edges.
const left = 10.49, right = 19.16, foot = 9.58;
const pitch = 0.283;
const slope = (x, y) => 17.29 + pitch * y;

function cantilever(shape, { base }) {
  if (base !== 9.479071617126465 || signature(shape) !== 3061300677) return shape;
  const parts = [];
  function block(l, r, a, b, top, bottom = 0) {
    parts.push([
      [[l, a], [r, a], [r, b], [l, b]],
      typeof top === "number" ? () => top : top,
      bottom,
    ]);
  }

  block(bay, jamb, edge, recess, slope, porch);
  block(bay, jamb, recess, 0, slope);
  block(jamb, end, edge, 0, slope);

  // The deck steps down to the left of the stair.
  block(0, bay, 0, 0.635, parapet, soffit);
  block(0, 0.684, 0.635, tail, parapet, soffit);
  block(0.684, left, 0.635, 25.678, 25.28, soffit);
  block(left, bay, 0.635, foot, 25.28, soffit);
  block(left, bay, foot, back, 34.31, soffit);
  block(left, bay, back, 25.678, 25.28, soffit);
  block(0.684, bay, 25.678, tail, parapet, soffit);
  block(bay, 12.518, back, tail, parapet, soffit);

  block(bay, width, 0, 0.635, parapet);
  block(bay, right, 0.635, foot, 25.63);
  block(bay, right, foot, back, 34.31);
  block(right, 33.534, 0.635, 22.859, 25.63);
  block(33.534, width, 0.635, 22.859, parapet);
  block(right, width, 22.859, back, parapet);
  return courtShell(shape, base, 33, 34, parts);
}

// Match the unequal divisions of the casements, especially the wide
// left light over the car. Keep the sheet and the main bars in the distance.
const bronze = 0x3d3936, seam = 0x28282b, pewter = 0xa5a39a, steel = 0x787a78;
function sash(f, p, x, y, w, h, splits = [], rails = [], z = 0.155) {
  p.glass(x, y, z, w, h, 0);
  const edge = z + 0.064;
  for (const s of [-1, 1]) {
    p.box(x + s * (w / 2 + 0.057), y - 0.12, z, 0.141, h + 0.24, 0.18, bronze);
    p.box(x, y + (s > 0 ? h - 0.01 : -0.12), z, w, 0.13, 0.18, bronze);
  }
  for (const u of splits) p.box(x + u, y, edge, 0.166, h, 0.124, bronze);
  for (const h0 of rails) p.box(x, y + h0 - 0.073, edge + 0.012, w, 0.146, 0.122, bronze);
  if (!f.fine) return;
  p.box(x, y - 0.162, z - 0.113, w + 0.368, h + 0.324, 0.132, seam);
  p.box(x, y - 0.186, z, w + 0.407, 0.066, 0.382, pewter);
  for (const s of [-1, 1])
    p.box(x + s * (w / 2 + 0.174), y - 0.121, z - 0.022, 0.056, h + 0.263, 0.188, chalk);
}

function boards(f, p, x, y, w, h, tones, step = 0.49) {
  p.box(x, y, 0.024, w, h, 0.083, f.fine ? seam : tones[0]);
  if (!f.fine) return;
  const n = Math.round(h / step), pitch = h / n;
  for (let i = 0; i < n; i++) {
    p.box(x, y + i * pitch, 0.068, w, pitch - 0.016, 0.042, tones[i % tones.length]);
  }
}
const oak = [cedar, 0x995731, 0x9e5834, 0x914b2a, 0xad6437, cedar, 0x8a4a28];
const siding = [slate, 0x62666a, 0x63676c, 0x6a6c6f];

function entrance(f, p) {
  const w = f.w;
  boards(f, p, w / 2, 2.04, w, porch - 2.04, oak);
  p.box(w / 2, -0.56, 0.016, w, 2.601, 0.082, 0xc7c3b9);
  p.box(6.183, 3.52, 0.114, 4.527, 9.275, 0.14, bronze);
  p.box(5.338, 3.561, 0.211, 2.582, 7.335, 0.103, 0x834124);
  sash(f, p, 6.161, 11.308, 3.814, 1.216, [], [], 0.278);
  sash(f, p, 5.261, 5.015, 1.748, 5.218, [], [], 0.313);
  sash(f, p, 7.459, 3.919, 0.788, 6.719, [], [], 0.293);
  if (f.fine) {
    p.box(6.562, 5.521, 0.394, 0.085, 2.013, 0.101, steel);
    for (const h of [5.657, 7.391]) p.box(6.562, h, 0.327, 0.101, 0.093, 0.147, bronze);
    p.box(6.184, 3.49, 0.228, 4.584, 0.112, 0.466, pewter);
    p.column(1.937, 12.72, 0.25, 0.373, 0.277, steel);
    p.column(1.937, 12.68, 0.252, 0.234, 0.089, seam);
    p.box(3.363, 10.024, 0.136, 0.633, 0.942, 0.072, pewter);
  }
  landing(f, p);
  court(f, p);
}

// The porch light on the right return is also reflected in the door.
// The small plate beside the transom stays unlettered.
function porchWall(f, p) {
  boards(f, p, f.w / 2, 2.04, f.w, porch - 2.04, oak);
  if (!f.fine) return;
  p.box(2.09, 9.873, 0.167, 0.475, 1.08, 0.165, bronze);
  p.box(2.09, 9.927, 0.281, 0.358, 0.971, 0.128, 0xf1d7a0);
  p.box(1.92, 5.3, 0.111, 0.574, 0.394, 0.073, pewter);
  p.box(1.92, 5.35, 0.155, 0.468, 0.285, 0.054, seam);
}

// Two horizontal-board screens inside the lot. The one behind the
// parking bay ends short of the gray wall, leaving a way into the yard.
function screen(f, p, w, top, count) {
  const n = Math.ceil(w / 5);
  for (let i = 0; i <= n; i++)
    p.box(i * w / n, -0.14, -0.128, 0.238, top + 0.15, 0.229, 0x60493b);
  if (!f.fine) {
    p.box(w / 2, 0.354, 0, w, top - 0.354, 0.086, 0x96735a);
    return;
  }
  const h = (top - 0.363) / count;
  const tones = [0xa37d62, 0x957057, 0xac8464, 0x997560, 0x916c50];
  for (let i = 0; i < count; i++)
    p.box(w / 2, 0.363 + i * h, 0, w + 0.16, h - 0.044, 0.105, tones[i % tones.length]);
}

function court(f, p) {
  // Local x starts at the recessed wall, depth looks back toward 7.
  // Both surfaces stop in this yard, before the other house's walk.
  p.apron([[-16.6, -28.59], [-0.057, -28.59], [-0.057, 3.36], [-16.6, 3.36]], 0xc4c3bb);
  p.apron([[-16.6, 3.36], [-0.057, 3.36], [-0.057, 0.07], [8.995, 0.07],
    [8.995, 4.19], [1.38, 4.19], [1.38, 9.36], [-16.6, 9.36]], 0x978d81, false, "asphalt");
  p.apron([[1.38, 4.19], [9.97, 4.19], [9.97, 9.36], [1.38, 9.36]], 0x7b6150, false, "bed");
  if (f.fine) {
    // Stagger the gray pavers over the dark joints. Keep the same
    // drape as the entrance so the tiles follow the sloping court.
    const colors = [0x98948f, 0x94918b, 0x9a9995, 0x92908d, 0x99958f];
    const w = 17.98 / 14;
    for (let i = 0; i < 9; i++) {
      const top = 3.36 + i * 2 / 3;
      for (let j = 0; j < 14 + i % 2; j++) {
        const x = -16.6 + w * (j - (i % 2) / 2);
        const a = Math.max(-16.6, x), b = Math.min(1.38, x + w) - 0.029;
        p.apron([[a, top], [b, top], [b, top + 0.637], [a, top + 0.637]],
          colors[(3 * j + 2 * i) % colors.length], false, "inlay");
      }
    }
  }
  screen(f, pivot(p, 10.019, 4.327, -Math.PI / 2), 6.43, 6.53, 12);
  screen(f, pivot(p, -17.347, -28.978, 0), 13.815, 6.91, 13);
}

// Five risers parallel to the recessed door, with cables on the open side.
function landing(f, p) {
  const low = (f.rise?.(0.19, 2.224) ?? 0) + 0.357;
  const high = 3.49, step = (high - low) / 5, run = 0.932;
  const a = 0.195, b = a + 4 * run, c = f.w - 0.091, front = 4.009;
  for (let i = 0; i < 5; i++) {
    const x = a + i * run, x1 = i === 4 ? c : x + run;
    const top = low + (i + 1) * step;
    const base = i === 4 ? high - 0.69 : low - 0.254;
    p.box((x + x1) / 2, base, 2.074, x1 - x, top - base - 0.092, 3.872, 0x9b8d7a);
    p.box((x + x1) / 2 - 0.046, top - 0.092, 2.067, x1 - x + 0.048, 0.092, 3.976, 0xc7b8a4);
  }
  p.box((b + c) / 2, low - 0.22, 1.965, c - b, high - low - 0.48, 3.724, seam);
  for (let i = 0; i < 5; i++)
    p.box((b + c) / 2, high - 1.088 - i * 0.456, front - 0.078, c - b, 0.288, 0.136, 0x998b78);
  const top = high + 3.09, foot = low + step + 3.09;
  for (const [x, y] of [[a + 0.103, foot], [b + 0.068, top], [c - 0.086, top]])
    p.box(x, y - 3.164, front, 0.113, 3.164, 0.126, steel);
  for (let i = 0; i <= (f.fine ? 6 : 0); i++) {
    const g = i ? 0.027 : 0.127, dh = i * 0.441;
    rail(p, a + 0.103, foot - dh, b + 0.068, top - dh, front, g, g, steel);
    rail(p, b + 0.068, top - dh, c - 0.086, top - dh, front, g, g, steel);
  }
}

// Front frame on the short high wall over the car, looking toward Decatur.
function overParking(f, p) {
  p.box(1.263, 2.355, 0.02, 2.526, 8.177, 0.092, 0x929392);
  sash(f, p, 5.447, 2.677, 5.332, 7.462, [0.922], [2.356, 5.668]);
  p.box(5.897, -0.072, -13.235, 11.822, 0.09, 26.566, 0xc5c3b9);
  if (!f.fine) return;
  for (const x of [3.943, 7.854])
    p.box(x, -0.094, -13.25, 0.043, 0.028, 26.42, 0x807b72);
  for (const y of [5.48, 10.92, 16.38, 21.84]) {
    p.box(5.897, -0.091, -y, 11.713, 0.025, 0.041, 0x807b72);
  }
  for (const y of [2.648, 14.292, 23.255]) {
    p.column(2.11, -0.126, -y, 0.423, 0.061, bronze);
    p.column(2.11, -0.154, -y, 0.364, 0.044, 0xf3dbad);
  }
}

function studio(f, p) {
  sash(f, p, 4.13, 0.589, 1.493, 5.392, [], [3.757]);
  for (const x of [13.11, 16.41]) sash(f, p, x, 4.789, 2.535, 1.224);
  p.box(f.w / 2, -0.074, 0.106, f.w + 0.111, 0.288, 0.32, pewter);
}

// Three glazed curbs on the shed roof. Positive local depth faces out,
// so the upper edge of each pane leans toward the building.
function skylights(p) {
  for (const x of [1.921, 5.57, 9.165]) {
    const q = pivot(p, x, 0, Math.PI / 2);
    const h = (d) => slope(0, edge + d);
    for (const side of [-1, 1]) {
      rail(q, 2.331, h(2.331) + 0.296, 5.746, h(5.746) + 0.296, side * 0.861,
        0.44, 0.151, pewter);
      const d = 4.039 + side * 1.634;
      rail(q, d - 0.074, h(d - 0.074) + 0.292, d + 0.074, h(d + 0.074) + 0.292,
        0, 0.427, 1.62, chalk);
    }
    p.glass(x, h(2.468) + 0.239, -2.468, 1.606, 3.146 * pitch, 5, 0.18, 0, -3.146);
  }
}

// Under the overhang, the two different sill heights are visible in
// the listing. The narrow basement light sits in the short return.
function driveway(f, p) {
  p.box(f.w / 2, -0.52, 0.029, f.w, 2.581, 0.101, 0xc4c2bb);
  boards(f, p, f.w / 2, 2.061, f.w, f.h - 2.061, siding);
  if (f.w < 5) {
    sash(f, p, 1.295, 0.819, 1.553, 1.118, [], [], 0.187);
    for (const x of [-1.67, -3.451]) {
      const y = slope(0, x) - 0.592;
      p.column(-x, y - 0.125, 0.18, 0.294, 0.247, steel);
      p.box(-x, y - 0.059, 0.318, 0.149, 0.132, 0.023, seam);
    }
    return;
  }
  sash(f, p, 3.633, 3.43, 1.902, 4.611, [], [], 0.18);
  sash(f, p, 13.396, 4.761, 1.715, 5.94, [], [4.451], 0.18);
  sash(f, p, 18.86, 7.267, 1.442, 3.51, [], [], 0.18);
}

function garden(f, p) {
  sash(f, p, 3.858, 4.535, 4.656, 7.905, [-0.491], [1.773, 6.032]);
  sash(f, p, 9.606, 4.535, 4.687, 7.905, [0.567], [1.773, 6.032]);
  boards(f, p, 16.032, 4.359, 7.783, 8.252, oak);
  sash(f, p, 21.055, 4.535, 1.887, 7.905, [], [1.773, 6.032]);
  // Low glass below the two wide sashes. Both curb tops are estimates.
  for (const x of [4.41, 14.997]) sash(f, p, x, 0.579, 5.413, 2.869, [], [], 0.146);
}

// The upper door opens onto the lighter part of the roof. In the
// aerials this deck and its two seats end inside the parapet. This
// frame starts at the front corner of the stair enclosure, 25.63 ft up.
function terrace(f, p) {
  const length = 20.986, depth = 13.41;
  p.box(1.875, -0.012, 7.009, length, 0.086, depth, 0x94867a);
  if (!f.fine) return;
  const w = depth / 28;
  const timber = [0xb2a394, 0xaea298, 0xbfb1a4, 0xb8ab9d, 0xaca192];
  for (let i = 0; i < 28; i++)
    p.box(1.875, 0.061, 0.304 + (i + 0.5) * w, length, 0.061, w - 0.021, timber[i % timber.length]);
  // The narrow top rail and posts sit inboard of the cap.
  for (let i = 0; i < 6; i++)
    p.box(-8.038 + 4.087 * i, 0.061, 13.679, 0.104, 3.161, 0.099, bronze);
  p.box(2.18, 3.203, 13.679, 20.627, 0.098, 0.121, bronze);
  p.box(2.18, 2.59, 13.679, 20.627, 0.057, 0.069, steel);
  for (const [x, z, turn] of [[-4.9, 8.31, 0.504], [-0.55, 10.31, -0.353]]) {
    const q = pivot(p, x, z, turn);
    for (const side of [-1, 1]) {
      q.box(side * 0.965, 0.099, 0, 0.147, 1.338, 2.332, pewter);
      q.box(side * 0.965, 1.421, 0, 0.16, 0.5, 2.332, chalk);
    }
    q.box(0, 0.996, -0.13, 1.92, 0.428, 2.05, 0xd3cec0);
    q.box(0, 1.064, 1.115, 2.097, 1.658, 0.281, 0xccc8b9);
  }
}

function upper(f, p) {
  if (facing(f, 218.24)) {
    if (f.w > 20) studio(f, p);
    else if (f.w > 11) overParking(f, p);
  } else if (facing(f, 308.24) && f.w > 25) {
    for (const x of [10.719, 24.469])
      sash(f, p, x, 2.64, 1.709, 7.57, [], [2.33, 5.689]);
  } else if (facing(f, 128.24) && f.w > 12) {
    // The dark, full-height light faces the larger part of the roof deck.
    terrace(f, p);
    sash(f, p, 11.435, 0.252, 2.823, 6.909);
    if (f.fine) p.box(10.23, 2.578, 0.348, 0.082, 1.185, 0.115, pewter);
  }
}

export function drawDecatur(f, p) {
  if (f.base > 0) upper(f, p);
  else if (f.front) entrance(f, p);
  else if (facing(f, 218.24) && f.w > 10) {
    sash(f, p, 4.766, 11.935, 8.093, 1.421, [1.418]);
    p.box(f.w / 2, 14.468, 0.111, f.w + 0.229, 0.379, 0.365, pewter);
    p.box(5.549, 10.557, 0.251, 1.463, 0.786, 0.573, steel);
    skylights(p);
  } else if (facing(f, 308.24)) {
    if (Math.abs(f.w - (recess - edge)) < 0.01) porchWall(f, p);
    else driveway(f, p);
  } else if (facing(f, 128.24)) {
    if (f.w > 20) garden(f, p);
    else {
      sash(f, p, 3.557, 4.501, 1.733, 7.955, [], [1.877, 6.019]);
      rail(p, -0.147, 14.85, f.w, 17.29, 0.064, 0.297, 0.257, slate);
    }
  } else if (facing(f, 38.24) && f.w > 15) {
    // Broad lower light and much shorter upper pair on the rear.
    sash(f, p, 8.216, 3.787, 10.036, 8.654, [-3.198, 3.166], [1.821, 6.449]);
    sash(f, p, 10.362, 17.594, 5.475, 5.622, [0.826], [4.12]);
  }
  return true;
}
