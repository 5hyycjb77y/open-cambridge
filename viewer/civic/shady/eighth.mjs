// Shady Hill 508. The long back faces the wetlands and the porch
// looks east across the middle school court. Retain the two different
// recesses above and below the roof of the porch.
import { glazing } from "../glazing.mjs";
import { sectionShell } from "../survey-section.mjs";
import { porch, sideEntrance } from "./eighth-porch.mjs";
import { disk } from "../../district-stonework.mjs";
import { pivot } from "../../neighborhood-joinery.mjs";
import fitted from "./eighth-roof.json" with { type: "json" };

const cream = 0xe0d7c5,
  gray = 0xb7afa3,
  board = 0xbab3a8,
  metal = 0x908d87,
  dark = 0x5e5a51,
  granite = 0xa39586,
  sand = 0x9e978d;
export const eighth = {
  name: "Shady Hill School · Grade VIII",
  kind: "wood",
  tone: gray,
  roof: 0x6d6b68,
  floors: 2,
  bearing: 77.2224,
  frontWidth: 28.8309,
  frontBase: 0.5,
  surveyBase: 4.8531,
  peak: 35.813,
  minH: 4.9,
  groundSection: true,
  terrace: true,
  brickAxis: [0.9735, 0.2288],
  displayShape: (shape, size) =>
    sectionShell(
      shape,
      size,
      fitted,
      [89, 149],
      [
        [0, -8.183, -52.089, 28.92],
        [7, 27.226, -42.563, 35.67],
        [33, 36.342, -19.843, 36.72],
        [39, 0, 0, 15.87],
        [50, 16.162, -4.69, 15.87],
        [60, 71.369, -52.087, 0.468],
        [69, 13.41, -26.531, 34.17],
      ],
    ),
  shapeNote:
    "Laser returns place the eaves higher and the ridge lower than in the 2010 model. Walk fits the roof pitches and stack height for the illustration. Geometry retains the City mesh.",
  draw,
};

function eave(f, p, width = 1.28) {
  const { w, h } = f;
  p.box(w / 2, h - 0.653, 0.312, w + width, 0.354, width, board);
  p.box(w / 2, h - 0.332, 0.421, w + width + 0.074, 0.343, width + 0.25, metal);
  if (f.fine)
    for (let i = 0, n = Math.floor(w / 2.98); i < n; i++)
      p.box(((i + 0.5) * w) / n, h - 0.812, 0.512, 0.084, 0.186, width - 0.056, dark);
}

function sash(f, p, x, y, w, h, z = 0.345, low = true, tint = cream) {
  const rise = low ? h * 0.277 : 0;
  glazing(f, p, x, y + rise, w, h - rise, { tint, z, bar: 0.149, rows: 2, kind: 1 });
  if (low) glazing(f, p, x, y, w, rise - 0.234, { tint, z, bar: 0.146, kind: 4 });
}

function groove(f, p, a, b, y, top, z = 0.136) {
  const n = Math.round((b - a) / 2.76);
  for (let j = 0; j <= n; j++) p.box(a + ((b - a) * j) / n, y, z, 0.102, top - y, 0.143, sand);
}

// Split the high glazing over the doors into five tall lights with a
// short opening sash below each. The other side has a pair and a vent.
function upper(f, p) {
  const { w, h, bearing } = f;
  if (bearing < 70 || bearing > 90 || w < 9) {
    f.kind = "metal";
    f.tone = 0xa3a097;
    if (f.base > 26 && w > 3) p.box(w / 2, h - 0.36, 0.115, w + 0.42, 0.422, 0.55, 0x7c7a72);
    return;
  }
  eave(f, p, 1.66);
  if (w > 13.39) {
    for (let j = 0; j < 5; j++) sash(f, p, w / 2 + (j - 2) * 2.609, 1.004, 2.257, h - 2.636);
    p.box(w / 2, 0.492, 0.198, w, 0.277, 0.347, cream);
    return;
  }
  groove(f, p, 0.407, w - 0.418, 0.041, h - 0.664);
  glazing(f, p, 1.922, h - 3.957, 2.274, 2.723, { tint: cream, z: 0.385, kind: 4 });
  for (const x of [8.194, 10.91]) sash(f, p, x, 3.176, 2.085, h - 4.322, 0.366, false);
  // One small white speaker on the court side.
  p.box(5.68, 4.26, 0.396, 0.286, 1.627, 0.59, dark);
  const q = pivot(p, 5.68, 0.655, -0.362);
  // Bell and inner cone, tipped slightly down toward the court.
  const at = (j, r, z) => [Math.cos((j * Math.PI) / 8) * r, 4.918 + Math.sin((j * Math.PI) / 8) * r - 0.306 * z, z];
  for (let j = 0; j < 16; j++) {
    q.form([at(j, 0.187, 0), at(j + 1, 0.187, 0), at(j + 1, 0.72, 1.047), at(j, 0.72, 1.047)], 0, cream, "wall");
  }
  disk(q, 0, 4.598, 1.048, 0.719, cream, 16);
  disk(q, 0, 4.598, 1.066, 0.62, sand, 16);
  disk(q, 0, 4.598, 1.093, 0.206, dark, 12);
}

function bow(f, p, x, y, z, h, count) {
  const w = count * 2.891 + 0.63;
  p.box(x, y, z / 2, w, h, z, board);
  for (const a of [-1, 1]) p.box(x + a * (w / 2 - 0.159), y + 0.063, z + 0.074, 0.246, h - 0.074, 0.199, metal);
  for (let j = 0; j < count; j++)
    sash(f, p, x + (j - (count - 1) / 2) * 2.891, y + 1.606, 2.532, h - 2.252, z + 0.239, false, metal);
  p.box(x, y + h - 0.112, z / 2, w + 0.497, 0.308, z + 0.727, metal);
  p.box(x, y + 0.018, z / 2, w + 0.176, 0.175, z + 0.254, sand);
  if (f.fine)
    for (let i = 0; i < count - 1; i++)
      p.box(x + (i - (count - 2) / 2) * 2.891, y, z + 0.075, 0.062, 1.68, 0.152, metal);
}

function courtWing(f, p) {
  const { w, h } = f;
  eave(f, p);
  if (w > 28) {
    groove(f, p, 0.186, 11.613, 0.24, h - 0.62);
    for (const x of [4.01, 6.893, 9.76]) {
      glazing(f, p, x, 5.988, 2.253, 2.875, { tint: metal, z: 0.344, kind: 4 });
      if (x !== 4.01) sash(f, p, x, 17.91, 2.351, 6.276, 0.37, false, metal);
    }
    p.box(17.037, 13.693, 0.772, 8.86, 0.861, 1.466, granite);
    bow(f, p, 17.037, 14.451, 2.128, 10.241, 3);
    for (let i = 0; i < 3; i++) {
      const x = 23.397 + 3.057 * i;
      sash(f, p, x, 5.41, 2.643, 7.291, 0.327, false, metal);
      sash(f, p, x, 17.07, 2.643, 7.411, 0.327, false, metal);
    }
  } else {
    const mid = 10.985;
    bow(f, p, mid, 4.96, 2.234, 8.277, 4);
    sideEntrance(f, p);
    // The cheek immediately over the stair and the splayed underside.
    sash(f, pivot(p, mid - 6.104, 1.099, -Math.PI / 2), 0, 6.63, 1.558, 5.824, 0.153, false, metal);
    const a = mid - 6.09,
      b = mid + 6.09;
    p.form(
      [
        [a, 3.894, 0.173],
        [b, 3.894, 0.173],
        [b, 4.97, 2.216],
        [a, 4.97, 2.216],
      ],
      0,
      0x847e72,
      "wall",
    );
    for (const x of [a, b])
      p.form(
        [
          [x, 3.894, 0.125],
          [x, 4.97, 0.125],
          [x, 4.97, 2.216],
        ],
        0,
        metal,
        "side",
      );
    // Low folded metal cap above the four projecting lights.
    p.form(
      [
        [a, 13.31, 2.38],
        [b, 13.31, 2.38],
        [b, 14.78, 0.057],
        [a, 14.78, 0.057],
      ],
      0,
      metal,
      "wall",
    );
    for (const x of [a, b])
      p.form(
        [
          [x, 13.31, 0.049],
          [x, 13.31, 2.38],
          [x, 14.78, 0.049],
        ],
        0,
        metal,
        "side",
      );
    groove(f, p, 0.218, w - 0.129, 14.415, h - 0.583);
    for (let i = 0; i < 3; i++) sash(f, p, 2.963 + 3.02 * i, 16.991, 2.742, 7.189, 0.356, false, metal);
    for (const x of [13.44, 16.351]) sash(f, p, x, 18.068, 2.392, 6.286, 0.346, false);
    glazing(f, p, 20.261, 21.42, 2.26, 2.872, { tint: cream, z: 0.352, kind: 4 });
    p.box(mid, 2.83, 0.079, 12.138, 1.142, 0.312, granite);
  }
}

function returns(f, p) {
  const { w, h } = f;
  eave(f, p);
  if (w < 10.86) return;
  if (w < 13) {
    for (const y of [7.52, 18.19]) sash(f, p, w / 2, y, 3.51, 5.91, 0.328, false);
    return;
  }
  // The wetland side and short returns are partly obscured by trees.
  // Repeat the paired classroom units without assuming additional doors.
  const n = w > 55 ? 5 : 2;
  for (let j = 0; j < n; j++) {
    const mid = (w * (j + 0.5)) / n;
    for (const x of [mid - 1.599, mid + 1.599]) {
      sash(f, p, x, 5.932, 2.79, 6.399, 0.343, false, metal);
      sash(f, p, x, 17.194, 2.79, 7.176, 0.343, true, metal);
    }
    p.box(mid, 17.012, 0.29, 6.45, 0.177, 0.542, cream);
  }
}

// The four small roof lights lie on the upper quadrilateral in the
// City mesh. Follow its diagonal, which divides two different slopes.
function lights(f, p) {
  const corners = [68, 69, 73, 71].map((id, j) => {
    const h = fitted.vertices.find((row) => row[0] === id)[3];
    return [[5.03, 13.41, 13.41, 5.03][j], h - f.base, [-27.06, -26.53, -17.17, -17.34][j]];
  });
  const [a, b, c, d] = corners;
  function point(x, z) {
    return b.map(
      (k, i) =>
        k +
        (1 - x - z >= 0 ? (a[i] - k) * (1 - x - z) : (c[i] - k) * (x + z - 1)) +
        (d[i] - k) * Math.min(z, 1 - x) +
        (i === 1 ? 0.077 : 0),
    );
  }
  const sheet = (x, z, r, t, tone) => p.form([point(x, z), point(r, z), point(r, t), point(x, t)], 0, tone, "plan");
  for (let x of [0.035, 0.541]) for (let z of [0.061, 0.561]) sheet(x, z, x + 0.411, z + 0.374, 0x33484e);
}

function draw(f, p) {
  if (f.front) {
    porch(f, p);
    lights(f, p);
  } else if (f.base > 9) upper(f, p);
  else {
    p.box(f.w / 2, -0.31, 0.121, f.w + 0.041, 3.443, 0.234, granite);
    if (Math.abs(f.bearing - 77.22) < 1 && f.w > 23) courtWing(f, p);
    else returns(f, p);
  }
}
