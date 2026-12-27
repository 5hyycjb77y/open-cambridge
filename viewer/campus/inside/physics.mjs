// Ground level of 6C. Reconstruct the two atrium arms and the gallery
// facing Building 8 around the circulation axes. See CENTRAL.md for limits.
import { builder } from "./lobbies.mjs";
import { paintTile } from "./study-kit.mjs";
const { PI, cos, sin } = Math;
const pale = 0xede9db,
  bronze = 0x393b3c,
  ivory = 0xebe3c8,
  blue = 0x95b6bf,
  black = 0x27383f;
export function inPhysics(plan, x, z) {
  const [l, n, r, s] = plan.physics.outer;
  return x >= l && x <= r && z >= n && z <= s;
}
const masonry = [541, 14, 468, 490],
  glazing = [3, 529, 1016, 486];
const colors = [0x156198, 0xe6b023, 0x278a72, 0xd54935, 0xb42c58, 0x804e9a];
// Original circles and arcs on a 15-square grid. These are stand-ins for
// the commissioned terrazzo, not replicas of the compositions in situ.
function paving(b, room) {
  const { slab, quad } = b;
  const [l, n, r, s] = room.outer,
    mid = (l + r) / 2;
  slab(mid, 0, (n + s) / 2, r - l, s - n, 0x9e9688, 0.85, b.grain);
  const tile = (x, z, k) => {
    const w = 18 * 0.3048;
    slab(x, 0.003, z, w, w, 0xf5f4e8);
    const col = (i) => colors[(k + i) % 6];
    slab(x, 0.006, z, w - 0.34, w - 0.34, col(1));
    slab(x, 0.009, z, w - 0.76, w - 0.76, col(2));
    for (let i = 0; i < 5; i++) {
      const h = 0.63 + i * 0.335;
      for (let j = 0; j < 24; j++) {
        const p = (a, t) => [x + t * cos((a * PI) / 12), 0.011, z + t * sin((a * PI) / 12)];
        const lo = i === 0 ? 0 : h - 0.339;
        const shade = col((i + (j + k * 2 >= 24 ? 3 : 0) + Math.floor((j + k * 3) / 6)) % 6);
        quad(p(j, lo), p(j + 1, lo), p(j + 1, h), p(j, h), shade, 0.92 + 0.17 * sin(j * 1.04));
      }
    }
    slab(x, 0.015, z, 0.87, 0.87, col(4));
    for (let i = -2; i <= 2; i++) {
      const d = x + i * 0.88;
      quad(
        [d - 0.18, 0.017, z + 2.64],
        [d + 0.18, 0.017, z + 2.64],
        [d + 0.53, 0.017, z + 1.98],
        [d + 0.19, 0.017, z + 1.98],
        col(i + 4),
      );
    }
  };
  for (let j = 0; j < 6; j++) {
    tile(l + 3.1, 7.11 + j * 6.39, j);
    tile(r - 3.1, 7.11 + j * 6.39, 14 - j);
  }
  for (let i = -1; i <= 1; i++) tile(mid + 6.03 * i, 7.11, 7 + i);
}
function finishes(b) {
  const c = b.ctx,
    r = b.random;
  paintTile(c, masonry, (w, h) => {
    c.fillStyle = "#b49e7d";
    c.fillRect(-3, -3, w + 6, h + 6);
    for (let i = 0; i < 33; i++)
      for (let j = -1; j < 12; j++) {
        c.fillStyle = ["#d1b998", "#dac199", "#dac7a8", "#e2caac"][Math.floor(r() * 4)];
        c.fillRect(40 * j + (i % 2) * 20, i * 15, 39.4, 14.2);
      }
  });
  paintTile(c, glazing, (w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#24323c");
    g.addColorStop(0.46, "#55727e");
    g.addColorStop(0.7, "#8b9b9f");
    g.addColorStop(1, "#374956");
    c.fillStyle = g;
    c.fillRect(-3, -3, w + 6, h + 6);
    for (let i = 0; i < 15; i++) {
      c.fillStyle = "#dae9ec30";
      c.fillRect(20 + 90 * i, 0, 5, 484);
      c.fillStyle = "#ffedba";
      c.fillRect(60 + 136 * i, 83, 98, 4);
    }
    c.fillStyle = "#ebe9dd24";
    c.beginPath();
    c.moveTo(210, 0);
    c.lineTo(770, 0);
    c.lineTo(380, 485);
    c.lineTo(0, 485);
    c.fill();
  });
}
function exterior(b, length, from = 0) {
  const { box, panel } = b;
  const bays = Math.max(1, Math.round(length / 4)),
    w = length / bays;
  for (let i = 0; i < bays; i++) {
    const x = from + (i + 0.5) * w;
    for (let j = 0; j < 4; j++) {
      const y = j * 4.18;
      panel(x, y, 0, w + 0.003, 4.19, 0xfffbf2, 0.98 + j * 0.076, masonry, 0.75);
      const u = w * 0.643;
      box(x, y + 0.57, 0.052, u + 0.18, 2.985, 0.12, bronze);
      panel(x, y + 0.689, 0.118, u - 0.019, 2.786, 0xffffff, 0.8 + j * 0.19, glazing);
      for (const k of [-1, 0, 1]) box(x + u * k * 0.25, y + 0.63, 0.144, 0.033, 2.84, 0.045, black);
      for (const k of [1.27, 2.12, 2.85]) box(x, y + k, 0.145, u, 0.025, 0.042, black);
      box(x, y + 0.482, 0.126, u + 0.274, 0.102, 0.27, ivory);
    }
    box(x, 0, 0.104, w, 0.325, 0.215, pale);
  }
}
function core(b, len) {
  const { panel, box, shaft } = b;
  const n = Math.max(1, Math.round(len / 4.14)),
    w = len / n;
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * w;
    panel(x, 0, 0, w + 0.003, 3.98, pale, 0.84, b.grain, 0.66);
    box(x, 0.03, 0.05, w, 0.194, 0.085, 0x928d7e);
    if (i % 3 === 0) {
      box(x, 0, 0.083, 1.88, 2.76, 0.125, black);
      panel(x, 0.14, 0.149, 1.72, 2.527, 0xffffff, 0.76, glazing);
      box(x, 0.06, 0.188, 0.065, 2.65, 0.088, bronze);
    }
    for (let j = 1; j <= 3; j++) {
      const y = j * 4.18;
      panel(x, y, 0, w + 0.01, 4.24, 0xffffff, 1, glazing);
      box(x, y - 0.53, 0.74, w + 0.01, 0.53, 1.52, ivory);
      box(x, y - 0.52, 1.51, w, 0.13, 0.026, 0x756f67);
      box(x, y + 0.95, 1.432, w, 0.06, 0.065, bronze);
      for (let k = 0; k < 4; k++) box(x - w * 0.5 + (k * w) / 4, y, 1.432, 0.026, 0.97, 0.024, 0x555e5d);
      if (i % 2 === 0)
        shaft(
          x,
          y,
          1.16,
          [
            [0, 0.19],
            [3.7, 0.19],
          ],
          pale,
          16,
        );
      box(x, y - 0.581, 1, w * 0.59, 0.025, 0.11, 0xffffff, 1.65);
      box(x - w / 2, y, 0.05, 0.065, 3.68, 0.083, bronze);
    }
  }
}
export function makePhysics(T, room) {
  const b = builder(T, "6C · Green Center for Physics");
  const { frame, box, slab } = b;
  const [l, n, r, s] = room.outer,
    [L, N, R, S] = room.inner,
    [a, d] = room.gap;
  const m = (l + r) / 2;
  finishes(b);
  paving(b, room);
  frame(l, n, 0, 1, () => exterior(b, r - l));
  frame(r, s, PI, 1, () => exterior(b, r - l));
  frame(l, s, PI / 2, 1, () => exterior(b, s - n));
  frame(r, n, -PI / 2, 1, () => {
    exterior(b, a - n);
    exterior(b, s - d, d - n);
    box((a + d) / 2 - n, 4.194, 0.01, d - a, 12.55, 0.11, ivory);
    for (const t of [a, d]) box(t - n, 0, 0.085, 0.125, 4.21, 0.156, bronze);
    box((a + d) / 2 - n, 3.73, 0.07, d - a, 0.47, 0.12, pale);
  });
  frame(R, N, PI, 1, () => core(b, R - L));
  frame(L, S, 0, 1, () => core(b, R - L));
  frame(L, N, -PI / 2, 1, () => core(b, S - N));
  frame(R, S, PI / 2, 1, () => core(b, S - N));
  for (let i = 0; i <= 4; i++) {
    const z = 13 + i * 6.28;
    for (const x of [l + 3.1, r - 3.1]) {
      const y = i % 2 ? 8.36 : 4.18;
      box(x, y - 0.51, z, 6.2, 0.51, 2.01, pale);
      for (const side of [-1, 1]) {
        box(x, y + 0.952, z + side * 0.991, 6.2, 0.048, 0.049, bronze);
        for (let q = -3; q <= 3; q++) box(x + q, y, z + side * 0.991, 0.039, 0.96, 0.042, black);
      }
    }
  }
  slab(m, 16.735, (n + s) / 2, r - l, s - n, 0xf0fbff, 1.17);
  for (let i = 0; i <= 15; i++) box(l + (i * (r - l)) / 15, 16.491, (n + s) / 2, 0.067, 0.24, s - n, blue);
  for (let i = 0; i <= 20; i++) box(m, 16.348, n + (i * (s - n)) / 20, r - l, 0.37, 0.089, pale);
  return b.finish();
}
