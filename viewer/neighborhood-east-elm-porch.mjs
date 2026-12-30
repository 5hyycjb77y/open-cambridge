// 185½ Elm. The narrow pale blue house stands behind the three-decker.
// Its long porch faces the yard. The short ends face other buildings.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground, ink, brass } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { rail } from "./district-stonework.mjs";
import { casing } from "./neighborhood-east-casing.mjs";
import { stair } from "./neighborhood-east-gable-trim.mjs";
import { light } from "./shopfronts/joinery.mjs";

const blue = 0xa0c3d3, pearl = 0xe3e7e5, linen = 0xf9f6ea;
const roof = 0xa4a9a3, stone = 0x938d82, slate = 0x535e65;
export const elmPorch = {
  6279: site("385-54", "185½ Elm Street", "wood", blue, 2, 204.46, "residential", {
    sourceParcels: "[[8848,99.9966],[4466,0.0034]]",
    sourceDate: "2010-04-14",
    sourcePeak: 24.951,
    sourceHeight: 26.9,
    requiresTerrain: true,
    keepAutomatic: true,
    displayShape: porchHouse,
    roof,
    upper: true,
    section: true,
    groundSection: "piers",
    minH: 2.54,
    minW: 1.04,
    frontWidth: 22.41,
    address: "185½ Elm Street",
    courtView: [4131, -2412, 4131, -2395],
    courtHeight: 10.8,
    exteriorSource: {
      label: "Cambridge Historical Commission · Rear house at 185 Elm Street",
      url: "https://cdash.cambridgema.gov/s/cdash/item/92237",
    },
    exteriorNote:
      "The address point for 185½ sits on this gabled house. The street house has a flat roof. The low roof over the white rail and the upper sashes follow the 2021 scan and the 2023 and 2024 City views. The door behind the rail, stair spacing and finishes are estimates. On the other long wall the windows retain their earlier estimated positions.",
  }),
};
const yard = (x, y) => 0.4376 * x - 0.00286 * y + 20.42265;
const far = (x, y) => -0.44872 * x - 0.0043 * y + 29.80166;
const canopy = (x, y) => 0.40713 * x - 0.00231 * y + 12.57065;
const ridge = (y) => (far(0, y) - yard(0, y)) / 0.88632;
const face = 1.04, wide = 20.3, length = 36.61;
const edge = -3.46, start = 12.85, finish = 35.26;
function porchHouse(shape, { base }) {
  if (base !== 12.482640266418457 || signature(shape) !== 2441286570) return shape;
  const a = ridge(0), b = ridge(length);
  // Leave the two end walls at their surveyed positions. Open only
  // the side beneath the canopy, which the old shell fills to grade.
  return courtShell(shape, base, 8, 9, [
    [[[face, 0], [a, 0], [b, length], [face, length]], yard],
    [[[a, 0], [wide, 0], [wide, length], [b, length]], far],
    [[[edge, start], [face, start], [face, finish], [edge, finish]], canopy, 10.584],
  ]);
}

const board = 0xad7852, grain = 0x7c5340, zinc = 0x8a9599, iron = 0x414a51;
const depth = face - edge, span = finish - start;

function veranda(f, p) {
  const level = 2.529, run = 1.039, top = 10.584;
  const outer = depth - 0.275;
  const right = span - 0.232;
  // The flight drops along the wall toward the short first-storey
  // window. Keep the last riser seated on the yard in Walk.
  const approach = pivot(p, span, depth / 2, Math.PI / 2);
  const foot = ground(f, span + 3 * run, depth / 2);
  const rise = stair(approach, 0, 0, depth - 0.684, run, level, foot, 4, grain, board);
  p.box(span / 2, -0.616, depth / 2, span - 0.29, level + 0.255, depth - 0.31, stone);
  p.box(span / 2, level - 0.385, depth / 2, span - 0.052, 0.298, depth - 0.11, grain);
  p.box(span / 2, level - 0.157, depth / 2, span + 0.05, 0.157, depth + 0.04, board);
  p.box(span / 2, top - 0.153, outer, span, 0.287, 0.412, pearl);
  for (const x of [0.246, 7.728, 15.16, right]) {
    p.box(x, level, outer, 0.244, top - level, 0.246, linen);
    if (!f.fine) continue;
    p.box(x, level, outer, 0.318, 0.528, 0.319, pearl);
    p.box(x, top - 0.462, outer, 0.358, 0.359, 0.361, pearl);
  }
  // Short paved foot visible inside the long fence. Stop before
  // the last containers on this side of the walk.
  p.apron([[span + 3.064, 0.173], [span + 8.275, 0.173], [span + 8.275, 4.011], [span + 3.064, 4.263]], 0xc8bba5);
  const end = span + 2.863 * run;
  p.box(end, level - rise * 3 - 0.142, outer, 0.179, 3.425, 0.182, pearl);
  p.box(end, level - rise * 3 + 3.246, outer, 0.243, 0.1, 0.248, linen);
  for (const y of [0.562, 1.814, 3.055]) {
    const z = level + y;
    p.box(span / 2, z, outer - 0.013, span - 0.438, 0.186, 0.182, linen);
    p.box(0.244, z, outer / 2, 0.187, 0.182, outer, linen);
    rail(p, right, z + 0.089, end, z + 0.089 - 3 * rise, outer, 0.184, 0.191, linen);
  }
  // The entry and sash in shade below have only approximate positions.
  const x = finish - 16.991;
  p.box(x, level, 0.074, 3.634, 7.363, 0.219, pearl);
  p.box(x, level + 0.036, 0.186, 3.07, 7.012, 0.095, 0x465561);
  light(f, p, x, level + 3.447, 2.329, 3.181, { z: 0.302, kind: 0, rows: 2, cols: 2, frame: iron });
  p.box(x, level, 0.219, 3.284, 0.12, 0.449, zinc);
  p.column(x - 1.169, level + 2.871, 0.342, 0.177, 0.156, brass);
  casing(f, p, finish - 28.919, 5.068, 2.369, 4.489, slate, pearl);
  if (!f.fine) return;
  for (const s of [-1, 1]) {
    p.box(x + s * 0.642, level + 0.483, 0.241, 1.054, 2.437, 0.066, iron);
    p.box(x + s * 0.642, level + 0.57, 0.275, 0.878, 2.271, 0.037, 0x53646f);
  }
  for (let i = 1; i < 11; i++)
    p.box(span / 2, level - 0.021, (i * depth) / 11, span - 0.065, 0.03, 0.022, grain);
}

// Three sashes on the upper floor, the shorter window beside the
// stairs and the box units visible from the yard in the later view.
function cooler(f, p, x, sill) {
  p.box(x, sill - 0.054, 0.438, 1.579, 0.946, 0.887, linen);
  p.box(x, sill + 0.069, 0.886, 1.374, 0.68, 0.083, ink);
  if (f.fine) {
    for (let i = 0; i < 6; i++)
      p.box(x, sill + 0.097 + i * 0.114, 0.943, 1.295, 0.051, 0.04, zinc);
  }
}

function roofwork(p) {
  // Both end walls stand close to their neighbors. Keep the verge,
  // gutter and trim inside those ends.
  // The slim edge of the main roof projects over the lower roof.
  // Carry the full pitch across it, above the highest opening heads.
  const mid = length / 2, air = finish - mid;
  const lip = pivot(p, air, 0, -Math.PI / 2);
  const eave = yard(-0.443, mid), back = yard(face + 0.038, mid);
  rail(lip, -0.038, back - 0.195, face + 0.443, eave - 0.195, 0, 0.312, length - 0.272, pearl);
  rail(lip, -0.038, back - 0.041, face + 0.443, eave - 0.041, 0, 0.117, length - 0.221, roof);
  p.box(air, eave - 0.266, face + 0.443, length - 0.235, 0.254, 0.235, linen);
  // A short flue on the opposite pitch and a vent nearer the yard.
  const y = 21.74, x = 13.1;
  const h = far(x, y);
  p.box(finish - y, h - 0.598, face - x, 1.192, 0.763, 1.52, zinc);
  p.column(finish - y, h - 0.166, face - x, 0.826, 27.19 - h, zinc);
  p.column(finish - y, 26.846, face - x, 0.953, 0.393, slate);
  p.column(finish - y, 27.214, face - x, 1.054, 0.136, pearl);
  p.column(finish - 22.58, 21.166, face - 2.48, 0.293, 0.887, zinc);
  p.column(finish - 22.58, 21.884, face - 2.48, 0.451, 0.189, pearl);
}

export function drawElmPorch(f, p) {
  if (f.front) {
    veranda(f, p);
    roofwork(p);
    for (const x of [0.07, span - 0.072]) {
      const side = pivot(p, x, 0, -Math.PI / 2);
      const y = finish - x;
      rail(side, 0.033, canopy(face, y) - 0.097, depth, canopy(edge, y) - 0.097, 0, 0.251, 0.211, pearl);
    }
    p.box(span / 2, 10.965, depth - 0.072, span + 0.139, 0.182, 0.242, linen);
    p.column(0.493, 0, depth + 0.018, 0.202, 11.031, zinc);
  } else if (facing(f, 204.46)) {
    if (f.base > 0) {
      for (const [y, sill, w, h] of [[17.892, 15.233, 2.33, 4.43], [28.961, 15.16, 2.17, 4.37]]) {
        casing(f, p, finish - y, sill - f.base, w, h, slate, pearl);
        cooler(f, p, finish - y, sill - f.base);
      }
      p.column(finish - 15.427, -0.087, 0.224, 0.188, 7.256, pearl);
    } else if (f.w > 10) {
      casing(f, p, start - 4.852, 7.176, 2.022, 3.318, slate, pearl);
      cooler(f, p, start - 4.852, 7.176);
      casing(f, p, start - 6.09, 15.1, 2.129, 4.48, slate, pearl);
      p.box(f.w / 2, -0.768, 0.039, f.w, 2.973, 0.135, stone);
      p.box(f.w - 0.191, 2.195, 0.087, 0.312, 17.826, 0.202, pearl);
    }
  } else if (facing(f, 24.46)) {
    // The tree hides this return. Keep the previous automatic sash
    // estimates at their two sill lines and four centers. The last
    // two share one case. These are not observations of the back.
    for (const sill of [4, 13.233]) {
      for (const x of [7.249, 18.307])
        casing(f, p, x, sill, 2.74, 5.115, slate, pearl);
      for (const x of [27.895, 30.835])
        light(f, p, x, sill, 2.52, 5.115, { frame: slate, rows: 2, kind: 0, bar: 0.113, z: 0.172 });
      for (const x of [26.44, 29.365, 32.29])
        p.box(x, sill - 0.163, 0.084, 0.226, 5.492, 0.191, pearl);
      p.box(29.365, sill + 5.212, 0.118, 6.242, 0.194, 0.253, pearl);
      p.box(29.365, sill - 0.272, 0.137, 6.347, 0.172, 0.435, slate);
    }
    const a = far(wide, 0), b = far(wide, length);
    rail(p, 0.163, a - 0.239, length - 0.163, b - 0.239, 0.181, 0.464, 0.462, pearl);
    p.box(f.w / 2, -1.036, 0.032, f.w, 3.107, 0.113, stone);
    for (const x of [0.247, f.w - 0.224])
      p.box(x, 2.035, 0.079, 0.33, 17.971, 0.217, pearl);
  }
  return true;
}
