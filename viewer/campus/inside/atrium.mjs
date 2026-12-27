// 46 · Level-three atrium. Local -Z faces the yellow stair wall.
// Compare the paired sections, photographs and public panorama in the notes.
import { builder } from "./lobbies.mjs";
import {
  span,
  circle,
  rectangle,
  outline,
  paintTile,
  table,
  drawTable,
  furnishings,
  paving,
  complete,
} from "./study-kit.mjs";
const { PI, sin, cos, abs, min, max, exp, hypot } = Math;
const plaster = 0xf6f7fc,
  white = 0xfdfcff,
  silver = 0xb8c2c4,
  steel = 0x666d71,
  ink = 0x2a3a45;
const yellow = 0xf8b515,
  orange = 0xc4632b,
  lime = 0xa6b354,
  oak = 0xa07549;
const sides = [-1, 1];
const w = 17.1,
  d = 21.4,
  h = 22.8;
const stair = 3.12;
const labels = [
  "MCGOVERN INSTITUTE FOR BRAIN RESEARCH",
  "DEPARTMENT OF BRAIN AND COGNITIVE SCIENCES",
  "PICOWER INSTITUTE FOR LEARNING AND MEMORY",
];
const signs = labels.map((s, i) => [8, 531 + i * 89, 1006, 77]);
const pane = [536, 10, 472, 470];

export function atriumPlan() {
  const outer = [
    [-w / 2, -d / 2],
    [stair, -d / 2],
    [4.85, -17.5],
    [14.2, -17.5],
    [14.2, -12.12],
    [10.59, -7.1],
    [w / 2, -7.1],
    [w / 2, 3.15],
    [10.19, 3.15],
    [13.84, 5.94],
    [13.84, d / 2],
    [-w / 2, d / 2],
  ];
  const walls = [],
    start = [1.81, 6.97, -1.697, 0.377];
  outline(walls, outer);
  const posts = [
    [-7.88, -8.55, 3.38],
    [-7.88, -1.73, 3.38],
    [-7.88, 4.93, 3.38],
    [-4.31, 10.06, 8.25],
    [11.23, -12.45, 8.25],
  ];
  for (const [x, z] of posts) outline(walls, circle(x, z, 0.276));
  const tables = [];
  for (let i = 0; i < 5; i++) tables.push(table(walls, -4.13, (i - 2) * 3.29, 0.491, 3, 0.3 * i));
  for (let i = 0; i < 4; i++) tables.push(table(walls, -0.67, (i - 1.5) * 4.06, 0.616, 4, PI / 4 + 0.08 * i));
  tables.push(table(walls, 8.72, -10.54, 0.584, 4, 0.19));
  // Movable seats and the long banquettes below the stepped galleries.
  const seats = [
    [-7.55, -5.19, 3.32, -PI / 2, 0xaca63a],
    [-7.55, 1.6, 3.32, -PI / 2, 0xaca63a],
    [1.24, 10.06, 2.26, 0, oak],
    [3.97, 9.89, 0.826, -0.36, orange],
    [-1.49, 9.97, 0.826, 0.32, orange],
    ...span(3).map((i) => [-1.52 + 1.52 * i, -10.08, 0.771, PI, lime]),
  ];
  for (const [x, z, width, a] of seats)
    outline(
      walls,
      rectangle(0, 0, width, 0.89).map(([u, v]) => [
        x + u * cos(a) + v * sin(a),
        z + v * cos(a) - u * sin(a),
      ]),
    );
  const planters = [
    [2.75, -10.24],
    [7.94, -1.41],
    [6.61, 10.1],
  ];
  for (const [x, z] of planters) outline(walls, circle(x, z, 0.295));
  return { w, d, h, outer, walls, start, posts, tables, seats, planters };
}

function paint({ ctx: c, random }) {
  if (!c) return;
  signs.forEach((t, i) =>
    paintTile(c, t, (w, h) => {
      c.fillStyle = "#f5f4ef";
      c.fillRect(-4, -4, w + 8, h + 8);
      c.fillStyle = "#252b31";
      c.font = "bold 28px Arial";
      c.textAlign = "center";
      c.textBaseline = "middle";
      const label = labels[i];
      for (let j = 0; j < label.length; j++) c.fillText(label[j], (w * (j + 0.5)) / label.length, h / 2);
    }),
  );
  // The view into each window is an oblique suggestion of framing and blinds.
  paintTile(c, pane, (w, h) => {
    const g = c.createLinearGradient(0, 0, w * 0.2, h);
    g.addColorStop(0, "#1d2c3b");
    g.addColorStop(0.28, "#395260");
    g.addColorStop(1, "#9ab7bc");
    c.fillStyle = g;
    c.fillRect(-4, -4, w + 8, h + 8);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = "#dbe6ec29";
      c.fillRect(i * 134 + 18, 0, 10, h);
      c.fillStyle = "#e5edf531";
      c.fillRect(0, i * 93 + 73, w, 11);
    }
    c.fillStyle = "#e8f2ff28";
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(w, 0);
    c.lineTo(0, h * 0.82);
    c.fill();
    for (let i = 0; i < 54; i++) {
      c.fillStyle = "#fbfcef15";
      c.fillRect(i * 9, 0, random() * 7, h);
    }
  });
}

const pulse = (k) => exp(-k * k);
const nearBar = (u, period) => pulse((u - period * Math.round(u / period)) / 0.127);
// A single oblique projection across the floor and stair wall keeps the
// crossing shadows of the roof members aligned as the viewer turns.
function sunlight(x, y, z) {
  const a = x - 0.146 * (h - y),
    b = z + 0.491 * (h - y);
  const edge = min(6.89 - abs(a), 9.99 - abs(b));
  const k = max(0, min(1, edge * 2 + 0.5));
  return k * (1 - 0.632 * nearBar(a, 1.71)) * (1 - 0.57 * nearBar(b, 1.78));
}
function floor(b, p) {
  const extras = p.posts.map(([x, z]) => [x, z, 0.71, 0.73]);
  for (const [x, z, width, a] of p.seats)
    for (let u = -width * 0.43; u < width * 0.46; u += 0.42)
      extras.push([x + cos(a) * u, z - sin(a) * u, 0.65, 0.48]);
  for (const [x, z] of p.planters) extras.push([x, z, 0.48, 0.78]);
  const occluded = furnishings(p.tables, extras);
  // Continue the bonded floor through both short bridge bays and clip it
  // with opaque walls around the irregular outline.
  b.frame(2.85, -3.4, 0, 1, () =>
    paving(
      b,
      22.8,
      28.2,
      (u, v) => {
        const x = u + 2.85,
          z = v - 3.4;
        const shade =
          0.198 +
          0.442 / (1 + exp((abs(x) - 5.5) * 1.2)) +
          0.114 / (1 + exp((-z - 9) * 1.98)) +
          0.205 * pulse((z - 8) * 0.36);
        return occluded(x, z) * (shade + 0.473 * sunlight(x, 0, z));
      },
      { color: 0xe5cdb7, dx: 0.6096, dz: 0.3048, joint: 0.0032 },
    ),
  );
}

function metalPost({ shaft }, x, z, H) {
  shaft(
    x,
    0,
    z,
    [
      [0, 0.29, 0.36],
      [0.084, 0.296, 0.67],
      [0.11, 0.279, 0.88],
      [0.469, 0.278, 0.95],
      [H * 0.62, 0.278, 1.22],
      [H - 0.19, 0.278, 0.76],
      [H, 0.278, 0.57],
    ],
    silver,
    32,
  );
  shaft(
    x,
    0,
    z,
    [
      [0.19, 0.281, 0.72],
      [0.216, 0.281, 0.72],
      [0.23, 0.281, 1.15],
    ],
    steel,
    32,
  );
}

function lounger({ frame, box, shaft }, [x, z, width, a, upholstery]) {
  frame(x, z, a, 1, () => {
    const short = width < 1;
    if (short) {
      shaft(
        0,
        0,
        0,
        [
          [0, 0.313],
          [0.034, 0.312],
          [0.057, 0.064],
          [0.426, 0.043],
        ],
        steel,
      );
    } else for (const s of sides) box(s * (width / 2 - 0.188), 0, 0, 0.086, 0.352, 0.677, steel);
    const n = Math.ceil(width / 1.1),
      len = width / n;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5 - n / 2) * len;
      box(u, 0.331, 0, len - 0.021, 0.098, 0.869, upholstery, 0.76);
      box(u, 0.417, -0.063, len - 0.015, 0.074, 0.72, upholstery, 1.1);
      box(u, 0.481, 0.281, len - 0.018, short ? 0.47 : 0.62, 0.223, upholstery);
      box(u, 0.516, 0.173, len - 0.056, short ? 0.381 : 0.501, 0.06, upholstery, 1.11);
    }
    if (!short)
      for (const s of sides) box(s * (width / 2 - 0.062), 0.437, 0.035, 0.121, 0.469, 0.79, upholstery);
  });
}

function plant(b, x, z) {
  const { frame, shaft, quad, random } = b;
  shaft(
    x,
    0,
    z,
    [
      [0, 0.218, 0.5],
      [0.51, 0.276, 1],
      [0.55, 0.284, 1.31],
      [0.55, 0, 0.63],
    ],
    0x5c5252,
    16,
  );
  for (let branch = 0; branch < 6; branch++)
    frame(x, z, branch * 2.399, 1, () => {
      const v = 0.924 + random() * 0.84;
      b.beam(0, 0.49, 0.113, v, 0, 0.032, 0x664733);
      for (let i = 0; i < 22; i++) {
        const a = random() * 6.28,
          y = v + 0.57 * random(),
          u = 0.118 + 0.38 * random(),
          y2 = y + 0.04 + 0.14 * cos(a);
        const x2 = u * cos(a),
          z2 = u * sin(a);
        quad(
          [0.08, y, 0],
          [x2 * 0.68, y2 + 0.031, z2 * 0.68],
          [x2, y2 - 0.039, z2],
          [x2 * 0.54, y2 - 0.058, z2 * 0.54],
          i % 2 ? 0x547349 : 0x284d38,
          0.82 + random() * 0.42,
        );
      }
    });
}

function windowPanel(b, x, y, z, width, height, k = 1, frosted = false) {
  const { box, panel } = b;
  box(x, y - 0.064, z - 0.051, width + 0.148, height + 0.126, 0.137, 0xc3cbd2, 0.89 * k);
  panel(x, y, z + 0.024, width, height, frosted ? 0xd5edf0 : 0xf9fcff, k, frosted ? undefined : pane, 0.83);
  box(x, y - 0.059, z + 0.025, width + 0.116, 0.046, 0.137, silver, k);
}

function railing(b, x, y, z, width, n, metal = silver) {
  const { box, panel } = b;
  box(x, y + 0.957, z, width, 0.055, 0.081, metal);
  box(x, y, z, width, 0.096, 0.098, steel);
  for (let i = 0; i < n; i++) {
    const u = x + width * ((i + 0.5) / n - 0.5);
    panel(u, y + 0.079, z, width / n - 0.019, 0.868, 0x98bbca, 0.83, undefined, 1.21);
    box(u + width / (2 * n), y + 0.082, z, 0.019, 0.868, 0.041, 0xdae9eb, 0.79);
  }
}

function canopy(b, x, z, y, width, depth, spacing = 1.82) {
  const { box, slab } = b;
  box(x, y, z, width, 0.23, depth, plaster, 0.961);
  const nx = Math.ceil(width / spacing),
    nz = Math.ceil(depth / spacing);
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const u = x + width * ((i + 0.5) / nx - 0.5),
        v = z + depth * ((j + 0.5) / nz - 0.5);
      slab(u, y - 0.006, v, 0.227, 0.227, steel);
      slab(u, y - 0.009, v, 0.139, 0.139, 0xfff7e4, 1.15);
    }
}

function segment(b, [x, z], [u, v], fn) {
  // Local +Z points to the right of a clockwise plan segment.
  const length = hypot(u - x, v - z);
  b.frame((x + u) / 2, (z + v) / 2, -Math.atan2(v - z, u - x), 1, () => fn(length));
}

function gallery(b, x, y, z, width, depth, n, sign = -1) {
  const { box, panel } = b;
  canopy(b, x, z - depth / 2, y, width, depth);
  box(x, y, z - 0.13, width, 1.04, 0.26, plaster);
  railing(b, x, y + 1.023, z - 0.08, width, n);
  if (sign >= 0) panel(x, y + 0.239, z + 0.01, width * 0.93, 0.551, white, 0.92, signs[sign]);
}

function entry(b, width, sign) {
  const { panel, box } = b;
  panel(0, 0, 0, width, 8.62, sign === 2 ? 0xb5764e : 0x8c6c54, 0.73, undefined, 0.44);
  const n = Math.ceil(width / 1.2);
  for (let i = 0; i < n; i++) {
    const x = width * ((i + 0.5) / n - 0.5);
    windowPanel(b, x, 0.15, 0.112, width / n - 0.12, 2.77, 0.58);
    windowPanel(b, x, 4.67, 0.093, width / n - 0.13, 2.86, 0.84);
    if (abs(x) < 1.14) box(x, 0.835, 0.202, 0.051, 0.58, 0.06, silver);
  }
  gallery(b, 0, 3.35, 2.34, width, 2.33, n, sign);
}

function skybridge(b, p) {
  const { box, panel } = b;
  // Closed McGovern and Picower thresholds and their two oblique returns.
  for (const i of [1, 2, 3, 4, 5, 7, 8, 9])
    segment(b, p.outer[i], p.outer[i + 1], (width) => {
      if (i === 2 || i === 9) {
        entry(b, width, i === 2 ? 0 : 2);
        return;
      }
      panel(0, 0, 0, width, 8.63, i === 4 ? yellow : plaster, 0.73, undefined, 0.74);
      box(0, 0, 0.018, width, 0.083, 0.04, 0xae8e70);
      if (i === 1 || i === 3 || i === 4 || i === 8) windowPanel(b, 0, 1.167, 0.14, width * 0.39, 1.41, 0.58);
    });
  // High soffits bridge the two open ends of the gathering space.
  canopy(b, 8.54, -12.1, 8.25, 12.28, 11.05);
  canopy(b, 11.42, 6.9, 8.25, 6.003, 7.8);
  for (const [x, z, H] of p.posts) metalPost(b, x, z, H);
}

// Stone and white-painted stairwall. The upper zigzag is a sculptural
// parapet in front of the recessed yellow flight and glazed landings.
function stairWall(b) {
  const { box, panel, frame, quad } = b;
  const daylight = (x, y) => 0.519 + 0.517 * sunlight(x, y, -d / 2);
  frame(0, -d / 2, 0, 1, () => {
    for (const [x0, x1, y0, y1] of [
      [-w / 2, stair, 0, 8.26],
      [-w / 2, w / 2, 8.26, h],
    ]) {
      const nx = Math.ceil((x1 - x0) / 0.147),
        ny = Math.ceil((y1 - y0) / 0.17);
      const point = (i, j) => {
        const x = x0 + ((x1 - x0) * i) / nx,
          y = y0 + ((y1 - y0) * j) / ny;
        return [x, y, 0, daylight(x, y) - 0.34 * pulse(y / 0.68)];
      };
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < ny; j++)
          quad(point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1), plaster);
    }
    box((stair - w / 2) / 2, 0, 0.02, w / 2 + stair, 0.086, 0.04, 0xae8e70);
    box(-0.07, 1.23, 0.051, 1.58, 0.853, 0.107, plaster, 0.9);
    box(-0.07, 2.055, 0.066, 1.611, 0.044, 0.132, silver, 0.8);
    windowPanel(b, -0.321, 5.34, 0.007, 1.31, 1.34, 0.78);
    // The two projecting rooms flank a tall band of warm yellow.

    box(5.55, 10.08, 0.65, 3.72, 2.22, 1.29, plaster);
    windowPanel(b, 5.55, 10.27, 1.293, 3.61, 1.93, 0.78);

    box(-5.572, 8.312, 1.183, 4.11, 0.334, 2.452, plaster);
    panel(-5.57, 8.592, 0.208, 3.964, 3.535, 0x455965, 0.98);
    windowPanel(b, -5.57, 9.673, 0.221, 3.43, 2.142, 0.721);
    railing(b, -5.53, 8.64, 2.329, 4.119, 4);
    box(-5.77, 12.167, 1.223, 4.09, 0.264, 2.449, plaster);
    windowPanel(b, -5.61, 14.88, 0.113, 2.91, 2.5, 0.77);
    windowPanel(b, 5.56, 14.93, 0.113, 4.44, 2.27, 0.89);
    box(0, 9.98, 0.076, 5.88, 6.18, 0.152, 0x9d761f);
    panel(0, 10.037, 0.161, 5.784, 6.022, yellow, 1.15, undefined, 0.721);
    windowPanel(b, 0.61, 14.66, 0.207, 2.06, 1.43, 0.73);
    windowPanel(b, -1.797, 15.198, 0.224, 0.855, 0.906, 0.751);
    // The individual treads can be seen looking up through the glass.
    for (let i = 0; i < 24; i++)
      box(-2.82 + i * 0.238, 9.963 + i * 0.154, 0.55, 0.244, 0.154, 0.74, 0xe2ae4c);
    for (let i = 0; i < 5; i++)
      box(
        -2.302 + i * 1.141,
        9.902,
        0.967,
        1.144,
        0.425 + i * 0.916,
        0.223,
        plaster,
        daylight(i - 2, 11 + i),
      );
    railing(b, 0, 9.931, 1.13, 5.81, 5);
    box(0, 9.616, 0.654, 6.021, 0.319, 1.22, plaster);
    for (const s of sides) {
      box(s * 2.948, 9.626, 0.591, 0.197, 6.619, 1.19, plaster);
      windowPanel(b, s * 5.86, 19.56, 0.009, 1.251, 1.31, 0.68);
    }
    box(0, 16.1, 0.616, 6.07, 0.219, 1.24, plaster);
    box(0, h - 0.82, 0.534, w, 0.67, 1.074, 0x49545e);
    for (let i = -34; i <= 34; i++) box(i * 0.245, h - 0.84, 1.079, 0.051, 0.69, 0.088, steel);
  });
}

function sideWalls(b) {
  const { frame, box, panel } = b;
  frame(-w / 2, 0, PI / 2, 1, () => {
    // Below the continuous gallery, silver columns divide the banquettes.
    panel(0, 0, 0, d, h, plaster, 0.812, undefined, 0.61);
    for (let j = -6; j <= 6; j++) windowPanel(b, j * 1.57, 0.211, 0.112, 1.508, 3.06, 0.38);
    canopy(b, 0, 2.236, 3.322, d, 4.52);
    for (let j = -27; j <= 27; j++) box(j * 0.39, 3.234, 2.24, 0.052, 0.087, 4.46, steel);
    for (let j = 0; j < 13; j++) box(0, 3.221, 0.17 + j * 0.345, d, 0.086, 0.052, 0x58636c);
    box(0, 3.271, 4.37, d, 1.294, 0.262, plaster);
    box(2.9, 4.541, 4.37, 15.6, 1.079, 0.262, plaster);
    panel(-7.15, 3.556, 4.518, 6.77, 0.54, white, 0.96, signs[1]);
    for (let i = -4; i <= 4; i++) windowPanel(b, i * 2.297, 4.579, 0.184, 2.244, 3.019, 0.99);
    railing(b, 2.9, 5.606, 4.417, 15.55, 12);
    railing(b, -7.15, 4.536, 4.417, 6.88, 6);
    for (let i = 0; i < 24; i++) box(4.01 + 0.243 * i, 4.638 + 0.169 * i, 3.166, 0.249, 0.174, 1.86, oak);
    for (let i = 0; i < 6; i++) box(4.41 + 0.967 * i, 5.17, 4.368, 0.971, 0.82 + 0.676 * i, 0.262, plaster);
    for (const y of [8.37, 12.83, 17.29]) {
      gallery(b, -1.928, y, 2.86, 17.54, 2.82, 11);
      for (let j = -4; j <= 3; j++) windowPanel(b, j * 2.179 - 0.87, y + 1.33, 0.142, 2.113, 2.251, 0.87);
      if (y !== 8.37) box(-8.67, y + 0.229, 1.123, 2.63, 3.981, 1.853, yellow);
    }
  });
  frame(w / 2, 0, -PI / 2, 1, () => {
    panel(0, 8.2, 0, d, h - 8.2, plaster, 0.95, undefined, 0.864);
    panel(-1.975, 0, 0, 10.25, 8.22, plaster, 0.98, undefined, 0.882);
    box(-1.976, 0, 0.024, 10.25, 0.087, 0.048, oak);
    for (let j = 0; j < 4; j++) {
      const x = -6.37 + j * 1.417;
      for (let r = 0; r < 3; r++)
        panel(
          x,
          0.03 + r * 0.997,
          0.107,
          1.403,
          0.988,
          r === 2 ? 0xd7e1df : 0xc1d3d4,
          0.982,
          undefined,
          0.935,
        );
      box(x - 0.704, 0, 0.111, 0.024, 3.047, 0.039, silver);
    }
    box(1.376, 1.219, 0.033, 1.71, 0.91, 0.066, plaster, 0.854);
    gallery(b, -3.526, 3.011, 0.589, 7.14, 0.588, 6);
    for (let i = 0; i < 4; i++) windowPanel(b, -6.206 + i * 1.74, 4.32, 0.179, 1.712, 3.47, 0.962);
    panel(6.925, 3.302, 0.012, 7.55, 4.961, plaster, 0.89, undefined, 0.79);
    box(6.925, 3.267, 0.005, 7.55, 0.125, 0.21, plaster);
    box(6.925, 2.602, 0.032, 7.55, 0.704, 0.19, plaster);
    panel(6.925, 2.602, 0.137, 7.55, 0.704, white, 0.83, signs[2]);
    windowPanel(b, 6.941, 5.136, 0.112, 2.88, 1.583, 0.78);
    panel(-8.896, 3.318, 0.014, 3.617, 4.944, plaster, 0.84);
    for (const [u, y] of [
      [-5.72, 10.33],
      [-3.58, 10.33],
      [1.38, 10.34],
      [5.59, 10.32],
      [7.06, 10.32],
      [-5.3, 15.04],
      [3.54, 14.98],
      [-6.77, 19.06],
      [5.36, 19.06],
    ])
      windowPanel(b, u, y, 0.104, 1.073, 1.278, 0.74);
    gallery(b, -5.44, 12.8, 2.386, 10.41, 2.383, 8);
    box(-9.195, 13.024, 1.38, 2.765, 4.312, 1.504, yellow);
    gallery(b, 6.746, 12.8, 1.976, 7.893, 1.966, 7);
    gallery(b, -0.76, 17.326, 2.032, 13.826, 2.021, 10);
    box(3.561, 17.484, 1.117, 2.613, 4.283, 1.353, yellow);
  });
}

function outlook(b) {
  const { frame, panel, box } = b;
  frame(0, d / 2, PI, 1, () => {
    // A guard and a view past the bridge to the buildings across Vassar.
    // The lower lobby and stairs beyond the rail have no collision surface.
    panel(0, -4, -8.94, 69, 26, 0xbde3fc, 1.17, undefined, 1.08);
    panel(-2, -5, -7.892, 34, 12.321, 0xd8b69e, 1.224);
    box(-2, 7.24, -7.892, 34, 0.163, 0.286, 0xe5edf1);
    for (let i = -8; i <= 8; i++)
      for (let j = 0; j < 4; j++) windowPanel(b, 1.84 * i, -3.578 + j * 2.574, -7.71, 1.046, 1.547, 1.13);
    for (const s of sides) box(s * 9.016, -4, -4.41, 1.161, 21.45, 8.94, 0xc7dde8);
    for (let i = -4; i <= 4; i++) box(1.942 * i, -4, -5.19, 0.085, 16, 0.114, 0xdae9f4);
    for (let i = 0; i < 5; i++) box(0, -3 + i * 2.443, -5.19, 18, 0.091, 0.162, 0xe7eff6);
    panel(-10.095, 0, 0.017, 7.512, 8.293, plaster, 0.77, undefined, 0.756);
    for (let j = 0; j < 3; j++) windowPanel(b, -7.981 - j * 1.829, 0.374, 0.114, 1.757, 2.441, 0.987);
    box(7.299, 0, 0.044, 2.56, 3.96, 0.151, plaster, 0.92);
    // Glazing behind the seating at the southern end.
    railing(b, -0.124, 0, 0.055, 12.644, 10);
    gallery(b, 0.09, 3.42, 1.289, w, 1.283, 14);
    canopy(b, 0, 2.521, 8.205, w, 5.152);
    panel(0, 8.205, 0, w, h - 8.205, plaster, 0.868);
    for (let i = -2; i <= 2; i++) windowPanel(b, i * 3.136, 10.226, 0.064, 2.823, 1.796, 0.891);
    for (const s of sides) windowPanel(b, s * 4.83, 14.937, 0.099, 2.581, 1.736, 0.886);
    gallery(b, 1.164, 13.19, 2.75, 13.85, 2.724, 10);
    box(4.2, 13.32, 1.22, 2.63, 4.178, 2.381, yellow);
    for (let j = 0; j < 16; j++)
      box(-3.94 + j * 0.298, 13.19 + 0.195 * j, 2.678, 0.307, 0.42 + j * 0.082, 0.155, plaster);
    for (const x of [-5.59, 5.59]) windowPanel(b, x, 19.428, 0.126, 1.31, 1.28, 0.943);
  });
}

function skylight(b) {
  const { box, slab } = b;
  const W = 13.68,
    D = 19.572;
  slab(0, h + 1.92, 0, w + 8, d + 8, 0x9ecbf1, 1.12);
  for (const s of sides) {
    box((s * (w + W)) / 4, h - 0.17, 0, (w - W) / 2, 0.324, d, plaster);
    box(0, h - 0.18, (s * (d + D)) / 4, w, 0.338, (d - D) / 2, plaster);
    box((s * W) / 2, h, 0, 0.096, 1.923, D, 0xddeaf5);
    box(0, h, (s * D) / 2, W, 1.92, 0.096, 0xdcebf6);
    for (let j = -5; j <= 5; j++) box((s * W) / 2, h, j * 1.78, 0.17, 1.92, 0.127, white);
  }
  for (let j = 0; j <= 8; j++) {
    const x = W * (j / 8 - 0.5);
    box(x, h + 0.56, 0, 0.084, 0.148, D, white);
    if (j % 2 === 0) box(x, h - 0.298, 0, 0.088, 0.176, D, 0xe2e7ed);
    for (let i = 0; i < 11; i++) box(x, h - 0.17, (i - 5) * 1.78, 0.035, 0.764, 0.036, silver);
  }
  for (let i = 0; i <= 11; i++) {
    const z = D * (i / 11 - 0.5);
    box(0, h + 0.546, z, W, 0.174, 0.078, white);
    for (let j = 1; j < 32; j++) box(W * (j / 32 - 0.5), h + 0.622, z, 0.014, 0.019, D / 11, 0xd4e9f7);
    if (i % 2 === 0) box(0, h - 0.37, z, W, 0.194, 0.093, 0xe0e6ea);
  }
}
export function makeAtrium(T) {
  const b = builder(T, "46 · Brain and Cognitive Sciences · Atrium"),
    p = atriumPlan();
  paint(b);
  floor(b, p);
  sideWalls(b);
  skybridge(b, p);
  stairWall(b);
  outlook(b);
  skylight(b);
  for (const t of p.tables) drawTable(b, t, true);
  for (const s of p.seats) lounger(b, s);
  for (const [x, z] of p.planters) plant(b, x, z);
  return complete(b, p);
}
