// 61 Kirkland Street. The stuccoed side is the scar of No. 59.
// The open land on that side is not a reason to add a fourth front.
import { centres, pair, rail } from "../district-harvard-stone.mjs";
import { corner, offset, panel } from "./panels.mjs";
import { courses, local, slateRoof } from "./roof.mjs";
import { site } from "./site.mjs";

const red = 0x9c5341, header = 0x8b4131, clay = 0xb0644c, joint = 0xb99176;
const stone = 0x999489, edge = 0xb8b4a8, slate = 0x53525a, seam = 0x393b40;
const trim = 0xe1e0d6, shade = 0xaaa99f, lead = 0x6d7473, ink = 0x273334;
const black = 0x322827, green = 0x244643, raised = 0x315352, brass = 0xd6aa64;

export const studies = {
  8938: site(8938, "61 Kirkland Street · Charles W. Eliot House", "brick",
    red, slate, 3, 73.93, 12.19, { minH: 3.8, seams: true }),
};

// Chord and rise of a shallow circular segment, including the ends.
// Use concentric rings for both the brick heads and the dormer cornices.
function segment(x, y, r, h, n, thickness = 0) {
  const R = (r * r + h * h) / (2 * h), a = Math.asin(r / R);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = (2 * i / n - 1) * a;
    return [x + (R + thickness) * Math.sin(t), y + h - R + (R + thickness) * Math.cos(t)];
  });
}

function head(f, p, x, top, r) {
  const h = 0.31 * r;
  const a = segment(x, top, r, h, 13);
  const b = segment(x, top, r, h, 13, 0.65);
  p.form(a, 0.092, shade);
  if (f.dist > (f.mobile ? 128 : 228)) {
    p.form([...a, ...b.reverse()], 0.104, header);
    return;
  }
  p.form([...a, ...b.slice().reverse()], 0.107, joint);
  for (let j = 0; j < 13; j++) {
    const inset = (q, k) => q[k].map((u, i) => u * 0.91 + q[k + 1][i] * 0.09);
    p.form([inset(a, j), a[j + 1], b[j + 1], inset(b, j)], 0.14, j % 3 ? red : header);
  }
}

// The 2017 photograph shows dark single panes over single panes under
// pale tympana. The earlier district form describes divided sash.
function sash(f, p, x, y, w, h) {
  panel(p, x, y - 0.2, 0.071, w + 0.62, h + 0.46, black);
  p.box(x, y - 0.125, 0.106, w + 0.39, h + 0.325, 0.142, ink);
  p.glass(x, y, 0.203, w, h, 1);
  p.box(x, y + h / 2 - 0.09, 0.236, w + 0.15, 0.164, 0.115, ink);
  head(f, p, x, y + h + 0.24, w / 2 + 0.31);
  p.box(x, y - 0.53, 0.123, w + 0.91, 0.35, 0.53, stone);
  if (f.fine) p.box(x, y - 0.26, 0.174, w + 0.97, 0.103, 0.56, edge);
}

function plinth(p, x, w) {
  p.box(x, -0.29, 0.037, w, 3.77, 0.27, stone);
  p.box(x, 3.46, 0.098, w + 0.23, 0.27, 0.37, edge);
  for (const h of [0.94, 2.17]) panel(p, x, h, 0.21, w, 0.046, 0x716b62);
}

function eaves(f, p, x, w, y, porch = false) {
  p.box(x, y - 1.23, 0.108, w + 0.29, 0.29, 0.42, header);
  p.box(x, y - 1.03, 0.226, w + 0.6, 0.51, 0.64, shade);
  p.box(x, y - 0.61, 0.441, w + 1.89, 0.32, 1.32, trim);
  p.box(x, y - 0.31, 0.54, w + 2.24, 0.35, 1.58, lead);
  if (f.dist > (f.mobile ? 160 : 296)) return;
  const n = Math.round(w / 2.79);
  for (const post of centres(n, x, w / n)) {
    p.box(post, y - 1.04, 0.61, 0.53, 0.51, 1.03, trim);
    if (f.fine) p.box(post, y - 1.27, 0.426, 0.47, 0.24, 0.69, shade);
  }
  if (!porch && f.fine) for (const post of centres(4 * n, x, w / (4 * n)))
    p.box(post, y - 1.09, 0.51, 0.31, 0.23, 0.38, trim);
}

function main(f, p) {
  const east = offset(p, 0, 0, -7.75);
  for (const [x, w] of [[-8.98, 17.95], [21.06, 17.75]]) {
    plinth(east, x, w);
    for (const a of pair) sash(f, east, x + a * 1.97, 6.69, 2.34, 6.78);
    sash(f, east, x, 19.64, 3.01, 6.26);
  }
  sash(f, east, 6.1, 20.47, 3.14, 5.43);
  eaves(f, east, 6, 47.89, 30.47);
}

function side(f, p) {
  const x = f.w / 2;
  plinth(p, x, f.w);
  for (const a of centres(2, x, 21.59)) {
    for (const dx of pair) sash(f, p, a + dx * 1.97, 6.69, 2.34, 6.78);
    sash(f, p, a, 19.64, 3.01, 6.26);
  }
  eaves(f, p, x, f.w, 30.47);
}

function entrance(f, p) {
  const x = f.w / 2;
  plinth(p, x, f.w);
  eaves(f, p, x, f.w, f.h, true);
  const y = 4.34, top = 13.64;
  p.box(x, -0.32, 1.08, 7.22, y + 0.28, 2.49, stone);
  p.box(x, y - 0.21, 1.13, 7.41, 0.24, 2.53, edge);
  for (let j = 0; j < 6; j++) {
    const z = 2.77 + j * 0.84, h = y - 0.581 * (j + 1);
    p.box(x, -0.21, z, 7.11, h + 0.16, 0.87, stone);
    p.box(x, h - 0.133, z + 0.04, 7.24, 0.14, 0.91, edge);
  }
  p.box(x, y, 0.061, 6.54, top - y, 0.23, black);
  p.box(x, y, 0.155, 5.49, top - y, 0.24, green);
  for (const s of pair) {
    const a = x + s * 1.36;
    p.box(x + s * 3.061, y, 0.164, 0.61, top - y + 0.21, 0.56, shade);
    p.box(x + s * 3.29, y, 0.23, 0.185, top - y + 0.21, 0.54, trim);
    for (const [b, h] of [[y + 0.55, 2.81], [y + 3.93, 4.95]]) {
      panel(p, a, b, 0.302, 2.13, h, ink);
      panel(p, a, b + 0.092, 0.34, 1.93, h - 0.185, raised);
    }
    const railSide = corner(p, x + s * 3.28, 0, -1);
    for (const [d, base] of [[1.98, y], [4.09, y - 1.75], [6.89, y - 3.43]])
      railSide.column(d, base - 0.17, 0, 0.154, 3.25, lead);
    railSide.box(1.06, y + 2.91, 0, 2.21, 0.186, 0.22, edge);
    rail(railSide, 2.07, y + 3, 7.33, y - 0.76, 0, 0.19, 0.23, edge);
  }
  p.box(x, y, 0.314, 0.136, top - y, 0.107, ink);
  p.column(x - 0.31, y + 2.91, 0.402, 0.163, 0.87, brass);
  p.box(x - 0.46, y + 5.71, 0.37, 0.44, 0.41, 0.132, brass);
  head(f, p, x, top, 3.34);
  p.box(x, top - 0.078, 0.221, 6.71, 0.34, 0.55, trim);
  p.box(x, top + 1.27, 0.49, 0.37, 0.41, 0.97, ink);
  p.box(x, top + 1.08, 0.867, 0.54, 0.49, 0.52, trim);
}

function belt(p, x, w) {
  for (const h of [17.69, 18.39, 19.08]) {
    p.box(x, h, 0.079, w + 0.17, 0.251, 0.261, header);
    p.box(x, h + 0.22, 0.102, w + 0.18, 0.078, 0.32, clay);
  }
}

function dormer(f, p) {
  const south = f.bearing > 140 && f.bearing < 200, north = f.bearing > 315;
  // The mesh splits the same curved cap at different vertices on the
  // end walls. Locate the full chord from the local frame of each cheek.
  const x = f.w / 2 + (north ? 0.41 : south ? -0.315 : 0);
  const r = north ? 3.55 : south ? 3.12 : 3.2;
  const rise = north ? 1.09 : south ? 1.53 : 0.87;
  const y = (north ? 37.56 : 37.45) - f.base;
  const w = Math.min(3.73, 2 * r - 2.02);
  const path = (h, t = 0) => segment(x, y + h, r, rise, 10, t);
  f.kind = "wood";
  f.tone = shade;
  p.box(x, -0.15, -0.039, 2 * r - 0.31, y, 0.26, trim);
  p.form([...path(-0.21), [x + r, y - 0.55], [x - r, y - 0.55]], 0.13, trim);
  p.box(x, 0.127, 0.152, w + 0.33, y - 0.37, 0.184, ink);
  p.glass(x, 0.31, 0.284, w, y - 0.694, 1);
  p.box(x, 0.5 * y - 0.142, 0.319, w, 0.174, 0.12, ink);
  p.box(x, -0.143, 0.138, 2 * r, 0.34, 0.62, shade);
  for (const s of pair) {
    const a = x + s * (r - 0.49);
    p.box(a, 0, 0.206, 0.51, y - 0.13, 0.31, trim);
    p.box(a, y - 0.6, 0.251, 0.71, 0.32, 0.43, shade);
    if (f.fine) p.box(a, y - 0.33, 0.298, 0.85, 0.19, 0.52, trim);
  }
  p.form([...path(-0.34), ...path(-0.067, 0.062).reverse()], 0.469, trim);
  p.form([...path(-0.131, 0.066), ...path(0, 0.11).reverse()], 0.542, lead);
  if (f.dist < (f.mobile ? 122 : 255)) {
    const crown = path(0.012, 0.105);
    for (let i = 0; i < 10; i++) {
      const a = crown[i], b = crown[i + 1];
      p.form([[...a, -0.42], [...b, -0.42], [...b, 0.54], [...a, 0.54]], 0, lead, "plan");
    }
  }
}

function stack(p, x, z, w, d, high, back = false) {
  // The two west stacks already have sides. The two to the east only
  // appear in the orthophotos and the higher 2021 building returns.
  if (!back) p.box(x, 40.12, z, w, high - 40.85, d, red);
  p.box(x, high - 1.06, z, w + 0.27, 0.24, d + 0.25, header);
  p.box(x, high - 0.84, z, w + 0.43, 0.59, d + 0.37, red);
  p.box(x, high - 0.29, z, w + 0.61, 0.27, d + 0.55, clay);
  p.box(x, high - 0.037, z, w + 0.64, 0.15, d + 0.57, lead);
  p.box(x, high + 0.121, z, w - 0.07, 0.038, d - 0.16, seam);
}

// The shallow upper hips meet at x 6.16, z -37.66. The glass falls on
// the same pitches as the metal above the steep band of slate.
function light(p, x, z, w, d, cols, rows) {
  const at = (a, b, h) => {
    const roof = 44 - Math.max(0.204 * Math.abs(a - 6.16), 0.154 * (b + 37.66));
    return [a, roof + h, b];
  };
  function patch(a, b, u, v, h, color) {
    p.form([at(a, b, h), at(u, b, h), at(u, v, h), at(a, v, h)], 0, color, "plan");
  }
  patch(x - w / 2, z - d / 2, x + w / 2, z + d / 2, 0.31, seam);
  for (const a of centres(cols, x, w / cols))
    for (const b of centres(rows, z, d / rows)) {
      const u = w / (2 * cols) - 0.093, v = d / (2 * rows) - 0.093;
      patch(a - u, b - v, a + u, b + v, 0.398, 0x91aaa9);
    }
}

function cheeks(f, p) {
  // Triangular returns are too narrow at the sill for a rectangular
  // drawing frame. Face each from its own measured top edge and toe.
  for (const [points] of f.walls ?? []) {
    const tri = points.map(a => local(f, ...a));
    const heights = tri.map(a => a[1]);
    if (Math.min(...heights) < 32 || Math.min(...heights) > 33.1 ||
        heights.filter(y => y > 37.42 && y < 37.6).length !== 2) continue;
    const [[x, h, z], [a, b, c], [d, e, g]] = tri;
    const u = (b - h) * (g - z) - (c - z) * (e - h);
    const v = (a - x) * (e - h) - (b - h) * (d - x);
    const len = Math.hypot(u, v);
    if (len < 10) continue;
    p.form(tri.map(([x, y, z]) => [x + u * 0.065 / len, y, z + v * 0.065 / len]),
      0, 0x464349, Math.abs(u) > Math.abs(v) ? "side" : "wall");
  }
}

function roof(f, p) {
  // Reserve slate courses for the lower pitch. On the flatter section
  // the aerials show a continuous dark surface around the six lights.
  cheeks(f, p);
  slateRoof(f, p, 0, seam, lead, 17);
  if (f.dist < (f.mobile ? 137 : 276)) for (const triangle of f.roof ?? []) {
    const h = triangle.map(a => a[2]);
    if (Math.min(...h) < 30 || Math.max(...h) < 40.25 || Math.max(...h) > 40.33) continue;
    courses(p, triangle.map(a => local(f, ...a)), 0.61, 0.076, seam);
  }
  stack(p, -6.14, -50.09, 5.62, 3.56, 47.38, true);
  stack(p, 18.68, -50.246, 4.91, 3.25, 46.72, true);
  stack(p, -0.09, -19.46, 2.78, 4.69, 46.14);
  stack(p, 17.57, -25.57, 5.81, 2.86, 46.66);
  if (f.dist > (f.mobile ? 244 : 421)) return;
  light(p, 17.59, -41.29, 6.5, 3.11, 4, 2);
  for (const z of [-35.34, -26.79]) light(p, -7.24, z, 6.52, 3.23, 4, 2);
  light(p, 10.26, -19.13, 3.38, 5.69, 2, 4);
  light(p, 5.17, -27.69, 3.61, 9.51, 2, 6);
  light(p, 5.49, -40.11, 3.31, 3.15, 2, 2);
  p.box(10.86, 42.14, -25.18, 0.59, 1.51, 6.95, lead);
  p.box(10.69, 43.46, -25.16, 3.22, 0.68, 1.12, trim);
}

export function draw(f, p) {
  const { w, h, base, bearing } = f;
  const x = w / 2;
  if (f.front) {
    entrance(f, p);
    main(f, p);
    roof(f, p);
  } else if (base > 32 && base < 34 && w > 4.8) {
    dormer(f, p);
  } else if (!base && bearing > 245 && bearing < 267) {
    f.kind = "stucco";
    f.tone = 0xbeb5a5;
    plinth(p, x, w);
    if (h > 45) p.box(x, 40.86, 0.037, w, h - 41.47, 0.17, red);
  } else if (!base && w > 40) {
    side(f, p);
    belt(p, x, w);
  } else if (!base && w > 16) belt(p, x, w);
  else if (!base && w > 7 && w < 8) {
    plinth(p, x, w);
    sash(f, p, x, 6.96, 1.91, 6.38);
    eaves(f, p, x, w, h, true);
  }
  return true;
}
