// W18-1102 · Thomas Tull Concert Hall. A freestanding room study in metres.
// The two wide openings lead to short, level bays beneath the top aisle.
import { builder } from "./lobbies.mjs";
import { span, outline, circle, rectangle, paintTile, complete } from "./study-kit.mjs";
const { PI, abs, asin, min, max, hypot, sqrt, sin, cos, exp } = Math;
const sides = [-1, 1],
  quarter = PI / 2,
  tau = 2 * PI;
const R = 11.565,
  H = 13.76,
  first = 5.84,
  pitch = 0.908,
  seatWidth = 0.547;
const front = first - pitch / 2,
  rear = first + pitch * 4.5,
  upper = 2.55;
const passage = 1.12,
  stairs = 1.22,
  door = 8.891;
const stairRuns = [
  [0, -passage - stairs, -passage],
  [0, passage, passage + stairs],
  [1, -stairs / 2, stairs / 2],
  [2, -stairs / 2, stairs / 2],
  [3, -passage - stairs, -passage],
  [3, passage, passage + stairs],
];
const maple = 0xffdb9e,
  oak = 0xc19463,
  pale = 0xffeacd,
  umber = 0xa07950;
const champagne = 0xe8c887,
  steel = 0xc2b5a2,
  grey = 0x8f806e,
  black = 0x18181b;
const boards = [520, 8, 496, 492],
  slats = [6, 530, 1008, 487];
const pulse = (x) => exp(-x * x);
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (x) => max(0, min(1, x));
const polar = (r, a) => [r * sin(a), r * cos(a)];
const at = (r, k, x) => polar(r, k * quarter + asin(x / r));
const gap = (k) => (k === 0 || k === 3 ? passage + stairs : stairs / 2);
const arc = (r, a, b, n) => span(n + 1).map((i) => polar(r, lerp(a, b, i / n)));
const sector = (r, k) => [
  k * quarter + asin((gap(k) + 0.04) / r),
  (k + 1) * quarter - asin((gap((k + 1) % 4) + 0.04) / r),
];
const pianoAngle = -PI / 4;
const toRoom = ([u, v]) => [
  u * cos(pianoAngle) + v * sin(pianoAngle),
  v * cos(pianoAngle) - u * sin(pianoAngle),
];
// Keyboard at the left, with a long straight rim behind the strings.
const rim = [
  [-1.386, -0.759],
  [0.829, -0.759],
  [1.044, -0.748],
  [1.222, -0.69],
  [1.343, -0.574],
  [1.421, -0.394],
  [1.425, -0.218],
  [1.387, -0.086],
  [1.266, 0.058],
  [1.107, 0.136],
  [0.899, 0.193],
  [0.503, 0.24],
  [0.22, 0.274],
  [-0.026, 0.349],
  [-0.223, 0.45],
  [-0.391, 0.623],
  [-0.473, 0.726],
  [-0.557, 0.774],
  [-1.386, 0.774],
];
const bench = rectangle(-1.823, 0.006, 0.416, 0.707);

function grade(x, z) {
  const r = hypot(x, z);
  if (r < rear && ((z > 0 && abs(x) < passage) || (x < 0 && abs(z) < passage))) return 0;
  return upper * clamp((r - front) / (rear - front));
}

export function musicPlan() {
  const outer = circle(0, 0, R - 0.08, 144),
    walls = [],
    banks = [],
    seats = [];
  outline(walls, outer);
  outline(walls, rim.map(toRoom));
  outline(walls, bench.map(toRoom));
  for (let k = 0; k < 4; k++) {
    const bank = [...arc(front, ...sector(front, k), 32), ...arc(rear, ...sector(rear, k), 32).reverse()];
    banks.push(bank);
    outline(walls, bank);
    for (let j = 0; j < 5; j++) {
      const r = first + j * pitch,
        [a, b] = sector(r, k),
        n = Math.round(((b - a) * r) / seatWidth);
      for (let i = 0; i < n; i++)
        seats.push([r, lerp(a, b, (i + 0.5) / n), (j * upper) / 5, ((b - a) * r) / n]);
    }
  }
  for (const k of [0, 3]) {
    const end = polar(door, k * quarter),
      X = passage * cos(k * quarter),
      Z = -passage * sin(k * quarter);
    const bridge = [
      at(front, k, -passage),
      [end[0] - X, end[1] - Z],
      [end[0] + X, end[1] + Z],
      at(front, k, passage),
    ];
    for (let j = 1; j < bridge.length; j++) walls.push([...bridge[j - 1], ...bridge[j]]);
    // Continue the solid bay sides beneath the gallery. Otherwise
    // it would be possible to sidestep off the highest stair.
    for (const side of sides)
      walls.push([end[0] + side * X, end[1] + side * Z, ...at(rear, k, side * passage)]);
    const rail = arc(rear, k * quarter - asin(passage / rear), k * quarter + asin(passage / rear), 9);
    for (let j = 1; j < rail.length; j++) walls.push([...rail[j - 1], ...rail[j]]);
  }
  const start = [...polar(10.587, -PI / 4), -PI / 4, 0.025];
  return { walls, start, grade, outer, banks, seats, stairRuns, front, rear, upper };
}

// Pale boards on the horizontal surfaces. The second sample carries fine
// vertical grain on the balcony rails and alternating acoustic panels.
function atlas({ ctx: c, random }) {
  if (!c) return;
  for (const tile of [boards, slats])
    paintTile(c, tile, (w, h) => {
      c.fillStyle = "#f0dcb7";
      c.fillRect(-3, -3, w + 6, h + 6);
      const n = tile === boards ? 23 : 41;
      for (let i = 0; i < n; i++) {
        const x = (w * i) / n;
        for (let j = -1; j < 3; j++) {
          const y = ((j + 0.5 * (i % 2)) * h) / 3,
            k = 0.941 + 0.057 * random();
          c.fillStyle = "rgb(" + [255, 249, 238].map((v) => Math.round(v * k)).join(",") + ")";
          c.fillRect(x, y, w / n - 0.686, h / 3 - 0.51);
          for (let q = 0; q < 18; q++) {
            c.fillStyle = random() < 0.58 ? "#a3723a13" : "#fffdf54d";
            c.fillRect(
              x + (w / n) * random(),
              y + (random() * h) / 5,
              0.81 + random() * 0.861,
              h * random() * 0.136,
            );
          }
        }
      }
    });
}

function plankFloor(b) {
  const { quad, frame } = b;
  // The stage and the floor at the foot of the seats are one continuous
  // surface. A soft pool of light catches the piano and its shadow.
  frame(0, 0, pianoAngle, 1, () => {
    const n = 96;
    const point = (i, j) => {
      const x = (i * 11.25) / n,
        z = (j * 11.25) / n,
        r = hypot(x, z);
      const center = 1.138 - 0.214 * clamp((r / 5.271) ** 2);
      const edge = 0.354 * pulse((r - front) / 0.34);
      let shadow =
        1 -
        0.698 * pulse((x + 0.093) / 1.376) * pulse((z - 0.144) / 0.614) -
        0.42 * pulse((x + 1.826) / 0.381) * pulse(z / 0.472);
      for (const [u, v] of [
        [-1.124, 0.639],
        [-1.124, -0.638],
        [1.096, -0.28],
      ])
        shadow *= 1 - 0.645 * pulse(hypot(x - u, z - v) / 0.158);
      return [x, 0, z, (center - edge) * shadow];
    };
    for (let i = -n / 2; i < n / 2; i++)
      for (let j = -n / 2; j < n / 2; j++) {
        const part = 24,
          u = (i + n / 2) % part,
          v = (j + n / 2) % part;
        const [x, y, w, h] = boards;
        quad(point(i, j + 1), point(i + 1, j + 1), point(i + 1, j), point(i, j), 0xfff4e1, 1, [
          x + (u * w) / part,
          y + (v * h) / part,
          w / part,
          h / part,
        ]);
      }
  });
}

function band(b, r, R, y, theta, Phi, n, color, brightness = 1) {
  for (let i = 0; i < n; i++) {
    const a = lerp(theta, Phi, i / n),
      A = lerp(theta, Phi, (i + 1) / n);
    const p = (x, t, k) => [x * sin(t), y, x * cos(t), k];
    b.quad(p(r, a, 0.98), p(r, A, 0.98), p(R, A, 0.861), p(R, a, 0.861), color, brightness);
  }
}
function ringWall(b, r, y, Y, a, A, n, color, light, dim = 0.881) {
  for (let i = 0; i < n; i++) {
    const p = (k, v, t) => [r * sin(lerp(a, A, k / n)), v, r * cos(lerp(a, A, k / n)), t];
    b.quad(p(i, y, dim), p(i + 1, y, dim), p(i + 1, Y, 1), p(i, Y, 1), color, light);
  }
}

// One continuous timber handrail above the upper gallery, broken at stairs.
function galleryRail(b, a, A) {
  const r = rear,
    n = Math.ceil(((A - a) * r) / 0.142);
  for (const [y, Y] of [
    [0.017, 0.113],
    [0.927, 1.012],
  ]) {
    ringWall(b, r - 0.043, upper + y, upper + Y, a, A, n, oak, 0.634);
    ringWall(b, r + 0.043, upper + y, upper + Y, a, A, n, oak, 0.542);
    band(b, r - 0.043, r + 0.043, upper + Y, a, A, n, maple, 0.838);
  }
  for (let i = 0; i <= n; i++) {
    const t = lerp(a, A, i / n);
    b.frame(...polar(r, t), t, 1, () => b.box(0, upper + 0.088, 0, 0.046, 0.86, 0.066, maple, 0.416));
  }
}

function platforms(b) {
  for (let k = 0; k < 4; k++) {
    for (let j = 0; j < 5; j++) {
      const y = (upper * j) / 5 + 0.004,
        r = front + j * pitch,
        q = r + pitch;
      const n = 36;
      for (let i = 0; i < n; i++) {
        const point = (a, f) => {
          const t = lerp(...sector(a, k), f / n);
          return [a * sin(t), y, a * cos(t), a === r ? 0.96 : 0.46];
        };
        b.quad(point(r, i), point(r, i + 1), point(q, i + 1), point(q, i), maple, 0.744 - 0.118 * j);
      }
      ringWall(b, q, y, (upper * (j + 1)) / 5, ...sector(q, k), n, oak, 0.739 - j * 0.117);
    }
    galleryRail(b, ...sector(rear, k));
  }
  for (let i = 0; i < 192; i++) {
    const p = (j, r, v) => [
      r * sin((tau * j) / 192),
      upper,
      r * cos((tau * j) / 192),
      v * (0.92 + 0.08 * sin((tau * j * 22) / 192)),
    ];
    const m = (rear + R) / 2;
    b.quad(p(i, rear, 0.25), p(i + 1, rear, 0.25), p(i + 1, m, 0.568), p(i, m, 0.568), oak);
    b.quad(p(i, m, 0.568), p(i + 1, m, 0.568), p(i + 1, R, 0.142), p(i, R, 0.142), oak);
  }
}

function stairsAndBays(b) {
  const { frame, box, panel, beam } = b;
  for (const [k, x0, x1] of stairRuns)
    frame(0, 0, k * quarter, 1, () => {
      const steps = 15;
      const vert = (x, j, y) => {
        const r = lerp(front, rear, j / steps);
        return [x, y, sqrt(r * r - x * x)];
      };
      for (let j = 0; j < steps; j++) {
        const y = (upper * j) / steps,
          Y = (upper * (j + 1)) / steps;
        b.quad(
          [...vert(x0, j, y), 0.687],
          [...vert(x1, j, y), 0.687],
          vert(x1, j, Y),
          vert(x0, j, Y),
          oak,
          0.825 - (0.339 * j) / steps,
        );
        const tread = (x, f, light) => [...vert(x, j + f, Y), light];
        b.quad(
          tread(x0, 0, 1.18),
          tread(x1, 0, 1.18),
          tread(x1, 0.108, 1.024),
          tread(x0, 0.108, 1.024),
          pale,
          0.952 - (0.335 * j) / steps,
        );
        b.quad(
          tread(x0, 0.108, 1),
          tread(x1, 0.108, 1),
          tread(x1, 1, 0.626),
          tread(x0, 1, 0.626),
          maple,
          0.963 - (0.335 * j) / steps,
        );
        for (const x of [x0, x1]) {
          const from = vert(x, j, 0),
            to = vert(x, j + 1, 0);
          b.quad(from, vert(x, j, Y), vert(x, j + 1, Y), to, oak, 0.485 - (0.204 * j) / steps);
        }
      }
      for (const x of [x0, x1]) {
        frame(x, 0, -quarter, 1, () => {
          const z = vert(x, 0, 0)[2],
            Z = vert(x, steps, 0)[2];
          for (let j = 0; j <= 3; j++) {
            const u = lerp(z, Z, j / 3),
              y = (upper * j) / 3;
            box(u, y, 0, 0.024, 0.892, 0.031, pale, 1.128);
          }
          for (const s of sides) beam(z, 0.888, Z, upper + 0.888, s * 0.015, 0.036, pale);
          b.quad(
            [z, 0.907, -0.015],
            [Z, upper + 0.907, -0.015],
            [Z, upper + 0.907, 0.015],
            [z, 0.907, 0.015],
            pale,
            1.123,
          );
          b.quad(
            [z, 0.869, -0.015],
            [Z, upper + 0.869, -0.015],
            [Z, upper + 0.869, 0.015],
            [z, 0.869, 0.015],
            pale,
            0.801,
          );
          for (const h of [0.192, 0.386, 0.578]) {
            beam(z, h, Z, upper + h, 0, 0.011, steel);
          }
        });
      }
    });
  for (const k of [0, 3]) {
    const a = asin(passage / rear);
    galleryRail(b, k * quarter - a, k * quarter + a);
    frame(0, 0, k * quarter, 1, () => {
      const bottom = sqrt(front * front - passage * passage);
      // The floor-level portals stop before the upper walkway.
      box(0, upper - 0.217, 8.89, passage * 2, 0.217, 2.113, maple, 0.62);
      b.slab(0, 0.001, (bottom + door) / 2, passage * 2, door - bottom, 0xe9cf9e, 0.783, boards);
      box(0, 0, door, 2 * passage, 2.335, 0.092, 0x5c4737);
      for (const s of sides) {
        panel((s * passage) / 2, 0.052, door - 0.059, passage - 0.053, 2.17, 0xbf9363, 0.633, slats, 0.756);
        box(s * 0.21, 0.867, door - 0.092, 0.035, 0.432, 0.049, steel);
        panel(s * 0.612, 1.269, door - 0.073, 0.253, 0.635, 0x574d47);
        // Painted returns above the stair stringer, with a darker reveal.
        const left = s * (passage - 0.026),
          z = 7.834;
        b.quad(
          [left, 0, z],
          [left, 0, door, 0.56],
          [left, upper, door, 0.47],
          [left, upper, z, 1.02],
          maple,
          0.548,
        );
        b.quad(
          [left, 0, bottom, 0.52],
          [left, 0.047, bottom, 1.113],
          [left, upper, z],
          [left, 0, z, 0.43],
          oak,
          0.624,
          slats,
        );
        b.quad(
          [left, 0.047, bottom],
          [s * passage, 0.047, bottom],
          [s * passage, upper, z],
          [left, upper, z],
          maple,
          0.749,
        );
        b.quad(
          [left, 0.047, bottom],
          [s * passage, 0.047, bottom],
          [s * passage, 0, bottom],
          [left, 0, bottom],
          oak,
          0.715,
        );
      }
      box(0, 2.302, door - 0.221, 0.431, 0.057, 0.068, 0xb1ffbc);
    });
  }
}

function chair(b, [r, a, y, w], i) {
  const { box, quad, frame, slab } = b;
  const color = [0x988577, 0x9c8875, 0x928071, 0x9d8b7c][i % 4];
  const half = min(w * 0.39, 0.232);
  frame(...polar(r, a), a, 1.265 - 1.121 * (y / upper), () => {
    // Contact shadows below the chair frames.
    const foot = (x, z, t) => [x, y + 0.007, z, t];
    for (const s of sides)
      quad(
        foot(s * half, -0.319, 0.855),
        foot(0, -0.319, 0.73),
        foot(0, 0.252, 0.521),
        foot(s * half, 0.252, 0.687),
        oak,
      );
    for (const s of sides) {
      const u = s * (half + 0.022);
      box(u, y, -0.234, 0.035, 0.642, 0.037, maple, 0.853);
      box(u, y, 0.173, 0.039, 0.703, 0.043, oak, 0.855);
      box(u, y + 0.593, -0.027, 0.041, 0.049, 0.464, maple, 0.754);
      box(u, y + 0.292, -0.024, 0.03, 0.042, 0.449, oak, 0.627);
    }
    box(0, y + 0.359, -0.056, half * 2, 0.084, 0.427, color, 0.913);
    slab(0, y + 0.446, -0.057, half * 1.982, 0.409, color, 1.05);
    const point = (u, v, t) => [
      u * half,
      y + 0.426 + 0.444 * v,
      0.102 + 0.102 * v - 0.037 * u * u + t,
      (1 + 0.11 * u) * (0.561 + 0.472 * v),
    ];
    for (let j = 0; j < 3; j++) {
      const a = (j * 2) / 3 - 1,
        c = a + 2 / 3;
      for (const t of [0, 0.068])
        quad(point(a, 0, t), point(c, 0, t), point(c, 1, t), point(a, 1, t), color, t ? 0.822 : 1.064);
      quad(point(a, 1, 0), point(c, 1, 0), point(c, 1, 0.068), point(a, 1, 0.068), color, 1.32);
    }
    for (const s of sides)
      quad(point(s, 0, 0), point(s, 1, 0), point(s, 1, 0.068), point(s, 0, 0.068), color, 0.912);
  });
}

// Components follow the hinge line, so the open lid and the curved rim
// coincide all the way to the tail. The lid leaves the keyboard clear.
function grand(b) {
  const { frame, shaft, box, quad, beam } = b;
  const brass = 0xd9a24e,
    enamel = 0x252329;
  frame(0, 0, pianoAngle, 1, () => {
    for (const [x, z] of [
      [-1.124, 0.639],
      [-1.124, -0.638],
      [1.096, -0.28],
    ]) {
      shaft(
        x,
        0,
        z,
        [
          [0, 0.046],
          [0.031, 0.056],
          [0.062, 0.046],
          [0.067, 0.032],
          [0.112, 0.031],
          [0.126, 0.059],
        ],
        brass,
        12,
      );
      shaft(
        x,
        0,
        z,
        [
          [0.126, 0.054],
          [0.468, 0.076],
          [0.599, 0.108],
          [0.64, 0.111],
        ],
        black,
        8,
      );
    }
    // Key bed, lyre and pedals.
    box(-1.202, 0.632, 0.007, 0.368, 0.085, 1.532, enamel);
    box(-1.07, 0.732, 0.008, 0.152, 0.146, 1.544, black);
    box(-1.078, 0.874, 0.008, 0.163, 0.019, 1.538, enamel);
    for (const s of sides) {
      box(-1.203, 0.702, s * 0.729 + 0.007, 0.348, 0.143, 0.077, black);
      box(-0.942, 0.16, s * 0.095, 0.06, 0.49, 0.034, black);
      beam(-0.917, 0.204, -0.621, 0.659, s * 0.095, 0.015, enamel);
    }
    box(-0.951, 0.101, 0, 0.126, 0.076, 0.288, enamel);
    for (const s of [-1, 0, 1]) {
      box(-1.044, 0.113, 0.056 * s, 0.155, 0.024, 0.032, brass);
      box(-0.949, 0.138, 0.056 * s, 0.016, 0.49, 0.016, brass);
    }
    for (let j = 0; j < 52; j++) {
      const z = lerp(-0.681, 0.695, (j + 0.5) / 52);
      box(-1.261, 0.719, z, 0.222, 0.033, 0.025, 0xfffbeb);
      if (j < 51 && ![1, 4].includes(j % 7)) box(-1.217, 0.751, z + 0.013, 0.141, 0.017, 0.015, black);
    }
    // The fan origin sits inside the kernel of the curved piano outline.
    const hull = rim.map(([x, z]) => [max(-1.024, x), z]);
    const lift = (z) => 1.017 + (z + 0.759) * 0.483;
    for (let i = 0; i < hull.length; i++) {
      const [x, z] = hull[i],
        [X, Z] = hull[(i + 1) % hull.length];
      const k = 0.418 + 1.955 * cos(i * 0.188) ** 6;
      for (const [y, Y, color] of [
        [0.625, 0.646, black],
        [0.646, 1.001, enamel],
        [1.001, 1.009, brass],
      ]) {
        quad([x, y, z, 0.72], [X, y, Z, 0.86], [X, Y, Z, 1.4], [x, Y, z, 1.18], color, k);
      }
      const t = lift(z),
        T = lift(Z);
      quad([x, t, z], [X, T, Z], [X, T + 0.036, Z], [x, t + 0.036, z], enamel, k * 1.33);
      for (const [h, color] of [
        [0.627, black],
        [0.922, 0x945325],
      ]) {
        const o = [-0.505, h, -0.274];
        quad(o, [x, h, z], [X, h, Z], o, color);
      }
      for (const d of [0, 0.036]) {
        const o = [-0.505, lift(-0.274) + d, -0.274, 1.3];
        quad(o, [x, t + d, z, 0.817], [X, T + d, Z, 0.817], o, d ? enamel : black);
      }
    }
    for (let i = 0; i < 82; i++) {
      const v = i / 81,
        z = lerp(-0.654, 0.68, v);
      // Keep the string ends just inside the narrowing tail.
      const side = hull.findIndex((p, j) => j > 0 && p[1] >= z - 0.088);
      const [a, u] = hull[side - 1],
        [c, w] = hull[side];
      const x = lerp(a, c, (z - 0.088 - u) / (w - u)) - 0.097;
      quad(
        [-0.934, 0.934, z],
        [x, 0.934, z - 0.088],
        [x, 0.934, z - 0.084],
        [-0.934, 0.934, z + 0.004],
        i < 24 ? 0x572e20 : champagne,
      );
    }
    for (const z of [-0.665, -0.152, 0.167, 0.449]) {
      const x = 1.23 - 2.232 * ((z + 0.654) / 1.334) ** 2;
      box((x - 0.933) / 2, 0.954, z, x + 0.933, 0.024, 0.033, brass);
    }
    frame(-0.747, 0, -quarter, 1, () => {
      const v = 0.496,
        V = 0.676,
        y = 0.986,
        Y = lift(V);
      for (const s of sides) {
        beam(v, y, V, Y, 0.011 * s, 0.024, black);
        quad(
          [v + s * 0.012, y, -0.011],
          [v + s * 0.012, y, 0.011],
          [V + s * 0.012, Y, 0.011],
          [V + s * 0.012, Y, -0.011],
          enamel,
        );
      }
    });
    // Padded bench.
    frame(-1.823, 0.006, 0, 1, () => {
      box(0, 0.394, 0, 0.403, 0.084, 0.706, black);
      box(0, 0.478, 0, 0.415, 0.043, 0.706, enamel);
      for (let i = -1; i <= 1; i++)
        for (let j = -2; j <= 2; j++) {
          box(i * 0.134, 0.519, j * 0.139, 0.131, 0.015, 0.135, 0x2a292f, 0.956 + b.random() * 0.264);
        }
      for (const s of sides) for (const t of sides) box(s * 0.16, 0, t * 0.31, 0.041, 0.402, 0.046, black);
    });
  });
}

function enclosure(b) {
  const { frame, quad, box, panel } = b;
  ringWall(b, R, -0.08, upper, 0, tau, 180, 0x674936, 0.69);
  for (let i = 0; i < 180; i++) {
    const p = (j, y, k) => {
      const a = (j * tau) / 180;
      const light = 0.782 + 0.131 * cos(8 * a) + 0.117 * cos(4 * a) - 0.075 * sin(13 * a);
      return [R * sin(a), y, R * cos(a), light * k];
    };
    for (const [y, Y, k, K] of [
      [upper, 3.126, 0.286, 0.386],
      [3.126, 4.687, 0.386, 0.864],
      [4.687, 5.59, 0.864, 0.509],
    ]) {
      quad(p(i, y, k), p(i + 1, y, k), p(i + 1, Y, K), p(i, Y, K), 0xa88765);
    }
  }
  ringWall(b, R, 5.59, H, 0, tau, 180, 0x58402c, 0.682);
  ringWall(b, R - 0.024, upper, upper + 0.084, 0, tau, 180, umber, 0.555);
  for (const a of [-1.844, 0.273, 1.598, -2.795]) {
    frame(...polar(R - 0.106, a), a + PI, 1, () => {
      box(0, upper, 0, 1.892, 2.21, 0.101, 0x47382f);
      for (const s of sides) {
        panel(s * 0.446, upper + 0.011, 0.052, 0.877, 2.125, 0x8f7556, 0.624, slats, 0.618);
        box(s * 0.122, upper + 0.918, 0.079, 0.044, 0.377, 0.037, steel, 0.922);
        panel(s * 0.481, upper + 1.19, 0.069, 0.172, 0.486, 0x332b27);
      }
      box(0, upper + 2.21, 0.063, 0.371, 0.142, 0.108, 0x25a568);
      box(0, upper + 2.23, 0.122, 0.183, 0.092, 0.009, 0xc4ffc6);
    });
  }
  // Above the fabric, alternating convex diffusers catch the light.
  for (let j = 0; j < 16; j++) {
    const p = (s, h, k) => {
      const t = (tau * (j + s)) / 16,
        r = R - 0.122 - (0.42 + 0.163 * (j % 2)) * sin(s * PI);
      return [r * sin(t), h, r * cos(t), k * (0.68 + 0.32 * sin(s * PI))];
    };
    for (let i = 0; i < 14; i++) {
      const u = i / 14,
        v = u + 1 / 14;
      quad(
        p(u, 7.835, 0.961),
        p(v, 7.835, 0.961),
        p(v, 13.422, 0.368),
        p(u, 13.422, 0.368),
        j % 2 ? 0x58381f : 0x9a7c5c,
      );
    }
  }
}

function curtains(b) {
  const { frame, box, quad } = b;
  const r = 9.661,
    y = 5.503,
    Y = 7.841;
  const gold = 0xc08b43;
  const n = 298;
  for (let i = 0; i < n; i++) {
    const k = 0.697 + 0.201 * b.random() + 0.104 * cos(i * 0.418);
    const fold = (u, t) => {
      const f = ((i + u) * tau) / n,
        a = f + 0.0028 * sin(54 * f + t) + 0.00172 * cos(77 * f - t * 2.27);
      const d = r - 0.08 * cos(u * tau) + 0.031 * sin(36 * a) - t * 0.011;
      const lit = 0.635 + 0.457 * cos(u * tau - 0.425 - 0.388 * sin(44 * a));
      return [
        d * sin(a),
        lerp(y + 0.034 * sin(29 * a) + 0.007 * cos(105 * a), Y, t),
        d * cos(a),
        lit * (1 - 0.18 * t),
      ];
    };
    for (let j = 0; j < 6; j++) {
      const a = j / 6,
        c = (j + 1) / 6;
      quad(fold(a, 0), fold(c, 0), fold(c, 1), fold(a, 1), gold, k);
    }
  }
  band(b, r + 0.093, R, 5.581, 0, tau, 180, 0x433023, 0.771);
  ringWall(b, r, Y - 0.013, Y + 0.109, 0, tau, 180, grey, 0.621);
  band(b, 9.256, R, Y + 0.128, 0, tau, 180, pale, 0.916);
  ringWall(b, 9.256, Y + 0.128, Y + 0.684, 0, tau, 180, 0xf5e2bd, 0.706, 0.906);
  band(b, 9.256, R, Y + 0.684, 0, tau, 180, maple, 0.791);
  for (let j = 0; j < 36; j++) {
    const a = (j * tau) / 36;
    frame(...polar(9.404, a), a, 1, () => {
      box(0, Y - 0.043, 0, 0.272, 0.177, 0.258, steel, 0.884);
      box(0, Y - 0.042, -0.134, 0.243, 0.136, 0.019, pale, 1.01);
      if (j % 3 === 0) {
        box(0, Y - 0.186, 0, 0.043, 0.154, 0.041, grey);
        fixture(b, 0, Y - 0.582, -0.023, true);
        box(0, Y + 0.684, -0.018, 0.021, H - Y - 0.684, 0.024, steel, 0.882);
      }
    });
  }
}

function fixture(b, x, y, z, on) {
  b.shaft(
    x,
    y,
    z,
    [
      [0, 0.093],
      [0.051, 0.11],
      [0.083, 0.098],
      [0.263, 0.092],
      [0.332, 0.117],
      [0.377, 0.074],
      [0.377, 0],
    ],
    steel,
    10,
  );
  b.shaft(
    x,
    y,
    z,
    [
      [0, 0.091],
      [0, 0.078],
      [0.012, 0.078],
      [0.012, 0],
    ],
    on ? 0xfffbd3 : 0x3a342d,
    10,
  );
  b.box(x, y + 0.361, z, 0.047, 0.146, 0.045, grey);
}

function catwalks(b) {
  const { slab, frame, box } = b;
  slab(0, H, 0, 26, 26, 0x5f4c3c, 0.515);
  for (const a of [pianoAngle, pianoAngle + quarter]) {
    frame(0, 0, a, 0.736, () => {
      for (let j = -9; j <= 9; j++) {
        const z = j * 1.166;
        box(0, H - 0.17, z, 2 * sqrt(R * R - z * z), 0.163, 0.11, 0x94816e, 0.897);
      }
      for (let j = -2; j <= 2; j++) {
        const z = j * 3.775,
          L = 2 * sqrt(R * R - z * z) + 0.69,
          y = 11.035 + (a === pianoAngle ? 0.095 : 0);
        box(0, y, z, L, 0.084, 0.654, grey, 0.819);
        for (const s of sides) {
          const v = z + s * 0.354;
          box(0, y - 0.05, v, L, 0.172, 0.061, steel);
          for (const h of [0.399, 0.675, 1.027]) box(0, y + h, v, L, 0.029, 0.027, steel);
          for (let i = -7; i <= 7; i++) {
            const x = 1.4 * i;
            if (abs(x) > L / 2 - 0.057) continue;
            box(x, y, v, 0.031, i % 3 === 0 ? H - y : 1.049, 0.037, steel, 0.812);
            if ((i + j) % 3 === 0) {
              fixture(b, x, y - 0.526, v, i % 2 === 0);
              box(x, y - 0.207, v, 0.267, 0.039, 0.045, grey);
            }
          }
        }
        for (let i = -4; i <= 4; i++) {
          const v = z + 0.056 * i;
          box(0, y - 0.041, v, L, 0.039, 0.032, 0x504436);
        }
      }
    });
  }
}

export function makeMusic(T) {
  const b = builder(T, "W18 · Thomas Tull Concert Hall"),
    p = musicPlan();
  atlas(b);
  b.slab(0, -0.018, 0, 25, 25, 0x8b6741);
  plankFloor(b);
  platforms(b);
  stairsAndBays(b);
  p.seats.forEach((s, i) => chair(b, s, i));
  grand(b);
  enclosure(b);
  curtains(b);
  catwalks(b);
  const group = complete(b, p);
  group.userData.grade = grade;
  return group;
}
