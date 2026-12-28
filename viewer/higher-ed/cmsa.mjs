// 20 Garden Street. The survey includes the pitched portico as a solid
// projection. Recess just its ground face in the district display.
import { arcade } from "../shopfronts/arcade.mjs";
import { archTrim, arched, rail, stroke } from "../district-stonework.mjs";
import { centres, pair } from "../district-harvard-stone.mjs";
import { courses, local } from "./roof.mjs";
import { site } from "./site.mjs";
import { corner, offset, panel } from "./panels.mjs";

const brick = 0x894230, trim = 0xe3dfd5, white = 0xf2efdf, flute = 0xbfbdb5;
const marble = 0xded9c8, grey = 0x999993, coping = 0x4d4f4f, iron = 0x292c2e;
const brown = 0x733e30, deep = 0x41302b, mortar = 0xb5866d, glass = 0x353a3d;
const floor = 2.84, soffit = 26.53, setback = 6.29;

export const studies = {
  8849: site(8849, "20 Garden Street · CMSA", "brick", brick, 0xdfdcd2, 2, 57.37, 34.89,
    { minW: 2.55, minH: 3.1, groundSection: true, seams: true }),
};

function fanlight(f, p, x, y, r) {
  arched(p, x, y, 0.173, r, r, y - 0.08, glass);
  archTrim(p, x, y, 0.11, r, r, 0.84, brown);
  archTrim(p, x, y, 0.233, r, r, 0.245, trim);
  p.box(x, y - 0.17, 0.24, 2 * r + 0.45, 0.22, 0.32, trim);
  if (f.dist > 275) return;
  const point = (a, d) => [x + d * Math.cos(a), y + d * Math.sin(a)];
  for (const v of [r * 0.21, r * 0.71])
    archTrim(p, x, y, 0.268, v, v, 0.071, white);
  for (let i = 1; i < 6; i++) {
    const a = i * Math.PI / 6;
    stroke(p, ...point(a, r * 0.21), ...point(a, r), 0.272, 0.074, trim);
  }
  if (f.fine) for (let i = 1; i < 23; i++) {
    const a = i * Math.PI / 23;
    stroke(p, ...point(a, r + 0.23), ...point(a, r + 0.84), 0.126, 0.04, mortar);
  }
}

function bay(f, p, x, upper, archedHead = true) {
  const y = upper ? 18.61 : 6.88, w = 4.03, h = upper ? 5.83 : 5.94;
  const fan = !upper && archedHead;
  if (fan) fanlight(f, p, x, y + h + 0.38, w / 2);
  panel(p, x, y - 0.24, 0.086, w + 0.69, h + 0.52, deep);
  p.box(x, y - 0.16, 0.138, w + 0.37, h + 0.38, 0.214, trim);
  p.glass(x, y, 0.274, w, h, 0);
  p.box(x, y - 0.52, 0.269, w + 1.17, 0.41, 0.57, marble);
  if (f.dist >= 359) return;
  p.box(x, y + h * 0.5, 0.346, w + 0.08, 0.147, 0.125, trim);
  if (!fan) {
    p.box(x, y + h + 0.34, 0.101, w + 0.78, 0.63, 0.19, brown);
    if (f.fine) for (const a of centres(15, x, 0.297))
      panel(p, a, y + h + 0.36, 0.21, 0.029, 0.57, mortar);
  }
  if (f.dist > 247) return;
  for (const a of centres(f.fine ? 3 : 1, x, w / 4))
    panel(p, a, y, 0.326, 0.073, h, trim);
  if (f.fine) for (let i = 1; i < 6; i++) if (i !== 3)
    panel(p, x, y + i * h / 6, 0.341, w, 0.076, trim);
}

function column(f, p, x) {
  const z = -0.86, low = floor + 1.08, high = soffit - 1.32;
  p.box(x, floor, z, 2.53, 0.33, 2.49, trim);
  p.column(x, floor + 0.31, z, 2.46, 0.33, white);
  p.column(x, floor + 0.64, z, 2.16, 0.51, marble);
  p.column(x, low, z, 1.85, high - low, trim);
  p.column(x, high - 0.13, z, 1.99, 0.32, white);
  p.column(x, high + 0.19, z, 2.16, 0.44, trim);
  p.box(x, high + 0.61, z, 2.41, 0.34, 2.43, marble);
  p.box(x, high + 0.95, z, 2.51, 0.42, 2.53, trim);
  if (f.dist > (f.mobile ? 122 : 212)) return;
  // Narrow shadow at each groove. The soft shadows need to turn with
  // the shaft when a walker is underneath the portico.
  for (let i = 0; i < 20; i++) {
    const a = i * Math.PI / 10;
    p.box(x + Math.sin(a) * 0.918, low, z + Math.cos(a) * 0.918,
      0.096, high - low, 0.067, flute, 0, a);
  }
  p.column(x, floor + 0.69, z, 2.28, 0.16, white);
  p.column(x, high + 0.31, z, 2.33, 0.26, white);
}

function entrance(f, p, x) {
  const w = 6.06;
  p.box(x, floor, 0.13, 8.01, 11.72, 0.43, trim);
  p.box(x, floor, 0.38, w, 9.91, 0.18, deep);
  for (const [dx, pane] of [[0, 3.44], [-2.29, 0.84], [2.29, 0.84]]) {
    p.glass(x + dx, floor + 0.48, 0.502, pane, 7.26, 3);
    p.glass(x + dx, floor + 8.24, 0.502, pane, 1.41, 3);
  }
  for (const u of pair) {
    p.box(x + u * 1.84, floor, 0.51, 0.26, 9.94, 0.17, white);
    p.box(x + u * 2.94, floor, 0.44, 0.43, 10.24, 0.32, white);
    p.box(x + u * 3.62, floor, 0.53, 0.89, 9.76, 0.57, trim);
    p.box(x + u * 3.62, 12.52, 0.53, 1.19, 0.51, 0.76, white);
  }
  p.box(x, floor + 7.82, 0.52, w, 0.4, 0.23, white);
  p.box(x, 12.98, 0.36, 8.4, 2.04, 0.43, marble);
  p.box(x, 13.25, 0.55, 6.95, 1.39, 0.33, trim);
  p.box(x, 14.89, 0.56, 8.86, 0.58, 0.91, white);
  p.box(x, 15.38, 0.61, 9.23, 0.28, 1.18, trim);
  p.box(x, 15.66, 0.69, 9.58, 0.25, 1.32, coping);
  p.box(x + 4.78, 6.82, 0.64, 1.97, 1.4, 0.39, iron);
  p.box(x - 1.53, 5.79, 0.61, 0.107, 0.93, 0.24, grey);
}

function ramp(p) {
  // The white plinth and dark rail turn the corner into Berkeley Street.
  const slope = (q, a, y, b, top) => {
    const rate = (top - y) / (b - a);
    for (const side of pair) {
      const z = side * 2.12;
      q.form([[a, -0.23], [b, -0.23], [b, top], [a, y]], z, marble);
      rail(q, a, y + 0.02, b, top + 0.02, z, 0.18, 0.24, grey);
      for (const h of [1.88, 3.16])
        rail(q, a, y + h, b, top + h, z, 0.118, 0.119, iron);
      for (const x of centres(3, (a + b) / 2, (b - a) / 3))
        q.box(x, y + (x - a) * rate - 0.077, z, 0.137, 3.29, 0.146, iron);
    }
    q.form([[a, y, -2.12], [b, top, -2.12], [b, top, 2.12], [a, y, 2.12]], 0, trim, "plan");
  };
  slope(offset(p, 0, 0, -2.77), -11.97, 1.77, 0.07, floor);
  p.box(-14.12, -0.53, -2.77, 4.46, 2.31, 4.28, marble);
  slope(corner(p, -14.12, -4.82, 1), 0, 1.77, 15.36, 0.02);
  for (const h of [3.66, 4.93]) {
    p.box(-14.14, h, -0.64, 4.46, 0.13, 0.13, iron);
    p.box(-16.28, h, -2.78, 0.13, 0.13, 4.34, iron);
  }
  for (const [x, z] of [[-11.95, -0.62], [-16.27, -0.62], [-16.27, -4.89]])
    p.box(x, 1.72, z, 0.133, 3.29, 0.13, iron);
}

function stair(f, p) {
  const n = 5, bottom = f.rise?.(16, 4.79) ?? -0.14;
  for (let i = 0; i < n; i++) {
    const end = 34.38 + i * 0.954, front = 0.84 + i * 1.009;
    const a = -0.74, back = -4.63, x = (end + a) / 2, d = (back + front) / 2;
    const h = floor - i * (floor - bottom) / n;
    p.box(x, bottom - 0.47, d, end - a, h - bottom + 0.47, front - back, brick);
    p.box(x, h - 0.217, d, end - a + 0.09, 0.232, front - back + 0.14, brown);
    if (f.fine) {
      for (const u of centres(Math.floor((end - a) / 0.68), x, 0.68))
        panel(p, u, h - 0.184, front + 0.09, 0.032, 0.202, mortar);
      p.box(x, h - 0.263, front, end - a + 0.08, 0.057, 0.05, mortar);
    }
  }
  p.box(17.24, -0.39, -5.38, 35.93, floor + 0.39, 1.94, brick);
  for (const x of [14.08, 20.96]) {
    const q = corner(p, x, 0, -1);
    rail(q, -0.92, floor + 3.32, 0.77, floor + 3.32, 0, 0.15, 0.16, iron);
    rail(q, 0.77, floor + 3.32, 5.17, bottom + 3.28, 0, 0.158, 0.16, iron);
    rail(q, 0.91, floor + 1.91, 5.07, bottom + 1.98, 0, 0.084, 0.105, iron);
    for (const [a, h] of [[-0.92, floor], [0.79, floor], [4.98, bottom]])
      q.box(a, h - 0.22, 0, 0.155, 3.57, 0.155, iron);
  }
  ramp({ ...p, form: p.object ?? p.form });
}

function pediment(f, p) {
  const { w } = f, peak = 36.48, y = 28.98, x = 17.82;
  const triangle = [[0, y], [x, peak], [w, y]];
  p.form(triangle, 0.11, trim);
  p.box(w / 2, soffit - 0.15, -3.07, w + 0.43, 0.49, 7.38, white);
  p.box(w / 2, soffit + 0.13, -2.91, w + 0.34, 2.37, 6.73, trim);
  p.box(w / 2, y - 0.27, -2.97, w + 1.46, 0.43, 7.57, white);
  p.box(w / 2, y - 0.72, 0.49, w + 0.73, 0.28, 0.53, marble);
  for (const u of [-0.48, w + 0.48]) {
    rail(p, u, y, x, peak + 0.17, 0.47, 0.71, 0.73, white);
    rail(p, u, y + 0.31, x, peak + 0.56, 0.47, 0.22, 0.86, coping);
    rail(p, u, y - 0.47, x, peak - 0.29, 0.42, 0.24, 0.69, marble);
  }
  if (f.dist < 310) {
    for (const u of pair) rail(p, x + u * 6.26, 30.22, x, 33.09, 0.24, 0.136, 0.16, grey);
    p.box(x, 30.16, 0.24, 12.53, 0.135, 0.16, grey);
    for (const a of centres(6, w / 2, 5.34))
      p.column(a, soffit - 0.23, -3.61, 0.74, 0.137, 0x57493c);
  }
}

function roof(f, p) {
  // Nine surveyed portico triangles, including the two small corners
  // entirely below the ridge. All other roofs and copings are level.
  for (const t of f.roof ?? []) {
    const elevations = t.map(v => v[2]);
    if (Math.max(...elevations) - Math.min(...elevations) < 0.68) continue;
    const tri = t.map(v => local(f, ...v));
    for (const a of tri) a[1] += 0.107;
    p.form(tri, 0, 0x56565a, "plan");
    if (f.dist < (f.mobile ? 163 : 289)) courses(p, tri, 0.361, 0.055, 0x444349);
  }
  p.box(17.82, 36.41, -6.82, 0.67, 0.28, 14.96, coping);
  // The north group sits on either side of the two existing housings.
  p.box(26.57, 32.72, -33.43, 7.61, 0.32, 10.03, grey);
  p.box(31.3, 35.14, -35.49, 3.05, 0.25, 5.27, trim);
  for (const [x, z, h] of [[36.68, -34.47, 31.46], [40.27, -34.51, 31.77],
    [36.73, -29.19, 31.54], [40.18, -28.61, 31.87], [19.87, -50.07, 30.16]]) {
    p.box(x, 29.19, z, 3.28, h - 29.19, 3.77, grey);
    p.box(x, h, z, 3.49, 0.18, 3.88, trim);
    p.column(x, h + 0.13, z, 2.07, 0.14, coping);
  }
}

function quoins(p, edge, s) {
  const step = 0.91;
  for (let j = 0; j < 27; j++) {
    const w = j % 2 ? 0.93 : 1.55;
    p.box(edge + s * w / 2, 2.92 + j * step, 0.118, w + 0.19, step - 0.039, 0.33, trim);
  }
}

function ledges(f, p) {
  const w = f.w, x = w / 2;
  p.box(x, 1.69, 0.123, w + 0.18, 1.23, 0.38, marble);
  p.box(x, 2.81, 0.164, w + 0.34, 0.19, 0.53, white);
  p.box(x, 26.62, 0.198, w + 0.49, 0.24, 0.74, grey);
  p.box(x, 26.81, 0.21, w + 0.84, 1.09, 0.85, trim);
  p.box(x, 27.86, 0.39, w + 1.49, 0.76, 1.12, white);
  p.box(x, 28.52, 0.46, w + 1.79, 0.31, 1.39, coping);
  p.box(x, 31.21, -0.42, w + 0.29, 0.3, 1.24, coping);
}

function service(f, p) {
  const x = 13.84, top = 4.89;
  p.box(x, -0.61, 3.07, 11.09, top + 0.51, 6.02, brown);
  p.box(x, top - 0.29, 3.18, 11.27, 0.32, 6.31, grey);
  p.box(x, top, 0.33, 5.44, 8.21, 0.51, trim);
  p.box(x, top, 0.63, 4.83, 7.91, 0.32, 0x504844);
  p.glass(x, top + 3.78, 0.85, 3.76, 2.92, 3);
  p.box(x, top, 0.89, 0.17, 7.85, 0.25, grey);
  p.box(x, top + 8.2, 1.97, 6.77, 0.31, 4.01, coping);
  const q = offset(p, 8.34, 0, 3.96);
  const bottom = f.rise?.(0.4, 4.14) ?? 0;
  for (let j = 0; j < 8; j++) {
    const a = 0.97 * (j + 1);
    q.box(-a / 2, bottom - 0.36, 0, a, (top - bottom) * (8 - j) / 9 + 0.36, 4.19, grey);
  }
  for (const z of [1.84, 6.07]) {
    rail(p, 0.51, bottom + 3.11, 8.34, top + 3.11, z, 0.154, 0.15, iron);
    for (let j = 0; j < 3; j++)
      p.box(0.58 + j * 3.87, bottom + j * (top - bottom) / 2 - 0.08, z, 0.14, 3.2, 0.14, iron);
  }
  p.box(13.85, top + 3.04, 6.07, 11.09, 0.13, 0.15, iron);
  for (const a of centres(f.fine ? 16 : 5, x, 11.07 / (f.fine ? 16 : 5)))
    p.box(a, top, 6.07, 0.103, 3.08, 0.098, iron);
}

function portico(f, p) {
  f.recess = arcade(f, soffit, [[-Infinity, Infinity, setback]]);
  const { w } = f, x = w / 2;
  const behind = offset(p, 0, 0, -setback);
  // The two measured returns differ by 0.43 ft. Pilasters meet both.
  for (const a of [0.87, 11.94, 22.95, 33.97]) {
    column(f, p, a);
    behind.box(a, floor, 0.22, 1.84, soffit - floor, 0.53, trim);
    for (const y of [floor, soffit - 0.64])
      behind.box(a, y, 0.21, 2.24, 0.68, 0.86, marble);
    if (f.fine) for (const u of centres(6, a, 0.267))
      panel(behind, u, floor + 0.67, 0.515, 0.082, soffit - floor - 1.38, flute);
  }
  for (const a of [0.03, w - 0.03])
    behind.box(a, floor, 0.06, 0.37, soffit - floor, 0.72, trim);
  for (const a of centres(3, x, 11.19)) {
    if (a !== x) bay(f, behind, a, false);
    bay(f, behind, a, true);
  }
  entrance(f, behind, x);
  stair(f, p);
  pediment(f, p);
  roof(f, p);
}

export function draw(f, p) {
  if (f.base > 29.2) {
    f.kind = "metal";
    f.tone = 0x848586;
  } else if (f.front) portico(f, p);
  else if (f.w < 8) f.omit = true;
  else {
    ledges(f, p);
    const side = f.w > 90, loading = side && f.bearing < 180;
    const count = side ? 7 : f.w > 54 ? 5 : 1;
    if (loading) service(f, p);
    if (count === 1) quoins(p, f.w > 12 ? f.w : 0, f.w > 12 ? -1 : 1);
    if (side) quoins(p, loading ? f.w : 0, loading ? -1 : 1);
    const xs = count === 7 ? [13.84, 27.25, 40.69, 54.04, 67.41, 79.69, 90.69]
      : centres(count, f.w / 2, 12.61);
    for (const [i, x] of xs.entries()) {
      const a = side && !loading ? f.w - x : x;
      bay(f, p, a, true);
      if (i || !loading) bay(f, p, a, false, count !== 5);
    }
  }
  return true;
}
