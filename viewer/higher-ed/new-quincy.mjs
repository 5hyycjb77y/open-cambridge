// Quincy House, Shepley Bulfinch Richardson and Abbott. The dark openings
// are grouped around the grid lines, not centered in every brick panel.
import { pair, centres } from "../district-harvard-stone.mjs";
import { rail } from "../district-stonework.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { site } from "./site.mjs";
import { panel } from "./panels.mjs";
import { local } from "./roof.mjs";

const sand = 0xcbbdab, edge = 0xe4d9c9, oxide = 0x904d3e, shadow = 0x433b36,
  bronze = 0x554e46, steel = 0x928d80, red = 0xa63126, membrane = 0xd5d3c9;

export const studies = {
  17814: site(17814, "Quincy House · New Quincy and dining hall", "brick", oxide, 0xa8a397,
    7, 114, 344.5, { minH: 3.5, minW: 2.7, seams: true, crown: [67.8, sand, "concrete"] }),
};

// Keep the photographed window groups at both scales. Only the thin
// bars in front of the lower lights can disappear up close on a phone.
function light(f, p, x, y, width, h, z = 0.15, lobby = false) {
  const big = width > 6, kind = lobby ? 4 : 1;
  panel(p, x, y - 0.09, z, width + 0.34, h + 0.19, shadow);
  p.glass(x, y, z + 0.064, width, h, kind);
  if (f.dist > 360 && !big) return;
  const sill = y + h * (lobby ? 0.14 : 0.28);
  if (!lobby || f.fine) panel(p, x, sill, z + 0.124, width, 0.13, bronze);
  if (big) {
    for (const s of pair) panel(p, x + s * width * 0.324, y, z + 0.138, 0.16, h, steel);
  }
  if (!lobby && f.fine && f.dist < (f.mobile ? 70 : 147)) {
    p.box(x, sill + 0.02, z + 0.26, width + 0.24, 0.105, 0.18, bronze);
    if (big) for (const t of centres(16, x, width / 16))
      panel(p, t, y, z + 0.25, 0.07, sill - y, bronze);
    else panel(p, x, y, z + 0.17, 0.085, h, steel);
  }
}

function service(f, p, bay) {
  const x = f.w;
  // Four sectional overhead doors at the Mount Auburn end of DeWolfe.
  for (let i = 0; i < 4; i++) {
    const c = x - (i + 1.5) * bay;
    p.box(c, -0.35, -0.92, bay - 1.8, 9.69, 0.25, 0xbdbdb8);
    if (f.fine) for (let j = 1; j < 8; j++)
      panel(p, c, 1.21 * j, -0.734, bay - 1.8, 0.053, 0x94908b);
    if (!i) for (const a of [3.6, 5.5]) p.glass(c, a, -0.644, 2.53, 0.76, 5);
  }
  light(f, p, x - bay / 2, 0.6, bay - 2.66, 8.52, -0.94, true);
  p.box(x - bay / 2, 0.2, -0.57, 4.85, 7.92, 0.34, 0x82372a);
  p.box(x - bay / 2 - 1.86, 3.31, -0.31, 0.16, 1.75, 0.19, edge);
}

function entrance(f, p, x, z) {
  p.box(x, 0.21, z, 8.39, 8.62, 0.2, bronze);
  for (const s of pair) {
    p.glass(x + s * 2, 0.79, z + 0.15, 3.65, 7.69, 3);
    p.box(x + s * 0.44, 2.91, z + 0.34, 0.105, 2.83, 0.23, sand);
  }
  p.box(x, 8.82, z + 2.22, 11.3, 0.46, 4.81, edge);
  p.box(x, 9.19, z + 2.22, 11.5, 0.14, 4.96, bronze);
  p.box(x, -0.19, z + 2.34, 11.8, 0.7, 5.13, 0xa8a297);
}

// The solid wall in the tile encloses the covered walk. Set the display
// copy back under the first beam. Never touch the data used for picking.
function ground(f, p, n, pitch, end) {
  const { w, bearing } = f, east = w > 300, south = end && bearing > 150;
  const depth = south ? 6.1 : east ? 1.53 : 3.55;
  f.recess = arcade(f, 9.86, [[-Infinity, Infinity, depth]]);
  p.box(w / 2, 9.39, -depth / 2, w + 0.14, 0.74, depth + 0.55, shadow);
  for (let i = 0; i <= n; i++) {
    const x = 0.97 + pitch * i, d = i && i < n ? depth : Math.max(6.25, depth);
    p.box(x, -0.58, -d / 2 + 0.52, 1.87, 10.38, d + 0.23, sand);
    if (i === n || (east && i >= n - 5)) continue;
    const c = x + pitch / 2, door = !end && (w < 21 || !east && w > 149 && i === 1);
    if (door) entrance(f, p, w < 21 ? 8.8 : 28.1, -depth + 0.78);
    else if (south || (east && i < 2)) {
      panel(p, c, -0.7, -depth + 0.13, pitch, 10.43, 0x3f3933);
      if (f.fine) light(f, p, c, 1.37, pitch * 0.64, 6.7, -depth + 0.38, true);
    } else {
      p.box(c, -0.45, -depth + 0.29, pitch - 1.7, 3.09, 0.67, 0x884637);
      light(f, p, c, 2.74, pitch - 2.29, 6.58, -depth + 0.51, true);
    }
  }
  if (east) service(f, p, pitch);
}

// The ends have a single central picture window on the two common
// levels. On the long sides the broad openings run in separate groups.
function slab(f, p) {
  const { w, h, base, bearing } = f, end = w > 40 && w < 41 && (bearing < 50 || bearing > 180 && bearing < 230);
  const n = end ? 3 : Math.max(1, Math.round(w / 17.2)), pitch = (w - 1.94) / n;
  const m = w / 2, first = 10.84, storey = (h + base - first - 2.05) / 6;
  if (!base) {
    ground(f, p, n, pitch, end);
    p.box(m, 9.46, 0.13, w + 0.48, 1.38, 0.88, sand);
  }
  p.box(m, h - 2.12, 0.13, w + 0.36, 2.13, 0.57, sand);
  p.box(m, h - 0.19, 0.21, w + 0.74, 0.23, 0.81, steel);
  if (f.dist < 245) for (const x of centres(n * 4, m, pitch / 4))
    panel(p, x, h - 1.97, 0.52, 0.082, 1.77, 0x817668);
  for (let i = 0; i <= n; i++) {
    const outside = i === 0 || i === n;
    const x = outside ? i ? w - 0.64 : 0.64 : 0.97 + pitch * i;
    const y = Math.max(0, first - base);
    p.box(x, y, 0.078, outside ? 1.44 : 0.93, h - y - 2.05, 0.69, sand);
  }
  for (let k = 0; k < 6; k++) {
    const y = first + k * storey - base;
    if (y < -0.5) continue;
    if (k) p.box(m, y - 0.35, 0.07, w, 0.77, 0.6, sand);
    for (let j = 0; j < n; j++) {
      const x = 0.97 + (j + 0.5) * pitch, height = storey - 1.02;
      const common = k === 1 || k === 4;
      if (common && (end ? j === 1 : j > 0 && j + 1 < n && (n - 1 - j) % 6 <= 4)) {
        light(f, p, x, y + 0.5, pitch * (end ? 0.91 : 0.71), height - 0.29);
      } else if (!(end && common)) {
        for (const s of pair) {
          if (end && (j === 0 && s < 0 || j === n - 1 && s > 0)) continue;
          const width = Math.min(2.6, pitch * 0.21);
          light(f, p, x + s * (pitch / 2 - width / 2 - 0.75), y + 0.52, width, height - 0.26);
        }
      }
    }
  }
}

// Stylized openwork Quincy shield on the court end of the brick panel.
function shield(p, x, y) {
  const lines = [
    [-4.41, 1.97, -3.46, -1.91], [-3.46, -1.91, 0, -4.63],
    [0, -4.63, 3.46, -1.91], [3.46, -1.91, 4.41, 1.97],
    [-4.41, 1.97, 4.41, 1.97], [-13.1, 2.02, -4.38, 2.02], [4.42, 1.99, 6.27, 3.66],
  ];
  for (const [a, b, c, d] of lines) rail(p, x + a, y + b, x + c, y + d, 0.86, 0.36, 0.48, red);
  for (let k = -1; k <= 1; k++) {
    rail(p, x + k * 2.5 - 1.75, y + 1.95, x + k * 1.35 + 1.06, y - 3.36 + Math.abs(k), 0.84, 0.54, 0.45, red);
    rail(p, x + k * 2.5 + 1.75, y + 1.95, x + k * 1.35 - 1.06, y - 3.36 + Math.abs(k), 0.83, 0.54, 0.46, red);
  }
}

function hall(f, p) {
  const { w, h, bearing } = f, end = w < 60, court = bearing > 170 && !end, m = w / 2;
  const detail = end ? [1, 12.5, w - 12.5, w - 1] : [1, ...centres(6, m, (w - 45) / 5), w - 1];
  const depth = end ? 6.45 : 2.65;
  f.recess = arcade(f, 9.81, [[-Infinity, Infinity, depth]]);
  p.box(m, 9.42, -depth / 2, w + 0.8, 0.91, depth + 1.28, 0x756d60);
  p.box(m, 9.66, 0.23, w + 0.87, 1.71, 0.86, sand);
  p.box(m, h - 2.58, 0.2, w + 0.96, 2.62, 0.9, sand);
  p.box(m, h - 0.18, 0.25, w + 1.28, 0.23, 1.15, steel);
  p.box(m, -0.57, -depth / 2, w, 0.96, depth + 1.07, 0xa9a59b);
  for (const [i, x] of detail.entries()) {
    const corner = !i || i === detail.length - 1;
    p.box(x, 0.28, -0.39, corner ? 2.36 : 1.84, 9.54, 2.34, sand);
    p.box(x, 11.25, 0.17, corner ? 2.44 : 1.57, h - 13.62, 1.12, sand);
    if (!i) continue;
    const l = detail[i - 1], c = (l + x) / 2, span = x - l - 1.64;
    if (end ? i !== 2 : i !== 1 && i !== detail.length - 1) {
      for (const sign of pair) {
        p.glass(c + sign * span / 4, 11.39, 0.17, span / 2, h - 14.03, 1);
        p.box(c + sign * (span / 2 - 0.16), 11.31, 0.24, 0.24, h - 13.88, 0.59, bronze);
      }
      p.box(c, 11.31, 0.27, 0.23, h - 13.92, 0.58, bronze);
      p.box(c, 11.42, 0.19, span, 0.31, 0.54, bronze);
    }
    if (end && i === 2) {
      panel(p, c, -0.5, -depth + 0.18, span + 1.26, 10.07, 0x544e46);
      entrance(f, p, c, -depth + 0.89);
    } else if (!end && court && i === 1) entrance(f, p, c, -depth + 0.38);
    else light(f, p, c, 1.13, span - 0.17, 8.21, 0.05 - depth, true);
  }
  if (court) shield(p, 15.48, 19.32);
}

function upper(f, p) {
  const { w, h, base, bearing } = f;
  const top = base === 0 ? 67.86 : 0, occupied = w > 130 && h < 11 && base > 66;
  f.kind = "concrete";
  f.tone = sand;
  if (base > 28 && base < 35 && w < 6 && Math.abs(f.left - f.right) > 1.9) {
    f.tone = 0x8a8175;
    rail(p, -0.16, f.left, w + 0.16, f.right, 0.14, 0.41, 0.65, edge);
    p.box(w / 2, 0, 0.12, w + 0.3, 0.52, 0.63, edge);
    return;
  }
  p.box(w / 2, h - 0.41, 0.08, w + 0.63, 0.44, 0.51, steel);
  if (w < 12) return;
  const n = Math.ceil(w / (occupied ? 22.65 : 8.5));
  for (const x of centres(n, w / 2, w / n)) {
    if (occupied) for (const a of [-3, 0, 3])
      light(f, p, x + a, 1.15, 2.27, 6.77);
    if (f.dist < 295) p.box(x - w / n / 2 + 0.5, top, 0.07, 0.16, h - top - 0.44, 0.31, steel);
  }
  if ((base > 77 && w > 35) || (!base && w > 125 && bearing > 250)) {
    p.box(w / 2, top + 1.51, 0.08, w - 3.2, 4.83, 0.24, 0x666661);
    for (let i = 0; i < 6; i++) p.box(w / 2, top + 1.59 + i * 0.79, 0.34, w - 3.17, 0.23, 0.37, 0x9f9a90);
  }
}

function roof(f, p) {
  // White membrane, folded plates and ridgeline flashings over the dining
  // hall. Fit both edges independently. They are staggered in the mesh.
  for (const t of f.roof ?? []) {
    const hi = Math.max(...t.map(a => a[2])), lo = Math.min(...t.map(a => a[2]));
    if (lo < 29.4 || hi > 36.3) continue;
    const pts = t.map(([x, y, z]) => local(f, x, y, z + 0.12));
    p.form(pts, 0, lo < 30 ? membrane : 0xe5e3da, "plan");
    if (lo > 33 && hi - lo > 1.8) {
      const ends = pts.filter(a => a[1] > 36);
      if (ends.length !== 2 || ends[0][0] > ends[1][0]) continue;
      const [a, b] = ends, dx = b[0] - a[0], dz = b[2] - a[2];
      const d = Math.hypot(dx, dz);
      p.box((a[0] + b[0]) / 2, a[1] - 0.08, (a[2] + b[2]) / 2,
        d + 0.4, 0.22, 0.55, edge, 0, -Math.atan2(dz, dx));
    }
  }
  p.box(102.2, 76.41, -20.4, 130, 0.29, 13.2, membrane);
  if (f.dist < 368) for (const x of centres(16, 102.2, 8.02))
    p.box(x, 76.66, -20.4, 0.12, 0.15, 13.19, steel);
}

export function draw(f, p) {
  const { h, w, base } = f;
  if (f.front) roof(f, p);
  if (h + base > 73 || base > 29) upper(f, p);
  else if (h + base > 60) slab(f, p);
  else if (h > 28 && w > 54) hall(f, p);
  else if (!base && h > 20) {
    // Low enclosed links. The west side has a short service projection.
    p.box(w / 2, h - 1.42, 0.13, w + 0.6, 1.51, 0.78, sand);
    if (w > 25) {
      for (const x of centres(3, w / 2, w / 3)) {
        light(f, p, x, 12.57, w / 3 - 1.87, 8.82, 0.18, true);
        light(f, p, x, 1.18, w / 3 - 1.76, 8.06, 0.17, true);
      }
      p.box(w / 2, 9.66, 0.14, w, 1.57, 0.85, sand);
    } else if (w > 11 && f.bearing > 260) entrance(f, p, w / 2, 0.22);
  } else { f.kind = "concrete"; f.tone = sand; }
  return true;
}
