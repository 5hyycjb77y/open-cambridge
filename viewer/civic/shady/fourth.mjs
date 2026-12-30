// 503. Three hip-capped roof lights, deep south bay and two different
// approaches to the projecting classroom block.
import { sectionShell } from "../survey-section.mjs";
import fitted from "./fourth-roof.json" with { type: "json" };
import { glazing } from "../glazing.mjs";
import { pivot } from "../../neighborhood-joinery.mjs";
import { arcade } from "../../shopfronts/arcade.mjs";
import { rail, disk, stroke } from "../../district-stonework.mjs";
import { fourthPorch, rearDeck } from "./fourth-walk.mjs";
import { shingles } from "./shallow-roofs.mjs";

export const fourth = {
  name: "Shady Hill School · Grade IV",
  kind: "shingle",
  tone: 0xa8a8a9,
  roof: 0x686664,
  bearing: 347.8023,
  frontWidth: 30.624,
  floors: 1,
  minW: 2.65,
  minH: 2.05,
  groundSection: "piers",
  surveyBase: 10.6463,
  peak: 18.72,
  terrace: true,
  seams: true,
  displayShape: (model, size) =>
    sectionShell(
      model,
      size,
      fitted,
      [85, 143],
      [
        [0, -10.109, -3.564, 15.608],
        [1, -10.109, -3.564, 12.825],
        [4, -19.61, -14.008, 17.858],
        [6, -3.552, -21.057, 17.858],
        [12, 17.057, -20.48, 17.858],
        [14, 17.057, -20.48, 14.377],
        [18, -33.657, -21.05, 17.858],
        [23, -46.585, -14.008, 17.858],
        [24, -6.872, -17.15, 19.358],
        [26, 13.909, -16.843, 19.224],
        [28, -36.897, -17.494, 19.537],
        [30, 11.02, -35.942, 12.07],
        [35, 17.678, -14.007, 17.858],
        [36, 30.623, 0.001, 11.108],
        [38, -60.278, -0.001, 11.108],
        [43, -0.702, -23.093, 12.972],
        [45, -0.701, -37.455, 12.157],
        [50, -29.012, -37.455, 12.157],
        [57, -29.649, -0.001, 11.108],
        [61, -18.634, 3.05, 9.638],
        [69, -0.0, 0.0, 11.108],
        [73, 26.074, -26.56, 11.108],
        [79, 6.531, -24.771, 12.07],
        [84, -14.631, -1.173, 11.673],
      ],
    ),
  shapeNote:
    "Fitted to the center of the City footprint and the three roof lights in the 2021 survey. The original model is visible in Geometry.",
  draw,
};

const white = 0xe1dfd9,
  lining = 0xc1c0bb,
  charcoal = 0x383733,
  zinc = 0x807f7b;

function sash(f, p, x, y, n = 2, width = 2.143, height = 4.716) {
  const w = n * width;
  for (let j = 0; j < n; j++) {
    const a = x + width * (j - (n - 1) / 2);
    glazing(f, p, a, y, width - 0.271, height, { tint: charcoal, z: 0.203, bar: 0.124, rows: 2 });
    if (f.fine) {
      p.box(a, y + height / 2 - 0.036, 0.293, width - 0.169, 0.111, 0.135, 0x494944);
      if (j > 0) p.box(a - width / 2, y - 0.102, 0.266, 0.103, height + 0.221, 0.151, lining);
    }
  }
  for (const s of [-1, 1]) p.box(x + s * (w / 2 + 0.063), y - 0.163, 0.138, 0.156, height + 0.329, 0.326, white);
  p.box(x, y - 0.226, 0.132, w + 0.377, 0.133, 0.459, white);
  p.box(x, y + height + 0.126, 0.131, w + 0.411, 0.127, 0.325, white);
}

// New paper cut-outs for the two upper panes. The gallery establishes
// the scale and palette of the display. The motifs are illustrative.
function shields(f, p, x, y) {
  if (f.dist > (f.mobile ? 67 : 113)) return;
  const l = x - 1.088,
    r = x + 1.088;
  disk(p, l, y, 0.242, 0.923, 0xa3aada, 22);
  disk(p, r, y, 0.241, 0.918, 0x476699, 22);
  if (!f.fine) return;
  disk(p, l - 0.485, y + 0.229, 0.252, 0.223, 0xb94b88, 12);
  disk(p, l + 0.423, y - 0.393, 0.253, 0.293, 0xddd1b5, 12);
  for (const s of [-1, 1]) {
    stroke(p, l - 0.274 * s, y - 0.317, l + 0.291 * s, y + 0.433, 0.275, 0.095, 0x754725);
    disk(p, l + 0.291 * s, y + 0.433, 0.283, 0.127, 0xffd450, 7);
  }
  p.form(
    [
      [r - 0.85, y - 0.282],
      [r + 0.585, y + 0.569],
      [r + 0.803, y + 0.257],
      [r + 0.806, y - 0.118],
      [r - 0.436, y - 0.779],
      [r - 0.742, y - 0.526],
    ],
    0.255,
    0xd75289,
  );
  for (let j = 0; j < 5; j++)
    disk(p, r - 0.554 + j * 0.226, y - 0.332 + j * 0.135, 0.279, 0.097, j % 2 ? 0xffe482 : 0xf3edf0, 9);
  disk(p, r - 0.295, y + 0.487, 0.268, 0.13, 0xdfce69, 10);
  p.form(
    [
      [r + 0.183, y - 0.869],
      [r + 0.775, y - 0.287],
      [r + 0.56, y - 0.632],
    ],
    0.264,
    0x7b9d5c,
  );
}

function blade(f, p) {
  p.box(-1.252, 9.311, -0.778, 2.654, 0.681, 0.111, 0x9b9e3e);
  for (const s of [-1, 1])
    p.sign(
      -1.242,
      9.344,
      -0.778 + s * 0.064,
      2.54,
      0.619,
      "Grade Four   503",
      0xa3a543,
      0xfffcdf,
      s === 1 ? 0 : Math.PI,
    );
  p.box(-0.122, 8.822, -0.776, 0.219, 1.617, 0.197, charcoal);
  for (const s of [-1, 1]) {
    p.box(-0.236, 9.537 + s * 0.607, -0.778, 0.387, 0.144, 0.21, charcoal, s * 0.562);
    p.box(-0.444, 9.429 + s * 0.741, -0.778, 0.361, 0.451, 0.337, charcoal, -s * 0.381);
    p.box(-0.444, 9.476 + s * 0.741, -0.584, 0.268, 0.329, 0.066, lining, -s * 0.381);
  }
}

function monitors(f, p) {
  // Local to the long north wall. The western window has a short
  // interruption where the projecting bay's ridge meets the sill.
  for (const [l, r, d, y, h, n] of [
    [-46.585, -33.657, -21.05, 12.375, 16.981, 4],
    [-25.48, -3.552, -21.06, 12.455, 17.148, 7],
    [4.111, 17.057, -20.48, 13.289, 17.492, 4],
  ]) {
    const q = pivot(p, (l + r) / 2, d, Math.PI),
      width = r - l,
      span = (width - 0.939) / n;
    q.box(0, y + 0.082, 0.106, width + 0.075, h - y - 0.298, 0.224, 0x555654);
    for (let j = 0; j < n; j++)
      glazing(f, q, (j - (n - 1) / 2) * span, y + 0.417, span - 0.209, h - y - 1.106, { z: 0.283, tint: charcoal });
    for (const s of [-1, 1]) q.box(s * (width / 2 - 0.171), y, 0.223, 0.268, h - y - 0.215, 0.349, lining);
    q.box(0, y + 0.166, 0.303, width + 0.274, 0.133, 0.399, zinc);
    q.box(0, h - 0.344, 0.237, width + 0.388, 0.28, 0.548, white);
    q.box(0, h - 0.097, 0.199, width + 0.612, 0.129, 0.752, 0x53514f);
  }
  // The lower north-facing light sits above the porch gable.
  for (let i = 0; i < 4; i++)
    glazing(f, p, -18.172 + i * 2.205, 13.158, 1.957, 1.155, { z: -3.337, tint: charcoal });
  p.box(-14.859, 14.561, -3.341, 9.79, 0.252, 0.59, lining);
  p.box(-14.859, 12.981, -3.293, 9.448, 0.119, 0.412, zinc);
  for (const a of [-18.659, -10.654]) rail(p, a, 9.622, -14.633, 11.501, 3.331, 0.284, 0.568, white);
}

function draw(f, p) {
  const { w, h, bearing: a } = f,
    x = w / 2,
    north = a > 340,
    south = a > 165 && a < 170,
    west = a > 255 && a < 260,
    east = a < 80;
  if (f.base > 1) return;
  if (f.front) {
    shingles(f, p);
    monitors(f, p);
  }
  if (north && w > 7 && w < 8) return fourthPorch(f, p);
  if ((east || west) && w > 4.9 && w < 5.1) {
    f.recess = arcade(f, 9.112, [[-Infinity, Infinity, null]]);
    p.box(x, 9.089, 0.117, w + 0.515, 0.271, 0.494, lining);
    p.box(x, 9.297, 0.253, w + 0.649, 0.317, 0.496, white);
    return;
  }
  const grade = (f.rise?.(x, 0) ?? 0) + 1.146;
  p.box(x, -2.232, 0.018, w, grade + 2.176, 0.247, 0x948d83);
  p.box(x, grade - 0.124, 0.096, w + 0.141, 0.187, 0.243, lining);
  for (const s of [-1, 1]) p.box(x + s * (x - 0.149), grade, 0.105, 0.28, h - grade - 0.429, 0.236, white);
  const gable = east && w > 10 && w < 12;
  if (!gable) {
    p.box(x, h - 0.628, 0.17, w + 0.625, 0.435, 0.814, lining);
    p.box(x, h - 0.32, 0.481, w + 0.967, 0.214, 0.472, white);
    p.box(x, h - 0.147, 0.377, w + 1.012, 0.156, 0.791, 0x595756);
  } else {
    rail(p, -0.314, 11.359, w + 0.235, 11.678, 0.237, 0.474, 0.687, lining);
    rail(p, -0.381, 11.529, w + 0.271, 11.857, 0.541, 0.201, 0.386, white);
  }
  if (north) {
    if (w > 30) {
      if (f.front) {
        for (const a of [6.121, 14.975, 23.821]) sash(f, p, a, 4.253, 3, 2.245, 4.788);
      } else {
        for (const a of [4.723, 12.246, 20.638]) sash(f, p, a, 4.179, 2, 2.357, 4.643);
        sash(f, p, 26.991, 6.294, 2, 1.936, 2.53);
      }
    } else if (w > 10) sash(f, p, x, 4.728, 3, 2.174, 3.922);
  } else if (south) {
    if (w > 30) {
      rearDeck(f, p);
      sash(f, p, 10.571, 4.072, 2, 2.125, 4.711);
      sash(f, p, 16.382, 4.072, 2, 2.125, 4.711);
      sash(f, p, 24.584, 3.836, 3, 2.283, 4.904);
    } else if (w > 26) {
      for (const a of [5.994, 14.129, 22.478]) sash(f, p, a, 3.995, 3, 2.144, 5.159);
    } else if (w > 9) sash(f, p, x, 3.615, 4, 2.179, 5.316);
    else if (w > 6) sash(f, p, x, 4.621, 2, 1.969, 3.727);
  } else if (gable) {
    sash(f, p, 3.367, 4.08, 2, 2.176, 4.695);
    shields(f, p, 3.367, 7.593);
    blade(f, p);
  } else if (east || west) {
    if (w > 22) {
      for (const a of [4.61, 13.29, 21.962]) sash(f, p, a, east ? 4.106 : 4.319, 2, 2.257, 4.676);
    } else if (w > 5.25) sash(f, p, x, 4.671, 1, 2.436, 4.019);
  } else sash(f, p, x, 3.617, 2, 2.178, 5.318);
}
