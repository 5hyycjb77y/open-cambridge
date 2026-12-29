// 146–148 Huron. The little central stair window and the frieze below
// it interrupt the long pale course. The two shop entrances stand
// farther back than the dark door between them.
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { arc, disk, stroke } from "../district-stonework.mjs";
import { arcade, wallSections } from "./arcade.mjs";
import { band, facing, letters, light } from "./joinery.mjs";
import { coversRoof } from "./flat-roof.mjs";

export const huronAntiques = {
  10444: {
    bearing: 310.71,
    frontWidth: 36.23,
    kind: "brick",
    tone: 0x91503c,
    roof: 0x676562,
    floors: 3,
    seams: true,
    paint: exterior,
    exteriorNote:
      "Two views of 146–148 Huron show the glass returns, dark steel windows and carved stone around the central door. The 2021 laser survey confirms the raised middle of the parapet. Both aerial views show paired chimneys. The relief pattern, colors, entrance depths, displays and windows toward the rear are estimates.",
  },
};
const ink = 0x211e20,
  gray = 0x656667,
  stone = 0xe1d9ca,
  cream = 0xf8efde,
  shadow = 0xa69c90,
  brass = 0xba9862;
const center = 18.187;

// A row of shallow stone garlands in the centre panels. Keep the
// carved details on the face of the projecting stone, clear of the glass.
function garland(p, x, y, z, span, n) {
  const pitch = span / n;
  for (let j = 0; j <= n; ++j) {
    const a = x - span / 2 + j * pitch;
    if (j < n) {
      const points = arc(a + pitch / 2, y, pitch / 2, 0.49, 7, Math.PI, 2 * Math.PI);
      for (let k = 1; k < points.length; ++k) {
        const [l, b] = points[k - 1],
          [r, t] = points[k];
        stroke(p, l, b - 0.064, r, t - 0.064, z, 0.166, shadow);
        stroke(p, l, b + 0.046, r, t + 0.046, z + 0.017, 0.124, cream);
      }
    }
    disk(p, a, y, z + 0.029, 0.138, cream, 8);
    disk(p, a, y, z + 0.052, 0.065, shadow, 8);
  }
}

function stonework(f, p) {
  for (const [y, h, d, c] of [
    [30.762, 0.856, 0.178, stone],
    [31.618, 0.236, 0.464, shadow],
    [31.854, 0.317, 0.645, stone],
    [32.171, 0.128, 0.872, cream],
    [34.307, 0.193, 0.197, ink],
  ])
    band(f, p, y, h, d, c);
  // Laser returns at 35.7 ft between two lower ends around 34.5 ft.
  p.box(center, 34.283, -0.493, 14.667, 1.303, 1.014, gray);
  p.box(center, 35.512, -0.453, 14.921, 0.203, 1.213, 0x464443);
  p.box(center, 32.696, 0.132, 10.81, 1.143, 0.269, stone);
  p.box(center, 32.578, 0.137, 11.076, 0.16, 0.414, shadow);
  if (f.fine) garland(p, center, 33.544, 0.279, 10.185, 4);
  for (const dir of [-1, 1]) {
    const u = center + dir * 7.234;
    p.box(u + 0.972 * dir, 34.382, 0.028, 2.27, 0.612, 0.409, stone);
    p.form(
      [
        [u, 34.88],
        [u, 35.565],
        [u + 0.562 * dir, 35.464],
        [u + 1.528 * dir, 34.908],
      ],
      0.237,
      stone,
    );
    if (f.fine) {
      disk(p, u + dir * 0.397, 35.069, 0.254, 0.311, cream, 14);
      disk(p, u + dir * 0.397, 35.069, 0.258, 0.167, shadow, 12);
    }
    // The lower belt returns into the stair surround.
    const j = center + dir * 1.765;
    const w = dir < 0 ? j : f.w - j;
    p.box(j + (dir * w) / 2, 13.115, 0.093, w, 0.869, 0.284, stone);
    p.box(j + (dir * w) / 2, 13.83, 0.156, w, 0.178, 0.412, cream);
    p.box(j, 11.012, 0.188, 0.448, 5.157, 0.422, stone);
    const curve = arc(0, 0, 1.569, 1.736, 8, Math.PI, 1.5 * Math.PI);
    for (let i = 1; i < curve.length; i++) {
      const [a, b] = curve[i - 1],
        [c, d] = curve[i];
      const edge = (x) => j + (x + 1.715) * dir;
      p.form(
        [
          [edge(a), 10.923],
          [edge(c), 10.923],
          [edge(c), 13.021 + d],
          [edge(a), 13.021 + b],
        ],
        0.32,
        stone,
      );
    }
    p.box(center + dir * 3.714, 0.03, 0.215, 0.981, 10.248, 0.53, stone);
    p.box(center + dir * 3.709, 0.119, 0.305, 1.035, 0.539, 0.612, shadow);
  }
  p.box(center, 15.941, 0.172, 3.981, 0.43, 0.457, cream);
  p.box(center, 7.465, 0.201, 8.401, 3.218, 0.453, stone);
  p.box(center, 10.392, 0.284, 8.638, 0.39, 0.645, shadow);
  p.box(center, 10.739, 0.371, 8.896, 0.304, 0.898, cream);
  if (!f.fine) return;
  for (const dir of [-1, 1]) {
    p.box(center + dir * 3.418, 8.873, 0.447, 0.432, 1.447, 0.159, cream);
    p.box(center + dir * 2.78, 8.785, 0.453, 0.143, 1.518, 0.141, shadow);
  }
  p.box(center, 8.686, 0.449, 6.747, 0.118, 0.079, shadow);
  garland(p, center, 9.979, 0.443, 4.954, 2);
  disk(p, center, 9.359, 0.514, 0.419, shadow, 12);
  disk(p, center, 9.385, 0.535, 0.314, cream, 12);
}

// The shop transom continues over each recess on the street plane.
// Under it, both ends of the display turn toward a single door.
function shop(f, p, x, a, b, span, depth, seed) {
  const l = x - span / 2,
    r = x + span / 2,
    top = 8.311,
    base = ground(f, x, 0.16);
  const exterior = (pen, left, right, s) => {
    const u = (left + right) / 2,
      width = right - left;
    pen.box(u, base - 0.382, 0.073, width, 1.719, 0.213, ink);
    light(f, pen, u, base + 1.321, width - 0.168, top - base - 1.476, {
      z: 0.212,
      frame: ink,
      kind: 6,
      seed: s,
    });
    pen.box(u, base + 1.169, 0.205, width + 0.048, 0.111, 0.273, brass);
  };
  exterior(p, a, l, seed);
  exterior(p, r, b, seed + 0.055);
  light(f, p, (a + b) / 2, top + 0.104, b - a - 0.151, 1.949, {
    z: 0.219,
    cols: 4,
    bar: 0.171,
    frame: ink,
    kind: 4,
    seed,
  });
  p.box((a + b) / 2, top - 0.097, 0.242, b - a + 0.143, 0.28, 0.253, ink);
  p.box(x, top - 0.141, -depth * 0.48, span + 0.27, 0.292, depth + 0.417, ink);
  const y = ground(f, x, -depth + 0.296);
  p.box(x, y - 0.216, -depth * 0.475, span + 0.19, 0.285, depth + 0.684, stone);
  for (const edge of [l, r]) {
    const left = edge === l;
    // The opening narrows toward the door. Use the length of the pane
    // between the street jamb and the rear frame on each splayed return.
    const run = (span - 3.73) / 2;
    const angle = Math.atan2(depth, run);
    const q = left ? pivot(p, l, 0, angle) : pivot(p, r - run, -depth, -angle);
    exterior(q, 0, Math.hypot(depth, run), seed + 0.098);
    p.box(edge, base - 0.197, 0.166, 0.179, top - base + 0.313, 0.21, ink);
    if (f.fine) p.box(edge, base + 1.238, 0.267, 0.059, top - base - 1.132, 0.052, brass);
  }
  const back = pivot(p, x - span / 2, -depth, 0);
  back.box(span / 2, y - 0.131, 0.031, span + 0.12, top - y + 0.17, 0.116, ink);
  door(f, back, span / 2, 3.093, 6.778, ink, 0.157, y);
  if (top - y > 7.702) light(f, back, span / 2, y + 7.144, 2.957, top - y - 7.215, { kind: 4, frame: ink });
}

function planter(f, p, x) {
  const d = 1.628,
    y = ground(f, x, d);
  p.box(x, y - 0.158, d, 1.838, 2.028, 1.838, 0x888b8c);
  p.box(x, y + 1.747, d, 1.955, 0.173, 1.955, 0xabadac);
  p.box(x, y + 1.919, d, 1.722, 0.045, 1.722, 0x302823);
  p.column(x, y + 1.92, d, 0.249, 1.241, 0x5d4433);
  const count = f.fine ? 10 : 6;
  const tip = [x, y + 4.983, d];
  for (let i = 0; i < (f.fine ? 4 : 1); i++) {
    const radius = 1.117 - i * 0.202,
      h = y + 2.103 + i * 0.546;
    const point = (j, offset, r, lift) => {
      const a = (j * 2 * Math.PI) / count + offset + x + i;
      const size = r * (1 + 0.104 * Math.sin(3 * a));
      return [x + size * Math.cos(a), h + lift + 0.083 * Math.sin(a * 4), d + size * Math.sin(a)];
    };
    for (let j = 0; j < count; j++) {
      const a = point(j, 0, radius, 0),
        b = point(j + 1, 0, radius, 0);
      const tone = [0x3f5030, 0x556638, 0x405729, 0x4a6136][(j + i) % 4];
      if (!f.fine || i === 3) p.form([a, b, tip], 0, tone, "plan");
      else
        p.form(
          [a, b, point(j + 1, 0, radius - 0.402, 0.93), point(j, 0, radius - 0.402, 0.93)],
          0,
          tone,
          "plan",
        );
      if (f.fine && (i + j) % 3) p.column(a[0], a[1] + 0.085, a[2], 0.087, 0.091, 0xffde92);
    }
  }
}

function front(f, p) {
  f.tone = gray;
  f.recess = arcade(f, 8.311, [
    [-Infinity, 5.164, 0],
    [5.164, 9.91, 3.649],
    [9.91, 14.989, 0],
    [14.989, 21.385, 1.241, 7.493],
    [21.385, 26.721, 0],
    [26.721, 30.919, 3.293],
    [30.919, Infinity, 0],
  ]);
  const s = { frame: ink, rows: 4, bar: 0.077 };
  for (const x of [7.519, 28.837]) {
    for (const y of [14.142, 24.311]) {
      light(f, p, x, y, 7.943, 5.348, { ...s, cols: 6, kind: 1, sill: y > 20 ? stone : null });
      for (const dir of [-1, 1]) p.box(x + dir * 1.324, y - 0.029, 0.265, 0.227, 5.447, 0.159, ink);
    }
  }
  light(f, p, center, 24.311, 2.989, 5.348, { ...s, cols: 2, sill: stone });
  light(f, p, center, 11.139, 2.994, 4.673, { frame: ink, kind: 5 });
  stonework(f, p);
  shop(f, p, 7.537, 1.756, 13.561, 4.746, 3.649, 0.064);
  shop(f, p, 28.82, 22.683, 34.312, 4.198, 3.293, 0.129);
  const y = ground(f, center, -0.931);
  p.box(center, y - 0.256, -0.356, 6.543, 0.338, 1.994, shadow);
  p.box(center, 7.325, -0.398, 6.537, 0.263, 1.949, ink);
  for (const x of [14.989, 21.385]) p.box(x, y - 0.122, -0.448, 0.153, 7.666 - y, 1.747, ink);
  const back = pivot(p, 0, -1.241, 0);
  back.box(center, y - 0.153, 0.046, 6.341, 7.511 - y, 0.167, ink);
  // The central door is paneled wood. Only the two narrow sidelights shine.
  back.box(center, y + 0.105, 0.235, 3.22, 6.619, 0.234, 0x302925);
  if (f.fine) {
    for (const side of [-1, 1]) {
      for (const [bottom, h] of [
        [0.49, 1.621],
        [2.834, 3.478],
      ]) {
        back.box(center + side * 0.693, y + bottom, 0.358, 1.238, h, 0.095, ink);
        back.box(center + side * 0.693, y + bottom + 0.109, 0.417, 1.026, h - 0.218, 0.056, 0x392e29);
      }
    }
    back.box(center + 1.339, y + 2.538, 0.432, 0.118, 1.061, 0.179, brass);
    back.box(center, y + 2.4, 0.388, 0.876, 0.126, 0.067, brass);
  }
  for (const dir of [-1, 1])
    light(f, back, center + dir * 2.357, y + 0.651, 1.147, 5.846, { frame: ink, kind: 5, z: 0.232, rows: 3 });
  if (f.dist > 208) return;
  for (const x of [12.977, 23.567]) planter(f, p, x);
  const wine = 0x7d2832;
  p.box(1.856, 14.993, 2.313, 0.157, 0.16, 4.838, ink);
  p.box(1.856, 11.293, 2.474, 0.197, 3.337, 3.951, wine);
  for (const dir of [-1, 1]) {
    const q = pivot(p, 1.856, 2.474, (dir * Math.PI) / 2);
    for (const u of [-1.387, 1.387]) q.box(u, 14.518, 0, 0.142, 0.543, 0.132, ink);
    disk(q, 0, 12.967, 0.126, 0.723, brass, 16);
    disk(q, 0, 12.978, 0.148, 0.514, wine, 12);
    letters(f, q, 0, 13.849, 0.156, 3.676, 0.548, "EUROPEAN COUNTRY", cream);
    letters(f, q, 0, 11.501, 0.155, 3.347, 0.599, "ANTIQUES", cream);
  }
}

// Facing the narrow driveway, the gray brick returns just past the
// upper sash. The red side has a low section under the open lightwell.
function side(f, p) {
  f.recess = (face) => {
    // Keep the same brick material and texture scale on both sections.
    const wall = face[2].district;
    const paint = wall && { ...wall, color: wall.color.clone().setHex(gray) };
    return wallSections(f, [
      [-Infinity, 7.476, -Infinity, Infinity, 0, paint],
      [7.476, Infinity, -Infinity, Infinity, 0],
    ])(face);
  };
  for (const [y, w, d, h] of [
    [13.079, 7.48, 0.298, 0.885],
    [30.751, 7.48, 0.354, 0.855],
    [31.567, 7.48, 0.657, 0.519],
  ])
    p.box(w / 2, y, d * 0.472, w, h, d, stone);
  light(f, p, 4.044, 24.311, 3.836, 5.347, { rows: 4, cols: 2, frame: ink, bar: 0.116, sill: stone });
  light(f, p, 4.059, 3.073, 3.831, 7.212, { rows: 5, cols: 2, kind: 5, bar: 0.117, frame: ink, sill: stone });
  for (const x of [14.288, 21.463])
    light(f, p, x, 4.788, 5.276, 5.477, { kind: 5, cols: 3, rows: 4, frame: ink });
}

function roof(f, p) {
  if (!f.roof || f.dist > 264) return;
  // On the two outer walls of the rear wing, well clear of the existing
  // square survey item, set the new stacks on the local City roof.
  for (const [x, d, rise] of [
    [2.766, -57.923, 5.296],
    [35.287, -58.536, 5.834],
  ]) {
    if (!coversRoof(f, x, d, 1.859, 2.046)) continue;
    p.box(x, f.h - 0.128, d, 1.651, rise, 1.881, 0x97503b);
    p.box(x, f.h + rise - 0.174, d, 1.859, 0.229, 2.046, stone);
    p.box(x, f.h + rise + 0.044, d, 0.955, 0.053, 1.094, ink);
  }
  if (coversRoof(f, 2.805, -18.837, 1.553, 1.553)) {
    p.column(2.805, f.h - 0.07, -18.837, 0.977, 4.097, 0x86898a);
    p.column(2.805, f.h + 3.998, -18.837, 1.553, 0.178, stone);
  }
}

function exterior(f, p) {
  if (f.front) {
    front(f, p);
    roof(f, p);
  } else if (!f.base && facing(f, 220.43, 0.044)) side(f, p);
  else if (f.base || f.w < 6 || facing(f, 221.86, 0.047)) return true;
  else return false;
  return true;
}
