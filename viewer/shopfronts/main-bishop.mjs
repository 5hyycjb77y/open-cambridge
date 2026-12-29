// The Bright and Wentworth buildings share City solid 639-2. Two floors
// face Main at 853. Three turn the corner at Bishop Allen Drive.
import { signature } from "../homes/roof-levels.mjs";
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { disk } from "../district-stonework.mjs";
import { finishes } from "../district-wall.mjs";
import { wallSections } from "./arcade.mjs";
import { clipRect } from "./clip.mjs";
import { facing, light, letters } from "./joinery.mjs";

export const mainBishop = {
  14155: {
    bearing: 185.84,
    frontWidth: 41.98,
    minW: 2.45,
    minH: 5,
    upper: true,
    kind: "brick",
    tone: 0xb26e51,
    roof: 0x474749,
    floors: 2,
    seams: true,
    requiresTerrain: true,
    // Fit both roof edges at one datum and keep the five original
    // surveyed fan footprints with the heights of the 2021 returns.
    surveyBase: 4.701,
    fanTops: { 4464: 40.08, 4465: 30.49, 4466: 40.18, 4467: 27.7, 4468: 31.62 },
    displayShape: openFronts,
    paint: exterior,
    exteriorNote:
      "The City lists 853 Main and two Bishop Allen doors on this building. The restaurant entrance and upper sashes follow a September 2025 photograph. The curved corner uses an older undated view. The 2021 scan supplies roof and fan heights. Recess depths and side openings are estimates.",
  },
};

// The three awnings over the old entrance reach the ground in the
// 2010 mesh. The projection around the three-story end is a glazed
// room. Keep that footprint and the break between the two wings.
function openFronts(shape) {
  if (signature(shape) !== 2247255466) return shape;
  const vertices = shape.vertices.slice(),
    index = [];
  const keep = (i) => i <= 26 || i === 30 || i === 31 || (i >= 41 && i <= 61) || (i >= 70 && i <= 81);
  for (let i = 0; i < shape.index.length; i += 3) {
    const t = shape.index.subarray(i, i + 3);
    if (t.every(keep)) index.push(...t);
  }
  index.push(25, 31, 30, 25, 30, 26, 22, 31, 25, 22, 24, 31);
  // The eave band in the scan is 11.5–11.9 ft above our local datum.
  const base = vertices[26 * 3 + 2] - 27.2224;
  for (const i of [0, 1, 70, 72, 75, 79, 80]) vertices[i * 3 + 2] = base + 11.55;
  for (const i of [2, 47, 50, 52, 54, 57, 59, 61]) vertices[i * 3 + 2] = base + 13.23;
  return { ...shape, vertices, index: new Uint32Array(index) };
}

const stone = 0xe0d1b8,
  clay = 0xa66552,
  sand = 0xe0be8e,
  ivory = 0xedece6,
  coal = 0x29292a;
const sill = 0xc4b8a5,
  russet = 0x904734,
  fascia = 0x504f4e,
  powder = 0xf7f4ed,
  bronze = 0x70604d;

// Retain the upper brick surface down to the fascia. The painted base
// and the two walls of the entrance share one pebbled plaster finish.
function paintedBase(f, head, opening) {
  f.recess = (face) => {
    const finish = face[2].district;
    const paint = finish && {
      ...finish,
      color: finish.color.clone().setHex(ivory),
      uv: finish.uv.map(([, offset]) => [finishes.indexOf("stucco"), offset]),
    };
    const runs = opening
      ? [
          [-Infinity, 29, -Infinity, 12.21, 0, paint],
          [29, 34.03, -Infinity, 12.21, 4.31, paint],
          [34.03, Infinity, -Infinity, 12.21, 0, paint],
          [-Infinity, Infinity, 12.21, head, 0, paint],
        ]
      : [[-Infinity, Infinity, -Infinity, head, 0, paint]];
    return wallSections(f, [...runs, [-Infinity, Infinity, head, Infinity, 0]])(face);
  };
}

function sash(f, p, x, y, w, h, surround) {
  const b = y - f.base,
    blocks = surround === "stone",
    tower = surround === "brick",
    pigment = blocks ? ivory : 0xebe1cf;
  light(f, p, x, b, w, h, { frame: pigment, rows: 2, bar: 0.144, kind: 0, z: 0.205 });
  for (const side of [-1, 1]) {
    p.box(x + side * (w / 2 + 0.133), b - 0.128, 0.098, 0.218, h + 0.28, 0.305, pigment);
    if (blocks) {
      p.box(x + side * (w / 2 + 0.39), b - 0.22, 0.073, 0.293, h + 0.43, 0.18, stone);
      if (f.fine)
        for (const t of [0, 0.46, 0.87])
          p.box(x + side * (w / 2 + 0.61), b - 0.18 + t * h, 0.116, 0.298, 0.918, 0.224, stone);
    }
  }
  p.box(x, b - 0.435, 0.159, w + (blocks ? 1.64 : 0.87), 0.322, 0.527, tower ? 0xab8f76 : sill);
  if (tower) {
    // The pale wing has a splayed brick lintel, with a row of narrow
    // upright bricks fanning out above the timber head.
    const a = w / 2 + 0.204,
      t = Math.min(w / 2 + 0.463, x - 0.046, f.w - x - 0.046);
    const n = f.fine ? 11 : 1;
    for (let j = 0; j < n; j++) {
      const l = (2 * j) / n - 1,
        r = (2 * (j + 1)) / n - 1;
      p.form(
        [
          [x + l * a, b + h + 0.12, 0.19],
          [x + r * a, b + h + 0.12, 0.19],
          [x + r * t, b + h + 0.92, 0.19],
          [x + l * t, b + h + 0.92, 0.19],
        ],
        0,
        j % 2 ? 0xb78261 : 0xb47a57,
        "wall",
      );
    }
  } else
    p.box(
      x,
      b + h + 0.184,
      0.099,
      w + (blocks ? 1.37 : 0.71),
      blocks ? 0.682 : 0.52,
      0.36,
      blocks ? 0xb89e88 : stone,
    );
  if (f.fine) {
    p.box(x, b - 0.054, 0.212, w + 0.432, 0.114, 0.24, pigment);
    p.box(x, b + h + 0.053, 0.213, w + 0.468, 0.137, 0.219, pigment);
    // The close view across the joint shows six lights per sash on
    // the red building and eight on the narrower corner panels.
    const cols = tower ? 4 : 3;
    for (let i = 1; i < cols; i++) p.box(x + w * (i / cols - 0.5), b, 0.253, 0.045, h, 0.074, pigment);
    for (const t of [1, 3]) p.box(x, b + (t * h) / 4, 0.251, w, 0.043, 0.066, pigment);
  }
}

function patternedFrieze(f, p) {
  for (const [y, h, d, c] of [
    [23.44, 0.16, 0.26, stone],
    [23.61, 0.235, 0.37, russet],
    [24.02, 0.25, 0.27, clay],
    [25.25, 0.327, 0.315, russet],
    [25.91, 0.18, 0.48, bronze],
    [26.05, 0.24, 0.68, russet],
    [26.29, 0.27, 0.88, 0x884535],
    [26.56, 0.45, 0.97, 0xaa5844],
    [27.01, 0.226, 1.15, 0xbc6b54],
  ])
    p.box(f.w / 2, y, d * 0.47, f.w + 0.037, h, d, c);
  const n = 31;
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * f.w) / n;
    p.box(x, 24.27, 0.106, 0.57, 0.71, 0.23, i % 2 ? stone : sand);
    if (f.fine) p.box(x, 24.5, 0.223, 0.92, 0.255, 0.079, stone);
  }
  for (let i = 0; i < 41; i++) p.box(((i + 0.5) * f.w) / 41, 25.57, 0.19, 0.49, 0.461, 0.518, 0x8a4938);
  for (const [x, w, y, h] of [
    [3.62, 2.31, 16.83, 5.34],
    [10.72, 2.39, 16.86, 5.23],
    [18.42, 2.31, 16.9, 5.14],
    [24.48, 2.28, 16.94, 5.08],
    [31.72, 2.22, 16.97, 5.02],
    [37.53, 2.19, 17.06, 5.05],
  ])
    sash(f, p, x, y, w, h, "stone");
}

// Separate white troughs hang below the four panes. Preserve the gap over
// the pavement, the brackets and the alternating light and dark plantings.
function windowBox(f, p, x, w, seed) {
  p.box(x, 4.05, 0.68, w, 1.89, 1.31, ivory);
  p.box(x, 5.96, 0.71, w - 0.1, 0.091, 1.24, 0x454127);
  for (const y of [4.03, 5.87]) p.box(x, y, 0.725, w + 0.137, 0.142, 1.477, powder);
  for (const u of [-1, 1]) p.box(x + u * w * 0.32, 3.83, 0.624, 0.183, 0.294, 1.326, ivory);
  if (f.fine) {
    for (const u of [-1, 1]) p.box(x + u * (w / 2 - 0.11), 4.1, 1.364, 0.192, 1.87, 0.093, powder);
    for (let i = 1; i <= 2; i++) p.box(x, 4.06 + i * 0.609, 1.365, w, 0.079, 0.123, 0xd7d5cb);
  }
  const count = f.fine ? 14 : 7;
  for (let i = 0; i < count; i++) {
    const t = seed + i * 7.51;
    const u = x + w * ((i + 0.5) / count - 0.5),
      h = 0.537 + 0.16 * Math.cos(t * 2.59);
    const spread = (w / count) * 0.84,
      d = 0.88 + 0.133 * Math.sin(t);
    const tip = [u + 0.13 * Math.sin(3 * t), 5.91 + h, d];
    const root = (j) => {
      const a = (j * Math.PI) / 3 + t;
      return [u + spread * Math.sin(a), 5.93 + 0.057 * Math.sin(t + j * 4), d + 0.496 * Math.cos(a)];
    };
    for (let j = 0; j < 6; j++) {
      const a = root(j),
        b = root(j + 1);
      const tone = [0x53733b, 0x7b8d45, 0x69773e, 0x425629][(i + seed + j) % 4];
      p.form([a, b, tip], 0, tone, "plan");
      if (f.fine && a[2] > d) {
        const turn = 0.27 * Math.sin(t + j);
        p.form(
          [
            [u - 0.104, 6.09, d],
            [u + 0.136, 6.09, d],
            [a[0] + turn, 6.42 + h * 0.45, a[2] + 0.125],
          ],
          0,
          tone,
        );
      }
    }
    if (f.fine && (i + seed) % 3) {
      disk(p, tip[0], tip[1], tip[2] + 0.043, 0.106, (i + seed) % 2 ? 0xdd9eb9 : 0xe5cc8a, 6);
      disk(p, tip[0] + 0.09, tip[1] - 0.07, tip[2] + 0.151, 0.078, 0xf9efdc, 5);
    }
  }
}

function display(f, p, l, r, y, n, z = 0.239) {
  const x = (l + r) / 2,
    w = r - l;
  light(f, p, x, y, w, 10.37 - y, { kind: 6, z, frame: coal, cols: n, bar: 0.164, seed: 0.573 });
  light(f, p, x, 10.59, w, 1.37, { kind: 2, z, frame: coal, cols: n, bar: 0.164, seed: 0.573 });
  p.box(x, 10.37, z - 0.046, w + 0.12, 0.221, 0.236, coal);
  p.box(x, 9.83, z + 0.031, w, 0.505, 0.109, 0xdad3c2);
  if (f.fine) p.box(x, 9.79, z + 0.127, w, 0.086, 0.097, bronze);
}

function entry(f, p) {
  const l = 29,
    r = 34.03,
    back = 32.63,
    depth = 4.31;
  const floor = Math.max(ground(f, l, 0), ground(f, r, 0)) + 0.045;
  const end = pivot(p, 0, -depth, 0);
  p.box((l + r) / 2, 12.18, -depth / 2, r - l, 0.153, depth + 0.32, ivory);
  p.box(l, 2.14, -depth / 2, 0.138, 10.13, depth + 0.23, ivory);
  end.box(31.52, 2.22, 0.059, r - l, 10, 0.158, coal);
  // The dark kick plate comes well above the toe rail. Anchor the
  // leaf to the laid brick and shorten the glass at the bottom only.
  const x = (l + back) / 2;
  end.box(x, floor + 0.09, 0.23, 3.27, 7.24, 0.24, coal);
  end.box(x, floor - 0.07, 0.45, 3.38, 0.192, 0.671, coal);
  end.glass(x, floor + 0.635, 0.371, 2.92, 6.392, 3, 0.83);
  end.box(x, floor + 0.218, 0.367, 2.95, 0.333, 0.075, 0x3e3f41);
  if (f.fine) {
    end.box(x + 1.22, floor + 2.62, 0.529, 0.079, 2.04, 0.11, bronze);
    for (const y of [2.7, 4.53]) end.box(x + 1.22, floor + y, 0.423, 0.092, 0.13, 0.239, bronze);
  }
  light(f, end, (l + back) / 2, 10.43, 3.2, 1.57, { z: 0.258, kind: 2, frame: coal });
  // The right jamb is splayed. Tie the glass return to both ends of the
  // angled sill. The planter row stops on the other side of the recess.
  const run = Math.hypot(depth, r - back);
  const side = pivot(p, back, -depth, -Math.atan2(depth, r - back));
  side.box(run / 2, 1.93, -0.068, run + 0.06, 4.88, 0.208, ivory);
  side.box(run / 2, 6.664, 0.025, run + 0.17, 0.25, 0.409, ivory);
  display(f, side, 0.08, run - 0.07, 6.95, 1, 0.096);
  side.box(3.23, 4.92, 0.184, 0.641, 1.13, 0.51, coal);
  side.box(3.23, 6.06, 0.209, 0.763, 0.098, 0.619, 0x252523);
  const path = [
    [l - 0.07, floor, 0.146],
    [r + 0.08, floor, 0.146],
    [back + 0.1, floor, -depth],
    [l - 0.07, floor, -depth],
  ];
  p.form(path, 0, 0x8b6151, "plan");
  p.box((l + r) / 2, floor - 0.51, 0, r - l, 0.501, 0.337, 0x986451);
  if (f.fine) {
    // Broken-joint brick paving clipped to the sloping jamb.
    for (let j = 0; j < 9; j++) {
      const d = (depth * j) / 9,
        D = (depth * (j + 1)) / 9;
      const right = r - ((r - back) * D) / depth;
      for (let i = l - 0.38 * (j % 2); i < right; i += 0.784) {
        const a = Math.max(l, i),
          b = Math.min(right, i + 0.745);
        if (b - a > 0.05)
          p.box(
            (a + b) / 2,
            floor - 0.024,
            -(D + d) / 2,
            b - a,
            0.054,
            D - d - 0.037,
            [0xa2614d, 0x875341, 0x985d45][(Math.round((i - l) * 3) + j + 3) % 3],
          );
      }
    }
    p.box(l - 0.32, 6.81, 0.194, 0.279, 0.361, 0.215, coal);
    p.box(r - 0.24, 12.04, 0.53, 0.253, 0.294, 0.318, 0xb2b1ae);
    p.box(39.77, 12.01, 0.367, 0.23, 0.187, 0.55, 0x943833);
    p.box(39.78, 6.01, 0.266, 0.47, 0.53, 0.55, 0x9e3d39);
    letters(f, p, 37.56, 7.029, 0.347, 1.057, 0.47, "853", 0xc49b72);
  }
}

function restaurant(f, p) {
  paintedBase(f, 15.74, true);
  patternedFrieze(f, p);
  const x = f.w / 2;
  p.box(x, 12.83, 0.096, f.w, 2.86, 0.29, fascia);
  p.box(x, 15.64, 0.217, f.w, 0.186, 0.54, coal);
  p.box(x, 12.12, 0.192, f.w, 0.732, 0.5, ivory);
  p.box(x, 12.03, 0.32, f.w, 0.112, 0.731, powder);
  for (const u of [1.35, 14.84, 28.44, 41.36]) {
    p.box(u, 2.13, 0.095, 1.096, 10.492, 0.261, ivory);
    p.box(u, 12.49, 0.228, 1.233, 0.314, 0.544, ivory);
    p.box(u, 12.77, 0.292, 1.561, 0.149, 0.714, powder);
    p.box(u, 8.739, 0.316, 0.365, 2.968, 0.294, coal);
    p.box(u, 8.86, 0.457, 0.178, 2.731, 0.151, 0xffedd2);
    if (f.fine) {
      p.box(u, 8.54, 0.325, 0.243, 0.302, 0.38, bronze);
      p.box(u, 11.69, 0.32, 0.285, 0.123, 0.381, bronze);
    }
  }
  for (const [l, r] of [
    [2.08, 14.07],
    [15.62, 27.72],
  ]) {
    display(f, p, l, r, 6.25, 2);
    const dx = (r - l) / 4;
    windowBox(f, p, l + dx, dx * 2 - 0.244, l < 10 ? 0 : 2);
    windowBox(f, p, r - dx, dx * 2 - 0.258, l < 10 ? 1 : 3);
  }
  display(f, p, 34.07, 40.68, 6.95, 1);
  p.box(37.39, 6.676, 0.173, 6.897, 0.241, 0.554, ivory);
  p.box(35.17, 13.31, 0.269, 11.68, 1.82, 0.225, 0x464142);
  letters(f, p, 35.17, 13.49, 0.434, 10.99, 1.437, "F A L L O W   K I N", powder);
  entry(f, p);
  // Sidewalk polygons still follow the three long-gone awnings.
  for (const [a, b, d, D] of [
    [2.12, 14.18, 2.85, 2.82],
    [15.78, 27.84, 2.76, 2.73],
    [29.35, 41.41, 2.78, 2.75],
  ])
    p.apron(
      [
        [a - 0.04, -0.12],
        [b - 0.02, -0.12],
        [b, D],
        [a, d],
      ],
      0xe2dfd8,
    );
}

// The two outlines at the sloping transom have different radii. Identify
// the matching vertices at the sill and the lintel. The last narrow
// triangle is the opaque return against Bishop Allen Drive.
const runs = [5, 2, 1, 1, 1, 2];
const outline = [
  [
    [55.44, 2.74],
    [55.39, 0.15],
  ],
  [
    [75.38, 2.75],
    [76.95, 0.16],
  ],
  [
    [81.68, 0.25],
    [79.64, -0.91],
  ],
  [
    [84.34, -2.48],
    [81.56, -2.88],
  ],
  [
    [85.61, -5.2],
    [82.84, -6.26],
  ],
  [
    [84.82, -9.62],
    [82.27, -9.5],
  ],
  [
    [81.47, -15.35],
    [80.31, -12.84],
  ],
];

function inclined(f, p) {
  for (const face of f.roof ?? []) {
    if (!face.every(([, , h]) => h >= 11.54 && h <= 13.24)) continue;
    const t = face.map(([x, y, h]) => [
      (x - f.X) * f.u + (y - f.Y) * f.v,
      h + 0.075,
      (x - f.X) * f.v - (y - f.Y) * f.u,
    ]);
    p.form(t, 0, coal, "plan");
    const keys = t.map(([x, h, d]) => {
      const high = +(h > 12.4);
      const i = outline.findIndex((pair) => Math.hypot(pair[high][0] - x, pair[high][1] - d) < 0.024);
      return [i, high];
    });
    const i = Math.min(...keys.map(([j]) => j));
    if (i < 0 || i >= runs.length) continue;
    // One light often crosses the diagonal of the survey face. Clip
    // each half in panel coordinates and lift it on its own triangle.
    const uv = keys.map(([j, v]) => [j - i, v]);
    const [[a, b], [c, d], [e, g]] = uv;
    const det = (c - a) * (g - b) - (d - b) * (e - a);
    if (Math.abs(det) !== 1) continue;
    const at = ([u, v]) => {
      const r = ((u - a) * (g - b) - (v - b) * (e - a)) / det,
        s = ((c - a) * (v - b) - (d - b) * (u - a)) / det;
      return t[0].map((q, k) => q + r * (t[1][k] - q) + s * (t[2][k] - q) + (k === 1 ? 0.062 : 0));
    };
    const n = runs[i];
    for (let j = 0; j < n; j++) {
      const pane = clipRect(uv, (j + 0.043) / n, (j + 0.957) / n, 0.085, 0.904);
      if (pane.length) p.form(pane.map(at), 0, (i + j) % 2 ? 0x70858c : 0x778b92, "plan");
    }
  }
}

const bayAngles = [185.86, 164.17, 140.11, 120.79, 85.76, 65.51];
function bay(f, p, i) {
  f.tone = ivory;
  f.kind = "stucco";
  const x = f.w / 2;
  for (const [y, h, z, w, c] of [
    [5.26, 0.22, 0.152, 0.16, stone],
    [5.5, 0.176, 0.236, 0.236, coal],
    [11.25, 0.32, 0.17, 0.27, coal],
  ])
    p.box(x, y, z / 2, f.w + w, h, z + 0.12, c);
  light(f, p, x, 5.68, f.w - 0.33, 5.55, {
    kind: 6,
    seed: 0.566,
    cols: runs[i],
    frame: coal,
    z: 0.209,
    bar: 0.206,
  });
  for (let j = 0; j <= runs[i]; j++) {
    const u = 0.101 + ((f.w - 0.202) * j) / runs[i];
    p.box(u, 5.56, 0.134, 0.184, 5.91, 0.387, coal);
  }
  if (f.fine) {
    p.box(x, 10.62, 0.26, f.w - 0.42, 0.487, 0.081, 0xd6cdb7);
    p.box(x, 10.53, 0.32, f.w - 0.403, 0.1, 0.12, bronze);
  }
}

// Narrow brick panels frame the two tiers of sashes. Keep the sill and
// cornice levels continuous across the short faces above the dining room.
function highWall(f, p, centers, curve = false) {
  f.tone = sand;
  const x = f.w / 2,
    b = f.base;
  for (const [y, h, d, c] of [
    [15.49, 0.21, 0.41, bronze],
    [15.7, 0.316, 0.56, russet],
    [25.59, 0.21, 0.26, 0xc69369],
    [34.59, 0.347, 0.412, clay],
    [34.94, 0.468, 0.585, 0xc59462],
    [35.63, 0.209, 0.79, russet],
    [35.83, 0.591, 1.09, 0x704334],
    [36.42, 0.357, 1.18, 0x875441],
  ])
    p.box(x, y - b, d * 0.43, f.w + (curve ? 0.51 * d : 0.089), h, d, c);
  if (f.fine) {
    const n = Math.max(2, Math.floor(f.w / 1.24));
    for (let i = 0; i < n; i++) p.box(((i + 0.5) * f.w) / n, 35.31 - b, 0.344, 0.391, 0.365, 0.574, clay);
  }
  for (const [u, w] of centers) {
    const width = Math.min(w + 0.91, f.w - 0.085);
    p.box(u, 16.03 - b, 0.037, width, 18.59, 0.094, 0xcd996e);
    p.box(u, 23.016 - b, 0.098, width - 0.516, 2.14, 0.122, 0xe0b586);
    if (f.fine) {
      for (const y of [22.96, 25.09]) p.box(u, y - b, 0.154, width - 0.373, 0.106, 0.178, clay);
    }
    sash(f, p, u, 17.13, w, 5.2, "brick");
    sash(f, p, u, 26.77, w, 5.229, "brick");
  }
}

function courtSign(f, p) {
  highWall(f, p, [
    [4.21, 2.13],
    [10.86, 2.32],
  ]);
  paintedBase(f, 15.62);
  const x = 4.67;
  p.box(f.w / 2, 12.82, 0.101, f.w + 0.05, 2.82, 0.312, fascia);
  p.box(f.w / 2, 15.52, 0.21, f.w + 0.11, 0.231, 0.48, coal);
  // A shallow, planted sign panel immediately right of the window return.
  p.box(x, 5.39, 0.19, 4.36, 6.98, 0.511, coal);
  p.box(x, 5.54, 0.44, 4.093, 6.69, 0.162, 0x304527);
  if (f.fine) {
    for (let i = 0; i < 48; i++) {
      const u = x - 1.86 + (i % 6) * 0.621 + 0.097 * Math.sin(7 * i);
      const y = 5.82 + Math.floor(i / 6) * 0.782;
      disk(p, u, y, 0.532, 0.216 + 0.11 * Math.cos(i), i % 3 ? 0x384f2a : 0x465c36, 6);
    }
    p.box(x + 2.16, 11.63, 0.44, 0.22, 0.51, 0.31, 0xd2d0c5);
  }
  letters(f, p, x, 7.13, 0.61, 2.19, 3.369, "fk", ivory);
}

// The two address points on Bishop Allen fall just beyond the wall.
// The 2021 scan also records short projections at the two approaches.
function bishopDoor(f, p, x, number, width, depth, height) {
  const y = ground(f, x);
  const doorWidth = 3.22;
  door(f, p, x, doorWidth, height - y - 0.57, coal, 0.29, y);
  for (const side of [-1, 1]) {
    const u = x + side * (doorWidth / 2 + 0.17);
    p.box(u, y - 0.21, 0.103, 0.303, height - y + 0.127, 0.31, stone);
    p.box(u, height - 0.95, 0.54, 0.171, 0.74, 1.24, bronze);
    if (f.fine) {
      p.box(u + side * 0.49, y + 3.58, 0.256, 0.417, 1.129, 0.41, coal);
      p.box(u + side * 0.49, y + 3.73, 0.382, 0.31, 0.769, 0.25, 0xefe6cf);
    }
  }
  p.box(x, height - 0.346, depth * 0.47, width, 0.32, depth + 0.08, 0x393837);
  p.box(x, height - 0.1, depth * 0.48, width + 0.28, 0.123, depth + 0.234, bronze);
  p.box(x, height + 0.36, 0.138, 1.41, 1.01, 0.302, coal);
  letters(f, p, x, height + 0.412, 0.339, 0.9, 0.809, number, ivory);
}

function drive(f, p, tall) {
  if (tall) {
    highWall(f, p, [
      [3.01, 2.61],
      [8.94, 2.65],
      [16.62, 2.69],
      [22.27, 2.49],
      [29.72, 2.69],
      [37.1, 2.66],
    ]);
    paintedBase(f, 15.55);
    p.box(f.w / 2, 12.91, 0.093, f.w, 2.62, 0.294, fascia);
    bishopDoor(f, p, 22.17, "4", 4.46, 2.24, 9.93);
    for (const [u, w, n] of [
      [4.63, 7.04, 2],
      [13.91, 7.74, 2],
      [30.86, 3.51, 1],
      [37.48, 3.59, 1],
    ])
      light(f, p, u, 5.83, w, 5.52, { frame: coal, cols: n, kind: 6, seed: 0.546, sill: stone, head: stone });
    for (const [u, y] of [
      [30.86, 11.08],
      [37.48, 14.42],
    ]) {
      p.box(u, y, 0.37, 2.83, 0.43, 0.876, 0x74736b);
      p.box(u, y + 0.42, 0.45, 3.11, 0.123, 1.115, 0xbeb7a5);
    }
  } else {
    for (const x of [5.62, 11.56, 17.67, 26.11, 32.04, 38.08, 44.17]) sash(f, p, x, 16.83, 2.32, 5.31);
    for (const [u, w] of [
      [7.03, 5.15],
      [16.39, 5.07],
      [30.13, 5.54],
    ]) {
      light(f, p, u, 6.42, w, 5.62, { frame: coal, kind: 2, cols: 2, sill, head: stone });
    }
    bishopDoor(f, p, 44.2, "8", 4.83, 2.06, 10.41);
    p.box(f.w / 2, 14.87, 0.117, f.w, 0.48, 0.42, stone);
    p.box(f.w / 2, 26.38, 0.133, f.w, 0.77, 0.489, russet);
    p.box(f.w / 2, 27.1, 0.238, f.w, 0.188, 0.72, bronze);
    // A short vent sits high on the wall, below the second-story windows.
    p.box(17.21, 13.68, 0.189, 4.52, 1.46, 1.18, 0x746f6a);
    if (f.fine) for (let i = 0; i < 5; i++) p.box(17.21, 13.83 + i * 0.248, 0.804, 4, 0.12, 0.127, 0x494947);
  }
}

function endWall(f, p) {
  p.box(f.w / 2, 26.28, 0.176, f.w, 0.69, 0.42, russet);
  p.box(f.w / 2, 26.95, 0.214, f.w, 0.308, 0.526, clay);
  for (const x of [3.73, 30.84, 59.86]) {
    p.box(x, 2.23, 0.109, 1.27, 24.14, 0.295, 0x9d5a42);
    p.box(x, 25.57, 0.154, 1.58, 0.69, 0.396, russet);
  }
  // Tall and narrow at the sidewalk. Keep the long party side plain.
  for (const x of [10.23, 18.83, 49.44]) sash(f, p, x, 17.2, 2.21, 4.87);
}

function exterior(f, p) {
  if (f.front && Math.abs(f.w - 41.98) < 0.01) {
    restaurant(f, p);
    inclined(f, p);
  } else if (f.base > 13.22 && f.base < 13.24) {
    if (facing(f, 185.86, 0.1))
      highWall(f, p, [
        [1.89, 2.29],
        [9.42, 2.52],
        [17.83, 2.53],
      ]);
    else highWall(f, p, facing(f, 140.12, 1) || facing(f, 85.75, 1) ? [[f.w / 2, f.w - 0.97]] : [], true);
  } else if (f.base === 0) {
    if (facing(f, 185.86, 0.1) && Math.abs(f.w - 13.41) < 0.01) courtSign(f, p);
    else if (facing(f, 38.09, 0.14)) drive(f, p, f.h > 30);
    else if (facing(f, 275.9, 0.09)) endWall(f, p);
    else if (facing(f, 334.24, 1)) {
      f.tone = ivory;
      light(f, p, f.w / 2, 5.68, f.w - 0.43, 5.55, { frame: coal, kind: 6, seed: 0.566 });
    } else {
      const i = bayAngles.findIndex((v) => facing(f, v, 0.12));
      if (i >= 0 && Math.abs(f.h - 11.55) < 0.01) bay(f, p, i);
    }
  }
  return true;
}
