// The former Delta Upsilon clubhouse by R. Clipston Sturgis.
// Fit the central oval, terrace rail and hall lights from the same axis.
// The 2010 roof mesh already carries all five pedimented dormers.
import { centres, pair, rail } from "../district-harvard-stone.mjs";
import { arc, disk, stroke } from "../district-stonework.mjs";
import { corner, offset, panel } from "./panels.mjs";
import { local, slateRoof } from "./roof.mjs";
import { site } from "./site.mjs";

const brick = 0x86483c, face = 0x95503c, red = 0x713b30, wine = 0x582e28;
const paint = 0xe3ddca, chalk = 0xefe9db, shade = 0xb5a995, dark = 0x483833;
const slate = 0x54565b, lead = 0x7d807e, copper = 0x70978a, brass = 0xc29c61;
const ink = 0x29343f, blue = 0x2e467a;

export const studies = {
  6450: site(6450, "Ikeda Center · former Delta Upsilon clubhouse", "brick", brick, null,
    3, 20.2, 27.45, { minW: 2, minH: 3, seams: true }),
};

// Rows and columns count actual lights in each sash. One window within
// the double-height hall has three stacked fields of sixteen panes.
function glass(f, p, x, y, w, h, columns, rows, fields = 1, z = 0) {
  panel(p, x, y - 0.29, z + 0.048, w + 0.61, h + 0.64, dark);
  p.box(x, y - 0.18, z + 0.11, w + 0.37, h + 0.39, 0.183, paint);
  p.glass(x, y, z + 0.242, w, h, 1);
  const pitch = h / fields;
  for (let j = 1; j < fields; j++)
    p.box(x, y + j * pitch - 0.115, z + 0.31, w + 0.15, 0.262, 0.174, chalk);
  if (f.dist > (f.mobile ? 175 : 314)) return;
  for (let i = 1; i < columns; i++)
    panel(p, x + w * (i / columns - 0.5), y, z + 0.319, 0.081, h, chalk);
  for (let i = 1; i < fields * rows; i++) if (i % rows)
    panel(p, x, y + h * i / (fields * rows) - 0.038, z + 0.303, w, 0.082, chalk);
}

function light(f, p, x, y, w, h, fields = 2, columns = 3, rows = 3) {
  glass(f, p, x, y, w, h, columns, rows, fields);
  p.box(x, y - 0.33, 0.169, w + 0.55, 0.18, 0.54, shade);
  const top = y + h + 0.32;
  p.form([[x - w / 2 - 0.22, top], [x + w / 2 + 0.22, top],
    [x + w / 2 + 0.34, top + 0.72], [x - w / 2 - 0.34, top + 0.72]], 0.036, red);
  if (!f.fine) return;
  const n = Math.ceil(w / 0.22);
  for (const a of centres(n, x, (w + 0.44) / n))
    stroke(p, a, top, a + (a - x) * 0.05, top + 0.69, 0.074, 0.034, 0xb47e68);
}

function cornice(f, p, x, width, y) {
  p.box(x, y - 1.1, 0.03, width, 0.37, 0.38, shade);
  p.box(x, y - 0.97, 0.16, width, 0.24, 0.77, paint);
  p.box(x, y - 0.64, 0.37, width + 0.41, 0.22, 1.09, shade);
  p.box(x, y - 0.42, 0.45, width + 0.61, 0.36, 1.4, chalk);
  p.box(x, y - 0.09, 0.49, width + 0.74, 0.21, 1.56, slate);
  if (f.dist < (f.mobile ? 165 : 274)) {
    const n = Math.round(width / 1.72);
    for (const a of centres(n, x, width / n)) {
      p.box(a, y - 0.92, 0.66, 0.73, 0.38, 0.71, paint);
      if (f.fine) p.box(a, y - 0.79, 0.69, 0.83, 0.194, 0.79, chalk);
    }
  }
}

function seal(f, p, x, y) {
  for (const [a, b, z, c] of [[1.38, 2.09, 0.063, wine], [1.31, 2.02, 0.11, shade],
    [1.22, 1.93, 0.17, paint], [1.12, 1.81, 0.22, 0xd0bfa9]])
    p.form(arc(x, y, a, b, 28, 0, 2 * Math.PI).slice(1), z, c);
  if (!f.fine) return;
  // Low relief only. The inscription on the plaque is indistinct.
  for (const a of centres(3, x, 0.47)) disk(p, a, y + 0.63, 0.263, 0.126, shade, 6);
  p.form([[x - 0.68, y + 0.06], [x + 0.68, y + 0.06], [x + 0.52, y - 0.75],
    [x, y - 1.16], [x - 0.52, y - 0.75]], 0.277, 0xc5b39a);
  for (const a of centres(3, x, 0.38)) panel(p, a, y - 0.66, 0.311, 0.14, 0.53, 0xd7c6b2);
}

function frenchDoors(f, p, x, y) {
  p.box(x, y - 0.06, 0.061, 10.19, 10.02, 0.22, shade);
  p.box(x, y, 0.22, 9.69, 9.76, 0.31, paint);
  p.box(x, y + 0.1, 0.36, 6.61, 8.97, 0.27, dark);
  for (const s of pair) {
    const a = x + s * 4.23;
    p.box(a, y, 0.48, 1.36, 9.43, 0.38, paint);
    p.box(a, y, 0.52, 1.56, 1.48, 0.51, chalk);
    p.box(a, y + 9.03, 0.6, 1.57, 0.35, 0.61, chalk);
    if (f.fine) for (const u of centres(4, a, 0.24)) panel(p, u, y + 1.55, 0.697, 0.052, 7.19, shade);
    p.box(x + s * 1.51, y + 0.08, 0.43, 2.96, 7.31, 0.21, chalk);
    glass(f, p, x + s * 1.51, y + 0.4, 2.34, 6.62, 3, 8, 1, 0.49);
    p.box(x + s * 0.21, y + 3.54, 0.754, 0.092, 0.58, 0.15, brass);
  }
  glass(f, p, x, y + 7.84, 5.76, 1.12, 7, 1, 1, 0.49);
  p.box(x, y + 9.31, 0.54, 10.14, 0.31, 0.69, shade);
  p.box(x, y + 9.78, 0.58, 10.75, 0.34, 1.13, paint);
  p.box(x, y + 10.12, 0.53, 10.94, 0.12, 1.31, lead);
  for (const a of centres(23, x, 0.44)) p.box(a, y + 9.48, 0.81, 0.23, 0.31, 0.31, chalk);
  seal(f, p, x, y + 13.71);
}

// The row contains a rounded masonry projection, triangulated on top
// as a horizontal deck. Use the actual changes of bearing for the rail.
const terrace = [[0, 0], [-0.05, 4.75], [1.43, 6.72], [3.83, 8.82], [7.09, 10.17],
  [10.46, 10.21], [13.74, 9.4], [16.57, 7.03], [18.65, 4.36], [18.86, 0]];

function balustrade(f, p) {
  const y = 10.46;
  p.form(terrace.map(([x, d]) => [x, y, d]), 0, 0x966052, "plan");
  for (let i = 0; i < terrace.length - 1; i++) {
    const [x, d] = terrace[i], [a, b] = terrace[i + 1];
    const w = Math.hypot(a - x, b - d), turn = -Math.atan2(b - d, a - x);
    for (const [h, t, width, c] of [[-0.35, 0.25, 0.37, red], [-0.11, 0.14, 0.45, 0xb9876c],
      [0.2, 0.087, 0.086, chalk], [3.81, 0.11, 0.15, chalk]])
      p.box((x + a) / 2, y + h, (d + b) / 2, w + 0.05, t, width, c, 0, turn);
    const n = Math.round(w / (f.dist > 233 ? 0.64 : 0.37));
    for (let j = 0; j < n; j++) {
      const u = x + (a - x) * j / n, z = d + (b - d) * j / n, post = !j && i % 2;
      p.box(u, y, z, post ? 0.34 : 0.064, post ? 4.08 : 3.88, post ? 0.34 : 0.064, chalk);
      if (post) p.box(u, y + 3.99, z, 0.41, 0.15, 0.41, paint);
    }
  }
}

function flag(f, p, x) {
  if (f.dist > 308) return;
  for (const y of [11.52, 25.81]) {
    p.box(x, y - 0.37, 0.13, 0.55, 0.93, 0.31, ink);
    p.box(x, y, 1.28, 0.12, 0.14, 2.56, ink);
  }
  p.box(x, 11.63, 1.42, 0.075, 14.15, 2.23, chalk);
  p.box(x, 11.62, 1.42, 0.085, 0.53, 2.24, blue);
  p.box(x, 25.27, 1.42, 0.085, 0.52, 2.24, blue);
  for (const s of pair) {
    const side = corner(p, x, 1.42, s);
    disk(side, 0, 23.43, 0.091, 0.87, 0x596795, 21);
    p.sign(x + s * 0.103, 16.18, 1.42, 8.78, 1.73, "Ikeda Center", null, blue, s * Math.PI / 2, false, -Math.PI / 2);
  }
}

function dormer(f, p, a, mid, b, d, y, c) {
  const x = (a + b) / 2, w = b - a;
  p.box(x, y, d + 0.034, w, 38 - y, 0.12, paint);
  p.form([[a, 37.91], [mid, 39.79], [b, 37.91]], d + 0.16, chalk);
  glass(f, p, x, y + 0.53, 2.28, 37.19 - y, 2, 2, 2, d + 0.14);
  p.box(x, y - 0.11, d + 0.18, w + 0.24, 0.23, 0.46, slate);
  p.box(x, 37.58, d + 0.17, w + 0.35, 0.38, 0.67, chalk);
  for (const end of [a - 0.17, b + 0.17]) {
    rail(p, mid, 39.79, end, 37.97, d + 0.21, 0.39, 0.67, paint);
    rail(p, mid, 40.02, end, 38.21, d + 0.22, 0.13, 0.78, c);
    if (f.fine) rail(p, mid, 39.29, end + Math.sign(x - end) * 0.41, 37.94, d + 0.243, 0.091, 0.15, shade);
  }
}

function rooftop(f, p) {
  // The five gables do not all meet the incline at the same height.
  // Four divide across pairs of wall frames in the public mesh.
  for (const args of [[-20, -17.58, -15.36, -1.44, 31.7, lead],
    [-4.79, -2.38, -0.16, -1.57, 32, lead], [7.17, 9.58, 11.8, -1.42, 31.8, copper],
    [19.12, 21.54, 23.76, -1.08, 31.15, lead], [34.83, 37.27, 39.06, -1.21, 31.33, lead]])
    dormer(f, p, ...args);
  p.box(9.95, 44.42, -14.65, 74.84, 0.19, 0.59, copper);
  if (f.dist > 277) return;
  // The cross-braced circular cover sits beside the central roof plant.
  p.column(20.09, 21.25, -34.97, 8.11, 0.36, shade);
  p.column(20.09, 21.6, -34.97, 7.27, 0.09, slate);
  for (const t of [0, Math.PI / 2]) p.box(20.09, 21.65, -34.97, 7.74, 0.19, 0.52, paint, 0, t);
  p.box(2.63, 26.42, -35.1, 8.24, 0.37, 6.86, lead);
  for (const a of centres(3, 2.62, 2.41)) p.column(a, 26.77, -37.05, 1.61, 0.25, slate);
  for (const a of [-3.41, 20.24]) {
    // Short skylights parallel to the shallow rear roof.
    p.form([[a - 1.63, 41.94, -19.3], [a + 1.63, 41.94, -19.3],
      [a + 1.63, 40.74, -21.41], [a - 1.63, 40.74, -21.41]], 0, ink, "plan");
  }
}

function front(f, pen) {
  // x = 0 at the east jamb of the terrace. All heights from the
  // common survey base, including the wall behind the curved slab.
  const p = offset(pen, f.w, 0, 0);
  cornice(f, p, 9.95, 74.81, 29.23);
  for (const a of [-26.14, 45.87]) p.column(a, 0.31, 0.37, 0.27, 28.4, 0x614e41);
  for (const a of [-2.45, 21.42, 36.97]) light(f, p, a, 11.54, 3.95, 14.17, 3, 4, 4);
  for (const y of [11.51, 20.91]) light(f, p, -17.74, y, 3.08, 4.87, 2, 3, 2);
  flag(f, p, 41.52);
  frenchDoors(f, p, 9.43, 10.46);
  balustrade(f, p);
  // Keep Walk's shingle material on the steep faces. Only the two
  // low, level membranes are dark in all three aerials.
  for (const triangle of f.roof ?? []) {
    if (![6.42, 21.31].some(h => triangle.every(v => Math.abs(v[2] - h) < 0.03))) continue;
    pen.form(triangle.map(([e, n, h]) => local(f, e, n, h + 0.08)), 0, 0x4e4e50, "plan");
  }
  slateRoof(f, pen, 0, slate, lead, 22);
  rooftop(f, p);
}

function end(f, p, west) {
  const x = a => west ? a : f.w - a;
  // Both ends of the broken pitch are surveyed, including the shorter
  // west return above the 21.31 ft flat roof.
  const shape = [[0, 29.23], [6.14, west ? 39.76 : 39.49], [14.65, 44.47],
    [22.7, 39.78], [29.1, west ? 29.23 : 29.71]];
  for (let i = 1; i < shape.length; i++) {
    const [a, b] = shape[i - 1], [c, d] = shape[i];
    rail(p, x(a), b - 0.12, x(c), d - 0.12, 0.07, 0.38, 0.51, red);
    rail(p, x(a), b + 0.11, x(c), d + 0.11, 0.09, 0.19, 0.56, slate);
  }
  for (const a of west ? [6.04, 14.57] : [5.38, 14.63, 23.75, 33.43])
    light(f, p, x(a), 11.57, 2.89, 6.76);
  for (const a of west ? [14.58] : [5.38, 14.63, 23.75])
    light(f, p, x(a), 21.63, 2.84, 4.68, 2, 3, 2);
  light(f, p, x(14.6), 32.7, 2.86, 4.71, 2, 2, 2);
  if (west) {
    p.box(6.04, 10.43, 0.52, 1.38, 0.49, 0.53, ink);
    p.box(6.04, 10.34, 0.55, 0.87, 0.11, 0.41, 0xeac589);
  }
}

function annexe(f, p) {
  const { w, h, bearing, base } = f, x = w / 2;
  if (base > 20 && w > 14 && h < 6) {
    f.tone = lead;
    f.kind = "metal";
    if (bearing < 30 || bearing > 185) {
      panel(p, x, 0.79, 0.086, w - 1.8, h - 1.51, ink);
      for (let j = 0; j < 7; j++) p.box(x, 0.94 + 0.51 * j, 0.16, w - 2, 0.14, 0.23, lead);
    }
    return;
  }
  if (h + base > 43) {
    p.box(x, h - 0.72, 0.08, w + 0.21, 0.54, 0.51, red);
    p.box(x, h - 0.19, 0.12, w + 0.41, 0.28, 0.76, shade);
    if (w > 10 && base < 28) {
      panel(p, x, h - 7.13, 0.05, 3.1, 4.29, ink);
      for (let j = 0; j < 9; j++) panel(p, x, h - 6.94 + j * 0.46, 0.14, 2.97, 0.11, lead);
    }
    return;
  }
  if (base > 18) {
    if (w > 20 && h > 10)
      for (const a of centres(3, x, w * 0.25)) light(f, p, a, 2.74, 2.59, 5.23, 2, 3, 2);
    return;
  }
  p.box(x, h - 0.57, 0.06, w + 0.23, 0.34, 0.43, red);
  p.box(x, h - 0.22, 0.06, w + 0.31, 0.24, 0.61, lead);
  if (h < 7 || w < 6.5) return;
  if (w > 13 && w < 16 && bearing < 25) {
    // West return behind the banner. The front doors on the hall
    // itself open onto the balcony, with no street flight below them.
    p.box(x, 0.11, 0.141, 5.92, 9.43, 0.31, dark);
    for (const s of pair) glass(f, p, x + s * 1.29, 1.88, 2.06, 6.84, 2, 4, 1, 0.28);
    p.box(x, 9.44, 0.59, 6.52, 0.36, 1.59, shade);
    p.box(x, -0.33, 0.71, 6.72, 1.29, 1.95, shade);
    p.box(x, -0.43, 2.09, 6.84, 1.02, 0.99, shade);
    light(f, p, x, 12.74, 4.18, 4.78, 2, 4, 2);
    return;
  }
  const n = w > 40 ? 5 : w > 20 ? 3 : 1;
  for (const [j, a] of centres(n, x, w / (n + 0.22)).entries()) {
    if (w > 44 && j === 3) {
      p.box(a, 0.22, 0.092, 4.48, 8.95, 0.21, dark);
      p.box(a, 0.26, 0.201, 3.94, 8.57, 0.21, lead);
      p.box(a, 9.26, 0.26, 4.85, 0.36, 0.62, shade);
    } else if (!base && w > 19) light(f, p, a, 3.59, 2.85, 4.72, 2, 3, 2);
    light(f, p, a, 12.14 - base, 3.14, 5.71);
  }
}

export function draw(f, p) {
  const { w, h, base, bearing } = f;
  if (base > 30 && base < 33) {
    f.kind = "wood";
    f.tone = paint;
  } else if (!base && Math.abs(h - 10.39) < 0.09) {
    p.box(w / 2, 9.52, 0.04, w + 0.12, 0.48, 0.31, red);
    p.box(w / 2, 9.97, 0.12, w + 0.04, 0.39, 0.32, face);
  } else if (base < 11 && Math.abs(h + base - 29.23) < 0.06) {
    if (f.front) front(f, p);
    else if (bearing > 100) end(f, p, bearing > 270);
    if (!base) {
      p.box(w / 2, 4.38, 0.042, w, 0.28, 0.24, red);
      p.box(w / 2, 4.65, 0.052, w, 0.14, 0.26, face);
    }
  } else annexe(f, p);
  return true;
}
