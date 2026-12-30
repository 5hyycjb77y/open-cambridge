// The three little roofs facing the Green line up with three separate
// branches of path 224. Their thresholds rise toward the east.
import { arcade } from "../../shopfronts/arcade.mjs";
import { pivot } from "../../neighborhood-joinery.mjs";
import { rail } from "../../district-stonework.mjs";
import { glazing } from "../glazing.mjs";
import { blend } from "../ramp-rails.mjs";

const trim = 0xc6c1b6,
  snow = 0xd5d1c6,
  slate = 0x565958,
  cedar = 0x8e5136,
  brass = 0xb89658;
const at = (f, x, z) => (f.rise?.(x, z) ?? 0) + 0.377;
// Center, threshold, outer edge of landing, bottom step, clear width.
const doors = [
  [7.27, 0.803, 2.36, 5.409, 5.215],
  [35.426, 1.071, 3.711, 6.622, 5.661],
  [67.496, 1.363, 2.786, 5.806, 5.42],
];

function pediment(f, p, x, y, middle) {
  const low = y + 7.184,
    top = y + 8.779,
    d = middle ? 2.733 : 2.48;
  p.form(
    [
      [x - 2.995, low],
      [x, top],
      [x + 2.995, low],
    ],
    d - 0.173,
    0xa7a094,
  );
  p.box(x, low - 0.181, d / 2, 6.028, 0.192, d + 0.033, trim);
  for (const side of [-1, 1]) {
    const u = x + side * 3.252;
    const [a, b, c, e] = side === 1 ? [x, top, u, low - 0.143] : [u, low - 0.143, x, top];
    rail(p, a, b, c, e, d / 2, 0.187, d + 0.331, slate);
    rail(p, a, b - 0.19, c, e - 0.19, d - 0.04, 0.221, 0.188, snow);
    p.box(x + side * 2.023, low - 0.624, 0.141, 0.306, 0.633, 1.36, trim);
    // Diagonal outrigger below the eave.
    rail(pivot(p, x + side * 2.023, 0.098, -Math.PI / 2), 0, low - 1.65, 1.382, low - 0.174, 0, 0.15, 0.17, trim);
  }
  if (middle) p.sign(x, low + 0.197, d + 0.043, 2.257, 0.596, "Assembly Hall", 0x9caa33, 0xf8f5de);
}

function paired(f, p, x, y, middle) {
  // The narrow leaves sit just behind the face boards.
  const z = -0.237;
  p.box(x, y, z - 0.077, 4.065, 7.093, 0.17, 0x6e4534);
  for (const s of [-1, 1]) {
    const a = x + s * 1.002;
    p.box(a, y, z + 0.091, 1.967, 7.014, 0.173, cedar);
    glazing(f, p, a, y + 0.568, 1.531, 6.125, { z: z + 0.199, tint: cedar, kind: 3, bar: 0.163 });
    p.box(x + s * 2.065, y, -0.094, 0.168, 7.173, 0.638, trim);
    p.box(x + s * 1.973, y, 0.081, 0.294, 7.178, 0.214, trim);
    p.box(x + s * 0.104, y + 0.041, z + 0.211, 0.059, 6.994, 0.058, brass);
    if (f.fine) {
      p.box(x + s * 0.184, y + 2.781, 0.156, 0.081, 1.089, 0.109, brass);
      for (const q of [2.776, 3.819]) p.box(x + s * 0.184, y + q, 0.044, 0.139, 0.112, 0.276, brass);
    }
  }
  p.box(x, y + 7.061, -0.023, 4.277, 0.217, 0.888, trim);
  p.box(x, y - 0.083, -0.064, 4.102, 0.134, 0.852, 0x695f50);
  pediment(f, p, x, y, middle);
}

function stoop(f, p, [x, y, lip, toe, w]) {
  const bottom = at(f, x, toe);
  p.box(x, bottom - 0.884, lip / 2, w, y - bottom + 0.833, lip, 0x999487);
  p.box(x, y - 0.135, lip / 2, w + 0.14, 0.138, lip + 0.073, trim);
  for (const d of [-1, 1]) {
    const u = x + d * (w / 2 - 0.147);
    for (const z of [0.292, lip - 0.224]) p.box(u, y - 0.115, z, 0.243, 3.255, 0.251, trim);
    const count = Math.round((lip - 0.536) / 0.342);
    if (f.fine)
      for (let i = 1; i < count; i++)
        p.box(u, y + 0.169, 0.292 + ((lip - 0.516) * i) / count, 0.083, 2.787, 0.085, snow);
    p.box(u, y + 0.162, lip / 2, 0.159, 0.211, lip - 0.23, trim);
    p.box(u, y + 2.929, lip / 2, 0.304, 0.213, lip - 0.088, snow);
  }
  for (let i = 0; i < 3; i++) {
    const t = (toe - lip) / 3;
    const h = blend(y, bottom, (i + 1) / 3);
    const z = lip + t * (i + 0.5);
    p.box(x, bottom - 0.72, z, w - 0.025, h - bottom + 0.716, t + 0.029, 0xb9b3a7);
    p.box(x, h - 0.141, z + 0.035, w + 0.09, 0.144, t + 0.086, snow);
  }
}

function light(f, p, x, y, w, h) {
  glazing(f, p, x, y, w, h, { z: 0.262, kind: 4, bar: 0.146, tint: slate, transom: w > 3 ? 0.83 : 2.773 });
  p.box(x, y - 0.246, 0.224, w + 0.51, 0.161, 0.466, trim);
  // The green strip across the transom and the slim black sash
  // are visible on both large banks facing the flagpole.
  if (w > 3) {
    p.box(x - w * 0.218, y, 0.363, 0.136, h, 0.112, slate);
    p.box(x, y + h - 0.729, 0.316, w - 0.193, 0.641, 0.057, 0x718361);
  }
}

export function hall(f, p) {
  const zones = [];
  let start = -Infinity;
  for (const spec of doors) {
    const [x, y] = spec;
    zones.push([start, x - 1.989, 0], [x - 1.989, x + 1.989, 0.423, y + 7.151]);
    start = x + 1.989;
    stoop(f, p, spec);
    paired(f, p, x, y, spec === doors[1]);
  }
  zones.push([start, Infinity, 0]);
  f.recess = arcade(f, 8.376, zones);
  f.walkLevel = (x, z) => {
    for (const [mid, y, lip, toe, w] of doors) {
      if (Math.abs(x - mid) > w / 2 || z < 0 || z > toe) continue;
      return blend(y, at(f, x, toe), (z - lip) / (toe - lip));
    }
  };
  for (const x of [3.454, 11.687, 30.895, 39.76, 71.458]) light(f, p, x, 3.464, 1.753, 5.458);
  for (const x of [21.415, 49.361, 60.688]) light(f, p, x, 3.421, 7.361, 5.45);
  for (const x of [17.229, 20.412, 23.681]) p.box(x, 1.037, 0.161, 0.655, 0.613, 0.233, 0x847b6e);
  p.box(27.409, -0.509, 0.179, 0.173, 13.542, 0.216, slate);
  p.box(69.699, 7.171, 0.405, 0.385, 0.594, 0.37, 0xe7ddbb);
  p.box(69.699, 7.762, 0.346, 0.512, 0.092, 0.547, slate);
  p.apron(
    [
      [10.323, 0.222],
      [32.496, 0.222],
      [32.303, 4.535],
      [16.813, 5.558],
      [10.509, 4.061],
    ],
    0xbca58e,
    false,
    "bed",
  );
  p.apron(
    [
      [38.669, 0.222],
      [63.975, 0.222],
      [63.867, 5.624],
      [39.626, 5.489],
    ],
    0xbca58e,
    false,
    "bed",
  );
  p.apron(
    [
      [70.623, 0.223],
      [81.574, 0.223],
      [81.424, 7.49],
      [76.496, 6.53],
      [71.421, 4.284],
    ],
    0xbca58e,
    false,
    "bed",
  );
}
