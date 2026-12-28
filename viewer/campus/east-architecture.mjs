import { axis, V, edges, dist, glazing, panes, glass, metal, brick } from "./west-geometry.mjs";
import { arc, rect, unit, mix } from "./west-plan.mjs";
import { domeProfiles, site4 } from "./east-plan.mjs";
import { bushBuilding } from "./east-bush.mjs";
import { rogers } from "../avenue-south.mjs";
import { bosworth, leeBuilding } from "../avenue-campus.mjs";
import roofLevels from "./east-roofs.json" with { type: "json" };

const limestone = 0xd8cdba,
  chalk = 0xefe6d3,
  trim = 0xb6aa96,
  granite = 0x918877,
  steel = 0x384447,
  slate = 0x595d5d;
const circle = (x, z, r, n) => arc(x, z, r, 0, Math.PI * 2, n).slice(0, -1);
// Join corresponding rings without adding hidden disks between courses.
function join(g, a, b, lo, hi, col, kind = 0) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    g.quad(V(a[i], lo), V(a[j], lo), V(b[j], hi), V(b[i], hi), col, kind);
  }
}
function profile(g, x, z, rings, n, tint) {
  let [r, h] = rings[0],
    prev = circle(x, z, r, n);
  for (const [s, y] of rings.slice(1)) {
    const next = circle(x, z, s, n);
    join(g, prev, next, h, y, tint(h, y, r, s));
    h = y;
    prev = next;
    r = s;
  }
  g.flat(prev, h, tint(h, h, r, r));
}
function dome(g, index) {
  const [, x, z, rings] = domeProfiles[index],
    [r, y] = rings.at(-1);
  profile(g, x, z, rings, 96, (a, b, u, v) =>
    a === b && a === y
      ? 0x8ca9b1
      : b - a < 0.45
        ? v > u
          ? granite
          : trim
        : a >= (index ? 31.3 : 41.6)
          ? 0xe4dac8
          : limestone,
  );
  for (let i = 0; i < 16; i++) {
    const q = (i * Math.PI) / 8;
    g.beam([x, z], [x + r * Math.cos(q), z + r * Math.sin(q)], 0.07, y + 0.015, y + 0.1, steel);
  }
  for (const f of [0.36, 0.7, 0.99]) g.ring(circle(x, z, r * f, 36), 0.08, y + 0.02, y + 0.11, steel);
  if (!index) {
    for (let i = 0; i < 72; i++) {
      const a = (i * Math.PI) / 36;
      const p = (t) => [x + 20.635 * Math.cos(t), z + 20.635 * Math.sin(t)];
      g.wall(p(a), p(a + 0.003), 32.2, 36.4, trim);
    }
    g.box(x - 3.8, z + 20.48, 7.6, 0.29, 33.1, 35.79, chalk);
    g.box(x - 3.59, z + 20.78, 7.18, 0.02, 33.33, 35.59, limestone);
  }
}
// Incised lettering. Kept in the same triangle batch as the portico for
// selecting the right building from the city walk, including on mobile.
const glyphs = {
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  C: [15, 16, 16, 16, 16, 16, 15],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [15, 16, 16, 19, 17, 17, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [14, 4, 4, 4, 4, 4, 14],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 25, 21, 21, 19, 17, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4],
  W: [17, 17, 17, 21, 21, 27, 17],
  Y: [17, 17, 10, 4, 4, 4, 4],
};
function inscription(g, a, b, h, ht, text, color) {
  const { len, at } = axis(a, b),
    dx = len / (text.length * 7 - 2);
  [...text].forEach((c, i) =>
    glyphs[c]?.forEach((line, j) => {
      for (let k = 0; k < 5; k++)
        if (line & (16 >> k)) {
          let t = k;
          while (t < 4 && line & (16 >> (t + 1))) t++;
          const y = h + ((6 - j) * ht) / 7;
          g.wall(at((i * 7 + k) * dx), at((i * 7 + t + 1) * dx), y, y + ht / 7, color);
          k = t;
        }
    }),
  );
}
function column(g, x, z, base, top, r, front) {
  g.box(x - r * 1.33, z - r * 1.33, r * 2.66, r * 2.66, base, base + 0.48, trim);
  profile(
    g,
    x,
    z,
    [
      [r * 1.24, base + 0.46],
      [r * 1.24, base + 0.72],
      [r, base + 1],
      [r * 0.81, top - 1.21],
      [r * 0.95, top - 1.02],
      [r * 0.95, top - 0.83],
      [r * 1.17, top - 0.58],
      [r * 1.17, top - 0.35],
    ],
    20,
    (l, h) => (h - l > 3 ? limestone : chalk),
  );
  g.box(x - r * 1.27, z - r * 1.27, r * 2.54, r * 2.54, top - 0.36, top, chalk);
  for (const dir of [-1, 1]) {
    const c = front(x, z, dir * r * 0.86, r * 0.88);
    for (const [rad, col, d] of [
      [0.47, trim, 0.02],
      [0.34, chalk, 0.06],
      [0.17, granite, 0.09],
    ]) {
      for (let i = 0; i < 12; i++) {
        const p = (j) =>
          V(front(...c, Math.cos((j * Math.PI) / 6) * rad, d), top - 0.71 + Math.sin((j * Math.PI) / 6) * rad);
        g.tri(V(front(...c, 0, d), top - 0.71), p(i), p(i + 1), col);
      }
    }
  }
}
// Reuse the original Mass Ave study in both views. Its pen uses feet along
// a single façade, with box rotation for grille diagonals and handrails.
function avenue(g, draw, row, a, b, h, fine) {
  const { len, at } = axis(a, b),
    point = (x, z) => at(x / unit, z / unit);
  const pen = {
    box(x, y, z, w, height, d, c, angle = 0, yaw = 0) {
      const co = Math.cos(angle),
        si = Math.sin(angle),
        cw = Math.cos(yaw),
        sw = Math.sin(yaw);
      const end = (i, j, k) => {
        const u = i * w * 0.5 * co - j * height * 0.5 * si;
        return V(
          point(x + cw * u + sw * k * d * 0.5, z - sw * u + cw * k * d * 0.5),
          (y + height * 0.5 + i * w * 0.5 * si + j * height * 0.5 * co) / unit,
        );
      };
      for (const s of [-1, 1]) {
        g.quad(end(s, -1, -1), end(s, 1, -1), end(s, 1, 1), end(s, -1, 1), c);
        g.quad(end(-1, s, -1), end(1, s, -1), end(1, s, 1), end(-1, s, 1), c);
        g.quad(end(-1, -1, s), end(1, -1, s), end(1, 1, s), end(-1, 1, s), c);
      }
    },
    glass(x, y, z, w, height, kind) {
      g.wall(
        point(x - w / 2, z),
        point(x + w / 2, z),
        y / unit,
        (y + height) / unit,
        kind === 4 ? 0x32414a : 0x617079,
        glass,
      );
    },
    column(x, y, z, d, height, c) {
      g.pole(...point(x, z), d / (2 * unit), y / unit, (y + height) / unit, c, d > 2 ? 24 : 6);
    },
    sign(x, y, z, w, height, label, bg, col) {
      const edge = w * 0.435;
      inscription(
        g,
        point(x - edge, z + 0.22),
        point(x + edge, z + 0.22),
        (y + height * 0.22) / unit,
        (height * 0.56) / unit,
        label,
        col,
      );
    },
  };
  draw({ w: len * unit, h: h * unit, row, front: true, fine }, pen);
}
function portico(g, a, b, count) {
  const { len, at } = axis(a, b),
    top = 21.6;
  const front = (x, z, t, d) => [x + t, z + d];
  const course = (x, w, low, hi, d, c, back = -0.15) =>
    g.mass([at(x, back), at(x + w, back), at(x + w, d), at(x, d)], low, hi, c);
  for (let j = 0; j < 10; j++)
    course(-0.6, len + 1.2, j * 0.18, j * 0.18 + 0.2, 9.7 - 0.49 * j, j % 2 ? 0xbab09f : 0xccc2ac);
  course(0, len, 1.8, 1.97, 4.95, granite);
  const pad = 1.83,
    spacing = (len - pad * 2) / (count - 1);
  for (let i = 0; i < count; i++) {
    let t = pad + i * spacing;
    column(g, ...at(t, 3.05), 1.96, top, 1.07, front);
    if (i === count - 1) continue;
    let w = spacing - 1.34,
      u = t + (spacing - w) / 2;
    course(u - 0.22, w + 0.44, 1.98, top - 0.1, 0.2, granite);
    glazing(g, at(u, 0.31), at(u + w, 0.31), 2, top - 0.39, 4, 7, steel, 0.105);
    for (let k = 1; k <= 3; k++) course(u - 0.04, w + 0.08, 1.94 + k * 4.91, 2.28 + k * 4.91, 0.51, steel);
    if (Math.abs(i - (count - 2) / 2) < 1.6) {
      course(u, w, 2, 5.45, 0.57, 0x4b3526);
      for (let j = 0; j < 2; j++) {
        const x = u + w * (0.04 + 0.5 * j);
        g.wall(at(x, 0.59), at(x + 0.412 * w, 0.59), 2.57, 5.28, 0x38403c, glass);
        course(x + w * (j ? 0.01 : 0.36), 0.07, 3.03, 4.33, 0.71, 0xe4b264, 0.58);
      }
    }
  }
  const bands = [
    [0, 0.49, 4.5, chalk],
    [0.49, 0.8, 4.72, trim],
    [0.8, 1.18, 4.85, chalk],
    [1.18, 2.93, 4.62, limestone],
    [2.93, 3.3, 5.03, chalk],
    [3.3, 3.84, 4.98, granite],
    [3.84, 4.4, 5.47, chalk],
    [4.4, 4.65, 5.61, trim],
    [4.65, 6.94, 4.89, limestone],
    [6.94, 7.22, 5.19, chalk],
  ];
  for (const [lo, hi, depth, c] of bands) course(-0.46, len + 0.92, top + lo, top + hi, depth, c);
  g.flat([at(0), at(len), at(len, 4.4), at(0, 4.4)], top - 0.03, trim);
  for (let i = 0.2; i < len; i += 0.81) course(i, 0.48, top + 3.28, top + 3.8, 5.3, limestone, 4.95);
  inscription(
    g,
    at(5, 4.66),
    at(len - 5, 4.66),
    top + 1.6,
    0.88,
    "MASSACHUSETTS INSTITUTE OF TECHNOLOGY",
    0x665f50,
  );
}
function sides(r, callback) {
  let a = 0;
  edges(r, (p, q) => (a += p[0] * q[1] - p[1] * q[0]));
  edges(r, (p, q) => {
    if (dist(p, q) > 0.38) callback(...(a > 0 ? [q, p] : [p, q]));
  });
}
function classical(g, [r, ...holes], h, n, col, fine, skip = () => false) {
  const cornice = h - 3.35;
  g.mass(r, -0.45, h, col, slate, 0, holes);
  for (const ring of [r, ...holes])
    sides(ring, (p, q) => {
      const [a, b] = ring === r ? [p, q] : [q, p];
      const { len, at } = axis(a, b);
      if (skip(a, b)) return;
      const band = (lo, hi, d, c) => g.wall(at(0, d), at(len, d), lo, hi, c);
      band(0.05, 1.54, 0.07, granite);
      band(1.54, 1.83, 0.09, chalk);
      band(cornice - 0.32, cornice + 0.36, 0.12, trim);
      if (len > 3) {
        g.beam(a, b, 1.47, cornice + 0.32, cornice + 0.77, chalk);
        g.beam(a, b, 0.77, h - 0.44, h + 0.03, limestone);
      }
      if (len < 4.35) return;
      const count = Math.max(1, Math.round((len - 1.2) / 4.72)),
        step = (len - 1.44) / count;
      const dy = (cornice - 2.1) / n;
      for (let i = 0; i < count; i++) {
        const u = 0.72 + i * step,
          w = step * 0.685,
          x = u + (step - w) * 0.5;
        for (let j = 0; j < n; j++) {
          const bot = 2.25 + dy * j,
            top = bot + dy * 0.735;
          g.wall(at(x - 0.12, 0.11), at(x + w + 0.12, 0.11), bot - 0.13, top + 0.17, 0x605b52);
          g.wall(at(x, 0.165), at(x + w, 0.165), bot, top, panes[(i * 3 + j) % 5], glass);
          if (fine) {
            for (const k of [0.33, 0.67])
              g.wall(at(x + w * k - 0.05, 0.2), at(x + w * k + 0.05, 0.2), bot, top, 0xa4a599);
            for (const k of [0.34, 0.71])
              g.wall(
                at(x, 0.225),
                at(x + w, 0.225),
                bot + (top - bot) * k,
                bot + (top - bot) * k + 0.09,
                0x9fa29b,
              );
            g.wall(at(x - 0.2, 0.25), at(x + w + 0.2, 0.25), bot - 0.34, bot - 0.105, chalk);
          }
        }
        if (fine && step > 3.3)
          g.beam(at(u + 0.05, 0.05), at(u + 0.46, 0.05), 0.64, 1.8, cornice - 0.22, limestone);
      }
      if (fine) for (let j = 0; j < n; j++) band(1.85 + j * dy, 1.94 + j * dy, 0.15, trim);
      if (len > 9 && fine)
        for (let i = 2; i < len - 2; i += 2.58)
          g.wall(at(i, 0.08), at(i + 1.6, 0.08), h - 2.23, h - 1.08, 0x5c6566, glass);
    });
}
function main(g, small, fine) {
  const wing = (x, z, w, d, h, skip) => classical(g, [rect(x, z, w, d)], h, 4, limestone, fine, skip);
  if (!small) {
    wing(1882.6, 950.3, 45.1, 43.5, 29.35);
    wing(1874.5, 993.8, 59.92, 16.7, 29.28, (a, b) => a[1] === b[1] && a[1] > 1010);
    portico(g, [1879.38, 1010.5], [1931.19, 1010.5], 10);
  } else {
    wing(1761, 938.8, 24.7, 40.4, 26.2, (a, b) => a[0] === b[0] && a[0] === 1761);
    avenue(g, bosworth, 17064, [1761, 938.8], [1761, 979.2], 26.2, fine);
    wing(1796.3, 986.2, 22.1, 21.9, 26);
    wing(1761, 979.2, 35.3, 35.5, 28.1, (a, b) => a[0] === b[0] && a[0] <= 1761);
    avenue(g, rogers, 17064, [1761, 982.67], [1761, 982.67 + 80.75 / unit], 79.01 / unit, fine);
  }
  dome(g, +small);
}
function pavilion(g, x, z, h, patina) {
  g.box(x - 9.38, z - 9.38, 18.76, 18.76, h - 0.6, h + 0.76, trim);
  let prev = rect(x - 9, z - 9, 18, 18),
    y = h + 0.76;
  for (const [r, d] of [
    [8.4, 0.82],
    [8.6, 0.24],
    [7, 1.4],
    [7.2, 0.28],
    [4.25, 1.87],
  ]) {
    const next = rect(x - r, z - r, r * 2, r * 2);
    join(g, prev, next, y, y + d, d < 0.3 ? 0x292e2f : patina ? 0x58877b : 0x4c5254, metal);
    prev = next;
    y += d;
  }
  g.mass(prev, y, y + 0.47, steel, 0x889c9d);
  for (let j = -3; j <= 3; j += 1.5) {
    g.wall([x + j, z - 4], [x + j, z + 4], y + 0.44, y + 0.63, steel);
    g.wall([x - 4, z + j], [x + 4, z + j], y + 0.44, y + 0.63, steel);
  }
}

function green(g) {
  const c = 0xc6b9a0;
  for (const x of [2158.9, 2195.4]) g.box(x, 1005.2, 3.6, 17.3, -0.4, 98.9, c, trim);
  g.box(2171, 1007.8, 15.4, 10, -0.5, 12, 0x414d50, slate, glass);
  g.box(2162.3, 1005.1, 33.2, 17.2, 9.4, 99.1, 0x3b484d, slate, glass);
  for (const z of [1004.68, 1022.72]) {
    for (let j = 0; j < 19; j++) {
      const lo = 10 + 4.5 * j;
      g.box(2162.25, z - 0.6, 33.32, 1.2, lo, lo + 1.19, c);
      g.box(2162.25, z - 0.43, 33.32, 0.86, lo + 2.14, lo + 2.31, trim);
    }
    for (let i = 0; i <= 9; i++) {
      const x = 2162.7 + 3.6 * i;
      g.box(x - 0.57, z - 0.82, 1.14, 1.64, 9.5, 99.2, c);
      if (i % 3 === 0) g.box(x - 0.95, z - 0.76, 1.9, 1.52, -0.5, 10, c);
    }
    g.box(2162.2, z - 0.61, 33.3, 1.22, 91, 98.7, c);
  }
  g.box(2158.65, 1004.7, 40.6, 18.2, 98.8, 99.3, trim, steel);
  g.box(2185, 1008.7, 4.5, 9.1, 99, 103.5, trim);
  g.pole(2166, 1018, 4.2, 99, 102, steel, 24);
  profile(
    g,
    2166,
    1018,
    Array.from({ length: 18 }, (_, i) => {
      const a = -1.08 + (i * 2.65) / 17;
      return [5 * Math.cos(a), 105.6 + 5 * Math.sin(a)];
    }),
    32,
    () => 0xf6f5ef,
  );
  for (const x of [2174, 2175, 2194]) g.pole(x, 1016, 0.17, 99, x === 2174 ? 111 : 104, steel);
}
// Curtain walls, ribbons and punched masonry openings follow the *local*
// orientation of each perimeter, including the bends on Main Street.
function block(g, [r, ...holes], lo, h, n, col, type, fine) {
  if (h - lo < 0.05 || r.length < 3) return;
  const masonry = type === "brick" || type === "utility",
    grid = type === "grid" || type === "residence",
    bronze = type === "bronze",
    solid = type === "sandstone";
  const glassy = bronze || type === "crystal",
    clean = type === "white";
  const panels = glassy ? [0x648090, 0x7594a0, 0x56778a, 0x66899a] : panes;
  const shade = type === "utility" ? steel : col;
  g.mass(
    r,
    lo,
    h,
    glassy ? 0x415968 : col,
    masonry ? 0x77746f : 0xbbbdb7,
    masonry ? brick : clean ? metal : 0,
    holes,
  );
  if (h - lo < 2.3 || !n) return;
  const dy = (h - Math.max(lo, 0.3) - 0.75) / n;
  if (dy < 0.45) return;
  sides(r, (a, b) => {
    const { len, at } = axis(a, b);
    if (len < 2.6) return;
    const count = Math.max(1, Math.round((len - 0.35) / (masonry ? 3.55 : grid ? 3.32 : glassy ? 3.9 : 4.28)));
    const step = (len - 0.48) / count;
    if (masonry || solid || grid) {
      for (let i = 0; i < count; i++) {
        const width = step * (solid ? 0.72 : grid ? (i % 5 === 1 ? 0.83 : 0.67) : 0.48);
        const x = 0.24 + (i + 0.5) * step - width / 2;
        for (let j = 0; j < n; j++) {
          const bot = Math.max(lo, 0.3) + dy * (j + 0.2);
          g.wall(
            at(x, 0.108),
            at(x + width, 0.108),
            bot,
            bot + dy * (grid ? 0.74 : 0.6),
            panes[(3 * i + j) % 5],
            glass,
          );
          if (fine && len > 5) {
            g.wall(at(x - 0.06, 0.16), at(x + width + 0.06, 0.16), bot - 0.16, bot, grid ? 0x353b40 : limestone);
            g.wall(
              at(x, 0.145),
              at(x + width, 0.145),
              bot + dy * 0.31,
              bot + dy * 0.31 + 0.11,
              grid ? steel : 0xbcb9b0,
            );
          }
        }
        if (type === "residence") {
          if (i % 4 === 1) g.wall(at(x - 0.46, 0.191), at(x - 0.12, 0.191), lo, h - 0.43, 0xd3bb98);
          g.wall(at(x - 0.5, 0.17), at(x - 0.41, 0.17), lo, h - 0.55, steel);
        }
        if (grid && i % 6 === 3) g.wall(at(x - 0.16, 0.15), at(x - 0.02, 0.15), lo, h - 0.55, 0x9a9994);
      }
    } else {
      for (let j = 0; j < n; j++) {
        const y = Math.max(lo, 0.3) + j * dy;
        const base = y + (glassy ? 0.075 : clean ? 0.34 : 0.26) * dy;
        g.wall(
          at(0.15, 0.09),
          at(len - 0.15, 0.09),
          base,
          y + dy * (clean ? 0.74 : 0.93),
          panels[(j + count) % panels.length],
          glass,
        );
        if (glassy || fine)
          g.wall(at(0.12, 0.15), at(len - 0.12, 0.15), base - 0.07, base + 0.09, glassy ? 0x8f9fa1 : steel);
      }
      for (let i = 0; i <= count; i++) {
        const x = 0.24 + step * i,
          w = glassy ? 0.11 : 0.15;
        const c = bronze ? (i % 3 === 0 ? 0xc9a072 : 0x89694d) : clean ? 0xaaa9a3 : i % 4 === 0 ? 0xa6b7be : shade;
        g.wall(at(x - w, 0.21), at(x + w, 0.21), lo, h - 0.39, c);
        if ((glassy && fine && i % 3 === 0) || bronze)
          g.beam(at(x, 0.02), at(x, bronze ? 0.91 : 0.43), 0.24, Math.max(lo, 4.75), h - 0.1, c);
      }
    }
    g.wall(at(0, 0.18), at(len, 0.18), h - 0.72, h + 0.02, masonry ? limestone : glassy ? 0x94a3ac : trim);
    if (len > 17 && lo < 0.1) {
      const u = len * 0.5,
        span = Math.min(len * 0.22, masonry ? 2.5 : 6.4);
      const y = masonry ? 3.38 : Math.min(h - 0.34, dy + 1.04);
      glazing(g, at(u - span, 0.41), at(u + span, 0.41), 0.2, y, Math.max(3, Math.round(span)), 2, steel, 0.18);
      g.beam(at(u - span - 0.53, 1.12), at(u + span + 0.53, 1.12), 2.66, y, y + 0.34, steel);
    }
  });
}
function station(g, rings) {
  const { at } = axis([2570.25, 907], [2564.7, 903.8]);
  const bay = (a, b, back, fwd, lo, hi, c, kind = 0) =>
    g.mass([at(a, back), at(b, back), at(b, fwd), at(a, fwd)], lo, hi, c, c, kind);
  const red = 0xc42228,
    black = 0x151d1f;
  // Keep the headhouse open in front of the stairwell. Its separate
  // service enclosure occupies the tail of the mapped station footprint.
  const tail = rings[0].filter((p) => p[1] > 923);
  const rear = [
    [2542.6, 928.9],
    [2551, 921],
    [2560.9, 926],
    [2556.4, 930.3],
    [2552, 934.2],
    [2531.3, 948.7],
  ];
  if (tail.length) block(g, [rear], -0.5, 7.16, 1, 0x739293, "crystal", true);
  for (let j = 0; j < 8; j++) {
    const t = -2 - j * 0.93;
    bay(0.02, 8.96, t - 0.93, t, 0.22, 0.245 + j * 0.014, j % 2 ? 0x494741 : 0x646159);
    bay(0.02, 8.96, t - 0.11, t, 0.245 + j * 0.014, 0.29 + j * 0.014, 0xd1a833);
  }
  for (const x of [0, 9]) glazing(g, at(x, -19), at(x, -3.1), 0.35, 5.18, 8, 2, steel, 0.19);
  bay(-0.1, 9.1, -18, -17.8, 0, 5.22, 0x2b383e);
  bay(-1, 10, -22, 1.55, 5.2, 5.73, black);
  bay(-1, 10, -22, 1.55, 5.73, 6, 0xa8bfc3);
  for (let i = 0; i < 6; i++) {
    const t = -1 - i * 3.9;
    for (const s of [0, 9]) g.pole(...at(s, t), 0.16, -0.2, 5.34, steel);
  }
  bay(-0.82, 9.85, -0.12, 1.76, 4.16, 5.2, black);
  bay(-0.82, 9.85, 1.74, 1.8, 4.04, 4.32, red);
  inscription(g, at(-0.05, 1.86), at(9.05, 1.86), 4.48, 0.51, "KENDALL  MIT", 0xfffaf1);
  for (const t of [0, 4.5, 9]) bay(t - 0.12, t + 0.12, -10, 1.34, 0.32, 1.46, red);
  const x = 10.62;
  g.pole(...at(x, 1.1), 0.17, 0, 6.6, black);
  for (const [r, d, c] of [
    [1.59, 1.36, black],
    [1.42, 1.39, 0xf9f8f1],
  ]) {
    const p = (i) => V(at(x + r * Math.cos((i * Math.PI) / 16), d), 7.3 + r * Math.sin((i * Math.PI) / 16));
    for (let i = 0; i < 32; i++) g.tri(V(at(x, d), 7.3), p(i), p(i + 1), c);
  }
  g.wall(at(x - 0.94, 1.43), at(x + 0.94, 1.43), 7.76, 8.19, black);
  g.wall(at(x - 0.22, 1.43), at(x + 0.22, 1.43), 6.38, 7.86, black);
}
function museum(g, rings) {
  const [r] = rings;
  block(g, rings, -0.48, 13.6, 2, 0x9b5a45, "brick", true);
  block(g, [r], 13.6, 90.8, 15, 0x97755b, "bronze", true);
  const inner = [
    [2494, 868],
    [2550, 899],
    [2525, 941],
    [2471, 910],
  ];
  block(g, [inner], 90.8, 97.3, 1, 0xa8b6b3, "lab", true);
  for (const [a, b] of [
    [
      [2497, 883],
      [2534, 904],
    ],
    [
      [2490, 894],
      [2527, 915],
    ],
  ])
    g.beam(a, b, 8, 97, 102.18, 0xa3a4a1);
  const { len, at } = axis([2554.6, 896.6], [2494.7, 861.7]);
  glazing(g, at(1, 0.54), at(len - 1, 0.54), 0.1, 8.9, 28, 3, steel, 0.23);
  g.beam(at(0, 1.2), at(len, 1.2), 3, 8.45, 8.91, steel);
  g.wall(at(6, 0.66), at(35, 0.66), 9.49, 12.9, 0x222628);
  inscription(g, at(7.8, 0.7), at(33.2, 0.7), 10.3, 1.85, "MIT MUSEUM", 0xfff8eb);
}
export function eastArchitecture(g, row, rings, s, fine) {
  const [, ft, col, n, , type] = s,
    h = ft / unit;
  if (row === 17173 || row === 17064) return main(g, row === 17064, fine);
  if (row === 4091) return green(g);
  if (row === 15722) return bushBuilding(g, ft, fine);
  if (row === 17920) return station(g, rings);
  if (row === 15492) return museum(g, rings);
  if (row === 18213) {
    block(g, rings, -0.55, 14, 3, 0x74818a, "crystal", fine);
    block(g, [site4], 14, h, 26, col, type, fine);
    return;
  }
  if (row === 18211) {
    block(g, rings, -0.5, h, n, col, type, fine);
    // Glazed entrance layer behind the preserved Main Street openings.
    const { at } = axis([2641.6, 949.1], [2575.9, 909.7]);
    for (const u of [10, 34, 56]) {
      glazing(g, at(u - 8, 0.53), at(u + 8, 0.53), 0.26, 4.58, 7, 2, steel, 0.18);
      g.beam(at(u - 8, 0.5), at(u + 8, 0.5), 1.31, 4.6, 4.95, steel);
    }
    g.wall(at(48, 1.35), at(65, 1.35), 4.96, 6.28, 0x73282f);
    inscription(g, at(49, 1.4), at(64, 1.4), 5.24, 0.7, "MIT WELCOME CENTER", 0xfffbe9);
    return;
  }
  if (row === 14035 || row === 15501) {
    const historic = row === 14035;
    const base = historic ? 29 : 18;
    block(
      g,
      rings,
      -0.5,
      base,
      historic ? 5 : 3,
      historic ? 0xae654e : 0x7c98ac,
      historic ? "brick" : "crystal",
      fine,
    );
    const roof = historic
      ? [
          [2653, 975],
          [2716, 1011],
          [2678, 1075],
          [2616, 1039],
        ]
      : [
          [2524, 828],
          [2542, 798],
          [2592, 827],
          [2574, 858],
        ];
    block(g, [roof], base, h - 3.6, n - (historic ? 5 : 3), col, type, fine);
    g.mass(
      roof.map((p) => mix(p, historic ? [2664, 1025] : [2558, 828], 0.22)),
      h - 3.6,
      h,
      steel,
      0xa3aaa9,
    );
    if (!historic)
      for (let i = 1; i <= 4; i++)
        g.beam(mix(roof[0], roof[1], i / 5), mix(roof[3], roof[2], i / 5), 3.6, h + 0.06, h + 0.32, 0x344652);
    return;
  }
  if (type === "stone") {
    classical(g, rings, h, n, col, fine, (a, b) => {
      if ([17065, 17066, 17062].includes(row) && a[0] < 1763 && b[0] < 1763 && b[1] - a[1] > 3) {
        avenue(g, row === 17062 ? leeBuilding : bosworth, row, a, b, h, fine);
        return true;
      }
      // The east end wall bends slightly in the source. Carry one window
      // grid across its short segments instead of leaving blank stone.
      if (row === 17071 && a[0] > 2048.9 && b[0] > 2048.9) return true;
      return false;
    });
    if (row === 17071) avenue(g, bosworth, row, [2049.58, 1008.4], [2049.58, 968.25], h, fine);
    const pos = { 17066: [1833, 1195.3], 17068: [1977.6, 1195.3], 17067: [1833, 1125.4], 17172: [1977.6, 1125.4] }[
      row
    ];
    if (pos) pavilion(g, ...pos, h, row === 17067);
    return;
  }
  const tiers = roofLevels[row];
  if (tiers && tiers[0] === s[0]) {
    let lo = -0.41;
    for (const [hi, parts] of tiers[1]) {
      const count = hi - lo < 3.1 ? 0 : Math.max(1, Math.round((hi - lo) / (h / n)));
      for (const poly of parts) block(g, poly, lo, hi, count, col, type, fine);
      lo = hi;
    }
    if (row === 4207) for (const x of [2367, 2381]) g.box(x, 1099, 2.48, 5, -0.22, 32.25, 0xe4ad22);
    if (row === 3970) {
      for (let j = 0; j < 6; j++)
        column(g, 2194.25, 1157 + j * 4.73, 1.4, 18.9, 0.89, (x, z, t, d) => [x - d, z + t]);
      g.box(2192.78, 1154.8, 9, 28.36, 18.85, 20.75, limestone);
      for (let j = 0; j < 8; j++)
        g.box(2189 + j * 0.48, 1154.4, 12 - j * 0.48, 29, 0.18 * j, 0.18 * j + 0.24, trim);
    }
    return;
  }
  block(g, rings, -0.45, h, n, col, type, fine);
  if (row === 4273 || row === 17907)
    for (let i = 0; i < 3; i++) {
      const x = (row === 4273 ? 1836 : 1878) + i * 7,
        z = row === 4273 ? 755 : 706;
      g.pole(x, z, 1.68, h - 3, 60, slate, 18);
      g.pole(x, z, 1.86, 58.6, 60.14, 0xa8a59b, 18);
    }
}
