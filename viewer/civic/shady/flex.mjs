// 506 at Shady Hill. The broad entry at the end of the brick court is
// nearly level. The two approaches across the playing field are lower.
import { arcade } from "../../shopfronts/arcade.mjs";
import { pivot } from "../../neighborhood-joinery.mjs";
import { glazing } from "../glazing.mjs";
import { fascia, panes, door } from "./seventh-windows.mjs";
import { yard, landing, eastTop } from "./flex-yard.mjs";
import { paleRoofs } from "./shallow-roofs.mjs";
import { sectionShell } from "../survey-section.mjs";
import fitted from "./flex-roof.json" with { type: "json" };
export const flex = {
  name: "Shady Hill School · Grade VII and Flex",
  kind: "wood",
  tone: 0xc0baaf,
  roof: 0x666666,
  floors: 1,
  bearing: 167.6148,
  frontWidth: 30.255,
  groundSection: "piers",
  minH: 3.47,
  minW: 2.6,
  seams: true,
  surveyBase: 6.8102,
  peak: 21.56,
  terrace: true,
  brickAxis: [0.9735, 0.2288],
  displayShape: (shape, size) =>
    sectionShell(
      shape,
      size,
      fitted,
      [103, 200],
      [
        [0, 5.242, -17.569, 19.934],
        [11, -24.477, 19.747, 11.45],
        [19, 30.255, 12.196, 11.45],
        [25, -10.312, -22.411, 16.616],
        [28, -22.233, -14.011, 20.063],
        [36, -41.701, -16.733, 21.263],
        [92, -35.344, -39.382, 14.513],
      ],
    ),
  shapeNote:
    "The illustration fits the hip pitches and the long roof light over the playing field to the 2021 laser survey. Geometry keeps the original 2010 shell.",
  draw,
};

const trim = 0xc8c2b8,
  reveal = 0x88847b,
  stone = 0xb4ab9b,
  slate = 0x646261,
  metal = 0xb9bdbb;
const footing = (f, x, z) => (f.rise?.(x, z) ?? 0) + 0.382;

function frame(f, p, a, b, top = 10.695, depth = 5.312, open = false) {
  const mid = (a + b) / 2;
  f.recess = arcade(f, top, [
    [-Infinity, a, open ? null : 0],
    [a, b, depth],
    [b, Infinity, 0],
  ]);
  for (const x of [a, b]) {
    p.box(x, -0.42, -depth / 2, 0.221, top + 0.573, depth + 0.176, trim);
    p.box(x, 0.42, 0.133, 0.297, top - 0.32, 0.391, reveal);
  }
  p.box(mid, top - 0.182, -depth / 2, b - a, 0.273, depth + 0.218, 0xb4ada1);
}

function plinth(f, p) {
  const { w, h } = f;
  p.box(w / 2, -0.58, 0.076, w + 0.027, 3.408, 0.197, stone);
  p.box(w / 2, 2.714, 0.178, w + 0.077, 0.216, 0.327, trim);
  if (f.fine) for (let x = 5.303; x < w - 1; x += 6.043) p.box(x, 0.168, 0.181, 0.038, 2.571, 0.051, reveal);
  for (const x of [0.143, w - 0.143]) p.box(x, 2.844, 0.123, 0.246, h - 3.174, 0.275, trim);
}

function frieze(f, p) {
  const { w, h } = f;
  p.box(w / 2, h - 1.284, 0.073, w, 0.911, 0.192, 0xb5aea2);
  p.box(w / 2, h - 1.401, 0.151, w, 0.119, 0.299, reveal);
  const n = Math.max(2, Math.round(w / 2.724));
  for (let j = 0; j <= n; j++) p.box(0.217 + ((w - 0.434) * j) / n, h - 1.373, 0.174, 0.066, 1.094, 0.113, reveal);
}

// Pale valleys, three different high lights. The longest sits on the
// inset south plane behind the eave and does not form a ground wall.
function fieldLight(f, p) {
  paleRoofs(f, p, -22.37);
  p.box(14.99, 16.189, -17.46, 19.546, 3.475, 0.257, metal);
  for (let i = 0; i < 7; i++)
    glazing(f, p, 7.127 + i * 2.619, 16.628, 2.245, 2.426, { z: -17.186, kind: 4, tint: metal });
  p.box(14.99, 19.603, -17.576, 20.243, 0.242, 1.087, trim);
}

function junction(f, p) {
  fieldLight(f, p);
  yard(f, p);
  // Single landing on the left, with a short flight returning to the
  // flagstones. The windows to its right sit above the concrete base.
  frame(f, p, 12.35, 20.536, 11.954, 2.62);
  const y = landing(f);
  door(f, p, 3.924, y, 0.242);
  glazing(f, p, 1.263, y + 0.758, 1.387, 6.137, { tint: trim, z: 0.317 });
  panes(f, p, 9.84, 1, 5.37, 5.224, 0.282, 1, 2.89);
  panes(f, p, 16.442, 2, 5.38, 5.28, -2.319, 2, 3.075);
  panes(f, p, 25.302, 3, 5.37, 5.224, 0.329, 0, 2.569);
  for (const [x, w] of [
    [9.86, 4.93],
    [25.361, 9.486],
  ]) {
    p.box(x, -0.429, 0.056, w, 3.151, 0.195, stone);
    p.box(x, 2.711, 0.169, w, 0.195, 0.278, trim);
  }
  // Stone sill below the inset windows beside the stair.
  const high = 2.809;
  p.box(16.452, -0.16, -1.243, 7.873, high + 0.119, 2.879, stone);
  p.box(16.452, high - 0.103, -1.19, 7.963, 0.116, 3.01, trim);
  for (const x of [12.702, 20.188]) p.box(x, 0.37, 0.236, 0.371, 11.533, 0.442, trim);
}

function fieldDoors(f, p) {
  // The path ends in two broad, shallow treads under the eastern hip.
  const y = eastTop(f),
    depth = 8.613;
  frame(f, p, 4.167, 24.597, 10.629, depth, true);
  for (const x of [12.483, 16.092]) door(f, p, x, y, -depth + 0.289);
  for (const x of [7.966, 20.616]) panes(f, p, x, 2, y + 2.959, 5.556, -depth + 0.289, 1, 2.521);
  p.box(14.293, y + 7.964, -depth + 0.139, 7.459, 1.152, 0.23, reveal);
  for (const x of [12.475, 16.093])
    glazing(f, p, x, y + 8.031, 3.221, 0.832, { tint: trim, z: -depth + 0.353, kind: 4 });
  for (const x of [4.425, 24.275]) {
    p.box(x, -0.162, 0.043, 0.438, 11.298, 0.453, trim);
    p.box(x, 0.124, 0.035, 0.638, 2.654, 0.648, stone);
  }
  p.box(2.078, 10.533, -6.07, 4.226, 0.218, 12.336, trim);
  p.apron(
    [
      [4.12, -8.83],
      [24.67, -8.83],
      [24.67, 1.38],
      [4.12, 1.38],
    ],
    0xc8bfb1,
  );
  for (const x of [10.185, 14.293, 18.401]) p.box(x, y - 0.011, -3.917, 0.032, 0.026, 10.71, 0x978f80);
  for (const x of [4.343, 24.467]) p.box(x, y - 0.187, -4.597, 0.215, 0.838, 8.62, stone);
}

function gallery(f, p) {
  // The brick stops on the straight edge of this porch. Set the wall
  // behind the survey returns under its roof and keep the outer posts.
  const depth = 7.138;
  frame(f, p, 0.892, 24.879, 10.655, depth);
  const y = footing(f, 13, -3);
  p.apron(
    [
      [0.62, -depth],
      [25.09, -depth],
      [25.09, 0.152],
      [0.62, 0.152],
    ],
    0xc8bfb1,
  );
  for (const x of [1.096, 8.966, 16.842, 24.632]) {
    p.box(x, -0.18, 0.084, 0.397, 11.159, 0.428, trim);
    p.box(x, 10.224, 0.084, 0.707, 0.508, 0.691, reveal);
  }
  for (const x of [11.074, 14.639]) door(f, p, x, y, -depth + 0.296);
  for (const x of [5.27, 20.426]) {
    panes(f, p, x, 2, y + 2.758, 5.185, -depth + 0.336, 2, 2.837);
    // Wooden slats on the low bench visible through the posts.
    for (const a of [x - 1.82, x + 1.82]) p.box(a, y - 0.237, -2.444, 0.341, 1.483, 1.748, reveal);
    for (let j = 0; j < 5; j++) p.box(x, y + 1.237, -3.277 + j * 0.397, 4.89, 0.193, 0.356, 0xa17d56);
  }
  if (f.dist < 167) {
    const q = pivot(p, 22.253, 1.849, -Math.PI / 2);
    q.box(-0.737, 10.189, 0, 0.116, 1.391, 0.116, slate);
    q.box(-1.645, 10.189, 0, 0.116, 1.391, 0.116, slate);
    q.box(-0.413, 10.21, 0, 2.93, 0.117, 0.138, slate);
    q.box(0, 9.274, 0, 3.845, 1.015, 0.137, 0x7e8029);
    for (const d of [-1, 1])
      q.sign(0, 9.312, d * 0.098, 3.712, 0.927, "Grade Seven  506", null, 0xfff9e5, d < 0 ? Math.PI : 0);
  }
}

function south(f, p) {
  const { w } = f;
  if (f.front) return junction(f, p);
  if (w > 25.74) return fieldDoors(f, p);
  plinth(f, p);
  if (w > 24) {
    panes(f, p, 8.14, 4, 5.259, 5.095, 0.327, 2, 2.758);
    panes(f, p, 20.662, 2, 5.259, 5.095, 0.327, 0, 2.758);
  } else if (w > 19.86) {
    for (const x of [3.728, 9.945, 16.16]) panes(f, p, x, 2, 5.415, 4.992, 0.329, 0, 2.537);
  } else if (w > 19) {
    panes(f, p, 9.973, 6, 5.441, 4.999, 0.338, 0, 2.643);
    for (const x of [1.066, 18.727]) p.box(x, 2.76, 0.249, 0.15, 7.71, 0.184, reveal);
  } else if (w > 10) panes(f, p, w / 2, 2, 5.165, 5.107, 0.33, 1, 2.765);
  else glazing(f, p, w / 2, 8.161, 2.053, 2.923, { kind: 4, tint: trim, z: 0.279 });
}

function north(f, p) {
  const { w, h } = f;
  if (w < 8) {
    frame(f, p, 0.73, w - 0.73, 10.52, 1.687);
    door(f, p, w / 2, footing(f, w / 2, 1), -1.425);
    glazing(f, p, w / 2, 11.423, 4.917, 2.339, { cols: 2, tint: metal, z: 0.228, kind: 4 });
    return;
  }
  plinth(f, p);
  if (w > 43) {
    for (const x of [6.61, 20.526, 35.887]) panes(f, p, x, x > 30 ? 5 : 3, 5.296, 5.083, 0.311, 1, 2.617);
  } else if (w > 38) {
    for (const x of [5.677, 15.798, 31.188]) panes(f, p, x, x < 16 ? 2 : 4, 5.311, 5.076, 0.314, 1);
  } else if (w > 32) {
    panes(f, p, 6.739, 3, 5.16, 5.137, 0.306, 3, 2.725);
    panes(f, p, 23.941, 5, 5.137, 5.158, 0.323, 0, 2.577);
  } else {
    for (const x of [4.373, 19.693]) panes(f, p, x, 2, 5.273, 4.82, 0.333, 1);
    for (const x of [8.161, 15.824]) p.box(x, 2.98, 0.144, 0.108, h - 4.301, 0.196, reveal);
  }
}

function draw(f, p) {
  const { base, w, h, bearing: a } = f;
  if (base) {
    f.tone = metal;
    f.kind = "metal";
    if (w > 5 && a < 180) {
      for (let j = 0; j < 3; j++)
        glazing(f, p, 1.141 + 1.752 * j, 0.427, 1.381, 2.816, { z: 0.288, kind: 4, tint: metal });
      p.box(w / 2, h - 0.18, 0.038, w + 0.604, 0.201, 0.823, metal);
    } else if (w > 3.74 && w < 4 && a < 180) {
      for (let j = 0; j < 8; j++) p.box(w / 2, 0.761 + j * 0.347, 0.207, 2.518, 0.163, 0.279, reveal);
      p.box(w / 2, h - 0.07, -1.81, 4.218, 0.17, 3.973, slate);
    }
    return;
  }
  fascia(f, p);
  frieze(f, p);
  if (a > 160 && a < 170) return south(f, p);
  if (a > 340) return north(f, p);
  if (a > 250 && w > 25) return gallery(f, p);
  if (a > 250 && Math.abs(w - 12.2) < 0.1 && f.X > -6900) {
    f.recess = arcade(f, 10.629, [[-Infinity, Infinity, 4.167]]);
    p.box(0.02, 0, -2.089, 0.255, 10.637, 4.25, trim);
    return;
  }
  plinth(f, p);
  if (w > 23.5) {
    panes(f, p, 6.187, 3, 5.185, 5.141, 0.327, 1, 2.607);
    panes(f, p, 18.198, 3, 5.185, 5.141, 0.327, 2, 2.607);
  } else if (w > 20) {
    panes(f, p, 5.23, 2, 5.298, 5.093, 0.307, 1);
    panes(f, p, 14.887, 3, 5.298, 5.093, 0.307, 0);
  } else if (w > 18) {
    panes(f, p, 4.512, 2, 5.264, 5.094, 0.317, 1, 2.656);
    panes(f, p, 15.096, 1, 5.264, 5.094, 0.317);
  } else if (w > 11) panes(f, p, 8.728, 1, 5.352, 4.968, 0.349, 1);
}
