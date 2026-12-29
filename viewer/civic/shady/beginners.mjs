// Shady Hill 522. The low classrooms and the cupola of the Lower
// School Commons share this one City outline.
import { sectionShell } from "../survey-section.mjs";
import fitted from "./beginners-roof.json" with { type: "json" };
import { glazing } from "../glazing.mjs";
import { rail } from "../../district-stonework.mjs";
import { pivot } from "../../neighborhood-joinery.mjs";
import { coveredEntry, fence } from "./beginners-walk.mjs";
import { playground } from "./web.mjs";
import { shingles } from "./shallow-roofs.mjs";

export const beginners = {
  name: "Shady Hill School · Beginners Building and Lower School Commons",
  kind: "shingle",
  tone: 0xa5a19d,
  roof: 0x5c5d59,
  floors: 1,
  bearing: 167.3392,
  frontWidth: 42.5217,
  minW: 1.78,
  minH: 3.912,
  groundSection: "piers",
  surveyBase: 6.66,
  peak: 41.238,
  seams: true,
  terrace: true,
  displayShape: (model, size) =>
    sectionShell(
      model,
      size,
      fitted,
      [105, 189],
      [
        [0, -12.846, -37.586, 16.953],
        [9, -34.053, -6.784, 19.952],
        [18, -1.463, -4.336, 16.953],
        [24, 21.334, -21.416, 42.003],
        [25, 17.603, -24.905, 39.753],
        [30, -37.123, 3.7, 21.459],
        [36, -50.288, -21.287, 23.925],
        [41, -45.263, -60.548, 13.942],
        [50, 17.603, -17.812, 30.903],
        [55, 0, 0, 18.303],
        [59, 42.523, 0.001, 18.303],
        [61, 42.522, -42.279, 18.303],
        [63, 0.001, -42.281, 18.303],
        [71, -51.218, -66.397, -0.011],
        [79, -55.201, -37.154, 8.042],
        [90, -39.156, 19.953, -0.011],
        [103, -37.123, 3.7, 18.483],
        [104, -1.462, -37.586, 12.062],
      ],
    ),
  shapeNote:
    "The illustrated wings and cupola are aligned with the roof in the 2021 laser survey. Geometry retains the 2010 City model at its original position.",
  draw,
};

const sash = 0x3e3936,
  trim = 0x777472,
  pale = 0xbcb7af,
  edge = 0x62605f,
  railGray = 0x555558;

// The light through the square lantern is visible from both play areas.
// Keep the far sash visible through the near one.
function lantern({ w, h }, p) {
  const x = w / 2;
  for (const [a, b, d, t] of [
    [0, 0.429, 0.427, trim],
    [0.379, 0.184, 0.479, pale],
    [h - 0.974, 0.91, 0.402, trim],
    [h - 0.313, 0.316, 0.699, edge],
    [h - 0.178, 0.132, 0.894, pale],
  ])
    p.box(x, a, 0.024, w + d, b, d, t);
  for (const s of [-1, 1]) {
    const a = x + s * (x - 0.401);
    p.box(a, 0.272, -0.191, 0.832, h - 0.542, 0.782, trim);
    p.box(a - s * 0.345, 0.503, 0.176, 0.229, h - 1.212, 0.229, pale);
    p.box(a - s * 0.509, 0.564, 0.061, 0.127, h - 1.303, 0.168, edge);
  }
  p.box(x, 0.563, 0.064, w - 1.7, 0.179, 0.192, edge);
  p.box(x, h - 1.071, 0.07, w - 1.7, 0.144, 0.202, edge);
  p.clearGlass?.(x, 0.72, 0.048, w - 1.906, h - 1.762);
}
function bank(f, p, x, y, n, span, h, rows = 2, d = 0.235) {
  const w = n * span;
  glazing(f, p, x, y, w, h, { z: d, kind: y < 6 && rows > 1 ? 1 : 4, bar: 0.166, cols: n, rows, tint: sash });
  p.box(x, y - 0.227, d + 0.018, w + 0.521, 0.181, 0.476, trim);
  if (f.fine) {
    p.box(x, y + h + 0.141, d - 0.112, w + 0.428, 0.122, 0.314, edge);
    for (let i = 1; i < n; i++) p.box(x - w / 2 + i * span, y, d + 0.109, 0.193, h, 0.143, 0x524a47);
  }
}

// Three levels of light. The long west bank is set forward of the
// triangular upper wall by more than five feet.
function westLight(f, p) {
  const g = pivot(p, -49.842, -21.287, -Math.PI / 2);
  const low = 12.002;
  for (const s of [-1, 1]) {
    rail(g, 0, 23.911, s * 16.94, low - 0.243, 0.313, 0.503, 0.78, trim);
    rail(g, 0, 24.151, s * 16.99, low - 0.051, 0.641, 0.152, 0.296, edge);
    rail(g, 0, 23.546, s * 16.103, low - 0.018, 0.214, 0.167, 0.466, pale);
  }
  g.box(0, low - 0.248, 0.176, 33.553, 0.261, 0.486, trim);
  // A high central sash between the two lower square heads.
  for (let i = -1; i <= 1; i++) {
    const h = i === 0 ? 6.711 : 4.397;
    glazing(f, g, i * 3.088, 13.642, 2.799, h, {
      tint: sash,
      bar: 0.165,
      rows: i === 0 ? 3 : 2,
      kind: 1,
      z: 0.258,
    });
    g.box(i * 3.088, 13.666, 0.381, 2.8, 0.103, 0.092, trim);
  }
  g.box(0, 13.277, 0.326, 9.693, 0.287, 0.744, edge);
  g.box(0, 13.479, 0.482, 9.812, 0.087, 0.426, pale);
  if (f.fine) {
    g.box(-3.044, 13.622, 0.651, 1.735, 1.174, 0.976, pale);
    g.box(-3.044, 13.719, 1.142, 1.531, 0.967, 0.03, edge);
    for (let i = 0; i < 7; i++) g.box(-3.044, 13.764 + i * 0.138, 1.17, 1.48, 0.049, 0.067, trim);
  }
}

// Narrow glass saddle centered on the fitted ridge, on either side
// of the paint line in the aerial photograph.
function skylight(p) {
  const x = -21.089,
    z = -21.287;
  for (const sign of [-1, 1]) {
    const surface = (a, b, Y, H, t) =>
      p.form(
        [
          [a, Y, z],
          [b, Y, z],
          [b, H, z + sign * 2.874],
          [a, H, z + sign * 2.874],
        ],
        0,
        t,
        "plan",
      );
    surface(x - 5.091, x + 5.091, 24.832, 22.727, railGray);
    for (let i = 0; i < 3; i++) {
      const a = x - 4.772 + i * 3.226;
      surface(a, a + 3.074, 24.895, 22.79, i === 1 ? 0x7a939c : 0x728892);
    }
    p.box(x, 21.908, z + sign * 2.874, 10.187, 0.908, 0.174, edge);
    for (const a of [x - 5.092, x + 5.092])
      p.form(
        [
          [a, 24.838, z],
          [a, 22.771, z + sign * 2.948],
          [a, 21.475, z + sign * 2.948],
          [a, 23.904, z],
        ],
        0,
        edge,
        "side",
      );
  }
  p.box(x, 24.78, z, 10.219, 0.166, 0.286, trim);
}

function commons(f, p, east) {
  if (!east) {
    for (const x of [6.552, 20.659, 35.553]) {
      bank(f, p, x, 11.932, 3, 2.762, 4.938, 1);
      bank(f, p, x, 3.193, x === 20.659 ? 3 : 2, 2.941, 4.393, 1);
    }
    for (const x of [0.417, f.w - 0.424]) {
      p.box(x, 1.253, 0.175, 0.252, 16.956, 0.335, trim);
      p.box(x, 16.839, 0.288, 0.611, 1.376, 0.687, edge);
    }
    return;
  }
  const x = 20.848,
    y = (f.rise?.(x, 2.635) ?? 0) + 0.595;
  // Low projecting band beside the playground. The outer edge of
  // the pavement meets the entrance, short of the overhanging lip.
  p.box(x, -1.639, 1.243, 37.483, 10.618, 2.573, 0x94918c);
  p.box(x, 8.594, 2.041, 39.576, 0.472, 4.176, trim);
  p.box(x, 8.831, 4.063, 39.821, 0.23, 0.37, edge);
  p.box(x, 8.957, 4.192, 39.919, 0.112, 0.173, pale);
  for (const a of [7.673, 20.898, 34.115]) bank(f, p, a, 11.875, 3, 3.004, 4.886);
  for (const s of [-1, 1]) {
    const a = x + s * 11.422;
    bank(f, p, a, 2.128, 4, 2.762, 5.294, 2, 2.793);
    glazing(f, p, x + s * 1.549, y + 0.512, 2.759, 6.679, {
      z: 2.802,
      kind: 3,
      bar: 0.173,
      tint: sash,
      transom: 4.255,
    });
    p.box(x + s * 0.285, y + 2.498, 3.026, 0.142, 1.352, 0.177, pale);
    for (const k of [3.757, 17.597]) {
      const u = x + k * s;
      p.box(u, -0.928, 3.336, 0.324, 9.572, 0.354, edge);
      p.box(u, 8.014, 3.341, 0.511, 0.773, 1.201, trim);
    }
  }
  p.box(x, y - 0.736, 3.12, 7.081, 0.74, 1.452, 0xa7a297);
}

function draw(f, p) {
  const { bearing: a, w, h } = f,
    north = a > 340,
    west = a > 250 && a < 270,
    east = a < 90;
  if (f.base > 30) {
    f.omit = true;
    return lantern(f, p);
  }
  if (f.base) {
    if (w > 11) bank(f, p, w / 2, 0.451, 4, 2.554, Math.min(4.283, h - 0.91), 1);
    p.box(w / 2, h - 0.297, 0.277, w + 0.319, 0.247, 0.746, trim);
    return;
  }
  p.box(w / 2, h - 0.407, 0.32, w + 0.956, 0.364, 1.038, trim);
  p.box(w / 2, h - 0.193, 0.861, w + 1.163, 0.165, 0.217, pale);
  if ((north || (!east && !west)) && w > 24 && w < 25) return coveredEntry(f, p, north);
  p.box(w / 2, -1.686, 0.093, w, 2.618, 0.231, 0x918c85);
  p.box(w / 2, 0.889, 0.171, w, 0.159, 0.316, edge);
  for (const u of [0.121, w - 0.121]) p.box(u, 0.94, 0.144, 0.186, h - 1.293, 0.213, 0x88827e);
  if (f.front) {
    shingles(f, p);
    westLight(f, p);
    skylight(p);
    fence(f, p);
    playground(f, p);
  }
  if (w > 40) return commons(f, p, east);
  if (w < 5) return;
  if (w < 13) {
    bank(f, p, w / 2, 1.331, 3, 3.014, 6.872, 3);
    if (north) p.box(0.246, 8.088, 0.833, 2.236, 0.429, 0.171, 0xcca12f);
  } else if (w < 15) bank(f, p, w / 2, 3.364, 2, 2.835, 4.373);
  else if (east) {
    for (const x of [5.461, 15.738]) bank(f, p, x, 3.296, 3, 2.677, 4.476);
  } else if (h < 9) {
    for (const x of [7.387, 21.227]) bank(f, p, x, 2.682, 4, 2.977, 4.531);
  } else {
    bank(f, p, 6.037, 3.381, 3, 2.867, 4.418);
    bank(f, p, w - 5.324, 3.381, 2, 2.873, 4.418);
  }
}
