// 312 Rindge, on the drive between 310 and 314. Dimensions in Walk feet.
// The long wall faces a bend in the drive. One entrance under the gable,
// two more around the garden, all on the same City solid.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground, ink } from "./neighborhood-east-joinery.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { rail } from "./district-stonework.mjs";
import { light, letters } from "./shopfronts/joinery.mjs";
import { glassBlock } from "./glass-blocks.mjs";

const brick = 0x904d41, oxblood = 0x753e34, clay = 0xa06048, slate = 0x766f6a;
const white = 0xedeae0, shadow = 0xb5b2a7, stone = 0xc6b8a4, tin = 0xb6b6b2, zinc = 0x85888a;
const peak = 14.76, eave = 10.84, ridge = 15.37, low = 8.75, high = 17.39;

export const brickworks = {
  2811: site("59-49", "312 Rindge Avenue", "brick", brick, 1, 221.10, "residential", {
    sourceParcels: "[[10100,100]]", sourceDate: "2018-04-12", sourcePeak: 16.743, sourceHeight: 21.6,
    requiresTerrain: true, frontWidth: 15.007, displayShape: slopes, roof: slate,
    minW: 2, groundSection: true,
    address: "312 Rindge Avenue", courtView: [-6711, 5209, -6691, 5232],
    exteriorSource: {
      label: "312 Rindge Avenue · exterior and entrance views",
      url: "https://www.ddglistings.com/312-rindge-avenue",
    },
    exteriorNote: "A pair of glass-block panels flank the entrance below the 312 plaque. The low wing has two more doors facing the planted court. Exterior photographs guide the trim and divided windows. The canopy slope and gables follow the 2021 laser survey. Hidden windows, garden, colors and trim depths are estimates.",
  }),
};

// Keep all low vertices, the side at 314 and every triangle that touches
// their diagonal joint. Move only the two ridges along their own end walls.
function slopes(shape, { base }) {
  if (base !== 14.653467178344727 || signature(shape) !== 1052011907) return shape;
  const vertices = Array.from(shape.vertices);
  for (const [h, ...ids] of [[low, 6, 9], [ridge, 7, 13], [9.04, 20, 23], [high, 21],
    [eave, 26, 27, 29, 32], [peak, 30, 39]]) {
    for (const i of ids) vertices[3 * i + 2] = base + h;
  }
  for (const [i, a, b, at] of [[7, 4, 6, 9.13 / 20.031], [13, 12, 9, 1.124 / 12.025],
    [21, 19, 20, 3.505 / 16.761]]) {
    for (let k = 0; k < 2; k++) {
      const first = vertices[3 * a + k];
      vertices[3 * i + k] = first + at * (vertices[3 * b + k] - first);
    }
  }
  // At the recessed garden door the survey continues two opposite
  // walls through one another below the valley. Their lower edges
  // meet in a T at 15. Follow the exposed outline up from that point
  // so the illustration has a closed return without internal faces.
  const index = Array.from(shape.index);
  index.splice(9 * 3, 5 * 3, 10, 15, 9, 9, 15, 14, 9, 14, 13, 13, 14, 12);
  return { ...shape, vertices, index };
}

function rake(p, x, y, u, v) {
  rail(p, x, y - 0.218, u, v - 0.218, 0.103, 0.421, 0.279, white);
  rail(p, x, y + 0.021, u, v + 0.021, 0.152, 0.095, 0.372, zinc);
  rail(p, x, y - 0.477, u, v - 0.477, 0.075, 0.094, 0.145, shadow);
}

function gutter(f, p, h, drains, a = 0, b = f.w) {
  p.box((a + b) / 2, h - 0.338, 0.139, b - a, 0.317, 0.291, white);
  p.box((a + b) / 2, h - 0.195, 0.349, b - a, 0.215, 0.243, tin);
  if (f.dist > 270) return;
  for (const x of drains) {
    const y = ground(f, x, 0.84) + 0.27;
    const side = pivot(p, x, 0, -Math.PI / 2);
    p.box(x, y, 0.147, 0.217, h - y - 0.46, 0.21, white);
    rail(side, 0.152, h - 0.493, 0.34, h - 0.126, 0, 0.214, 0.218, white);
    rail(side, 0.109, y + 0.045, 0.807, y - 0.208, 0, 0.212, 0.221, white);
    if (f.fine) for (const t of [2.343, 6.201]) p.box(x, t, 0.135, 0.252, 0.071, 0.294, shadow);
  }
}

// A single glazed sheet behind the four adjacent divided sash. At
// street distance keep the broad vertical divisions, even on a phone.
function bank(f, p, x) {
  const w = 8.605, y = 2.69, h = 5.432;
  light(f, p, x, y, w, h, { frame: white, z: 0.155, kind: 0 });
  p.box(x, y - 0.227, 0.094, w + 0.534, 0.183, 0.491, stone);
  for (const t of [-1, 0, 1]) p.box(x + t * w / 4, y - 0.084, 0.22, 0.177, h + 0.172, 0.143, white);
  if (f.dist > 280) return;
  for (let i = 1; i < 5; i++) p.box(x, y + i * h / 5 - 0.033, 0.189, w, 0.066, 0.084, white);
  if (f.fine) for (const t of [-3, -1, 1, 3]) p.box(x + t * w / 8, y, 0.193, 0.057, h, 0.097, white);
}

function panelDoor(f, p, x, width, top, glazed = false) {
  const y = ground(f, x, 0.478) + 0.111, h = top - y;
  p.box(x, y - 0.347, 0.362, width + 0.54, 0.357, 0.811, stone);
  p.box(x, y, 0.091, width + 0.417, h + 0.211, 0.227, white);
  p.box(x, y + 0.025, 0.215, width + 0.054, h + 0.018, 0.037, ink);
  p.box(x, y + 0.045, 0.237, width, h - 0.045, 0.084, white);
  for (const side of [-1, 1]) {
    const u = x + side * width * 0.20;
    if (glazed) light(f, p, u, 4.357, 0.634, 2.964, { kind: 0, frame: white, z: 0.422 });
    if (!f.fine) continue;
    for (const [base, tall] of [[y + 0.734, 1.58], ...(glazed ? [] : [[y + 2.94, h - 3.487]])]) {
      p.box(u, base, 0.287, 0.814, tall, 0.041, shadow);
      p.box(u, base + 0.039, 0.309, 0.727, tall - 0.088, 0.052, white);
    }
  }
  if (f.fine) {
    const latch = x + (width / 2 - 0.206) * (glazed || f.w > 20 ? 1 : -1);
    p.box(latch, y + 2.89, 0.304, 0.202, 0.232, 0.138, zinc);
    p.box(latch + Math.sign(x - latch) * 0.108, y + 2.95, 0.441, 0.329, 0.071, 0.223, ink);
  }
}

// The fold across the canopy is lower than the tops of the rakes.
// The seam, downpipe and landing are all on the house side of walk 1357.
function front(f, p) {
  rake(p, -0.258, eave - 0.138, 7.64, peak);
  rake(p, 7.64, peak, f.w + 0.258, eave - 0.137);
  const center = 7.533;
  p.box(center, 11.139, 0.086, 1.309, 1.307, 0.197, tin);
  if (f.dist < 193) p.sign(center, 11.176, 0.201, 1.241, 1.231, "312", 0x9a9da4, white, 0, false, 0);
  panelDoor(f, p, center, 3.041, 7.723, true);
  for (const [x, label, u] of [[3.172, "2", 5.191], [11.872, "3", 9.863]]) {
    // One pane per panel. Four glass blocks by nine, including mortar.
    p.box(x, 2.478, 0.055, 2.734, 5.989, 0.123, oxblood);
    p.glass(x, 2.557, 0.123, 2.576, 5.818, glassBlock);
    p.box(x, 2.326, 0.084, 2.793, 0.218, 0.31, clay);
    if (!f.fine) continue;
    p.box(u, 5.764, 0.078, 0.327, 0.42, 0.182, ink);
    letters(f, p, u, 5.782, 0.178, 0.282, 0.381, label, white, ink);
    for (let i = -4; i <= 4; i++)
      p.box(x + i * 0.299, 1.188, 0.048, 0.272, 1.132, 0.133, i % 3 ? brick : clay);
  }
  const out = 4.307, cap = 9.619, lip = cap - out * 0.223;
  const side = pivot(p, center, 0, -Math.PI / 2);
  rail(side, -0.05, cap - 0.092, out, lip - 0.092, 0, 0.179, 15.126, tin);
  rail(side, 0, cap - 0.281, out, lip - 0.281, 0, 0.222, 14.992, white);
  p.box(center, lip - 0.31, out, 15.163, 0.291, 0.23, white);
  p.box(center, lip - 0.097, out + 0.061, 15.188, 0.092, 0.219, zinc);
  if (f.fine) for (let i = -5; i <= 5; i++)
    rail(side, 0, cap + 0.02, out, lip + 0.02, i * 1.413, 0.062, 0.045, zinc);
  for (const x of [1.442, 5.296, 9.827, 13.643]) {
    const d = 4.103, y = ground(f, x, d) - 0.163;
    p.box(x, y, d, 0.245, lip - 0.263 - y, 0.247, white);
    p.box(x, y, d, 0.432, 0.246, 0.419, stone);
    if (f.fine) p.box(x, lip - 0.433, d, 0.29, 0.165, 0.283, shadow);
  }
  p.apron([[-11.6, -2.874], [-0.103, -2.874], [0, 4.61],
    [5.278, 4.61], [5.179, 9.022], [2.176, 8.928], [-1.143, 9.692], [-7.62, 12.296], [-11.6, 10.603]], 0x967052, false, "bed");
  p.apron([[15.117, -2.65], [29.405, -2.65], [29.405, 11.337], [21.41, 11.34],
    [11.392, 9.034], [10.796, 4.61], [15, 4.61]], 0x8d6b4e, false, "bed");
  p.apron([[0, 0], [15, 0], [15, 4.61], [0, 4.61]], 0xe6dcc8);
  p.apron([[5.278, 4.61], [10.796, 4.61], [11.392, 9.112], [5.179, 9.066]], 0xb4b0ab, false, "asphalt");
}

function sash(f, p, x, width, head = 7.37) {
  const h = 3.954;
  light(f, p, x, head - h, width, h, { z: 0.184, frame: white, kind: 0, rows: 2, split: 0.625, bar: 0.083 });
  p.box(x, head - h - 0.236, 0.151, width + 0.492, 0.185, 0.382, stone);
}

function garden(f, p) {
  // Two courses of white fascia at the change of roof height. Each
  // door has an independent sill and its own path out to the bend.
  if (f.w < 12) {
    gutter(f, p, f.h, [0.689]);
    sash(f, p, 2.43, 2.011, 7.584);
    panelDoor(f, p, 7.601, 2.914, 7.763);
    p.box(5.006, 7.01, 0.155, 0.657, 0.476, 0.414, ink);
    p.box(5.006, 7.103, 0.361, 0.475, 0.246, 0.061, shadow);
    p.apron([[9.464, 0], [10.11, 0], [10.11, 7.581], [16.783, 7.581],
      [16.222, 15.29], [9.594, 15.291]], 0x8e694a, false, "bed");
    p.apron([[5.857, 0], [9.464, 0], [9.709, 28.869], [6.568, 27.689]], 0xaaa9ab, false, "asphalt");
  } else {
    gutter(f, p, low, [0.53, f.w - 0.619]);
    const edge = pivot(p, f.w, 0, -Math.PI / 2);
    rail(edge, -10.901, ridge - 0.055, 0.218, low - 0.198, 0, 0.171, 0.235, white);
    panelDoor(f, p, 8.367, 2.958, 7.951);
    for (const x of [3.518, 13.948, 18.714, 25.998]) sash(f, p, x, x > 25 ? 1.765 : 1.939);
    p.apron([[9.8, 0], [30.057, 0], [30.057, -2.832], [35.911, -2.832],
      [36.617, 24.761], [34.216, 23.779], [31.64, 22.771], [11.077, 13.307], [7.133, 13.133],
      [9.743, 4.724]], 0x976948, false, "bed");
    p.apron([[6.298, 0], [9.8, 0], [9.743, 4.724], [7.099, 13.232],
      [3.273, 13.872], [6.191, 4.134]], 0xb0aba5, false, "asphalt");
  }
}

function stack(f, p) {
  // The squared chimney straddles the ridge at the 310 end. Returns
  // beyond the end wall below the rake suggest a shallower breast.
  const x = 9.615, d = -0.145;
  const foot = ground(f, x, 0.426) - 0.78;
  p.box(x, foot, 0.254, 2.364, 13.686 - foot, 0.704, oxblood);
  p.box(x, 13.438, 0.342, 2.47, 0.245, 0.788, brick);
  p.box(x, 13.672, d, 2.397, 7.328, 2.061, oxblood);
  p.box(x, 20.916, d, 2.561, 0.239, 2.268, stone);
  p.box(x, 21.132, d, 1.515, 0.429, 1.271, ink);
  p.box(x, 21.541, d, 1.964, 0.125, 1.633, zinc);
  if (f.fine) {
    for (let i = 0; i < 21; i++) p.box(x, 13.876 + i / 3, d, 2.409, 0.022, 2.072, brick);
    for (let y = 13.213; y > foot; y -= 1 / 3) p.box(x, y, 0.254, 2.376, 0.022, 0.716, brick);
  }
}

export function drawBrickworks(f, p) {
  if (f.base) return false;
  if (f.front) front(f, p);
  else if (facing(f, 221.1)) {
    if (f.w < 12 || f.w > 29) garden(f, p);
    else {
      gutter(f, p, f.h, [0.571, f.w - 0.517]);
      if (f.w > 26) {
        bank(f, p, 4.687);
        bank(f, p, 20.093);
      } else {
        bank(f, p, 6.419);
        bank(f, p, 19.586);
      }
    }
  } else if (facing(f, 311.1)) {
    if (f.w > 19) {
      rake(p, -0.14, 9.71, 9.13, ridge);
      rake(p, 9.13, ridge, f.w + 0.189, low - 0.109);
      stack(f, p);
      for (const x of [4.278, 15.93]) sash(f, p, x, 1.923);
    } else if (f.w > 16) {
      rake(p, 0.011, 14.462, 3.505, high);
      rake(p, 3.505, high, f.w + 0.175, 8.941);
    }
  } else if (facing(f, 41.1)) {
    // Leave the southeast junction at 314 completely bare. Estimate
    // only small sash on the tree-screened rear plane.
    gutter(f, p, f.h, [37.49, 68.69, 108.767], 6.24);
    for (const x of [10.93, 15.17, 29.27, 43.56, 48.67, 64.3, 75.72, 85.74, 94.93, 103.71])
      sash(f, p, x, 2.071, 7.557);
  }
  return true;
}
