// 510. Two gables cross behind the north porch. The lower
// skillion at the west end meets a separate projecting bay.
import { sectionShell } from "../survey-section.mjs";
import fitted from "./second-roof.json" with { type: "json" };
import { glazing } from "../glazing.mjs";
import { secondPorch } from "./second-porch.mjs";
import { blend } from "../ramp-rails.mjs";
import { pivot } from "../../neighborhood-joinery.mjs";
import { arcade } from "../../shopfronts/arcade.mjs";
import { yard } from "./second-yard.mjs";
import { rail, disk, stroke } from "../../district-stonework.mjs";
import { shingles } from "./shallow-roofs.mjs";

export const second = {
  name: "Shady Hill School · Grade II",
  kind: "wood",
  tone: 0xb1afa8,
  roof: 0x6b6965,
  // The top triangles above the west masonry rise to the timber
  // gable. Keep the siding continuous across the hidden hip.
  crown: [9.61, 0xb1afa8, "wood"],
  bearing: 167.2869,
  frontWidth: 30.5813,
  floors: 1,
  minW: 2.76,
  minH: 2.16,
  groundSection: "piers",
  surveyBase: 5.84,
  peak: 22.24,
  terrace: true,
  seams: true,
  displayShape: (model, size) =>
    sectionShell(
      model,
      size,
      fitted,
      [72, 140],
      [
        [0, 15.143, -18.861, 20.001],
        [3, -35.807, -31.135, 9.651],
        [6, -30.694, -23.989, 12.651],
        [9, 61.265, -39.461, 10.851],
        [14, 30.583, -45.261, 10.851],
        [18, 22.099, -49.667, 10.851],
        [21, 15.144, -49.667, 14.852],
        [25, 0.002, -45.261, 10.851],
        [32, -3.192, -39.463, 8.301],
        [35, -30.694, -25.847, 19.055],
        [42, -17.225, -8.867, 10.851],
        [46, -0.0, 0.0, 13.701],
        [50, 30.582, 0.001, 13.701],
        [54, 30.583, -8.866, 0.019],
        [61, 61.265, -25.845, 19.055],
        [68, 15.143, -38.74, 20.001],
        [71, 23.833, -38.74, 14.852],
      ],
    ),
  shapeNote:
    "The two intersecting ridges in the 2021 survey set this drawing slightly southeast of the City model. The original shell is visible in Geometry.",
  draw,
};

const trim = 0x938e87,
  sash = 0x4c4c49,
  pale = 0xcfcbc1,
  dark = 0x615f5a;
function bank(f, p, a, n, width, y, h, rows = 2, d = 0.251) {
  const span = n * width;
  for (let i = 0; i < n; i++) {
    const x = a + (i - (n - 1) / 2) * width;
    glazing(f, p, x, y, width - 0.384, h, { z: d, rows, tint: sash, bar: 0.132 });
    if (f.fine && i > 0) p.box(x - width / 2, y - 0.074, d + 0.073, 0.153, h + 0.217, 0.159, trim);
  }
  for (const s of [-1, 1]) p.box(a + s * (span / 2 + 0.049), y - 0.197, d - 0.012, 0.193, h + 0.451, 0.267, trim);
  p.box(a, y - 0.291, d - 0.013, span + 0.727, 0.201, 0.522, pale);
  p.box(a, y + h + 0.138, d - 0.033, span + 0.443, 0.213, 0.356, trim);
}
function ends(f, p) {
  // Tall windows run across the two set-back gables, leaving the
  // shorter panes under the sloping edges.
  for (const [z, turn] of [
    [-38.74, Math.PI],
    [-18.859, 0],
  ]) {
    const q = pivot(p, 15.144, z, turn);
    for (const s of [-1, 1]) {
      const a = s * 8.672;
      rail(q, 0, 19.342, a, 14.382, 0.232, 0.318, 0.729, trim);
      rail(q, 0, 19.483, a, 14.523, 0.563, 0.177, 0.216, pale);
      glazing(f, q, s * 1.22, 14.863, 2.038, 2.708, { bar: 0.166, tint: sash, transom: 1.414 });
      glazing(f, q, s * 3.776, 14.762, 1.545, 1.645, { bar: 0.153, tint: sash, kind: 4 });
    }
    q.box(0, 14.57, 0.217, 9.943, 0.17, 0.535, pale);
  }
  for (const side of [-1, 1]) {
    const q = pivot(p, side < 0 ? -30.694 : 61.265, -25.846, (side * Math.PI) / 2);
    for (const s of [-1, 1]) {
      rail(q, 0, 18.418, s * 13.996, 10.387, 0.234, 0.412, 0.804, trim);
      rail(q, 0, 18.616, s * 14.034, 10.561, 0.607, 0.153, 0.241, pale);
    }
    if (side < 0) {
      // The small lamp just under the rake behind the stack.
      q.box(-0.63, 15.593, 0.299, 0.316, 0.811, 0.511, pale);
      q.box(-0.623, 15.935, 0.707, 0.826, 0.433, 0.643, 0x494949, 0.17);
    }
  }
  // A separate pipe rises through the little hipped roof. Its height
  // is an estimate. See the vegetation class caveat in the sections.
  p.column(-31.289, 11.51, -28.573, 0.723, 10.496, 0xa9afb2);
  for (const h of [13.473, 18.729, 21.752]) p.column(-31.289, h, -28.573, 0.764, 0.13, 0x8d9399);
  p.column(-31.289, 21.663, -28.573, 1.124, 0.426, 0x585b61);
  p.column(-31.289, 22.058, -28.573, 1.181, 0.182, 0xc1c1be);
  p.column(26.71, 11.218, -42.542, 0.378, 3.916, 0x4c4541);
  p.box(26.71, 12.038, -42.542, 0.715, 0.391, 0.886, 0xc6c7bc, 0.0);
  p.box(25.138, 11.89, -42.541, 1.203, 0.616, 1.048, dark);
}

function panel(p, x, y, d, w, h, tint) {
  p.form(
    [
      [x - w / 2, y],
      [x + w / 2, y],
      [x + w / 2, y + h],
      [x - w / 2, y + h],
    ],
    d,
    tint,
  );
}
function picture(f, p) {
  // Suggest the children's painted panel with a broken border and
  // a new arrangement of color. No lettering or copied drawings.
  const tints = [0xd88c3b, 0xc84742, 0x6b9b75, 0x365778, 0xe0c64e, 0x579cb7, 0x954d59];
  const span = 29.315,
    x = f.w / 2,
    y = 1.752;
  p.box(x, y - 0.223, 0.141, span + 0.407, 7.865, 0.311, 0x39424d);
  panel(p, x, y, 0.319, span, 7.409, 0x6eaed0);
  for (const s of [0, 1])
    for (let i = 0; i < 43; i++) {
      const a = x - span / 2 + ((i + 0.5) * span) / 43;
      panel(p, a, y + s * 6.768, 0.382, 0.63, 0.631, tints[(i * 3 + s + (i % 11)) % 7]);
    }
  for (let i = 0; i < 8; i++) {
    const a = 2.686 + i * 3.62,
      b = 4.846 + 0.69 * Math.cos(i * 2.36),
      pigment = tints[(i + 3) % 7];
    disk(p, a, b + 0.969, 0.419, 0.48, pigment, 10);
    stroke(p, a, b + 0.315, a + 0.174, b - 0.892, 0.411, 0.487, pigment);
    for (const s of [-1, 1]) {
      stroke(p, a, b + 0.196, a + s * 0.863, b + 0.29 + 0.679 * Math.sin(i * 1.511 + s), 0.429, 0.167, pigment);
      stroke(p, a + 0.169, b - 0.681, a + 0.146 + s * 0.684, b - 1.51, 0.431, 0.225, pigment);
    }
    if (f.fine) {
      disk(p, a + 1.418, b + 1.543, 0.407, 0.234, tints[i % 7], 7);
      disk(p, a + 1.87, b + 0.196, 0.419, 0.38, tints[(i + 1) % 7], 7);
      stroke(p, a - 1.29, b - 1.944, a + 0.819, b - 1.691, 0.387, 0.119, tints[(i + 2) % 7]);
    }
  }
}

function classroomDoor(f, p, left) {
  // Thresholds at the two short concrete walks between the wings.
  const x = left ? 11.98 : 5.094,
    width = left ? 9.785 : 10.194;
  const y = left ? 1.587 : 1.772,
    start = 0.406,
    end = 3.921,
    grade = (a, z) => (f.rise?.(a, z) ?? 0) + 0.38;
  const at = (a, z) => blend(y, grade(a, end), (z - start) / (end - start));
  f.walkLevel = (a, z) => {
    if (Math.abs(a - x) < width / 2 - 0.116 && z > -0.1 && z < end) return at(a, z);
  };
  p.box(x, y - 0.137, 0.124, 3.401, 7.396, 0.268, 0x635345);
  p.box(x, y + 0.149, 0.28, 2.992, 2.419, 0.111, 0x80674e);
  glazing(f, p, x, y + 2.992, 2.587, 3.789, { z: 0.341, bar: 0.174, tint: dark, kind: 3 });
  p.box(x + (left ? 1 : -1) * 1.299, y + 2.686, 0.478, 0.201, 0.432, 0.183, 0xcebd8a);
  for (const s of [-1, 1]) bank(f, p, x + s * 3.127, 1, 2.488, 4.251, 4.86);
  p.box(x, 9.903, 1.987, width + 0.673, 0.492, 4.619, trim);
  p.box(x, 10.238, 4.19, width + 0.774, 0.272, 0.291, pale);
  for (let i = 0; i < 3; i++) {
    const d = (end - start) / 3,
      z = start + d * (i + 0.5),
      h = at(x, z);
    p.box(x, h - 1.162, z, width, 1.162, d + 0.024, 0x9a9287);
    p.box(x, h - 0.192, z + 0.03, width + 0.035, 0.185, d + 0.115, 0xc5b8aa);
  }
  const l = x - width / 2,
    r = x + width / 2;
  p.apron(
    [
      [l, end - 0.632],
      [r, end - 0.632],
      [r, 9.045],
      [l, 9.045],
    ],
    0xd3bf9d,
  );
  const sign = left ? -1 : 1;
  bank(f, p, x + sign * 7.049, 2, 2.662, 4.387, 4.708);
  p.column(x + sign * (width / 2 + 0.171), -0.407, 4.077, 0.216, 10.732, trim);
}
function service(f, p) {
  const x = 2.684,
    y = 1.196;
  p.box(x, y - 0.061, 0.119, 3.325, 7.132, 0.268, trim);
  p.box(x, y + 0.13, 0.279, 2.933, 6.66, 0.103, 0x587284);
  p.box(x - 0.995, y + 2.951, 0.357, 0.279, 0.133, 0.189, 0xada590);
  p.box(x, y - 0.165, 0.226, 3.555, 0.171, 0.607, pale);
  p.box(x, y - 1.856, 0.833, 4.924, 1.768, 1.795, 0x9b9286);
  for (let i = 0; i < 2; i++) {
    const z = 2.245 + i * 1.002,
      h = blend(y, (f.rise?.(x, 3.77) ?? 0) + 0.379, (i + 1) / 3);
    p.box(x, h - 1.688, z, 4.781, 1.688, 1.026, 0xaba192);
    p.box(x, h - 0.126, z + 0.03, 4.885, 0.121, 1.115, pale);
  }
  f.walkLevel = (a, z) => {
    if (a > 0.326 && a < 5.013 && z > 0 && z < 3.856)
      return blend(y, (f.rise?.(a, 3.856) ?? 0) + 0.379, (z - 1.359) / 2.497);
  };
}
function draw(f, p) {
  const { w, h, bearing: a } = f,
    x = w / 2,
    north = a > 340,
    west = a > 250 && !north,
    east = a < 92,
    south = a > 160 && a < 175;
  if (f.base > 1) return;
  if (north && w > 13 && w < 14) return secondPorch(f, p);
  if ((east || west) && w > 4.38 && w < 4.445) {
    f.recess = arcade(f, 10.245, [[-Infinity, Infinity, null]]);
    p.box(x, 9.995, 0.223, w + 0.391, 0.446, 0.583, trim);
    p.box(x, 10.385, 0.31, w + 0.533, 0.323, 0.639, pale);
    return;
  }
  if (f.front) {
    shingles(f, p);
    ends(f, p);
    yard(f, p);
  }
  if (
    (south && w > 11) ||
    (!south && !west && !north && !east) ||
    (west && w > 7.33 && w < 8.45) ||
    ((west || east) && w > 8.8 && w < 8.9)
  ) {
    f.kind = "painted block";
    f.tone = 0xb0aba4;
  }
  const ground = (f.rise?.(x, 0) ?? 0) + 1.394;
  p.box(x, -1.352, 0.033, w, ground + 1.29, 0.181, 0x999184);
  p.box(x, ground - 0.147, 0.108, w + 0.311, 0.198, 0.321, trim);
  if (!((east && w > 27) || (west && w > 7.3 && w < 8.5))) {
    p.box(x, h - 0.721, 0.192, w + 0.594, 0.543, 0.857, trim);
    p.box(x, h - 0.285, 0.46, w + 0.947, 0.166, 0.693, pale);
    p.box(x, h - 0.153, 0.443, w + 0.946, 0.163, 0.821, dark);
  }
  if (f.kind !== "painted block")
    for (const s of [-1, 1]) p.box(x + s * (x - 0.146), ground, 0.116, 0.224, h - ground - 0.511, 0.232, pale);
  if (north) {
    if (w > 30) return picture(f, p);
    if (w > 27) {
      bank(f, p, 5.371, 3, 2.753, 4.277, 4.915);
      bank(f, p, 21.459, 3, 2.965, 4.277, 4.915);
    } else if (w > 8.45) {
      for (const u of [2.119, w - 2.03]) bank(f, p, u, 1, 2.039, 4.347, 5.324);
    }
  } else if (west) {
    if (w > 11) {
      p.box(6.314, 7.17, 0.132, 1.277, 1.231, 0.275, trim);
      p.box(6.314, 7.292, 0.285, 1.055, 0.979, 0.103, dark);
      for (let i = 0; i < 3; i++) p.box(6.314, 7.405 + i * 0.327, 0.372, 1.143, 0.085, 0.18, 0xb4b1aa);
    } else if (w > 8.8) {
      bank(f, p, w - 3.561, 2, 2.959, 5.076, 6.868);
    } else if (w > 8.1) bank(f, p, 4.09, 2, 2.879, 4.185, 5.534);
    else if (w > 7) {
      bank(f, p, w - 3.481, 2, 2.797, 4.375, 5.287);
      p.sign(w - 2.015, 3.243, 0.269, 2.277, 0.724, "Memorial Garden", 0xf3f2ed, 0x454163);
    }
  } else if (east) {
    if (w > 27) {
      bank(f, p, 4.693, 3, 2.557, 4.084, 5.093);
      bank(f, p, w - 5.037, 3, 2.631, 4.084, 5.093);
    } else if (w > 8) bank(f, p, 3.464, 2, 2.969, 5.076, 6.868);
  } else if (south) {
    if (f.front) {
      for (const u of [4.363, 25.931]) bank(f, p, u, 2, 3.27, 5.076, 6.868);
      bank(f, p, 15.262, 3, 2.987, 5.076, 6.868);
      p.column(0.354, -1.178, 0.396, 0.173, 14.447, trim);
      p.box(0.755, 12.284, 0.41, 0.376, 0.464, 0.626, 0xddd0a6);
    } else if (w > 16) classroomDoor(f, p, w > 17);
    else if (w > 11) {
      bank(f, p, w > 11.3 ? 3.637 : w - 3.521, 2, 2.781, 4.375, 5.287);
    } else service(f, p);
  } else bank(f, p, x, 1, 3.38, 4.315, 5.126);
}
