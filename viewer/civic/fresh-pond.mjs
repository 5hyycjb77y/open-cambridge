// Fresh Pond clubhouse at 691 Huron. Use the parking side as the datum.
// The course falls away behind it, exposing the lower level.
import { arc, archTrim, disk, rail, stroke, pi } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { flight } from "../neighborhood-chapel.mjs";
import { glazing } from "./glazing.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
const white = 0xebe9dc,
  trim = 0xc4c8bd,
  stone = 0xaaa89d,
  brick = 0x995441,
  shadow = 0x524c47,
  iron = 0x302e2a,
  copper = 0x709b91,
  screen = 0x334746;

// 31.46 ft at the ridge becomes 22.84 above the walk. Both front
// gables, both dormers, the chimneys and the clock keep their slopes.
// Shorten only the plain tip, inside the drawn copper cap and finial.
function parkingSide(shape, { base }) {
  const { vertices: v, index } = shape;
  if (v.length !== 261 || index.length !== 414) return shape;
  const vertices = v.slice();
  let top = 0,
    eaves = 0,
    tip = 0;
  for (let i = 2; i < v.length; i += 3) {
    const h = v[i] - base;
    if (h < 0.08) continue;
    if (h < 19.38 || h > 48.92) return shape;
    if (h > 48.9) {
      vertices[i] = base + 37.17;
      tip++;
    } else vertices[i] -= 8.62;
    if (Math.abs(h - 19.39) < 0.01) eaves++;
    top++;
  }
  return top === 75 && eaves === 16 && tip === 1 ? { ...shape, vertices } : shape;
}

export const freshPond = {
  name: "Fresh Pond Golf Course clubhouse",
  tone: 0xa95d46,
  kind: "brick",
  frontWidth: 32.45,
  bearing: 197.2065,
  floors: 1,
  minH: 4.5,
  displayShape: parkingSide,
  peak: 40.29,
  shapeNote:
    "The illustration relates the roof to the higher entrance walk. The cupola and entrance trim are drawn from City photographs.",
  draw,
};

function clock(f, p) {
  const y = 23.03;
  disk(p, 0, y, 2.96, 1.716, 0xa1a89f);
  disk(p, 0, y, 3.015, 1.599, 0xf2eee3);
  if (f.dist < 375)
    for (let k = 0; k < 12; k++) {
      const u = Math.sin((pi * k) / 6),
        v = Math.cos((pi * k) / 6);
      stroke(p, u * 1.15, y + v * 1.15, u * 1.47, y + v * 1.47, 3.073, k % 3 === 0 ? 0.146 : 0.107, 0x484039);
    }
  // Static hands. No time or opening hours are encoded here.
  stroke(p, 0, y, -0.31, y + 0.832, 3.107, 0.125, iron);
  stroke(p, 0, y, 0.923, y + 0.721, 3.116, 0.088, iron);
  disk(p, 0, y, 3.148, 0.128, iron, 12);
}

// Work about the centre of the measured 5.6 by 5.4 ft square drum.
function cupola(f, p) {
  const hub = pivot(p, 16.54, -13.806, 0);
  hub.box(0, 20.55, 0, 5.77, 12.91, 5.64, white);
  for (const [y, w, h, c] of [
    [20.62, 6.05, 0.36, trim],
    [24.89, 5.99, 0.38, trim],
    [25.24, 6.38, 0.24, white],
    [32.19, 5.97, 0.36, trim],
    [32.52, 6.24, 0.32, white],
    [32.84, 6.47, 0.38, trim],
    [33.22, 6.67, 0.36, white],
  ]) {
    hub.box(0, y, 0, w, h, w - 0.11, c);
  }
  for (let k = 0; k < 4; k++) {
    const q = pivot(hub, 0, 0, (k * pi) / 2);
    if (k === 0) clock(f, q);
    q.box(0, 26.11, 2.936, 3.59, 5.61, 0.16, screen);
    for (const s of [-1, 1]) {
      q.box(s * 1.831, 25.97, 3.064, 0.259, 5.91, 0.236, trim);
      q.box(s * 2.479, 25.42, 2.933, 0.496, 6.92, 0.4, white);
    }
    for (const y of [25.87, 31.68]) q.box(0, y, 3.109, 4.08, 0.317, 0.297, white);
    const n = f.dist < (f.mobile ? 172 : 339) ? 11 : 6;
    for (let j = 0; j < n; j++) {
      const h = 5.46 / n;
      q.box(0, 26.21 + j * h, 3.077, 3.34, h * 0.55, 0.319, 0x949e98);
    }
    const section = [
      [33.56, 3.061],
      [34.47, 2.97],
      [34.71, 2.8],
      [35.49, 1.89],
      [36.6, 1.065],
      [38.17, 0.51],
    ];
    for (let i = 1; i < section.length; i++) {
      const [a, r] = section[i - 1],
        [b, s] = section[i];
      q.form(
        [
          [-r, a, r],
          [r, a, r],
          [s, b, s],
          [-s, b, s],
        ],
        0,
        [0x517d70, copper, 0x92b1a1, 0x75a597][k],
      );
    }
  }
  hub.box(0, 34.44, 0, 6.132, 0.123, 6.132, 0x93ad9f);
  hub.box(0, 38.12, 0, 1.151, 0.239, 1.151, copper);
  for (const [y, d, h] of [
    [38.3, 0.58, 0.21],
    [38.48, 0.75, 0.37],
    [38.76, 0.55, 0.29],
    [39.04, 0.17, 1.25],
  ])
    hub.column(0, y, 0, d, h, 0x4c7267);
}

function sash(f, p, x, y, w, h) {
  glazing(f, p, x, y, w, h, { z: 0.212, tint: white, cols: 3, rows: 4, kind: 1, bar: 0.079 });
  p.box(x, y - 0.234, 0.319, w + 0.51, 0.214, 0.649, stone);
  p.box(x, y + h + 0.038, 0.198, w + 0.397, 0.174, 0.283, 0xbaa394);
  if (f.dist < 191) p.box(x, y + h * 0.5, 0.388, w + 0.115, 0.148, 0.17, trim);
}

function gable(f, p, peak, lift, front) {
  const { w, h } = f;
  for (const [u, Y] of [
    [-0.233, h - 0.116],
    [w + 0.233, h - 0.116],
  ]) {
    rail(p, u, Y, peak, lift + 0.15, 0.173, 0.536, 0.666, trim);
    rail(p, u, Y + 0.046, peak, lift + 0.197, 0.519, 0.278, 0.109, white);
  }
  const y = lift - 6.88,
    r = 1.86;
  p.form(arc(peak, y, r, 1.64), 0.153, screen);
  archTrim(p, peak, y, 0.189, r, 1.64, 0.18, white);
  archTrim(p, peak, y, 0.131, r + 0.19, 1.83, 0.408, brick);
  p.box(peak, y - 0.195, 0.303, 4.23, 0.287, 0.537, trim);
  if (f.dist < 281) {
    archTrim(p, peak, y, 0.233, 0.56, 0.47, 0.097, trim);
    for (let i = 1; i < 4; i++) {
      let a = (i * pi) / 4;
      stroke(
        p,
        peak + 0.56 * Math.cos(a),
        y + 0.47 * Math.sin(a),
        peak + r * Math.cos(a),
        y + 1.64 * Math.sin(a),
        0.252,
        0.105,
        white,
      );
    }
  }
  if (!front) {
    for (const x of [w * 0.241, w * 0.747]) sash(f, p, x, 3.084, 3.26, 4.69);
    return;
  }
  if (w < 22.65) {
    p.box(peak, y + 2.731, 0.413, 1.25, 0.663, 0.962, iron);
    p.box(peak, y + 2.83, 0.935, 1.12, 0.386, 0.132, 0xf7d78f);
    for (let i = 0; i < 4; i++) sash(f, p, peak + (i - 1.5) * 3.106, 3.16, 2.816, 4.32);
    p.box(peak, 2.831, 0.396, 12.77, 0.184, 0.832, trim);
  } else for (const x of [4.88, 17.54]) sash(f, p, x, 3.19, 3.17, 4.51);
}

function entry(f, p) {
  const x = 16.39;
  f.recess = arcade(f, 9.67, [
    [-Infinity, x - 2.975, 0],
    [x - 2.975, x + 2.975, 1.059],
    [x + 2.975, Infinity, 0],
  ]);
  for (const a of [3.465, 8.14, 24.06, 28.73]) sash(f, p, a, 3.071, 2.924, 4.938);
  p.box(x, 1.21, -0.843, 5.884, 8.44, 0.314, iron);
  glazing(f, p, x, 1.62, 5.328, 7.704, { z: -0.575, cols: 2, transom: 1.53, tint: 0x383e39, kind: 3, bar: 0.182 });
  p.box(x, 9.507, 0.137, 6.385, 0.254, 0.46, stone);
  for (const s of [-1, 1]) {
    const a = x + s * 4.2;
    p.box(x + 1.338 * s, 1.46, -0.447, 2.653, 0.747, 0.213, iron);
    p.box(x + s * 0.367, 4.028, -0.284, 0.153, 1.34, 0.214, stone);
    disk(p, a, 7.22, 0.262, 0.608, shadow, 18);
    disk(p, a, 7.22, 0.382, 0.482, 0xfaf1d3, 18);
    p.box(x + s * 2.869, 1.21, -0.41, 0.19, 8.36, 1.23, iron);
  }
  p.box(21.002, 4.88, 0.253, 2.177, 1.197, 0.298, iron);
  p.box(21.002, 4.959, 0.427, 2.02, 1.017, 0.16, 0x356342);
  p.box(x, 1.149, -0.397, 6.17, 0.32, 1.4, trim);
  flight(f, p, x, 6.43, 1.451, 2.99, 2.45, 2, stone, iron);
  // Side seat and the edge of the approach. The existing footpath
  // continues between the bollards.
  if (f.dist < 219) {
    for (const a of [24.33, 29.13]) p.box(a, 0.055, 3.41, 0.516, 1.81, 1.376, shadow);
    for (let i = 0; i < 4; i++) p.box(26.73, 1.82, 2.726 + i * 0.534, 6.272, 0.242, 0.479, 0x8b5741);
    for (const [a, b] of [
      [9.33, 11.1],
      [13.2, 11.13],
      [20.07, 11.22],
      [25.13, 11.38],
      [33.47, 11.61],
    ]) {
      const low = f.rise?.(a, b) ?? 0;
      p.column(a, low + 0.162, b, 0.373, 3.673, iron);
      p.column(a, low + 3.63, b, 0.417, 0.195, stone);
    }
  }
}

function draw(f, p) {
  const { w, h, bearing, base } = f;
  if (base > 0) {
    // Each rear dormer is split into two pieces at its own apex.
    if (bearing > 16 && bearing < 19 && w > 4.5 && w < 5.5 && base > 11 && base < 13) {
      sash(f, p, w / 2, 0.67, 2.73, 3.39);
      rail(p, -0.17, f.left, w + 0.17, f.right, 0.27, 0.37, 0.603, white);
    }
    return;
  }
  if (w < 6) return;
  if (f.front) {
    cupola(f, p);
    entry(f, p);
  }
  if ((bearing > 191 && bearing < 201) || (bearing > 14 && bearing < 19)) {
    const front = bearing > 191;
    if (w > 21 && w < 24) {
      if (front) gable(f, p, w < 22.65 ? 10.68 : 12.09, w < 22.65 ? 21.93 : 20.55, true);
      else gable(f, p, w < 22.16 ? 10.81 : 11.74, w < 22.16 ? 20.81 : 19.19, false);
    } else if (w > 30) {
      p.box(w / 2, h - 0.464, 0.243, w + 0.239, 0.435, 0.768, shadow);
      p.box(w / 2, h - 0.095, 0.369, w + 0.402, 0.18, 0.859, trim);
      if (!front) {
        for (let i = 0; i < 6; i++) sash(f, p, ((i + 0.5) * w) / 6, 3.23, 3.057, 4.64);
        if (f.rise)
          for (let i = 0; i < 4; i++) {
            const a = 4.45 + i * 8.17,
              low = f.rise(a, 0.46) + 0.4;
            if (low < -1.75) glazing(f, p, a, low, 4.74, -0.424 - low, { cols: 2, tint: trim, kind: 4 });
          }
      }
    }
  } else if (w > 12) {
    for (const x of [w * 0.283, w * 0.697]) sash(f, p, x, 3.027, 2.826, 4.726);
    if (f.rise) {
      const low = f.rise(w / 2, 0.431) + 0.415;
      if (low < -2.23) glazing(f, p, w / 2, low, 4.38, -0.522 - low, { cols: 2, tint: trim, kind: 4 });
    }
  }
}
