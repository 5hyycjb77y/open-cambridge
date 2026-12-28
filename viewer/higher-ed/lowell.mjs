// 50 Holyoke Street. The parcel continues through Lowell House.
// Only the Faculty Dean Residence on the Mill Street corner is drawn.
import { centres, pair, rail } from "../district-harvard-stone.mjs";
import { archTrim, arched } from "../district-stonework.mjs";
import { facet, projectWall } from "./facets.mjs";
import { corner, offset, panel } from "./panels.mjs";
import { local, slateRoof } from "./roof.mjs";
import { site } from "./site.mjs";

const brick = 0x8d493a, deep = 0x713528, red = 0x994c39, footing = 0x836f62;
const shadow = 0x3b3029, iron = 0x323432, slate = 0x55545a, lead = 0x6f7072;
const trim = 0xe8e5d9, light = 0xf5f2e6, shade = 0xb1aa9c, stone = 0xa49e95;
const brass = 0xba9053, blue = 0x234772, inset = 0x1a3454;

export const studies = {
  16927: site(16927, "Lowell House · Faculty Dean Residence", "brick", brick, slate,
    4, 203.93, 49.8, { minW: 3, minH: 3.5, seams: true }),
};

function sash(f, p, x, y, w, h, rows, dormer = false) {
  const z = 0.17, full = f.dist < (f.mobile ? 123 : 239), n = rows > 4 ? 4 : 3;
  panel(p, x, y - 0.18, z, w + 0.62, h + 0.57, shadow);
  panel(p, x, y - 0.128, z + 0.054, w + 0.435, h + 0.37, trim);
  p.glass(x, y, z + 0.107, w, h, 0);
  p.box(x, y - 0.27, z + 0.139, w + 0.69, 0.22, 0.41, light);
  panel(p, x, y + h / 2 - 0.071, z + 0.198, w + 0.05, 0.142, light);
  if (full) {
    for (let i = 1; i < n; i++)
      panel(p, x + (i / n - 0.5) * w, y, z + 0.172, 0.061, h, trim);
    for (let i = 1; i < rows; i++) if (i !== rows / 2)
      panel(p, x, y + i * h / rows - 0.03, z + 0.168, w, 0.06, trim);
  }
  if (f.fine) for (const s of pair)
    p.box(x + s * (w / 2 + 0.14), y - 0.06, 0.302, 0.144, h + 0.27, 0.196, trim);
  if (dormer) return;
  const r = w / 2 + 0.21, b = y + h + 0.25, t = b + 0.69;
  p.form([[x - r, b], [x + r, b], [x + r + 0.3, t], [x - r - 0.3, t]], z, deep);
  if (full) for (let i = -5; i <= 5; i++) {
    const a = (i - 0.435) / 5.5, d = (i + 0.435) / 5.5;
    p.form([[x + r * a, b], [x + r * d, b], [x + (r + 0.3) * d, t], [x + (r + 0.3) * a, t]],
      z + 0.057, i % 2 ? red : brick);
  }
}

function lights(f, p, xs, skipCentre = false) {
  for (const x of xs) {
    sash(f, p, x, 27.14, 3.26, 3.68, 4);
    sash(f, p, x, 15.96, 3.27, 5.78, 6);
    if (!skipCentre || Math.abs(x - f.w / 2) > 1) sash(f, p, x, 4.12, 3.3, 6.37, 6);
  }
}

function bands(p, w) {
  p.box(w / 2, -1.72, 0.026, w + 0.032, 1.84, 0.226, footing);
  p.box(w / 2, 0.064, 0.066, w + 0.042, 0.138, 0.241, deep);
  for (const y of [1.25, 13.33, 24.7]) {
    p.box(w / 2, y, 0.067, w + 0.05, 0.56, 0.28, deep);
    p.box(w / 2, y + 0.145, 0.11, w + 0.06, 0.396, 0.35, red);
  }
}

function cornice(f, p) {
  const w = f.w;
  p.box(w / 2, 32.87, 0.131, w + 0.19, 0.242, 0.64, shade);
  p.box(w / 2, 33.11, 0.196, w + 0.17, 0.54, 0.62, trim);
  p.box(w / 2, 33.589, 0.34, w + 0.4, 0.28, 1.19, light);
  p.box(w / 2, 33.852, 0.22, w + 0.62, 0.17, 1.77, lead);
  if (f.dist < (f.mobile ? 127 : 251)) {
    const count = Math.round(w / 1.08);
    for (const x of centres(count, w / 2, w / count)) p.box(x, 33.122, 0.655, 0.38, 0.479, 0.48, trim);
  }
}

// The west end triangle reaches 42.74 ft above the mesh base. Carry
// the white fascia around it, including the cornice returns at the feet.
function pediment(f, p) {
  for (const x of [0, f.w]) {
    const dx = x - 14.27, dy = -8.73;
    rail(p, 14.27, 42.14, x, 33.41, 0.26, 0.66, 0.91, trim);
    rail(p, 14.27, 42.54, x, 33.81, 0.41, 0.274, 1.07, light);
    rail(p, 14.27, 42.725, x, 33.995, 0.22, 0.131, 1.25, lead);
    if (f.dist < (f.mobile ? 126 : 245)) for (let i = 1; i < 15; i++)
      p.box(14.27 + dx * i / 15, 41.672 + dy * i / 15, 0.61,
        0.33, 0.49, 0.44, trim, Math.atan(dy / dx));
  }
}

function entry(f, p, x, west) {
  const q = offset(p, x, 0, 0), y = west ? 2.45 : 1.62;
  const head = west ? 10.18 : 9.41, w = west ? 4.06 : 3.74;
  q.box(0, y - 0.12, 0.24, w + 1.14, head - y + 0.33, 0.52, shadow);
  q.box(0, y, 0.493, w, head - y, 0.196, blue);
  for (const s of pair) {
    const a = s * (w / 2 + 0.24), b = a + s * (west ? 1.28 : 0.51);
    q.box(a, y, 0.6, 0.38, head - y + 0.24, 0.43, trim);
    if (west) {
      q.glass(a + s * 0.61, y + 2.43, 0.685, 0.828, head - y - 2.6, 0);
      for (const u of centres(3, y + 5.21, 1.26))
        q.box(a + s * 0.61, u, 0.763, 0.85, 0.084, 0.1, light);
      q.box(a + s * 0.61, y, 0.625, 0.851, 2.55, 0.25, trim);
    }
    q.box(b, y, 0.526, 0.71, head + 1.58 - y, 1.24, trim);
    for (const [low, h, width] of [[y, 0.71, 0.95], [head + 1.24, 0.44, 1.03], [head + 1.7, 0.22, 1.22]])
      q.box(b, low, 0.6, width, h, 1.31, light);
    if (f.fine) for (const u of centres(4, b, 0.138))
      panel(q, u, y + 0.866, 1.203, 0.041, head - y + 0.29, shade);
    for (const [bottom, h] of [[y + 0.46, 2.29], [y + 3.2, 2.4], [y + 6.09, 1.28]]) {
      const pane = s * w / 4;
      q.box(pane, bottom, 0.619, w / 2 - 0.34, h, 0.099, inset);
      q.box(pane, bottom + 0.13, 0.7, w / 2 - 0.61, h - 0.26, 0.107, blue);
    }
  }
  q.box(1.46, y + 3.1, 0.759, 0.148, 0.87, 0.144, brass);
  const r = w / 2 + 0.22;
  arched(q, 0, head, 0.63, r, 1.6, head - 0.06, 0x414e53);
  archTrim(q, 0, head, 0.773, r, 1.61, 0.224, light);
  q.box(0, head - 0.074, 0.726, 2 * r + 0.56, 0.224, 0.276, trim);
  if (f.fine) for (let i = 1; i < 8; i++) {
    const a = Math.PI * i / 8;
    rail(q, 0, head, r * Math.cos(a), head + 1.6 * Math.sin(a), 0.79, 0.06, 0.105, trim);
  }
  if (west) {
    q.box(0, 12.09, 0.46, 9.57, 0.88, 1.74, trim);
    q.box(0, 12.9, 0.576, 10.69, 0.31, 2.22, light);
    q.form([[-5.2, 13.17], [0, 15.13], [5.2, 13.17]], 0.98, shade);
    for (const s of pair) rail(q, 0, 15.15, s * 5.26, 13.13, 0.874, 0.23, 1.71, light);
  }
  const bottom = f.rise?.(x, 4.9) ?? -0.53;
  // Keep the right edge inside x=18.58 on Holyoke. The small structure
  // ahead of this bay has its own City outline and remains independent.
  const stepWidth = west ? 8.28 : 6.38;
  const count = Math.max(2, Math.round((y - bottom) / 0.52)), rise = (y - bottom) / count;
  for (let i = 0; i < count; i++) {
    const d = 2.06 + i * 0.965;
    q.box(0, bottom - 0.61, d / 2, stepWidth, 0.61 + rise * (count - i), d, stone);
    q.box(0, y - rise * i - 0.098, d, stepWidth + 0.05, 0.112, 0.168, shade);
  }
}

// Section through the two bays, from the City footprint projected
// into the Mill wall frame. Bring each pair of springing points back
// to the straight wall and keep the measured points in between.
const bays = [
  [[5.63, 0], [6.94, 0.39], [8.3, 0.99], [9.8, 1.42], [11.32, 1.62],
    [12.84, 1.6], [14.41, 1.45], [15.86, 1.03], [17.24, 0.42], [18.66, 0]],
  [[32.93, 0], [33.89, 0.47], [35.25, 1.07], [36.71, 1.4], [38.13, 1.65],
    [39.65, 1.63], [41.1, 1.43], [42.55, 1], [43.83, 0.43], [45.12, 0]],
];

function mill(f, p) {
  const path = [[0, 0], ...bays.flat(), [f.w, 0]];
  f.recess = projectWall(f, path, 25.64);
  for (let i = 1; i < path.length; i++) {
    const q = facet(p, path[i - 1], path[i]);
    bands(q, q.w);
    if (i > 1 && i !== 11 && i < path.length - 1) {
      q.box(q.w / 2, 25.2, 0.11, q.w + 0.11, 0.24, 0.38, shade);
      q.box(q.w / 2, 25.42, 0.07, q.w + 0.14, 0.26, 0.56, lead);
    }
  }
  for (const bay of bays) {
    p.form(bay.map(([x, d]) => [x, 25.68, d]), 0, lead, "plan");
    for (let i = 0; i < 9; i += 3) {
      const front = facet(p, bay[i], bay[i + 3]), q = offset(front, front.w / 2, 0, 0.214);
      sash(f, q, 0, 4.12, 2.96, 6.37, 6);
      sash(f, q, 0, 15.96, 2.91, 5.78, 6);
    }
  }
  for (const x of centres(5, 25.11, 9.24)) sash(f, p, x, 27.14, 3.27, 3.68, 4);
  sash(f, p, 25.64, 15.96, 3.32, 5.78, 6);
  entry(f, p, 25.64, false);
}

function dormer(f, p) {
  const x = f.w / 2;
  f.kind = "metal";
  f.tone = lead;
  p.box(x, -0.06, 0.044, f.w, f.h, 0.22, trim);
  sash(f, p, x, 0.39, f.w - 1.054, f.h - 0.89, 4, true);
  p.box(x, f.h - 0.175, 0.148, f.w + 0.33, 0.213, 0.654, light);
  p.box(x, f.h + 0.024, 0.099, f.w + 0.5, 0.124, 0.832, lead);
}

// The 30 pointed cheeks each comprise one face. The 15 rectangular
// fronts have two triangles on their bottom and top edge coordinates.
function returns(f, p) {
  const faces = new Map();
  for (const [verts] of f.walls ?? []) {
    if (verts.some(v => v[2] < 35.62 || v[2] > 40.91)) continue;
    const key = [...new Set(verts.map(([a, b]) => a + "/" + b))].sort().join("|");
    faces.set(key, faces.has(key) ? null : verts);
  }
  for (const verts of faces.values()) {
    if (!verts) continue;
    const tri = verts.map(v => local(f, ...v));
    const [[x, y, z], [a, b, c], [d, e, g]] = tri;
    const u = (b - y) * (g - z) - (c - z) * (e - y);
    const v = (a - x) * (e - y) - (b - y) * (d - x), l = Math.hypot(u, v);
    if (l < 6) continue;
    p.form(tri.map(([x, y, z]) => [x + u * 0.081 / l, y, z + v * 0.081 / l]), 0,
      0x434348, Math.abs(u) > Math.abs(v) ? "side" : "wall");
  }
}

function balusters(f, p, w) {
  p.box(w / 2, 45.42, 0, w, 0.39, 0.59, shade);
  p.box(w / 2, 45.74, 0, w, 0.24, 0.76, trim);
  p.box(w / 2, 47.86, 0, w, 0.28, 0.71, trim);
  p.box(w / 2, 48.14, 0, w + 0.22, 0.17, 0.84, light);
  const n = Math.max(1, Math.round(w / 6.6));
  for (let j = 0; j <= n; j++) p.box(w * j / n, 45.41, 0, 0.61, 2.86, 0.65, trim);
  const m = Math.round(w / 0.47);
  for (const x of centres(m, w / 2, w / m)) {
    p.box(x, 45.91, 0, 0.161, 2, 0.167, trim);
    if (f.dist < (f.mobile ? 82 : 172)) {
      p.box(x, 46.21, 0, 0.254, 0.72, 0.254, trim);
      p.box(x, 47.52, 0, 0.226, 0.203, 0.226, shade);
    }
  }
}

function top(f, p) {
  slateRoof(f, p, 0.71, 0x424147, lead, 32);
  returns(f, p);
  p.box(24.57, 45.335, -32.15, 22.42, 0.21, 37.23, 0x454445);
  for (const z of [-13.65, -50.66]) balusters(f, offset(p, 13.4, 0, z), 22.38);
  for (const x of [13.4, 35.78]) {
    const q = corner(p, x, -13.65, 1);
    for (const [a, b] of [[0, 4.96], [8.91, 28.6], [32.57, 37.01]])
      balusters(f, offset(q, a, 0, 0), b - a);
  }
  for (const [x, z, w, d] of [[14.93, -20.55, 7.17, 4.29], [15.13, -43.94, 7.11, 3.79],
    [34.1, -20.59, 6.54, 4.01], [33.92, -44.74, 6.24, 4.1]]) {
    p.box(x, 54.51, z, w + 0.18, 0.29, d + 0.21, deep);
    p.box(x, 54.79, z, w + 0.38, 0.44, d + 0.4, brick);
    p.box(x, 55.19, z, w + 0.58, 0.21, d + 0.54, lead);
    for (const u of centres(3, x, w / 3)) p.box(u, 55.4, z, w / 3 - 0.35, 0.044, d - 0.67, iron);
  }
  p.box(26.46, 45.53, -32.3, 6.47, 0.43, 10.65, lead);
  for (const z of centres(2, -32.31, 4.64)) {
    p.box(26.46, 45.88, z, 3.91, 1.15, 3.9, stone);
    p.column(26.46, 47.01, z, 2.97, 0.182, iron);
  }
}

export function draw(f, p) {
  const { w, base, bearing } = f;
  if (base) {
    if (base < 41) dormer(f, p);
    return true;
  }
  if (f.front) {
    mill(f, p);
    top(f, p);
  } else if (bearing < 50 && w > 25) {
    // The narrow neck meets the adjoining Lowell House mesh.
    return true;
  } else {
    bands(p, w);
    if (w > 60) lights(f, p, centres(7, w / 2, 8.46));
    else if (w > 27 && bearing > 280) {
      lights(f, p, centres(3, w / 2, 9.25), true);
      entry(f, p, w / 2, true);
      pediment(f, p);
    } else if (w > 15) lights(f, p, centres(2, w / 2, 8.24));
    else lights(f, p, [w / 2]);
  }
  cornice(f, p);
  return true;
}
