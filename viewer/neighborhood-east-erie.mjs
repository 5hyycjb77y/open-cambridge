// 203 and 205, the southwest pair on the four-unit parcel. All dimensions
// below are feet along and across the garden wall, looking toward the drive.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground, ink } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { light, letters } from "./shopfronts/joinery.mjs";
import { arcade } from "./shopfronts/arcade.mjs";
import { rail } from "./district-stonework.mjs";

const sage = 0xb2ab90,
  white = 0xf1efe4,
  cream = 0xe3e1d8,
  shade = 0xb3b3aa;
const red = 0xa44638,
  rust = 0x803c31,
  metal = 0x595d5d,
  cedar = 0xa67551;
const deck = 22.53,
  halfway = 17.06,
  balcony = 12.935;
const outerL = -51.112,
  innerL = -34.461,
  innerR = 4.771,
  outerR = 21.204;
const garden = 0.109,
  court = 24.794,
  bay = 25.671;
const front = (s, t) => 23.226 + 0.836 * t;
const back = (s, t) => 44.184 - 0.834 * t;
const crest = (44.184 - 23.226) / (0.836 + 0.834);
const highDeck = 14.592,
  stair = 11.913;
const shed = (s, t) => 10.468 + 0.876 * t;

export const erie = {
  4106: site("692-18", "203–205 Erie Street", "wood", sage, 2, 128.8, "residential", {
    sourceParcels: "[[4351,100]]",
    sourceDate: "2014-04-12",
    sourcePeak: 35.179,
    sourceHeight: 33.6,
    requiresTerrain: true,
    keepAutomatic: true,
    upper: true,
    section: true,
    groundSection: true,
    minW: 1.7,
    minH: 4.5,
    displayShape: terraces,
    roof: 0x656569,
    frontWidth: 20.26,
    courtView: [1052, -6395, 1075, -6383],
    address: "203–205 Erie Street",
    exteriorSource: {
      label: "203 Erie Street · 2013 elevations and unit plan",
      url: "https://www.redfin.com/MA/Cambridge/203-Erie-St-02139/unit-203/home/113244415",
    },
    exteriorNote:
      "These two homes share the drive with 199 and 201. The 2021 laser survey, City footprint and garden steps put this pair about 4½ feet along the wall from its older 3D position. The court gables, red garage doors and roof screens follow the 2023 and 2024 views. The stairs, patio limits, sheltered entrances and narrow windows beside the landings are estimates.",
  }),
};

// The 2014 mesh is about 4.6 feet out of line with both measured ends,
// the 2021 ridges and both mapped steps. Register to the 2D footprint
// here only. Keep its original bearing, height datum and selection ring.
function terraces(shape, { base }) {
  if (base !== 12.078414916992188 || signature(shape) !== 3849250503) return shape;
  const planes = [];
  function rect(l, r, s, t, h) {
    planes.push([
      [
        [l, s],
        [r, s],
        [r, t],
        [l, t],
      ],
      typeof h === "number" ? () => h : h,
    ]);
  }

  // Each cross gable cuts into the longer pitch at two valleys.
  // The high end of the valley stops just short of the main ridge.
  function wing(l, r, a, b, c, peak) {
    const edge = (s) => (44.184 - (peak - 0.796 * Math.abs(s - b))) / 0.834;
    rect(l, r, garden, crest, front);
    if (l < a) rect(l, a, crest, court, back);
    if (c < r) rect(c, r, crest, court, back);
    for (const [p, q] of [
      [a, b],
      [b, c],
    ]) {
      planes.push([
        [
          [p, crest],
          [q, crest],
          [q, edge(q)],
          [p, edge(p)],
        ],
        back,
      ]);
      planes.push([
        [
          [p, edge(p)],
          [q, edge(q)],
          [q, bay],
          [p, bay],
        ],
        (s) => peak - 0.796 * Math.abs(s - b),
      ]);
    }
    // Sides of the projection between the lower eave and its gable.
    // The wall below is made by stitching the two roof outlines.
  }
  wing(outerL, innerL, -44.189, -39.397, innerL, 33.062);
  wing(innerR, outerR, innerR, 9.271, 14.147, 33.025);
  rect(innerL, -25.073, highDeck, court, back);
  rect(-4.813, innerR, highDeck, court, back);

  // The flight from each half landing turns onto a single roof deck.
  rect(innerL, -29.684, garden, 1.367, halfway);
  rect(-0.106, innerR, garden, 1.367, halfway);
  rect(innerL, -26.638, 1.367, stair, halfway);
  rect(-3.24, innerR, 1.367, stair, halfway);
  rect(innerL, -26.638, stair, highDeck, deck);
  rect(-3.24, innerR, stair, highDeck, deck);
  rect(-26.638, -3.24, 5.409, highDeck, deck);
  rect(-25.073, -4.813, highDeck, 24.166, deck);
  rect(-26.638, -3.24, 1.367, 5.409, balcony);
  rect(-22.887, -6.781, -1.822, 1.367, shed);
  return courtShell(shape, base, 49, 52, planes);
}

// White flat casings, deep projecting heads and a fine sash between
// the two lights. The small court openings have four panes instead.
function windowAt(f, p, x, y, w, h, square = false) {
  light(f, p, x, y, w, h, {
    rows: h > 2.8 || square ? 2 : 1,
    cols: square ? 2 : 1,
    kind: 0,
    z: 0.166,
    frame: cream,
    bar: square ? 0.061 : 0.128,
  });
  p.box(x, y - 0.242, 0.151, w + 0.651, 0.245, 0.349, white);
  for (const d of [-1, 1]) p.box(x + d * (w / 2 + 0.154), y - 0.114, 0.118, 0.293, h + 0.206, 0.273, white);
  p.box(x, y + h + 0.051, 0.132, w + 0.704, 0.326, 0.32, white);
  if (f.fine) {
    p.box(x, y - 0.312, 0.109, w + 0.47, 0.105, 0.229, shade);
    p.box(x, y + h + 0.355, 0.197, w + 0.836, 0.073, 0.44, cream);
  }
}

function sconce(f, p, x, h, d) {
  p.box(x, h, d, 0.238, 0.717, 0.34, metal);
  if (f.fine) p.box(x, h + 0.071, d + 0.138, 0.174, 0.529, 0.13, 0xffedc7);
}

// Continuous rails between square posts, with individually sloped
// handrails on each run. Positive z points away from the base wall.
function balustrade(f, p, a, b, z, y, h = y) {
  const length = Math.hypot(b - a, h - y),
    n = Math.ceil(length / 5.1);
  for (const y0 of [0.359, 3.269]) rail(p, a, y + y0, b, h + y0, z, 0.148, 0.163, white);
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n,
      t = y + ((h - y) * i) / n;
    p.box(x, t - 0.116, z, 0.227, 3.531, 0.227, cream);
    if (f.fine) p.box(x, t + 3.397, z, 0.306, 0.088, 0.304, white);
  }
  if (!f.fine) return;
  const count = Math.ceil(length / 0.389);
  for (let j = 1; j < count; j++) {
    if ((Math.abs((j * n) / count - Math.round((j * n) / count)) * length) / n < 0.15) continue;
    p.box(a + ((b - a) * j) / count, y + ((h - y) * j) / count + 0.361, z, 0.066, 2.928, 0.067, white);
  }
}

function pairedDoor(f, p, x, y, w, h, c, d) {
  light(f, p, x, y + 0.487, w - 0.68, h - 0.96, { cols: 2, frame: c, bar: 0.205, kind: 0, z: 0.187 });
  for (const side of [-1, 1]) {
    p.box(x + side * (w / 2 - 0.163), y, 0.151, 0.31, h, 0.279, c);
    p.box(x + side * (w / 2 + 0.163), y - 0.04, 0.146, 0.329, h + 0.12, 0.353, white);
    if (f.fine) p.box(x + side * 0.171, y + 2.95, 0.332, 0.056, 0.69, 0.133, metal);
  }
  p.box(x, y - 0.124, 0.21, w + 0.661, 0.137, 0.434, shade);
  p.box(x, y, 0.155, w, 0.495, 0.34, c);
  p.box(x, y + h - 0.477, 0.161, w, 0.51, 0.322, c);
  p.box(x, y + h, 0.149, w + 0.733, 0.43, 0.359, white);
  if (d) sconce(f, p, x + d * (w / 2 + 1.041), y + 5.08, 0.223);
}

function singleDoor(f, p, x, y, c, wide = true) {
  const w = wide ? 3.11 : 2.686;
  p.box(x, y - 0.098, 0.196, w + 0.492, 0.144, 0.502, shade);
  for (const d of [-1, 1]) {
    p.box(x + d * (w / 2 + 0.146), y - 0.058, 0.13, 0.33, 7.127, 0.319, white);
    p.box(x + d * (w / 2 - 0.218), y, 0.116, 0.449, 7.03, 0.217, c);
  }
  p.box(x, y + 6.676, 0.125, w, 0.366, 0.252, c);
  p.box(x, y + 7.011, 0.174, w + 0.683, 0.403, 0.36, white);
  p.box(x, y, 0.139, w, 1.794, 0.245, c);
  p.glass(x, y + 1.78, 0.188, w - 0.849, 4.916, 0);
  if (f.fine) {
    p.box(x, y + 0.367, 0.284, w - 0.782, 1.059, 0.079, c);
    p.box(x + w / 2 - 0.157, y + 2.715, 0.289, 0.089, 0.389, 0.197, metal);
    p.box(x, y + 7.373, 0.237, w + 0.838, 0.154, 0.576, cream);
  }
}

function cap(p, x, y, w) {
  p.box(x, y - 0.531, 0.431, w + 0.543, 0.357, 1.103, cream);
  p.box(x, y - 0.239, 0.888, w + 0.6, 0.231, 0.254, white);
  p.box(x, y - 0.063, 0.448, w + 0.597, 0.092, 1.257, metal);
}

// The red garage doors are recessed beneath an unbroken upper wall.
// Keep the return jambs, soffit, center post and each door on its own
// depth plane. The address points place 205 on the street end.
function garages(f, p) {
  const mid = f.w / 2,
    jamb = 0.372,
    inset = 4.03,
    top = 10.812;
  f.recess = arcade(f, top, [
    [-Infinity, jamb, 0],
    [jamb, f.w - jamb, inset],
    [f.w - jamb, Infinity, 0],
  ]);
  // Bring the surveyed drive under the overhang. A box over the lawn
  // would still let summer grass blades through the garage floor.
  p.apron(
    [
      [jamb, -inset],
      [f.w - jamb, -inset],
      [f.w - jamb, 0.222],
      [jamb, 0.222],
    ],
    0xb9b6b0,
  );
  p.box(mid, 8.196, -inset + 0.077, f.w - 2 * jamb, 2.469, 0.218, cream);
  p.box(mid, top - 0.177, -inset / 2, f.w - 2 * jamb, 0.195, inset + 0.032, cream);
  p.box(mid, top - 0.018, 0.177, f.w + 0.21, 0.543, 0.398, white);
  p.box(mid, 0, -inset + 0.077, 1.135, top - 0.17, 0.363, cream);
  p.box(mid, top + 0.469, 0.131, 0.315, deck - top - 0.659, 0.312, white);
  for (const d of [-1, 1]) {
    const x = mid + d * 4.932,
      edge = d > 0 ? f.w - jamb : jamb;
    p.box(edge, -0.36, -inset / 2, 0.157, top + 0.319, inset + 0.226, shade);
    p.box(edge, -0.47, 0.108, 0.487, top + 0.453, 0.349, cream);
    const y = ground(f, x, jamb) + 0.026;
    const doorHeight = 7.916 - y;
    p.box(x, y - 0.127, -inset + 0.135, 8.35, doorHeight + 0.154, 0.222, rust);
    p.box(x, 7.947, -inset + 0.168, 8.849, 0.293, 0.332, white);
    for (const side of [-1, 1])
      p.box(x + side * 4.235, y - 0.319, -inset + 0.193, 0.213, doorHeight + 0.449, 0.411, white);
    for (let k = 0; k < 4; k++) {
      const h = doorHeight / 4;
      p.box(x, y + k * h, -inset + 0.228, 8.138, h - 0.048, 0.091, red);
      if (f.fine)
        for (const j of [-3, -1, 1, 3]) {
          p.box(x + j * 0.987, y + k * h + 0.16, -inset + 0.282, 1.78, h - 0.318, 0.049, rust);
          p.box(x + j * 0.987, y + k * h + 0.224, -inset + 0.317, 1.638, h - 0.449, 0.063, red);
        }
    }

    if (f.fine) {
      p.box(x, 4.248, -inset + 0.382, 0.861, 0.088, 0.141, metal);
      for (const dx of [-0.326, 0.326]) p.box(x + dx, 4.191, -inset + 0.344, 0.064, 0.171, 0.15, ink);
      p.box(x, 10.376, -0.733, 1.43, 0.263, 0.657, metal);
    }
    windowAt(f, p, mid + d * 5.846, 14.561, 2.257, 5.301);
  }
  p.box(mid, deck - 0.367, 0.256, f.w + 0.384, 0.446, 0.637, cream);
  balustrade(f, p, 0.12, f.w - 0.12, -0.119, deck + 0.039);
}

function stairBay(f, p) {
  const peak = f.w > 9.6 ? 33.062 : 33.025;
  const center = f.w > 9.6 ? 4.936 : 4.876;
  for (const [y, h] of [
    [2.147, 2.311],
    [13.527, 2.49],
    [24.131, 2.521],
  ])
    windowAt(f, p, center, y, 2.323, h, true);
  // Short vent on the inner slope, below the ridge.
  const vent = center + (f.w > 9.6 ? -1.392 : 1.315),
    top = peak - 0.796 * Math.abs(vent - center);
  p.box(vent, top - 0.488, -7.09, 0.84, 0.713, 0.971, metal);
  p.column(vent, top - 0.112, -7.09, 0.514, 0.971, shade);
  p.column(vent, top + 0.829, -7.09, 0.677, 0.175, cream);
  const zL = peak - 0.796 * center,
    zR = peak - 0.796 * (f.w - center);
  p.box(0.21, -0.24, 0.135, 0.467, zL + 0.3, 0.294, white);
  p.box(f.w - 0.21, -0.24, 0.135, 0.467, zR + 0.3, 0.294, white);
  p.box(f.w / 2, -0.398, 0.128, f.w, 1.314, 0.286, shade);
  for (const [x, h] of [
    [-0.52, zL - 0.414],
    [f.w + 0.52, zR - 0.414],
  ]) {
    rail(p, x, h - 0.167, center, peak - 0.16, 0.175, 0.385, 0.86, cream);
    rail(p, x, h + 0.028, center, peak + 0.028, 0.485, 0.143, 0.357, metal);
  }
}

function courtWall(f, p) {
  if (f.front) return garages(f, p);
  if (f.h > 28) return stairBay(f, p);
  const street = f.w > 7 && (f.w < 8 || f.w > 9.5);
  if (f.w < 8) {
    const line = street ? 1.183 : f.w - 1.183;
    f.recess = arcade(
      f,
      22.84,
      street
        ? [
            [-Infinity, line, null],
            [line, Infinity, 0],
          ]
        : [
            [-Infinity, line, 0],
            [line, Infinity, null],
          ],
    );
    p.box(street ? line + 0.177 : line - 0.177, 0, 0.114, 0.36, 22.93, 0.294, white);
    p.box(street ? line / 2 : (line + f.w) / 2, 22.746, -0.571, 1.26, 0.109, 1.327, cream);
  } else {
    const x = street ? f.w - 2.779 : 2.839;
    windowAt(f, p, x, 4.26, 2.118, 3.965);
    windowAt(f, p, x, 14.637, 2.218, 5.269);
    sconce(f, p, street ? f.w - 0.602 : 0.59, 8.49, 0.191);
  }
  cap(p, f.w / 2, f.h, f.w);
  if (f.fine)
    for (let a = 1.18; a < f.w - 0.38; a += 3.914) p.box(a, f.h - 0.989, 0.333, 0.159, 0.58, 0.862, white);
}

// A narrow return beside each entry turns back under the small canopy.
// Above the return, a single centered attic sash follows the ridge.
function gable(f, p, street) {
  const along = (x) => (street ? x : f.w - x);
  const span = 12.334,
    cut = along(span),
    inset = 1.183;
  f.recess = arcade(
    f,
    22.84,
    street
      ? [
          [-Infinity, cut, 0],
          [cut, Infinity, inset],
        ]
      : [
          [-Infinity, cut, inset],
          [cut, Infinity, 0],
        ],
  );
  const q = pivot(p, 0, -inset, 0);
  p.box(cut, 0.02, -inset / 2, 0.202, 22.84, inset + 0.189, white);
  p.box(along(18.51), 22.742, -inset / 2, 12.44, 0.131, inset + 0.283, cream);
  p.box(along(0.226), -0.021, 0.144, 0.398, 23.193, 0.315, white);
  p.box(along(span - 0.234), 0, 0.162, 0.447, 22.92, 0.356, white);
  q.box(along(f.w - 0.226), -0.041, 0.146, 0.401, 22.94, 0.382, white);
  p.box(along(span / 2), -0.419, 0.113, span, 1.765, 0.237, shade);
  q.box(along(span + (f.w - span) / 2), -0.418, 0.107, f.w - span, 1.764, 0.263, shade);
  cap(p, along(18.58), 23.276, 12.183);

  // The west face and the preserved parts of the street end agree on
  // the two stacked pairs and the shorter window beside the landing.
  for (const x of [4.147, 8.333]) {
    windowAt(f, p, along(x), 4.343, 2.745, 5.346);
    windowAt(f, p, along(x), 14.619, 2.745, 5.404);
  }
  for (const x of [15.61, 20.998]) windowAt(f, q, along(x), 15.525, 2.347, 4.495);
  windowAt(f, q, along(21.551), 6.184, 2.371, 2.671);
  windowAt(f, p, along(crest - garden), 25.649, 2.124, 4.231);

  const peak = front(0, crest);
  for (const x of [-0.71, f.w + 0.71]) {
    const z = x < 0 ? front(0, garden + x) : back(0, garden + x);
    rail(p, along(x), z - 0.14, along(crest - garden), peak - 0.14, 0.388, 0.473, 1.144, white);
    rail(p, along(x), z + 0.083, along(crest - garden), peak + 0.083, 0.81, 0.115, 0.439, metal);
  }
  const x = along(16.141),
    outside = 4.282;
  const foot = ground(f, x, outside),
    sill = Math.max(1.791, foot + 1.18);
  const run = 0.956,
    steps = Math.max(2, Math.round((sill - foot) / 0.568));
  const landing = outside - (steps - 1) * run;
  // The two gabled approaches have different lengths. Stop at the
  // drive or public walk, leaving the fence beside the 205 steps.
  if (street)
    p.apron(
      [
        [11.961, -inset],
        [24.313, -inset],
        [24.313, 8.952],
        [11.961, 8.952],
      ],
      0xd1c8b8,
    );
  else
    p.apron(
      [
        [0.123, -inset],
        [13.892, -inset],
        [13.892, 8.145],
        [4.024, 8.145],
        [4.024, 4.56],
        [0.123, 4.56],
      ],
      0xccc4b8,
    );
  singleDoor(f, q, x, sill, street ? red : metal);
  letters(f, q, x, sill + 7.208, 0.433, 1.246, 0.326, street ? "205" : "203", ink);
  sconce(f, q, along(18.439), sill + 4.986, 0.23);
  const depth = landing + inset;
  p.box(x, foot - 0.581, (landing - inset) / 2, 4.727, sill - foot + 0.581, depth, shade);
  for (let k = 1; k < steps; k++)
    p.box(x, foot - 0.593, landing + (k - 0.5) * run, 4.714, 0.593 + (sill - foot) * (1 - k / steps), run, cream);
  for (const side of [-1, 1]) {
    const b = pivot(p, x + side * 2.24, 0, -Math.PI / 2);
    balustrade(f, b, -0.936, landing - 0.13, 0, sill);
    balustrade(f, b, landing - 0.13, outside - 0.09, 0, sill, foot + (sill - foot) / steps);
  }
  q.box(x, 10.115, 1.85, 5.325, 0.386, 3.93, white);
  rail(pivot(q, x, 0, -Math.PI / 2), 0, 11.75, 4.038, 10.553, 0, 0.179, 5.531, metal);
  if (f.fine)
    for (const d of [-2.378, 2.378]) {
      const e = pivot(q, x + d, 0, -Math.PI / 2);
      rail(e, 0.22, 8.68, 2.362, 10.153, 0, 0.187, 0.207, cream);
      e.box(0.193, 8.467, 0, 0.247, 1.754, 0.212, cream);
      rail(e, 0.049, 11.589, 3.945, 10.341, 0, 0.196, 0.192, white);
    }
}

// Both garden landings turn toward the center. The lower wall beside
// each door is blank in both newer views, unlike the proposed elevations.
function gardenEnd(f, p) {
  const west = f.w > 16.55,
    toward = west ? 1 : -1;
  const x = west ? 10.281 : 5.797;
  const depth = west ? 2.449 : 2.777;
  const start = west ? 8.13 : 2.08,
    finish = west ? 14.37 : 7.85;
  const edge = west ? finish : start;
  const foot = ground(f, edge, depth - 0.18),
    top = Math.max(1.887, foot + 1.09);
  const count = Math.max(2, Math.round((top - foot) / 0.553));
  const landing = edge - toward * (count - 1) * 0.883;
  const other = west ? start : finish;
  // Each of the two small wells is visible by the bottom step. The
  // depression is a dark shallow inset, without a cut through terrain.
  const well = west ? 4.818 : 11.49;
  const lip = ground(f, well, 1.22) + 0.157;
  p.box(well, lip - 0.357, 1.139, 4.45, 0.36, 2.399, shade);
  p.box(well, lip, 1.151, 3.998, 0.049, 2.007, ink);
  if (f.fine) {
    for (let j = -6; j <= 6; j++) p.box(well + j * 0.293, lip + 0.048, 1.151, 0.05, 0.038, 2.055, metal);
    p.box(well, lip + 0.079, 1.165, 4.13, 0.036, 0.058, metal);
  }
  if (west)
    p.apron(
      [
        [8.001, 0],
        [f.w, 0],
        [f.w, -1.127],
        [28.21, -1.127],
        [28.21, 2.042],
        [31.101, 2.042],
        [31.101, 12.855],
        [8.001, 12.855],
      ],
      0xc7bda9,
    );
  else
    p.apron(
      [
        [-0.01, 0],
        [15.34, 0],
        [15.34, 11.453],
        [-0.01, 11.453],
      ],
      0xb7aaa0,
    );
  p.box(f.w / 2, -0.383, 0.065, f.w, 1.776, 0.164, shade);
  p.box(x, foot - 0.447, 0.129, 3.48, top - foot + 0.495, 0.357, cream);
  singleDoor(f, p, x, top, west ? metal : cream);
  sconce(f, p, x - toward * 2.435, top + 5.777, 0.171);
  p.box(
    (other + landing) / 2,
    foot - 0.44,
    depth / 2,
    Math.abs(other - landing),
    top - foot + 0.435,
    depth,
    cream,
  );
  for (let i = 1; i < count; i++) {
    const d = (top - foot) / count;
    p.box(
      landing + toward * (i - 0.5) * 0.883,
      foot - 0.465,
      depth / 2,
      0.884,
      (count - i) * d + 0.465,
      depth,
      shade,
    );
  }
  balustrade(f, p, other, landing, depth - 0.133, top);
  balustrade(f, p, landing, edge, depth - 0.133, top, foot + (top - foot) / count);
  balustrade(f, pivot(p, other, 0, -Math.PI / 2), 0.219, depth - 0.151, 0, top);
  const group = west ? [4.388, 9.796] : [6.245, 11.907];
  for (const a of group) windowAt(f, p, a, west ? 15.026 : 15.452, west ? 2.493 : 2.337, 5.299);
  // The oblique view compresses the 205 return. Stop short of the
  // white pier so that the full casing stays on this wall.
  const strip = west ? 15.162 : 1.106;
  windowAt(f, p, strip, 4.317, 1.214, 5.529);
  windowAt(f, p, strip, west ? 13.6 : 13.82, 1.219, west ? 1.192 : 1.417);
  const border = west ? 13.631 : 2.917;
  p.box(border, 0.282, 0.137, 0.353, 22.77, 0.315, white);
  p.box(west ? 0.195 : f.w - 0.195, 0.478, 0.138, 0.396, 22.761, 0.266, white);
  cap(p, f.w / 2, front(0, garden), f.w);

  // One rectangular light on each side of each ridge, clear of
  // the two cross gables. A smaller light sits at the back.
  const q = pivot(p, west ? 5.312 : 11.116, 0, Math.PI / 2);
  for (const [s, t, fn] of [
    [6.881, 10.268, front],
    [15.492, 17.866, back],
  ]) {
    for (const [inset, d, h, w, c] of [
      [0, 0.164, 0.232, 2.611, metal],
      [0.112, 0.26, 0.137, 2.36, white],
      [0.239, 0.329, 0.071, 2.104, 0x486474],
    ]) {
      const a = s + inset,
        b = t - inset;
      rail(q, a - garden, fn(0, a) + d, b - garden, fn(0, b) + d, 0, h, w, c);
    }
  }
}

function lowerCourt(f, p) {
  if (f.w > 16) {
    // The shingled apron over the two wide panels.
    cap(p, f.w / 2, shed(0, -1.822), f.w);
    const mid = f.w / 2;
    for (const x of [0.193, mid, f.w - 0.193]) p.box(x, -0.046, 0.184, 0.381, 8.49, 0.411, white);
    for (const x of [mid / 2, 1.5 * mid]) {
      p.box(x, 0.273, 0.085, mid - 0.41, 7.886, 0.213, shade);
      if (f.fine)
        for (let i = 1; i < 12; i++) p.box(x + (i - 6) * 0.637, 0.287, 0.198, 0.044, 7.804, 0.045, cream);
    }
  } else if (f.w > 4.5) {
    // Broad blank center between the narrow slots.
    const x = f.w / 2;
    p.box(x, 0, 0.073, f.w - 0.118, halfway + 0.07, 0.199, white);
    p.box(x, halfway - 0.177, 0.191, f.w + 0.227, 0.223, 0.477, cream);
    p.box(x, 1.952, 0.216, 0.877, 0.667, 0.123, metal);
    if (f.fine) for (let i = 0; i < 4; i++) p.box(x, 2.01 + i * 0.141, 0.279, 0.714, 0.048, 0.11, shade);
  } else if (f.w > 3.4) {
    const h = ground(f, f.w / 2, 0.81);
    if (f.w < 3.6)
      p.apron(
        [
          [0, 0],
          [f.w, 0],
          [f.w, 4.945],
          [0, 4.945],
        ],
        0xb7aaa0,
      );
    singleDoor(f, p, f.w / 2, h + 0.285, rust, false);
    p.box(f.w / 2, h - 0.638, 0.77, f.w - 0.326, 0.923, 1.434, shade);
  } else {
    windowAt(f, p, f.w / 2, 4.817, 1.439, 5.012);
    windowAt(f, p, f.w / 2, 13.541, 1.382, 1.506);
  }
}

// The built terraces turn twice. The lower pair of runs climb across
// the garden elevation. Beyond each half landing the second flight runs
// back towards the roof, alongside the screened sitting area.
function flight(f, p, run, a, b, y, h, n, center, width) {
  const rise = (h - y) / n;
  for (let j = 0; j < n; j++) {
    const x = a + ((b - a) * (j + 0.5)) / n,
      z = y + (j + 1) * rise;
    p.box(x, y - 0.064, center, run + 0.012, z - y + 0.052, width - 0.097, shade);
    p.box(x, z - 0.118, center, run + 0.051, 0.129, width, white);
  }
  for (const z of [center - width / 2, center + width / 2]) {
    rail(p, a, y + 0.107, b, h + 0.107, z, 0.397, 0.141, cream);
    balustrade(f, p, a, b, z, y, h);
  }
}

function screen(f, p, length, count) {
  for (let j = 0; j < count; j++) {
    const w = length / count,
      x = w * (j + 0.5);
    p.box(x, deck + 0.163, 0, w - 0.1, 5.573, 0.17, cedar);
    if (f.fine)
      for (let i = 1; i < 10; i++) p.box(x + (i / 10 - 0.5) * w, deck + 0.177, 0, 0.028, 5.54, 0.206, 0x926143);
  }
  for (let j = 0; j <= count; j++) {
    const x = (j * length) / count;
    p.box(x, deck - 0.054, 0, 0.304, 5.878, 0.322, white);
    p.box(x, deck + 5.798, 0, 0.397, 0.141, 0.401, cream);
  }
  p.box(length / 2, deck + 5.656, 0, length, 0.148, 0.246, white);
}

function terracesAbove(f, p) {
  const half = f.w / 2;
  // Center on the dividing line. Positive x follows the long wall, -z
  // runs in from the garden, and elevations are relative to the ground.
  const q = pivot(p, half, 5.409, 0, -balcony);
  q.box(0, balcony - 0.384, -1.286, f.w + 0.376, 0.414, 0.272, white);
  q.box(0, balcony - 0.44, -3.402, 0.356, deck - balcony + 0.442, 4.235, white);
  balustrade(f, q, -6.33, 6.33, -1.509, balcony);
  q.box(0, deck - 0.364, -5.377, f.w + 0.383, 0.422, 0.434, cream);
  q.box(0, deck - 0.064, -5.317, f.w + 0.466, 0.094, 0.542, metal);
  // Deck boards run continuously up to the dividing screen. Keep
  // the access slots clear alongside each of the two upper runs.
  function boards(width, from, to, h) {
    const count = Math.ceil((to - from) / 0.566),
      run = (to - from) / count;
    q.box(0, h - 0.064, -(from + to) / 2, width, 0.113, to - from, shade);
    if (f.fine)
      for (let i = 0; i < count; i++)
        q.box(0, h + 0.042, -from - (i + 0.5) * run, width - 0.04, 0.032, run - 0.024, 0xb8b2a8);
  }
  boards(23.283, 5.561, highDeck, deck);
  boards(20.192, highDeck, 24.074, deck);
  boards(12.831, 1.398, 5.336, balcony);
  screen(f, pivot(q, -11.56, -5.59, 0), 23.12, 4);
  screen(f, pivot(q, 0, -5.799, Math.PI / 2), 18.215, 3);
  for (const d of [-1, 1]) {
    pairedDoor(f, p, half + d * 4.197, 0.102, 5.16, 7.31, white, d);
    sconce(f, p, d < 0 ? 1.102 : f.w - 1.102, 5.216, 0.198);
    const bottom = 6.33;
    flight(f, q, (half - bottom) / 6, d * bottom, d * half, balcony, halfway, 6, -3.351, 3.684);

    const top = 14.497;
    balustrade(f, q, d * half, d * top, -1.514, halfway);
    const b = pivot(q, 0, 0, Math.PI / 2);
    balustrade(f, b, 1.514, 5.192, d * top, halfway);
    flight(f, b, (stair - 5.192) / 8, 5.192, stair, halfway, deck, 8, (d * (top + half)) / 2, top - half);
    q.box(d * 15.135, halfway - 0.316, -1.273, 7.01, 0.359, 0.344, cream);
    screen(f, pivot(q, d * 11.528, -5.794, Math.PI / 2), 5.278, 1);
    // Back roof penetrations beneath the two short caps.
    for (const t of [17.19, 19.068]) {
      const x = d * 14.112,
        z = back(x, t);
      q.box(x, z - 0.521, -t, 0.842, 0.724, 0.867, shade);
      q.column(x, z - 0.271, -t, 0.417, 1.468, cream);
      q.column(x, z + 1.122, -t, 0.612, 0.204, white);
      q.column(x, z + 1.28, -t, 0.627, 0.077, metal);
    }
  }
}

export function drawErie(f, p) {
  if (f.base > 0) {
    if (facing(f, 308.82) && f.w > 23) terracesAbove(f, p);
  } else if (facing(f, 128.82)) courtWall(f, p);
  else if (facing(f, 308.82)) {
    if (f.w > 16.32) gardenEnd(f, p);
    else lowerCourt(f, p);
  } else if (f.w > 24) gable(f, p, facing(f, 218.82));
}
