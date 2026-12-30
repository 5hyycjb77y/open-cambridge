// Grade V, 504. The straight north ramp and two short exits
// around the projecting south wing are on quite different grades.
import { sectionShell } from "../survey-section.mjs";
import fitted from "./fifth-roof.json" with { type: "json" };
import { glazing } from "../glazing.mjs";
import { pivot } from "../../neighborhood-joinery.mjs";
import { arcade } from "../../shopfronts/arcade.mjs";
import { rail } from "../../district-stonework.mjs";
import { northPorch, playExit } from "./fifth-walk.mjs";
import { shingles } from "./shallow-roofs.mjs";

export const fifth = {
  name: "Shady Hill School · Grade V",
  kind: "shingle",
  tone: 0xb3b0ae,
  roof: 0x676662,
  bearing: 167.5144,
  frontWidth: 40.677,
  floors: 1,
  minW: 2.97,
  minH: 2.05,
  groundSection: "piers",
  surveyBase: 7.9724,
  peak: 20.134,
  terrace: true,
  seams: true,
  displayShape: (model, size) =>
    sectionShell(
      model,
      size,
      fitted,
      [96, 167],
      [
        [0, 15.423, -39.396, 16.012],
        [2, 15.424, -31.324, 17.812],
        [3, 24.213, -39.395, 16.012],
        [6, 8.773, -24.193, 17.812],
        [12, -12.338, -24.115, 17.812],
        [17, 0.896, -31.324, 17.812],
        [18, 39.707, -24.035, 17.812],
        [23, 52.594, -31.324, 17.812],
        [24, 12.569, -27.923, 19.656],
        [26, -8.453, -27.659, 19.799],
        [28, 43.862, -27.747, 19.751],
        [30, -35.383, -35.584, 11.662],
        [31, -35.383, -20.021, 11.662],
        [32, -27.544, -27.923, 15.962],
        [33, 24.212, -51.13, 9.771],
        [36, 75.233, -35.585, 11.662],
        [38, 75.233, -20.022, 11.662],
        [41, -10.165, -16.483, 11.062],
        [47, -0.0, -0.0, 11.062],
        [49, 43.06, -0.0, 11.062],
        [53, 50.895, -16.483, 11.062],
        [54, 50.895, -22.667, 13.102],
        [60, 63.801, -35.585, 11.662],
        [64, 33.639, -42.668, 11.662],
        [72, 15.955, -46.157, 9.771],
        [74, 6.423, -46.156, 9.771],
        [78, -23.893, -42.667, 11.662],
        [84, 10.552, -11.052, 18.112],
        [86, 28.516, -11.051, 18.112],
        [95, -8.453, -27.659, 15.818],
      ],
    ),
  shapeNote:
    "The elevated south roof above the playground follows the 2021 laser survey. Geometry retains the earlier unbroken slope.",
  draw,
};

const sash = 0x484743,
  paper = 0xdad6cf,
  silver = 0xb9b6b1,
  slate = 0x615e59,
  vent = 0x4e4c4a;
function group(f, p, x, count, y, h, spacing = 2.182, divide = 0) {
  const full = count * spacing;
  for (let i = 0; i < count; i++) {
    const a = x + (i - (count - 1) / 2) * spacing;
    glazing(f, p, a, y, spacing - 0.247, h, { z: 0.194, tint: sash, transom: divide, bar: 0.128 });
    if (i > 0) p.box(a - spacing * 0.5, y - 0.105, 0.189, 0.12, h + 0.252, 0.237, silver);
  }
  p.box(x, y - 0.202, 0.131, full + 0.411, 0.134, 0.463, paper);
  for (const s of [-1, 1]) p.box(x + s * (full / 2 + 0.063), y - 0.205, 0.117, 0.128, h + 0.473, 0.25, paper);
  p.box(x, y + h + 0.131, 0.14, full + 0.347, 0.122, 0.257, paper);
}
function eave(f, p, trim = silver) {
  const { w, h } = f;
  p.box(w / 2, h - 0.526, 0.318, w + 0.932, 0.328, 0.931, trim);
  p.box(w / 2, h - 0.245, 0.455, w + 1.309, 0.165, 0.974, paper);
  p.box(w / 2, h - 0.109, 0.557, w + 1.413, 0.125, 0.933, slate);
}
function light(f, p, n, width, y, h) {
  const span = (width - 0.764) / n;
  for (let j = 0; j < n; j++) {
    const a = (j - (n - 1) / 2) * span;
    glazing(f, p, a, y + 0.217, span - 0.274, h - 0.704, { z: 0.228, tint: sash });
  }
  p.box(0, y + 0.071, 0.131, width + 0.039, 0.148, 0.412, silver);
  for (const s of [-1, 1]) p.box(s * (width / 2 - 0.124), y + 0.016, 0.095, 0.265, h - 0.144, 0.347, paper);
  p.box(0, y + h - 0.381, 0.176, width + 0.506, 0.288, 0.484, silver);
  p.box(0, y + h - 0.127, 0.284, width + 0.751, 0.137, 0.658, slate);
}

function roof(f, p) {
  shingles(f, p);
  for (const [start, end, z, base, top, n] of [
    [-12.408, 0.826, -24.115, 13.89, 16.765, 4],
    [8.704, 31.039, -24.193, 13.933, 16.868, 7],
    [39.637, 52.524, -24.035, 13.846, 16.426, 4],
  ])
    light(f, pivot(p, (start + end) / 2, z, 0), n, end - start, base, top - base);
  const q = pivot(p, 19.749, -39.391, Math.PI);
  light(f, q, 3, 8.789, 13.437, 2.002);
  // Two dark vents on the near hip and two pale heads over the bay.
  for (const [a, d, h] of [
    [12.813, -11.911, 16.832],
    [22.824, -11.834, 16.916],
    [34.392, -10.884, 15.24],
  ]) {
    p.box(a, h - 0.874, d, 1.071, 1.363, 0.831, vent);
    p.box(a, h + 0.452, d, 1.258, 0.137, 1.133, slate);
  }
  for (const [a, d, h] of [
    [31.976, -7.53, 15.837],
    [33.614, -16.082, 14.776],
  ]) {
    p.box(a, h - 1.652, d, 1.37, 2.112, 1.785, silver);
    p.box(a, h + 0.398, d, 1.527, 0.253, 1.992, paper);
    for (const s of [-1, 1]) p.box(a + s * 0.464, h + 0.65, d, 0.196, 0.127, 1.332, silver);
  }
}
// Small strip windows close to the east corner and a high wall plate
// with two lights. The wording is an interpretation of the campus plan.
function number(f, p) {
  const x = 8.011;
  p.box(x, 7.635, 0.141, 6.284, 0.918, 0.235, 0x676845);
  p.sign(x, 7.659, 0.277, 6.103, 0.861, "Grade Five    504", 0x686d45, 0xf1f1ce);
  for (const s of [-1, 1]) {
    const a = x + s * 1.953;
    p.box(a, 8.347, 0.384, 0.164, 0.177, 0.761, sash);
    p.box(a, 8.184, 0.778, 0.582, 0.292, 0.375, vent);
    p.box(a, 8.156, 0.736, 0.445, 0.052, 0.255, 0xcdc4a1);
  }
}
function draw(f, p) {
  const { w, h, bearing: a } = f,
    x = w / 2,
    north = a > 340,
    south = a > 160 && a < 171,
    west = a > 250 && !north,
    east = a < 80;
  if (f.base > 1) {
    if (w > 18 && w < 19 && south) {
      light(f, pivot(p, x, 0, 0), 6, w, 0, h);
      if (f.fine)
        for (let i = 0; i < 6; i++)
          p.box(x + ((i - 2.5) * (w - 0.764)) / 6, 2.487, 0.243, (w - 0.764) / 6 - 0.153, 0.132, 0.244, sash);
    }
    return;
  }
  if (north && w > 8 && w < 9) return northPorch(f, p);
  if ((east || west) && w > 4.9 && w < 5.1) {
    f.recess = arcade(f, 9.392, [[-Infinity, Infinity, null]]);
    eave(f, p);
    return;
  }
  if (f.front) roof(f, p);
  const ground = (f.rise?.(x) ?? 0) + 1.16;
  const exit = south && w > 10 && w < 11;
  const top = h - 0.457;
  if (!exit) {
    p.box(x, -1.258, 0.008, w, ground + 1.256, 0.274, 0x9f988d);
    p.box(x, ground - 0.153, 0.108, w + 0.149, 0.189, 0.215, paper);
  }
  for (const s of [-1, 1]) p.box(x + s * (x - 0.119), ground, 0.077, 0.236, top - ground, 0.213, paper);
  eave(f, p);
  if (north) {
    if (w > 30.27) {
      group(f, p, 5.066, 3, 4.716, 4.651, 2.183, 1.645);
      group(f, p, 15.322, 3, 4.716, 4.651, 2.183, 1.645);
      group(f, p, 25.992, 2, 4.716, 4.651, 2.266, 1.645);
    } else if (w > 30) {
      group(f, p, 3.04, 2, 5.985, 2.724, 1.682);
      number(f, p);
      group(f, p, 20.466, 2, 4.832, 4.215, 2.438, 1.603);
    } else if (w > 11) {
      if (w < 11.46) group(f, p, 7.221, 2, 4.657, 4.663, 1.973, 1.775);
      else group(f, p, 4.324, 2, 4.537, 4.92, 2.344, 1.777);
    } else group(f, p, x, 2, 4.098, 4.386, 2.178, 1.522);
  } else if (south) {
    if (f.front) {
      for (const a of [5.247, 15.34, 25.31, 35.424]) group(f, p, a, 3, 3.044, 6.536, 2.285, 1.634);
    } else if (exit) {
      const right = w < 10.2;
      playExit(f, p, right);
      group(f, p, right ? 1.968 : 7.81, 1, 4.321, 4.53, 2.436, 1.419);
    } else {
      for (const a of [x - 6.113, x + 6.113]) group(f, p, a, 3, 3.383, 5.981, 2.443, 1.638);
    }
  } else if (w > 16) {
    // Three close pairs run across the end seen past the climbing frame.
    for (const a of [3.077, 8.239, 13.416]) group(f, p, a, 2, 3.143, 6.49, 1.878, 1.32);
  } else if (w > 14) {
    for (const a of [4.012, 11.422]) group(f, p, a, 2, 3.654, 5.894, 2.328, 1.584);
  } else if (w > 6) {
    group(f, p, x, 1, 4.788, 4.299, 2.175, 1.592);
  }
}
