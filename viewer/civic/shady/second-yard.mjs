// Two sides of school 510. Place the circuit in the 2026 orthophoto
// frame, relative to the original wall. Its former play sets moved
// between the elevation survey and the later, green-surfaced loop.
import { rod } from "./web.mjs";
import { pivot } from "../../neighborhood-joinery.mjs";
import { rail } from "../../district-stonework.mjs";

const sand = 0xbb9974,
  cream = 0xead9b8,
  teal = 0x1d6861,
  crossing = 0x64ac9e,
  lime = 0x9abd59,
  rope = 0x373537,
  iron = 0x4d4d49,
  wood = 0x996d4b,
  cedar = 0xb0825c;
const turn = Math.PI * 2;

function ring(x, z, r, n = 24) {
  return Array.from({ length: n }, (_, i) => [x + r * Math.cos((i * turn) / n), z + r * Math.sin((i * turn) / n)]);
}
function border(path, paint, w) {
  const edge = path.map(([x, z], i) => {
    const [l, b] = path[Math.max(0, i - 1)],
      [r, d] = path[Math.min(i + 1, path.length - 1)];
    const k = w / Math.hypot(d - b, r - l);
    return [x + k * (d - b), z - k * (r - l)];
  });
  paint([...path, ...edge.reverse()], cream, true, "inlay");
}
function circuit(paint) {
  paint(
    [
      [-92.3, 0.54],
      [57.88, 0.54],
      [65.91, 3.38],
      [69.37, 9.003],
      [68.111, 49.004],
      [65.3, 53.787],
      [-88.94, 53.43],
      [-92.516, 48.1],
    ],
    sand,
  );
  const north = [
    [-26.88, 5.49],
    [-22.476, 5.76],
    [-18.347, 6.894],
    [-15.569, 8.506],
    [-13.046, 10.722],
    [-11.756, 13.312],
    [-11.159, 16.074],
    [-11.34, 20.314],
    [-12.839, 25.604],
    [-15.334, 30.621],
    [-20.318, 35.406],
    [-26.776, 38.908],
    [-33.327, 41.283],
    [-45.151, 43.925],
    [-69.883, 47.067],
    [-81.669, 47.642],
    [-85.012, 46.568],
    [-86.43, 44.013],
    [-86.881, 10.327],
    [-86.13, 7.87],
    [-83.196, 5.66],
    [-76.13, 5.49],
    [-26.88, 5.49],
  ];
  const south = [
    [-28.469, 53.396],
    [-24.366, 45.438],
    [-12.76, 35.224],
    [-6.169, 26.292],
    [-0.531, 16.284],
    [2.863, 11.436],
    [6.523, 8.33],
    [10.824, 6.36],
    [15.143, 5.427],
    [57.486, 5.427],
    [60.622, 5.958],
  ];
  // The two halves meet on the narrow part of the loop, leaving the
  // wood-chip island and the mapped shed along its south edge clear.
  paint(
    [
      [-92.24, 0.567],
      [57.886, 0.567],
      [60.839, 1.998],
      ...south.slice().reverse(),
      [-89.623, 53.427],
      [-92.165, 49.031],
      [-92.24, 44.013],
      ...north.slice(0, 18).reverse(),
      ...north.slice(18, -1).reverse(),
      [-92.24, 10.327],
    ],
    teal,
    true,
  );
  paint([[-92.24, 10.327], north[18], north[17], [-92.24, 44.013]], teal, true);
  // A circular tree pit at the fork and the short, lighter panels.
  const stripe = (path, c) => paint(path, c, true, "inlay");
  stripe(ring(-8.49, 10.85, 3.659), 0xb28759);
  stripe(ring(46.303, 14.499, 3.212), 0x815737);
  for (const [x, z, a] of [
    [-59.7, 2.989, -0.234],
    [-39.5, 2.989, 0.225],
    [18.614, 2.973, -0.147],
    [33.462, 2.976, 0.26],
    [47.669, 2.931, -0.218],
    [-41.56, 46.724, 0.314],
    [-64.24, 50.221, 0.228],
    [-89.45, 22.441, 1.334],
    [-89.37, 41.369, 1.209],
  ]) {
    const ax = Math.cos(a),
      az = Math.sin(a);
    stripe(
      [
        [-0.837, -1.844],
        [0.926, -1.844],
        [0.926, 1.895],
        [-0.837, 1.895],
      ].map(([d, w]) => [x + ax * d - az * w, z + az * d + ax * w]),
      crossing,
    );
  }
  for (const a of [-1.609, 0.874, 1.669]) {
    const u = Math.cos(a),
      v = Math.sin(a);
    stripe(
      [
        [3.752, -0.807],
        [8.842, -1.572],
        [8.942, 1.483],
        [3.752, 0.858],
      ].map(([d, w]) => [-8.49 + u * d - v * w, 10.85 + v * d + u * w]),
      crossing,
    );
  }
  border(north.slice(0, 18), paint, 0.287);
  border(north.slice(17), paint, 0.287);
  border(south, paint, -0.29);
  stripe(
    [
      [-92.18, 0.55],
      [57.797, 0.55],
      [58.557, 0.873],
      [-92.18, 0.873],
    ],
    cream,
  );
}
// The stakes and slack cord enclose the low garden outside the blue
// service door. Leave its concrete steps and the school walk open.
function garden(p, ground, paint, near) {
  paint(
    [
      [-43.9, -13.83],
      [-34.64, -13.594],
      [-31.267, -14.356],
      [-29.917, -11.035],
      [-18.954, -10.981],
      [-16.579, -8.157],
      [-10.307, -8.187],
      [-10.307, 0.535],
      [-44.372, 0.535],
    ],
    0xa98661,
    false,
    "bed",
  );
  const stakes = [
    [-42.67, -12.629],
    [-39.643, -9.804],
    [-38.8, -3.159],
    [-34.678, -1.018],
    [-31.249, -0.524],
    [-24.138, -0.821],
    [-18.295, -5.417],
  ];
  let previous;
  for (const [x, z] of stakes) {
    const y = ground(x, z);
    p.box(x, y - 0.12, z, 0.101, 2.551, 0.102, 0xbca981);
    const end = [x, y + 2.331, z];
    if (previous) {
      const mid = previous.map((v, i) => (v + end[i]) / 2);
      mid[1] -= 0.449;
      rod(p, previous, mid, 0.048, cream);
      rod(p, mid, end, 0.048, cream);
    }
    previous = end;
  }
  const axis = [
    [-40.618, -4.138, 0.026, 1.174],
    [-32.378, -4.672, -0.248, 1.044],
    [-24.796, -4.886, 0.177, 1.545],
    [-25.735, -4.591, -0.86, 1.03],
    [-20.017, -2.464, 0.719, 1.195],
  ];
  for (const [x, z, angle, h] of axis) {
    const y = ground(x, z),
      w = 1.357 + h * 0.267;
    p.column(x, y - 0.123, z, w, h, 0x665039);
    p.column(x, y - 0.157 + h, z, w + 0.031, 0.114, 0xc6976c);
    if (near) p.box(x, y - 0.039 + h, z, w * 0.983, 0.035, 0.054, 0x815839, 0, angle);
  }
  for (const [x, z, angle, w, h, tint] of [
    [-36.401, -3.892, 0.216, 2.219, 1.321, 0x8f8a7a],
    [-33.112, -7.927, -0.493, 2.317, 1.29, 0xb4a897],
    [-26.34, -6.87, -0.206, 2.044, 1.284, 0xa59880],
    [-22.112, -2.427, 0.49, 2.282, 1.194, 0xb39d8a],
  ]) {
    const y = ground(x, z);
    const points = ring(0, 0, w * 0.5, 7).map(([a, b], i) => {
      const scale = 0.984 + 0.128 * Math.cos(i * 2.43 + z);
      return [
        scale * (a * Math.cos(angle) - 0.812 * b * Math.sin(angle)),
        scale * (a * Math.sin(angle) + 0.812 * b * Math.cos(angle)),
      ];
    });
    const contour = (u, v) =>
      points.map(([a, b], i) => [x + a * u, y + h * (v + 0.093 * Math.sin(i * 1.61 + angle)), z + b * u]);
    const base = contour(1, -0.245),
      shoulder = contour(0.911, 0.639),
      top = contour(0.514, 0.941);
    for (const [low, high] of [
      [base, shoulder],
      [shoulder, top],
    ])
      for (let i = 0; i < 7; i++) {
        const j = (i + 1) % 7;
        const [a, , b] = low[i],
          [c, , d] = low[j];
        p.form([low[i], low[j], high[j], high[i]], 0, tint, Math.abs(c - a) < Math.abs(d - b) ? "side" : "wall");
      }
    p.form(top, 0, tint, "plan");
  }
  const a = [-44.038, 0.231],
    b = [-11.022, 0.259];
  rod(p, [a[0], ground(...a) + 0.154, a[1]], [b[0], ground(...b) + 0.151, b[1]], 0.335, wood);
  // Two short slatted seats in the later aerial.
  for (const [x, z, angle] of [
    [-30.863, -2.41, 0.036],
    [56.46, -4.145, -1.572],
  ]) {
    const y = ground(x, z),
      q = pivot(p, x, z, angle);
    for (const side of [-1, 1]) q.box(2.267 * side, y - 0.356, 0, 0.278, 1.813, 1.478, iron);
    for (let j = 0; j < 5; j++) q.box(0, y + 1.286, (j - 2) * 0.344, 5.808, 0.142, 0.307, 0x9e8467);
    for (let j = 0; j < 3; j++) q.box(0, y + 1.542 + j * 0.392, -0.828 - 0.081 * j, 5.82, 0.334, 0.124, 0x9e8467);
    for (const s of [-1, 1]) q.box(2.28 * s, y + 0.803, -0.939, 0.156, 1.86, 0.174, iron);
  }
}

// An open hemisphere of two green tubes. A black rope descends from
// each crossing toward the next attachment, forming four curved nets.
function arch(p, ground, near) {
  const x = -34.661,
    z = 22.414,
    r = 9.269,
    h = ground(x, z) + 0.184;
  function point(i, a) {
    const d = 0.681 + (i * Math.PI) / 2;
    return [x + r * Math.cos(d) * Math.cos(a), h + 9.154 * Math.sin(a), z + r * Math.sin(d) * Math.cos(a)];
  }
  for (let i = 0; i < 4; i++) {
    const toe = point(i, 0);
    p.column(toe[0], ground(toe[0], toe[2]) - 0.393, toe[2], 0.433, 0.882, lime);
    let prev = toe;
    for (let j = 1; j <= 8; j++) {
      const end = point(i, (j * Math.PI) / 16);
      rod(p, prev, end, 0.348, lime);
      if (j === 4 || (!i && j === 8)) p.column(end[0], end[1] - 0.273, end[2], 0.644, 0.554, iron);
      prev = end;
    }
    const low = point(i, 0.097),
      a = point(i, Math.PI / 4),
      b = point(i + 1, Math.PI / 4);
    const tie = [x, h + 3.132, z];
    const n = near ? 6 : 3;
    // Along each radial line the running rope slackens toward
    // the middle. Keep the vertical weave on the same surface.
    const grid = (s, t) => {
      const start = tie.map((v, j) => v + s * (low[j] - v));
      const finish = a.map((v, j) => v + s * (b[j] - v));
      const w = start.map((v, j) => v + t * (finish[j] - v));
      w[1] -= 3.071 * t * (1 - t) + 1.431 * s * (1 - s);
      return w;
    };
    for (let k = 0; k <= n; k++) {
      const v = k / n;
      for (let j = 0; j < 3; j++) {
        rod(p, grid(v, j / 3), grid(v, (j + 1) / 3), k === 0 ? 0.101 : 0.058, rope);
        rod(p, grid(j / 3, v), grid((j + 1) / 3, v), k === n ? 0.118 : 0.063, rope);
      }
    }
    if (!i) rod(p, tie, point(i, Math.PI / 2), 0.094, rope);
  }
}
// A peaked timber shelter across the walk from the painted wall.
function hut(p, ground) {
  const x = 36.593,
    z = -63.001,
    y = ground(x, z),
    q = pivot(p, x, z, -0.033, y);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 7; i++)
      q.box(s * 2.354, -0.12, -2.497 + i * 0.849, 0.273, 4.359, i % 3 ? 0.366 : 0.493, i % 2 ? cedar : wood);
    q.box(s * 2.353, 3.664, 0, 0.315, 0.429, 5.732, wood);
    rail(q, s * 2.768, 3.553, 0, 7.188, 0, 0.26, 5.937, 0x765849);
    for (const a of [-2.868, 2.868]) {
      rail(q, s * 2.634, 3.371, 0, 6.949, a, 0.343, 0.333, cedar);
      q.box(s * 1.549, 0, a, 0.287, 4.541, 0.294, wood);
    }
  }
  for (const z of [-2.859, 2.859]) {
    q.box(0, 3.906, z, 3.763, 0.327, 0.324, cedar);
    for (let i = -4; i <= 4; i++)
      q.box(i * 0.423, 4.06, z, 0.34, 2.768 - 0.529 * Math.abs(i), 0.178, i % 3 ? cedar : wood);
  }
  for (let i = 0; i < 9; i++) q.box(0, 0.046, -2.994 + i * 0.752, 3.948, 0.249, 0.687, 0xa4876c);
}

function slide(p, ground, near) {
  const x = -68.335,
    z = 25.103,
    y = ground(x, z),
    q = pivot(p, x, z, -0.024, y);
  const grey = 0x958f86,
    silver = 0xb1ada2,
    bar = 0x605855;
  // Two square platforms linked by a narrower bridge. Keep both sides
  // open underneath, with the notched climbing wall on the south face.
  for (const a of [-6.423, 6.419]) {
    q.box(a, 4.241, 0, 6.328, 0.421, 6.527, grey);
    for (const s of [-1, 1])
      for (const u of [-1, 1]) {
        const d = a + 2.943 * s;
        q.box(d, -0.414, 2.943 * u, 0.385, 9.661, 0.382, bar);
        q.box(d, 9.164, 2.943 * u, 0.443, 0.252, 0.447, grey);
      }
    for (const s of [-1, 1]) {
      const lo = (a < 0 && s < 0) || (a > 0 && s > 0);
      const width = lo ? 1.283 : 5.886;
      for (const sign of lo ? [-1, 1] : [0]) {
        const b = a + sign * 2.304;
        q.box(b, 7.786, s * 2.96, width, 0.152, 0.192, bar);
        if (near)
          for (let j = 1; j < width * 2; j++)
            q.box(b - width / 2 + j * 0.49, 4.591, s * 2.96, 0.089, 3.347, 0.096, bar);
      }
    }
    q.box(a, 9.064, 0, 0.263, 0.285, 6.429, grey);
    for (const s of [-1, 1]) q.box(a, 9.006, s * 3.062, 6.661, 0.356, 0.372, silver);
  }
  q.box(0, 4.236, 0, 6.967, 0.342, 4.213, silver);
  for (const s of [-1, 1]) {
    q.box(0, 7.571, s * 2.039, 6.954, 0.235, 0.203, bar);
    if (near) for (let j = -6; j <= 6; j++) q.box(j * 0.504, 4.372, s * 2.039, 0.103, 3.297, 0.108, bar);
  }
  const side = pivot(q, 6.399, 3.271, -Math.PI / 2);
  rail(side, 0, 4.526, 3.312, 0.045, 0, 0.35, 3.514, 0x665042);
  for (let i = 0; i < 7; i++)
    for (const s of [-1, 1]) {
      const t = (i + 0.46) / 7;
      side.box(
        3.312 * t + 0.122,
        4.543 - 4.481 * t,
        s * (i % 3 ? 0.873 : 0.55),
        0.418,
        0.23,
        0.439,
        s > 0 ? 0x4d6576 : 0x8e513e,
      );
    }
  const ramp = [
    [-9.437, 4.606],
    [-10.832, 4.534],
    [-15.41, 1.564],
    [-17.333, 1.153],
    [-18.73, 1.124],
  ];
  const surface = pivot(q, 0, 0, Math.PI);
  for (let j = 1; j < ramp.length; j++) {
    const [l, b] = ramp[j - 1],
      [r, d] = ramp[j];
    rail(surface, -l, b, -r, d, 0, 0.176, 2.614, silver);
    for (const s of [-1, 1]) rail(surface, -l, b + 0.297, -r, d + 0.297, s * 1.236, 0.566, 0.226, grey);
  }
}

export function yard(f, p) {
  if (f.dist > 315) return;
  const q = pivot(p, -1.002, -0.787, 0),
    ground = (x, z) => (f.rise?.(...q.point(x, z)) ?? 0) + 0.38;
  const near = f.dist < (f.mobile ? 138 : 218);
  const paint = (path, tint, raised = false, finish = "play") =>
    p.apron(
      path.map(([x, z]) => q.point(x, z)),
      tint,
      raised,
      finish,
    );
  // Mulch stops at the edge of the City's cross path. The play
  // equipment is illustrative and leaves its collision data intact.
  paint(
    [
      [27.552, -44.476],
      [26.884, -75.696],
      [37.911, -85.969],
      [73.029, -85.07],
      [74.251, -38.759],
      [31.636, -38.752],
      [31.641, -44.463],
    ],
    0xd3b48f,
  );
  hut(q, ground);
  garden(q, ground, paint, near);
  circuit(paint);
  arch(q, ground, near);
  slide(q, ground, near);
  swings(q, ground, near);
}
// Two green frames at right angles beyond the fork. Their spacing
// and direction follow the spring shadows. The fittings are estimated.
function swings(p, ground, near) {
  for (const [x, z, a, w] of [
    [29.837, 17.593, 0.023, 15.517],
    [39.651, 37.441, -1.558, 13.914],
  ]) {
    const y = ground(x, z),
      q = pivot(p, x, z, a, y),
      height = 9.384;
    q.box(0, height, 0, w + 0.829, 0.334, 0.381, lime);
    for (const sign of [-1, 1]) {
      const side = pivot(q, (sign * w) / 2, 0, -Math.PI / 2);
      side.box(0, height - 0.159, 0, 0.574, 0.691, 0.521, 0x75933c);
      for (const s of [-1, 1]) rail(side, 0, height + 0.127, 2.612 * s, -0.296, 0, 0.299, 0.312, lime);
    }
    const width = 1.796;
    for (const s of [-1, 1]) {
      const mid = w * s * 0.221;
      for (const d of [-1, 1]) {
        q.box(mid + d * 1.366, height - 0.331, 0, 0.244, 0.693, 0.503, iron);
        rail(q, mid + d * 1.366, height - 0.265, mid + (d * width) / 2, 2.092, 0, 0.064, 0.087, iron);
        rail(q, mid + (d * width) / 2, 2.103, mid, 1.716, 0, 0.123, 0.739, rope);
      }
      if (near) q.box(mid, 1.604, 0, 0.623, 0.159, 0.748, rope);
    }
  }
}
