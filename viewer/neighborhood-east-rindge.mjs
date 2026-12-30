// The short brick gable at the end of the Brickworks drive. Local feet.
// Look south at the entrance. The three tall lights face west, to the right.
import { signature } from "./homes/roof-levels.mjs";
import { site, ground, facing, brass, ink } from "./neighborhood-east-joinery.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { rail } from "./district-stonework.mjs";
import { light, letters } from "./shopfronts/joinery.mjs";

const brick = 0x955443, umber = 0x77473c, clay = 0xa55f4d, slate = 0x716f6e;
const limestone = 0xc4b5a2, white = 0xeae7df, tin = 0xafb1af, zinc = 0x858b8b, green = 0x405350;
const east = 13.50, west = 11.72, ridge = 12.65, peak = 20.84, span = 28.085;

export const rindge = {
  2823: site("59-32", "310 Rindge Avenue", "brick", brick, 1, 358.33, "residential", {
    sourceParcels: "[[10100,99.801],[761,0.199]]", sourceDate: "2010-04-14", sourcePeak: 20.932, sourceHeight: 25.5,
    requiresTerrain: true, frontWidth: span, displayShape: pitched, roof: slate,
    address: "310 Rindge Avenue", courtView: [-6777, 5376, -6750, 5350],
    exteriorSource: {
      label: "City of Cambridge · Rindge Avenue in 2023 and 2024",
      url: "https://experience.arcgis.com/experience/a787915721824e38bacf603ba05df035",
    },
    exteriorNote: "Three groups of four tall windows face the drive. At the north end a low canopy shelters the entrance. The 2021 laser survey gives the unequal roof slopes and the position of the chimney. The door, colors, trim and windows behind the trees are estimates.",
  }),
};

// Two planes fitted to the laser returns on the seated shell. Preserve
// the original walls in plan, all four low corners and the same triangles.
function pitched(shape, { base }) {
  if (base !== 15.024500846862793 || signature(shape) !== 1367181292) return shape;
  const vertices = Array.from(shape.vertices);
  for (const [a, b, c] of [[3, 4, 2], [9, 6, 8]]) {
    vertices[3 * a + 2] = base + east;
    vertices[3 * b + 2] = base + west;
    for (let axis = 0; axis < 2; axis++) {
      const x = vertices[3 * a + axis], y = vertices[3 * b + axis];
      vertices[3 * c + axis] = x + (y - x) * ridge / span;
    }
    vertices[3 * c + 2] = base + peak;
  }
  return { ...shape, vertices };
}

function gable(p, back) {
  const x = back ? span - ridge : ridge;
  for (const [end, eave] of [[0, back ? west : east], [span, back ? east : west]]) {
    const u = end ? span + 0.36 : -0.36;
    const h = eave - 0.36 * (peak - eave) / Math.abs(end - x);
    const [l, a, r, b] = end ? [x, peak, u, h] : [u, h, x, peak];
    rail(p, l, a - 0.194, r, b - 0.194, 0.103, 0.44, 0.27, white);
    rail(p, l, a + 0.026, r, b + 0.026, 0.141, 0.103, 0.371, tin);
  }
}

function stack(f, p) {
  const x = ridge, d = -30.01;
  p.box(x, 19.986, d, 2.083, 5.023, 1.406, umber);
  p.box(x, 24.684, d, 2.237, 0.273, 1.571, brick);
  p.box(x, 24.954, d, 2.321, 0.157, 1.657, limestone);
  if (f.fine) {
    for (let i = 0; i < 13; i++) p.box(x, 20.383 + i / 3, d, 2.096, 0.023, 1.418, 0x986e60);
    for (const u of [x - 0.46, x + 0.46]) {
      p.box(u, 25.105, d, 0.58, 0.296, 0.655, clay);
      p.box(u, 25.394, d, 0.461, 0.026, 0.558, ink);
    }
  }
}

// The wide, pale mullions continue through the thin horizontal bars.
// Keep them at street distance so each group still reads as four lights.
function sash(f, p, x, count = 4, h = 3.54) {
  const pitch = 1.612, w = count * pitch, height = 5.373;
  light(f, p, x, h, w, height, { z: 0.192, kind: 0, frame: white });
  p.box(x, h - 0.281, 0.168, w + 0.701, 0.222, 0.502, limestone);
  p.box(x, h + height + 0.129, 0.052, w + 0.713, 0.586, 0.143, umber);
  for (let i = 1; i < count; i++)
    p.box(x + pitch * (i - count / 2), h - 0.074, 0.262, 0.188, height + 0.161, 0.158, white);
  if (f.dist > 300) return;
  for (const y of [1.51, 3.193]) p.box(x, h + y, 0.214, w, 0.088, 0.071, tin);
  for (const u of [x - w / 2 - 0.109, x + w / 2 + 0.109])
    p.box(u, h - 0.093, 0.161, 0.14, height + 0.241, 0.187, white);
  if (!f.fine) return;
  const n = Math.round((w + 0.55) / 0.327);
  for (let i = 0; i < n; i++)
    p.box(x + ((i + 0.5) / n - 0.5) * (w + 0.64), h + height + 0.15, 0.106,
      (w + 0.64) / n - 0.034, 0.535, 0.088, i % 3 ? brick : clay);
}

function gutter(f, p, h) {
  p.box(f.w / 2, h - 0.33, 0.121, f.w + 0.521, 0.317, 0.281, white);
  p.box(f.w / 2, h - 0.223, 0.352, f.w + 0.632, 0.293, 0.331, tin);
  if (f.dist > 285) return;
  for (const x of [0.341, f.w - 0.341]) {
    const low = ground(f, x, 0.82) + 0.32;
    const side = pivot(p, x, 0, -Math.PI / 2);
    p.box(x, low, 0.243, 0.211, h - low - 0.181, 0.248, white);
    rail(side, 0.234, low + 0.105, 0.835, low - 0.188, 0, 0.211, 0.223, white);
    if (f.fine) for (const y of [1.92, 5.6, 9.735]) p.box(x, y, 0.207, 0.286, 0.071, 0.38, zinc);
  }
}

// A sloping hood sits on two pale posts. Its outer edge is just over
// four feet from the wall. Walk 1357 already reaches the threshold.
function entrance(f, p) {
  const x = 16.11, y = ground(f, x, 0.513) + 0.153;
  p.box(x, y - 0.362, 0.39, 4.507, 0.372, 0.841, limestone);
  p.box(x, y, 0.086, 3.826, 7.369, 0.246, white);
  p.box(x, y + 0.009, 0.209, 3.208, 7.063, 0.143, green);
  light(f, p, x, y + 3.001, 2.543, 3.533, { rows: 3, cols: 2, kind: 0, frame: white, z: 0.38, bar: 0.072 });
  letters(f, p, x + 2.734, y + 4.558, 0.174, 1.381, 0.622, "310", ink, white);
  const left = 13.523, right = 20.825, middle = (left + right) / 2;
  const width = right - left, depth = 4.225;
  const h = d => 9.54 - d * 0.159;
  const r = pivot(p, middle, 0, -Math.PI / 2);
  rail(r, -0.06, h(-0.06) - 0.079, depth, h(depth) - 0.079, 0, 0.187, width, slate);
  rail(r, 0, h(0) - 0.29, depth - 0.106, h(depth - 0.106) - 0.29, 0, 0.252, width - 0.239, white);
  p.box(middle, h(depth) - 0.551, depth - 0.097, width - 0.144, 0.439, 0.24, white);
  p.box(middle, h(depth) - 0.132, depth, width, 0.171, 0.214, zinc);
  for (const u of [left + 0.49, right - 0.49]) {
    const z = 3.765, foot = ground(f, u, z) - 0.235, top = h(depth) - 0.483;
    p.box(u, foot, z, 0.349, top - foot, 0.362, white);
    p.box(u, foot, z, 0.498, 0.627, 0.521, limestone);
    p.box(u, top - 0.221, z, 0.521, 0.269, 0.531, white);
    rail(pivot(p, u, 0, -Math.PI / 2), 0.15, 8.851, z, top - 0.924, 0, 0.169, 0.213, tin);
  }
  if (!f.fine) return;
  for (const u of [x - 0.668, x + 0.668]) {
    p.box(u, y + 0.371, 0.281, 1.138, 2.135, 0.094, 0x576e67);
    p.box(u, y + 0.495, 0.323, 0.904, 1.897, 0.057, green);
  }
  p.box(x + 1.379, y + 2.561, 0.331, 0.148, 0.548, 0.168, brass);
  p.box(x + 1.266, y + 2.887, 0.423, 0.381, 0.095, 0.064, brass);
  p.box(x + 2.724, y + 5.427, 0.246, 0.421, 0.723, 0.384, 0xffe2b2);
  for (const h of [5.318, 6.147]) p.box(x + 2.724, y + h, 0.236, 0.586, 0.119, 0.488, ink);
}

export function drawRindge(f, p) {
  if (f.base || Math.min(Math.abs(f.h - east), Math.abs(f.h - west)) > 0.01) return false;
  if (f.front) {
    entrance(f, p);
    gable(p, false);
    stack(f, p);
  } else if (facing(f, 268.33)) {
    for (const x of [7.69, 23.34, 40.185]) sash(f, p, x);
    gutter(f, p, west);
  } else if (facing(f, 178.33)) {
    gable(p, true);
    sash(f, p, 7.263, 2, 3.65);
    // Pale service cabinet to the left of the two lights.
    p.box(3.584, 3.92, 0.302, 1.396, 2.011, 0.614, zinc);
    if (f.fine) {
      p.box(3.584, 4.031, 0.616, 1.227, 1.776, 0.074, tin);
      p.box(3.715, 0.21, 0.198, 0.144, 3.743, 0.154, tin);
    }
  } else {
    // The trees screen the far wall. Limit its estimate to two pairs.
    for (const x of [8.41, 40.51]) sash(f, p, x, 2);
    gutter(f, p, east);
  }
  return true;
}
