// School 509. The long classroom with two low monitors meets the
// higher cross gable above the ramp landing on the north side.
import { sectionShell } from "../survey-section.mjs";
import fitted from "./kindergarten-roof.json" with { type: "json" };
import { glazing } from "../glazing.mjs";
import { blend } from "../ramp-rails.mjs";
import { porch } from "./kindergarten-porch.mjs";
import { pivot } from "../../neighborhood-joinery.mjs";
import { arcade } from "../../shopfronts/arcade.mjs";
import { rail } from "../../district-stonework.mjs";
import { shingles } from "./shallow-roofs.mjs";

export const kindergarten = {
  name: "Shady Hill School · Kindergarten and Grade I",
  kind: "wood",
  tone: 0xb4b5b6,
  roof: 0x6b6a65,
  bearing: 167.3969,
  frontWidth: 32.4393,
  floors: 1,
  minW: 2.1,
  minH: 2.14,
  groundSection: "piers",
  surveyBase: 7.4147,
  peak: 20.408,
  terrace: true,
  seams: true,
  displayShape: (model, size) =>
    sectionShell(
      model,
      size,
      fitted,
      [130, 224],
      [
        [1, -21.045, -24.02, 18.492],
        [6, 8.293, -27.926, 19.138],
        [15, 24.35, -14.368, 19.138],
        [28, 16.062, -5.613, 20.43],
        [31, 16.063, -37.016, 20.43],
        [33, 66.526, -75.993, 9.855],
        [41, -24.907, -18.36, 15.535],
        [49, 32.741, -74.092, 9.855],
        [52, 49.766, -52.268, 15.78],
        [57, -7.599, -8.104, 12.956],
        [67, 0, 0, 11.078],
        [69, 32.439, 0, 11.078],
        [84, 66.027, -37.571, 11.078],
        [94, 32.44, -43.136, 11.078],
        [96, 0, -43.137, 11.078],
        [100, -33.372, -37.573, 11.078],
        [112, 29.68, -92.5, 0.074],
        [114, 62.649, -92.5, 8.28],
        [117, -7.6, -13.422, 12.956],
        [128, 57.623, -19.337, 16.136],
      ],
    ),
  shapeNote:
    "The sloping roofs in the 2021 survey locate the classroom wings a little southeast of the 2010 City model. Geometry keeps the original position and heights.",
  draw,
};

const trim = 0x948e86,
  sky = 0xcecdc5,
  sash = 0x555451,
  chalk = 0xc6c4bf,
  shadow = 0x666462;

function windowGroup(f, p, x, n, y = 4.245, h = 4.583, w = 2.838, rows = 2) {
  for (let i = 0; i < n; i++) {
    const a = x + (i - (n - 1) / 2) * w;
    glazing(f, p, a, y, w - 0.34, h, { rows, bar: 0.139, tint: sash, z: 0.242, kind: 1 });
    if (f.fine) p.box(a - w / 2, y - 0.068, 0.216, 0.122, h + 0.219, 0.327, chalk);
  }
  p.box(x, y - 0.234, 0.234, n * w + 0.369, 0.197, 0.479, chalk);
  p.box(x, y + h + 0.113, 0.176, n * w + 0.423, 0.142, 0.382, trim);
  for (const s of [-1, 1]) p.box(x + s * ((n * w) / 2 + 0.054), y - 0.123, 0.199, 0.178, h + 0.301, 0.314, chalk);
}

function rake(q, x, w, y, h) {
  for (const s of [-1, 1]) {
    rail(q, x, y + h - 0.147, x + s * (w / 2 + 0.427), y - 0.362, 0.248, 0.372, 0.761, trim);
    rail(q, x, y + h - 0.006, x + s * (w / 2 + 0.431), y - 0.221, 0.527, 0.179, 0.211, chalk);
  }
}
function roofDetails(f, p) {
  // A pair of little divided lights faces the Web. The two metal
  // vents just below them lie on the same slope as the window sills.
  for (const [x, sign] of [
    [-24.907, -1],
    [57.624, 1],
  ]) {
    const q = pivot(p, x, -24.018, (sign * Math.PI) / 2);
    for (const s of [-1, 1]) {
      glazing(f, q, 2.329 * s, 16.658, 3.353, 0.983, { kind: 4, z: 0.218, bar: 0.151, tint: shadow });
      q.box(2.329 * s, 16.467, 0.223, 3.847, 0.181, 0.447, chalk);
      q.box(s * 3.169, 14.842, 2.468, 1.194, 0.413, 1.256, shadow);
      q.box(s * 3.169, 15.189, 2.471, 1.312, 0.109, 1.41, 0x48494a);
    }
    for (const s of [-1, 1])
      rail(q, 0, 18.512, s * 5.357, s * sign < 0 ? 17.68 : 17.163, 0.366, 0.189, 0.664, chalk);
  }
  // The return over the single-story shed at the north end has an
  // open triangular upper light. Five short posts divide the panes.
  const r = pivot(p, 49.762, -75.995, Math.PI);
  const path = [
    [-8.016, 12.498],
    [0, 15.912],
    [8.032, 12.498],
  ];
  r.form(path, 0.173, 0x424546);
  for (let i = -3; i <= 3; i++) {
    const h = 3.666 - Math.abs(i) * 0.967;
    r.box(i * 2.168, 12.328, 0.311, 0.222, h, 0.316, chalk);
  }
  r.box(0, 12.221, 0.253, 16.317, 0.312, 0.458, trim);
  for (const s of [-1, 1]) rail(r, 0, 16.009, 15.842 * s, 10.509, 0.427, 0.333, 0.739, trim);
  // Both gables interrupt the hip, with clapboards continuing
  // between the face of the dormer and the trim.
  for (const [x, z, w, y, turn] of [
    [16.06, -5.616, 20.716, 14.327, 0],
    [16.06, -37.019, 19.639, 14.737, Math.PI],
  ]) {
    const q = pivot(p, x, z, turn);
    rake(q, 0, w, y, 20.408 - y);
    if (turn === 0) {
      for (const i of [-1, 0, 1]) {
        const h = i === 0 ? 3.527 : 2.073;
        glazing(f, q, i * 3.113, 14.932, 2.72, h, { z: 0.271, kind: 1, rows: i === 0 ? 2 : 1, tint: sash });
      }
      q.box(0, 14.719, 0.227, 9.648, 0.196, 0.489, chalk);
    } else {
      q.box(0, 18.882, 0.341, 0.829, 0.156, 0.567, 0xded9c4);
      q.box(0, 18.986, 0.342, 1.02, 0.113, 0.729, trim);
    }
  }
}

function playgroundDoor(f, p, east) {
  const x = f.w / 2,
    y = east ? 0.924 : 0.831;
  f.recess = arcade(f, 10.479, [[-Infinity, Infinity, 1.033]]);
  // Keep a usable landing outside the mapped wall's collision radius.
  const grade = (a, d) => (f.rise?.(a, d) ?? 0) + 0.38;
  const lip = 2.677,
    end = 4.236;
  p.box(x, -0.898, (lip - 1.06) / 2, f.w + 0.151, y + 0.888, lip + 1.054, 0x918982);
  p.box(x, y - 0.18, (lip - 1.06) / 2, f.w + 0.233, 0.18, lip + 1.076, 0xb2a99c);
  f.walkLevel = (a, d) => {
    if (a >= 0.163 && a <= f.w - 0.163 && d > 0 && d < end) return blend(y, grade(a, end), (d - lip) / (end - lip));
  };
  p.box(x, (y + grade(x, end)) / 2 - 0.787, lip + 0.502, f.w, 0.768, 1.019, 0xaba395);
  for (const s of [-1, 1]) {
    p.box(x + s * 1.378, y, -0.867, 2.718, 7.92, 0.301, 0x663f2d);
    glazing(f, p, x + s * 1.378, y + 2.516, 2.256, 4.847, { kind: 3, tint: 0x583827, bar: 0.111, z: -0.617 });
    p.box(x + s * 0.307, y + 2.864, -0.355, 0.117, 0.846, 0.173, sky);
    p.box(x + s * (x - 0.211), y - 0.041, -0.047, 0.374, 9.413, 1.929, 0x745444);
    p.box(x + s * 2.817, 9.495, 0.526, 0.428, 0.894, 1.19, 0x614236);
  }
  p.box(x, 9.819, -0.132, f.w, 0.615, 2.136, trim);
  p.box(x, 10.358, 0.507, f.w + 0.407, 0.351, 1.132, chalk);
  rake(p, x, f.w, 11.264, east ? 1.794 : 1.731);
}

function sideDoor(f, p) {
  // Door on the east end of the elevated walk, next to the three
  // narrow windows in the westward projection.
  p.box(5.323, 1.823, 0.132, 3.839, 6.493, 0.319, 0x664739);
  glazing(f, p, 5.323, 3.618, 2.939, 4.302, { z: 0.348, tint: sash, kind: 3 });
  p.box(3.784, 4.447, 0.561, 0.242, 0.521, 0.217, sky);
  windowGroup(f, p, 9.194, 1, 5.271, 2.872, 2.058);
  p.box(1.638, 1.352, 0.238, 0.391, 6.937, 0.486, trim);
}

function draw(f, p) {
  const { w, h, bearing: a } = f,
    north = a > 340,
    west = a > 250 && !north,
    east = a < 90;
  if (f.base) {
    if (east && w < 5) glazing(f, p, w / 2, 0.626, w - 0.743, 1.558, { cols: 2, tint: sash, kind: 4 });
    p.box(w / 2, h - 0.138, 0.199, w + 0.249, 0.146, 0.418, trim);
    return;
  }
  const porchSide = north && w > 32 && w < 32.7;
  if (porchSide) return porch(f, p);
  if (!north && !east && !west && w > 6 && w < 8) return playgroundDoor(f, p, w < 7);
  const sloped = Math.abs(f.left - f.right) > 0.31;
  if (sloped) {
    rail(p, -0.146, f.left - 0.267, w + 0.241, f.right - 0.267, 0.353, 0.469, 0.904, trim);
    rail(p, -0.213, f.left - 0.074, w + 0.288, f.right - 0.074, 0.81, 0.123, 0.229, sky);
  } else {
    p.box(w / 2, h - 0.479, 0.356, w + 0.984, 0.48, 1.173, trim);
    p.box(w / 2, h - 0.216, 0.813, w + 1.298, 0.192, 0.314, sky);
    p.box(w / 2, h - 0.493, 0.729, w + 1.187, 0.087, 0.232, shadow);
  }
  if (west && w < 6) {
    f.recess = arcade(f, 10.376, [[-Infinity, Infinity, null]]);
    return;
  }
  const y = (f.rise?.(w / 2, 0) ?? 0) + 0.967;
  p.box(w / 2, -1.581, 0.092, w, 1.581 + y, 0.223, 0x99948d);
  p.box(w / 2, y - 0.14, 0.154, w, 0.186, 0.38, trim);
  for (const u of [0.163, w - 0.163])
    p.box(u, y, 0.153, 0.221, (u < w / 2 ? f.left : f.right) - y - 0.345, 0.287, chalk);
  if (f.front) {
    shingles(f, p);
    roofDetails(f, p);
    for (const x of [7.557, 23.966]) windowGroup(f, p, x, 4, 3.179, 5.511, 2.827);
  } else if (north) {
    if (w > 33) {
      windowGroup(f, p, 5.359, 3, 5.328, 4.172, 2.416);
      windowGroup(f, p, 22.887, 4, 4.594, 4.844, 2.963);
    } else if (w > 30) {
      windowGroup(f, p, 6.865, 3, 3.885, 3.925, 2.84);
      windowGroup(f, p, 24.451, 3, 3.885, 3.925, 2.937);
    }
  } else if (west) {
    if (w > 26) {
      windowGroup(f, p, 6.112, 1, 5.674, 4.196, 3.459);
      windowGroup(f, p, 21.36, 2, 4.177, 4.79, 3.262);
    } else if (w > 21) {
      windowGroup(f, p, 12.634, 3, 4.271, 4.216, 3.161, 1);
      windowGroup(f, p, 18.414, 1, 4.951, 3.843, 2.281);
      // The small hanging directions board projects toward the path.
      const q = pivot(p, 20.932, 2.093, -Math.PI / 2);
      q.box(0, 8.944, 0, 4.422, 1.249, 0.117, 0x909736);
      q.sign(0, 9.641, 0.098, 4.161, 0.441, "Lower School Commons  →", null, 0xeae9b8);
      q.sign(0.875, 9.287, 0.098, 2.356, 0.381, "Grade Two  →", null, 0xeae9b8);
      q.box(1.395, 9.067, 0.107, 1.463, 0.102, 0.048, 0xa9b25a);
    } else if (w > 18) windowGroup(f, p, 9.443, 3, 4.037, 3.937);
    else if (w > 13) sideDoor(f, p);
    else if (w > 9) windowGroup(f, p, w / 2, 2, 3.233, 5.395, 3.168);
  } else if (east) {
    if (w > 21) {
      windowGroup(f, p, 5.717, 3, 4.265, 4.626, 2.856);
      windowGroup(f, p, w - 5.484, 3, 4.265, 4.626, 2.822);
    } else if (w > 12) windowGroup(f, p, w / 2, 3, 3.788, 3.83);
    else if (w > 9) windowGroup(f, p, w / 2, 2, 3.233, 5.395, 3.168);
  } else if (w > 18) {
    for (const x of [5.176, w - 5.169]) windowGroup(f, p, x, 3, 3.997, 4.937, 2.779);
  }
}
