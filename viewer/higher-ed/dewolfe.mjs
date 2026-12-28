// DeWolfe Street Housing. Only the southern building at No. 20.
// The long Grant wall is the datum for the T-shaped area of flat roof.
// The shorter elevations at the ends of the crossbar carry the arches.
import { centres, pair, rail } from "../district-harvard-stone.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { corner, offset, panel } from "./panels.mjs";
import { local, standingSeams } from "./roof.mjs";
import { site } from "./site.mjs";

const brick = 0x914838, red = 0x7c382b, sand = 0xc8b7a4, stone = 0x928578;
const grey = 0x70757a, zinc = 0x929699, steel = 0x494f52, rim = 0x373a3d;
const trim = 0xe1ded2, black = 0x232627, brass = 0xc99d5e, oak = 0x81412a;
const membrane = 0xc9b18e;

export const studies = {
  5669: site(5669, "20 DeWolfe Street", "brick", brick, zinc, 6, 203.6, 54.72, {
    minW: 1.45, minH: 3.75, groundSection: true, seams: true,
    crown: [52.3, grey, "metal"],
  }),
};

// The pair below a single lintel splits into two narrow openings at
// the top course. The larger ground sash also has a transom.
const floors = [[3.43, 7.22], [15.16, 6.3], [25.04, 6.3], [34.9, 6.31], [44.38, 5.68]];

function light(f, p, x, y, w, h, n, transom = false) {
  panel(p, x, y - 0.24, 0.073, w + 0.56, h + 0.53, black);
  panel(p, x, y - 0.132, 0.125, w + 0.28, h + 0.26, trim);
  p.glass(x, y, 0.174, w, h, 1);
  const mid = y + h * (transom ? 0.39 : 0.51);
  if (n > 1) for (let j = 1; j < n; j++) {
    const a = x - w / 2 + j * w / n;
    panel(p, a, y - 0.11, 0.236, 0.28, h + 0.21, steel);
    if (f.fine) panel(p, a, y, 0.281, 0.148, h, trim);
  }
  if (f.dist < (f.mobile ? 230 : 407))
    panel(p, x, mid, 0.268, w, 0.125, trim);
  if (transom) panel(p, x, y + h - 1.13, 0.29, w, 0.229, rim);
}

function opening(f, p, x, level, width = 5.18, split = false) {
  const [y, h] = floors[level];
  const w = split ? width * 0.406 : width;
  for (const a of split ? centres(2, x, w + 1.73) : [x]) {
    light(f, p, a, y, w, h, split || w < 3.8 ? 1 : 2, !level);
    p.box(a, y + h + 0.26, 0.148, w + 1.16, level === 0 ? 0.67 : 0.49, 0.47, sand);
    if (!level || f.dist < (f.mobile ? 165 : 332))
      p.box(a, y - 0.48, 0.119, w + 0.77, 0.26, 0.51, level === 0 ? stone : red);
  }
}

function courses(p, x, w, high = 52.3) {
  p.box(x, -0.74, 0.062, w + 0.13, 2.31, 0.29, stone);
  p.box(x, 1.49, 0.123, w + 0.29, 0.35, 0.44, sand);
  p.box(x, 11.99, 0.085, w + 0.12, 0.33, 0.29, red);
  p.box(x, 12.28, 0.128, w + 0.31, 0.18, 0.51, brick);
  p.box(x, high - 0.53, 0.104, w + 0.24, 0.36, 0.47, rim);
  p.box(x, high - 0.21, 0.19, w + 0.63, 0.31, 0.76, grey);
}

function portal(f, p) {
  // The bay carries above an open recess. Keep the door at the
  // adjacent brick plane and draw the flight inside the fence gap.
  const x = f.w / 2;
  f.recess = arcade(f, 10.93, [[-Infinity, Infinity, 4.08]]);
  p.box(x, 10.8, -1.89, f.w + 0.2, 0.52, 4.79, rim);
  p.box(x, 10.75, -1.84, f.w - 0.21, 0.142, 4.3, stone);
  p.box(x, -0.58, -1.51, f.w - 0.21, 2.52, 5.17, stone);
  for (let i = 0; i < 3; i++) {
    const y = 1.45 - i * 0.473, d = 1.51 + i * 0.91;
    p.box(x, -0.36, d, 10.53, y + 0.32, 0.95, stone);
    p.box(x, y - 0.123, d + 0.037, 10.62, 0.147, 0.989, sand);
  }
  const q = offset(p, x, 0, -4.08);
  q.box(0, 1.89, 0.101, 10.67, 8.87, 0.35, rim);
  q.box(0, 1.92, 0.296, 10.35, 8.71, 0.21, trim);
  q.box(0, 1.93, 0.484, 6.72, 8.43, 0.25, oak);
  for (const s of pair) {
    const a = s * 1.64;
    q.glass(a, 2.68, 0.654, 2.26, 1.76, 3);
    q.glass(a, 5.01, 0.654, 2.26, 4.76, 3);
    q.box(s * 0.361, 4.86, 0.786, 0.138, 1.47, 0.18, brass);
    q.glass(s * 4.17, 2.16, 0.469, 1.21, 8.1, 1);
    panel(q, s * 4.17, 4.49, 0.539, 1.23, 0.19, trim);
    p.column(x + s * 2.21, 10.62, -0.78, 0.5, 0.177, 0xffe5ab);
    const side = corner(p, x + s * 4.81, 0, -1);
    side.column(0.8, 1.89, 0, 0.118, 3.09, steel);
    side.column(3.51, 0.37, 0, 0.119, 3.21, steel);
    rail(side, 0.62, 5, 3.83, 3.41, 0, 0.171, 0.159, rim);
    side.box(-0.22, 4.92, 0, 1.79, 0.16, 0.16, rim);
  }
  q.box(0, 1.91, 0.631, 0.102, 8.46, 0.139, rim);
}

function baySash(f, p, x, y, w, h) {
  const pitch = w / 3;
  for (const a of centres(3, x, pitch)) light(f, p, a, y, pitch - 0.78, h, 1);
  p.box(x, y - 0.59, 0.061, w + 1.05, 0.34, 0.66, rim);
  p.box(x, y + h + 0.21, 0.152, w + 0.44, 0.18, 0.37, steel);
}

function bow(f, p) {
  const w = f.w, x = w / 2;
  f.kind = "metal";
  f.tone = steel;
  // Each pane follows one of the convex facets. The perpendicular
  // narrow returns are metal jambs, with no glass facing the brick.
  const end = Math.abs(f.bearing - 23.6) < 0.4 || Math.abs(f.bearing - 203.6) < 0.4;
  p.box(x, -0.29, 0.061, w + 0.14, 2.53, 0.29, stone);
  p.box(x, 35.48, 0.152, w + 0.22, 0.35, 0.59, zinc);
  for (const y of [3.63, 14.95, 24.82]) {
    if (!end) {
      const h = y < 5 ? 6.89 : 6.88;
      light(f, p, x, y, w - 0.48, h, 1, y < 5);
    }
    p.box(x, y - 0.46, 0.08, w + 0.128, 0.279, 0.44, rim);
  }
  if (f.dist < (f.mobile ? 137 : 267))
    p.box(0, 2.14, 0.123, 0.204, 33.23, 0.257, rim);
}

// Both projecting ends have an arched sixth storey. The central three
// upper lights are set back a storey earlier than the outer sash.
function crown(f, p, west) {
  const [r, spring, h, x, d] = west
    ? [12.02, 62, 2.98, 6.16, -4.08] : [12.08, 61.5, 3.9, 6.45, -3.91];
  const q = offset(p, x, 0, d);
  const top = u => spring + h * (1 - (u / r) ** 2);
  const curve = dy => Array.from({ length: 17 }, (_, i) => {
    const a = (i - 8) * r / 8;
    return [a, top(a) + dy];
  });
  q.form([[-r, 52.11], ...curve(0), [r, 52.11]], 0.11, steel);
  q.form([...curve(-0.37), ...curve(0.14).reverse()], 0.29, zinc);
  q.form([...curve(-0.52), ...curve(-0.31).reverse()], 0.41, rim);
  const pitch = (2 * r - 1.86) / 8;
  for (const a of centres(8, 0, pitch)) {
    const left = a - pitch / 2 + 0.093, right = a + pitch / 2 - 0.093;
    q.glass(a, 53.16, 0.217, right - left, 5.43, 1);
    q.form([[left, 58.87], [right, 58.87], [right, top(right) - 0.73],
      [left, top(left) - 0.73]], 0.27, a < 0 ? 0x62747c : 0x697d85);
    if (f.fine) q.box(left - 0.089, 53.04, 0.27, 0.145, top(left) - 53.72, 0.22, rim);
  }
  q.box(0, 58.56, 0.29, 2 * r - 1.54, 0.31, 0.31, rim);
  q.box(0, 52.03, 0.287, 2 * r, 0.55, 0.53, rim);
  q.box(0, 45.06, 0.13, 11.96, 7.14, 0.32, steel);
  baySash(f, offset(q, 0, 0, 0.284), 0, 45.66, 10.95, 5.39);
}

function end(f, p) {
  const x = f.w / 2, west = f.bearing > 270;
  f.kind = "metal";
  f.tone = steel;
  if (west) portal(f, p);
  else baySash(f, p, x, 3.49, 11.59, 7.13);
  for (let i = 1; i <= 3; i++) {
    const [y, h] = floors[i];
    baySash(f, p, x, y - 0.49, f.w - 0.95, h + 0.68);
  }
  p.box(x, 10.92, 0.09, f.w + 0.36, 0.49, 0.61, rim);
  p.box(x, 44.71, -1.84, f.w + 0.33, 0.48, 4.67, zinc);
  for (const a of [0.14, f.w - 0.14]) p.box(a, 11.32, 0.144, 0.29, 33.63, 0.39, rim);
  crown(f, p, west);
}

function returns(f, p) {
  f.kind = "metal";
  f.tone = steel;
  const x = f.w / 2, west = f.w > 4;
  if (west) f.recess = arcade(f, 10.94, [[-Infinity, Infinity, null]]);
  for (let i = west ? 1 : 0; i < 4; i++) {
    const [y, h] = floors[i];
    light(f, p, x, y - 0.49, 2.33, h + 0.68, 1);
  }
  p.box(x, 10.92, 0.076, f.w, 0.49, 0.41, rim);
}

function grant(f, p) {
  const x = f.w / 2;
  courses(p, x, f.w);
  for (let i = 0; i < 5; i++) {
    for (const a of [5.28, 16.12, 38.56, 49.39])
      opening(f, p, a, i, i === 4 ? 4.43 : 5.48, i === 4);
    opening(f, p, x, i, 5.25);
  }
  // The short flight on Grant lies behind a retaining wall. Indicate
  // only the upper edge of the well. Leave the City wall and fence alone.
  p.box(39.96, -0.59, 2.82, 7.51, 0.23, 2.67, rim);
  for (const a of [36.19, 43.68]) {
    p.box(a, -0.84, 2.71, 0.38, 0.86, 3.36, stone);
    for (const d of [1.32, 4.18]) p.column(a, -0.34, d, 0.125, 2.98, rim);
    p.box(a, 2.59, 2.75, 0.16, 0.17, 3.14, steel);
  }
}

function wall(f, p) {
  const { w, h, bearing } = f, x = w / 2;
  if (h > 60) return; // Narrow sections of the arched top.
  const endWall = Math.abs(bearing - 113.6) < 0.5 || Math.abs(bearing - 293.6) < 0.5;
  if (endWall && w > 7.2 && w < 8.16) {
    // Spans are split where the sixth floor rises through the mansard.
    const west = bearing > 270;
    const left = (w > 7.7) === west;
    const a = x + (left ? 2.56 : -2.56);
    courses(p, a, w + 5.14);
    for (let i = 0; i < 5; i++) opening(f, p, a, i, 5.12, i === 4);
    return;
  }
  if (w < 5.1) return;
  courses(p, x, w);
  const n = w < 16 ? 1 : w < 25 ? 2 : 3;
  for (const a of centres(n, x, w / n)) {
    for (let i = 0; i < 5; i++) {
      if (w > 5.1 && w < 5.3 && i === 0) continue;
      opening(f, p, a, i, w < 5.4 ? 2.04 : w < 9.86 ? 4.33 : 5.08, i === 4 && w / n > 8.7);
    }
  }
}

function dormer(f, p) {
  const w = f.w, x = w / 2, count = w > 10 ? 4 : w > 5.8 ? 2 : 1;
  const width = Math.min(w - 1.31, 2.76 * count);
  f.kind = "metal";
  f.tone = grey;
  light(f, p, x, 0.34, width, f.h - 1.061, count);
  p.box(x, -0.17, 0.17, w + 0.34, 0.39, 0.59, steel);
  p.box(x, f.h - 0.431, 0.34, w + 0.61, 0.493, 0.94, zinc);
  for (const s of pair)
    p.box(x + s * (width / 2 + 0.358), 0.07, 0.18, 0.246, f.h - 0.42, 0.37, steel);
}

function plant(f, p) {
  if (f.dist > (f.mobile ? 255 : 395)) return;
  // Six fan grilles on the narrow block next to the braced frame.
  p.box(27.34, 69.81, -70.43, 6.93, 2.84, 12.89, grey);
  p.box(27.34, 72.61, -70.43, 7.04, 0.41, 13.06, trim);
  for (const x of [25.71, 28.97]) for (const z of [-74.49, -70.43, -66.37]) {
    p.column(x, 73.01, z, 2.82, 0.16, steel);
    p.column(x, 73.16, z, 2.41, 0.071, black);
    p.column(x, 73.23, z, 0.53, 0.09, zinc);
    if (f.fine) for (const s of pair)
      p.box(x, 73.24, z, 2.36, 0.064, 0.091, grey, 0, s * Math.PI / 4);
  }
  for (const z of [-80.67, -56.65]) p.box(27.77, 74.31, z, 18.77, 0.26, 0.36, trim);
  for (const x of [18.76, 30.91, 36.8]) p.box(x, 74.32, -68.68, 0.38, 0.28, 24.12, trim);
  for (const z of [-79.8, -68.73, -57.71]) p.box(33.78, 74.41, z, 6.16, 0.26, 0.36, trim);
  for (const s of pair) p.box(33.79, 74.44, -68.72, 0.31, 0.21, 12.48, trim, 0, 0.48 * s);
  for (const [x, z] of [[10.67, -31.31], [19, -22.71], [36.9, -21.77],
    [36.4, -113], [24.26, -103.39], [23, -88.34], [35, -98.38]]) {
    p.box(x, 62.43, z, 2.61, 0.89, 2.52, rim);
    p.box(x, 63.32, z, 1.54, 0.24, 1.52, zinc);
  }
  p.box(23.51, 62.44, -111.18, 6.14, 0.84, 5.99, steel);
  p.box(23.51, 63.24, -111.18, 4.91, 0.47, 4.81, trim);
  p.box(52.91, 67.94, -30.47, 3.11, 0.17, 8.71, trim);
}

function hip(p, points) {
  // Standing joints on the four slopes fan out from the roof apex.
  // Give each adjoining slope half a raised cap at the shared hip.
  const [peak, left, right] = points.slice().sort((a, b) => b[1] - a[1]);
  const lerp = (a, b, t) => a.map((x, k) => x + (b[k] - x) * t);
  const point = (t, r) => {
    const [x, y, z] = lerp(peak, lerp(left, right, t), r);
    return [x, y + 0.135, z];
  };
  p.form([point(0, 0), point(0, 1), point(1, 1)], 0, 0x85898b, "plan");
  for (let j = 0; j <= 8; j++) {
    const end = j === 0 || j === 8, w = end ? 0.009 : 0.0035;
    const a = Math.max(0, j / 8 - w), b = Math.min(1, j / 8 + w);
    const ridge = (t, r) => {
      const [x, y, z] = point(t, r);
      return [x, y + 0.093, z];
    };
    p.form([ridge(a, 0.09), ridge(a, 1), ridge(b, 1), ridge(b, 0.09)], 0,
      end ? 0xbabdb6 : steel, "plan");
  }
}

function roof(f, p) {
  // Pale membrane inside a darker folded metal perimeter. Follow
  // the mesh, including the voids at the hipped block and screens.
  for (const t of f.roof ?? []) {
    if (t.some(a => Math.abs(a[2] - 73.4) < 0.03) && t.every(a => a[2] > 71))
      hip(p, t.map(a => local(f, ...a)));
    if (!t.every(a => Math.abs(a[2] - 62.5) < 0.03)) continue;
    p.form(t.map(([e, n, h]) => local(f, e, n, h + 0.076)), 0, membrane, "plan");
  }
  if (f.dist < (f.mobile ? 133 : 257)) standingSeams(f, p, 2.94, 0x535b60, 51);
  plant(f, p);
}

export function draw(f, p) {
  const { base, h, w } = f;
  if (f.front) {
    grant(f, p);
    roof(f, p);
  } else if (base > 53 && base < 56) dormer(f, p);
  else if (base > 35 && base < 36) {
    light(f, p, w / 2, 0.63, 7.69, 5.16, 3);
    opening(f, offset(p, 0, -base, 0), w / 2, 4, 5.01, true);
    p.box(w / 2, 16.25, 0.127, w + 0.37, 0.42, 0.69, grey);
  } else if (!base && Math.abs(h - 45.1) < 0.03) {
    if (w > 10) end(f, p);
    else returns(f, p);
  } else if (!base && Math.abs(h - 35.8) < 0.03) bow(f, p);
  else if (!base) wall(f, p);
  else if (base > 62 && w > 23) {
    p.box(w / 2, h - 0.39, 0.15, w + 0.63, 0.41, 0.59, steel);
    if (f.dist < (f.mobile ? 165 : 329)) for (const x of centres(7, w / 2, w / 7))
      p.box(x, 0, 0.113, 0.15, h - 0.12, 0.38, zinc);
  }
  return true;
}
