// Sears Tower and the west wing. These two footprints share a 42.6 ft
// peak in the snapshot, even though the low range and rotating dome
// have very different roof levels. See SOURCES.md for the scan fit.
import { pair, centres, limestone, white, granite, iron, ledge, rail } from "../district-harvard-stone.mjs";
import { site } from "./site.mjs";
import { dome } from "./domes.mjs";
import { local } from "./roof.mjs";
import { panel } from "./panels.mjs";

const buff = 0xcabb98, pale = 0xdbcda9, copper = 0x637f76, edge = 0x48574f, ash = 0x7d715e;
const brick = 0x954f39, dark = 0x44403b, cream = 0xdad8ca, cap = 0xccc6b4;

export const studies = {
  17048: site(17048, "Sears Tower · Great Refractor", "brick", buff, copper, 2, 180, 7.4,
    { height: 28.1, peak: 57.6, minW: 1.78 }),
  17047: site(17047, "Harvard College Observatory · West wing", "brick", brick, 0xd6d3ca, 2, 0, 57.4,
    { height: 24.9, minW: 1.75 }),
};

function doorway(f, p, x, depth, back) {
  const y = back ? 1.61 : 1.03, w = back ? 6.95 : 7.75;
  p.box(x, y - 0.25, depth + 0.31, w + 3.17, 14.71, 0.85, limestone);
  p.box(x, y, depth + 0.61, w + 0.57, 12.63, 0.56, dark);
  for (const a of pair) {
    const u = x + a * w / 4;
    p.box(u, y, depth + 0.92, w / 2 - 0.11, 10.03, 0.22, white);
    p.box(x + a * (w / 2 + 0.79), y, depth + 0.87, 1.01, 13.85, 0.74, 0xb8ab91);
    if (f.fine) {
      for (const b of pair) for (let i = 0; i < 4; i++) {
        const t = u + b * 0.76;
        p.box(t, y + 0.7 + i * 2.31, depth + 1.06, 1.19, 1.82, 0.11, 0xbfb8a5);
        p.box(t, y + 0.82 + i * 2.31, depth + 1.13, 1.01, 1.59, 0.13, cream);
      }
      p.box(x + a * 0.28, y + 4.42, depth + 1.19, 0.13, 0.96, 0.18, iron);
    }
  }
  p.glass(x, y + 10.31, depth + 1.02, w, 1.97, 4);
  for (const t of centres(5, x, w / 6)) p.box(t, y + 10.32, depth + 1.12, 0.128, 2.01, 0.19, white);
  p.box(x, y + 12.28, depth + 0.84, w + 0.51, 0.27, 0.59, white);
  p.box(x, y + 13.88, depth + 0.72, w + 4.53, 0.61, 1.58, ash);
  p.box(x, y + 14.41, depth + 0.82, w + 5.24, 0.35, 2.04, edge);
  const n = back ? 4 : 3;
  for (let i = 0; i < n; i++)
    p.box(x, y - 2.31, depth + 1.22 + i * 1.32, w + 2.9 + i * 0.37, 2.36 - 0.46 * i, 1.54, granite);
}

function tower(f, p) {
  const x = f.w / 2;
  // The entrance is a shallow gable extending south from a nearly square
  // upper stage. The two sloping planes meet over the centre of the door.
  const w = 32.84, ridge = 32.96, y = 27.59;
  doorway(f, p, x, 0.13, false);
  p.box(x, -0.93, 0.19, w - 0.5, 1.65, 0.72, 0x817966);
  p.box(x, 0.56, 0.26, w, 0.32, 0.81, granite);
  p.box(x, y - 1.12, 0.45, w + 0.81, 0.55, 1.42, ash);
  p.box(x, y - 0.61, 0.82, w + 2.02, 0.77, 2.04, pale);
  p.box(x, y, 1.09, w + 3.01, 0.35, 2.6, edge);
  p.form([[x - w / 2, y], [x + w / 2, y], [x, ridge]], 0.49, buff);
  for (const s of pair) {
    const a = x + s * (w / 2 + 1.58);
    p.form([[x, ridge + 0.16, 2.13], [a, y + 0.19, 2.13], [a, y + 0.19, -11.42],
      [x, ridge + 0.16, -11.42]], 0, copper, "plan");
    rail(p, x, ridge - 0.46, a, y - 0.06, 0.95, 0.61, 1.5, pale);
    rail(p, x, ridge + 0.09, a, y + 0.13, 1.42, 0.38, 1.8, edge);
    if (f.fine) for (let i = 1; i < 9; i++)
      p.box(x + s * i * 1.96, ridge + 0.14 - 0.55 * i, -4.61, 0.12, 0.15, 13.67, 0x586e68);
  }
  // The upper house stands behind the porch. Its eave is at roughly
  // 102 ft NAVD88. The flared copper skirt ends below the equator.
  const [cx, cy, z] = local(f, -4424.15, 1254.94, 41.34);
  p.box(cx, 27.64, z, 35.81, 9.48, 36.61, buff);
  p.box(cx, 36.02, z, 36.27, 0.39, 37.21, ash);
  p.box(cx, 36.34, z, 36.94, 0.45, 37.61, pale);
  p.box(cx, 36.72, z, 38.36, 0.47, 38.42, edge);
  p.box(cx, 37.17, z, 38.43, 0.22, 38.46, copper);
  for (const a of pair) {
    p.box(cx + a * 17.94, 28.29, z, 0.12, 7.97, 0.24, ash);
    p.box(cx + a * 15.89, 28.18, z + 18.44, 0.29, 7.83, 0.3, ash);
  }
  const n = 36, step = 2 * Math.PI / n;
  const point = (i, r, v) => [cx + Math.cos(i * step) * r, v, z + Math.sin(i * step) * r];
  p.column(cx, 37.33, z, 32.91, 3.53, 0x70695e);
  for (let i = 0; i < n; i++) {
    p.form([point(i, 18.12, 37.34), point(i + 1, 18.12, 37.34),
      point(i + 1, 16.09, 38.57), point(i, 16.09, 38.57)], 0, copper, "plan");
    p.form([point(i, 16.63, 39.86), point(i + 1, 16.63, 39.86),
      point(i + 1, 15.8, cy), point(i, 15.8, cy)], 0, 0x524d42, "plan");
  }
  dome(f, p, cx, cy, z, 15.72, Math.PI / 2, true);
}

// Short east link of the Sears Tower. White continuous bands between
// two fields of red brick, aluminum casements tucked up to the eave.
function link(f, p) {
  const { w, h } = f, x = w / 2;
  f.tone = brick;
  p.box(x, h - 0.29, -0.08, w + 0.26, 2.73, 0.54, brick);
  p.box(x, h + 1.95, 0.23, w + 0.35, 0.56, 0.88, cream);
  p.box(x, h + 2.43, 0.41, w + 0.52, 0.23, 1.12, edge);
  const n = Math.round(w / 7.37);
  for (const y of [5.14, 15.34, 24.14]) {
    const height = y > 22 ? 5.31 : 6.61;
    ledge(p, x, y - 0.57, w, 0.6, cream);
    for (const a of centres(n, x, w / n)) {
      const width = w / n - 0.83;
      p.box(a, y - 0.23, 0.23, width + 0.44, height + 0.42, 0.31, cream);
      p.glass(a, y, 0.436, width, height, 1);
      if (f.dist < 317) {
        panel(p, a, y, 0.53, 0.15, height, cream);
        panel(p, a, y + height * 0.29, 0.54, width, 0.13, cream);
      }
    }
  }
}

// Only these two historic elevations have a door. Do not light the
// abutting walls inside the joined ranges.
function sears(f, p) {
  if (f.front) {
    tower(f, p);
    const [x, , z] = local(f, -4390.78, 1253.61, 0);
    p.box(x, 27.78, z, 35.4, 2.77, 34.84, 0xb5ada0);
    p.box(x, 30.51, z, 35.3, 0.19, 34.86, 0xd8d8d0);
    p.box(x, 30.65, z, 35.1, 0.29, 4.82, 0x676c69);
    // The service walk sits between the two flat roofs in the CfA photo.
    for (const s of pair) {
      p.box(x, 32.04, z + s * 2.38, 35.1, 0.22, 0.2, copper);
      p.box(x, 33.57, z + s * 2.38, 35.1, 0.22, 0.28, copper);
      for (const u of centres(8, x, 4.68)) {
        p.box(u, 30.82, z + s * 2.38, 0.17, 2.89, 0.19, edge);
        if (f.dist < 210)
          p.box(u, 32.05, z + s * 3.22, 3.2, 0.17, 0.19, copper, -s * 1.04, -Math.PI / 2);
      }
    }
  } else if (f.Y > 1275 && f.bearing < 4 && Math.abs(f.w - 5.9) < 0.1) doorway(f, p, f.w / 2, 0.15, true);
  else if ((f.bearing > 172 && f.bearing < 188 && f.w > 26) ||
    (f.bearing > 340 || f.bearing < 15) && f.X + f.u * f.w / 2 > -4407 && f.w > 5) link(f, p);
}

function westEntry(f, p, x) {
  const y = 2.75;
  p.box(x, y - 0.16, 0.35, 8.21, 18.85, 0.87, dark);
  p.glass(x, y + 10.13, 0.87, 7.71, 8.18, 4);
  for (const s of pair) {
    p.glass(x + s * 1.88, y + 0.47, 0.9, 3.46, 8.45, 3);
    p.box(x + s * 0.41, y + 3.22, 1.03, 0.18, 2.73, 0.37, iron);
    p.box(x + s * 4.55, y - 0.12, 0.6, 0.79, 19.51, 1.42, brick);
    p.box(x + s * 4.62, -2.88, 2.99, 1.54, 5.44, 6.23, brick);
    p.box(x + s * 4.25, 5.25, 3.24, 5.4, 0.15, 0.17, iron, 0, -Math.PI / 2);
    p.box(x + s * 4.25, 3.34, 10.32, 9.46, 0.14, 0.18, iron, -0.422, -Math.PI / 2);
    for (let i = 0; i < 16; i++) {
      const t = 0.76 + i * 0.83;
      p.box(x + s * 4.26, y - 0.4 - Math.max(t - 6, 0) * 0.46, t, 0.105, 3.41, 0.12, iron);
    }
  }
  p.box(x, y + 8.94, 2, 10.17, 0.63, 5.95, cap);
  p.box(x, y + 9.48, 2.01, 10.53, 0.25, 6.25, edge);
  p.box(x, y - 0.36, 3.05, 8.17, 0.48, 6.21, limestone);
  for (let i = 0; i < 7; i++) p.box(x, -2.19, 6.65 + i * 1.13, 8.35, 4.63 - i * 0.52, 1.14, granite);
}

function west(f, p) {
  const { w, h, bearing } = f;
  if (f.front) {
    const [cx, , z] = local(f, -4493, 1253.62, h);
    if (f.dist < 325) {
      for (const x of centres(18, cx, 5.65))
        p.box(x, h + 0.035, z, 0.083, 0.091, 36.94, 0xb5b0a4);
      for (const a of pair)
        p.box(cx, h - 0.04, z + a * 17.9, 103, 0.24, 0.61, 0xaaa99f);
    }
  }
  if (bearing > 80 && bearing < 105) return; // Party wall against Sears.
  const n = Math.max(1, Math.round(w / 10.7)), pitch = w / n, x = w / 2;
  const north = bearing > 335 || bearing < 12;
  p.box(x, h - 1.1, 0.39, w + 0.41, 0.89, 1.3, cream);
  p.box(x, h - 0.34, 0.6, w + 0.84, 0.37, 1.84, edge);
  if (w < 5) return;
  p.box(x, -1.04, 0.115, w, 1.52, 0.39, 0x69564c);
  for (const [i, a] of centres(n, x, pitch).entries()) {
    if (north && w > 50 && i === 3) {
      westEntry(f, p, a);
      continue;
    }
    const width = Math.min(7.73, pitch - 2.04);
    const s = (i + Math.round(f.X)) % 3 === 0;
    p.box(a, 1.78, 0.071, width + 0.73, 20.29, 0.26, dark);
    panel(p, a, 9.24, 0.276, width + 0.17, 4.43, s ? 0xbbb6aa : 0xd7d7cd);
    p.box(a, 9.18, 0.24, width + 0.26, 0.31, 0.34, ash);
    for (const y of [2.11, 13.44]) {
      const v = y > 12 ? 8.33 : 7.03;
      p.glass(a, y, 0.3, width, v, 1);
      if (f.dist < 335) {
        for (const u of pair) panel(p, a + u * width / 6, y, 0.368, 0.144, v, cream);
        panel(p, a, y + v * 0.3, 0.393, width, 0.154, cream);
      }
    }
    if (f.fine) for (const u of pair)
      p.box(a + width * u / 2, 1.83, 0.231, 0.13, 20.16, 0.36, cream);
    ledge(p, a, 1.54, width + 0.98, 0.42, limestone);
  }
}

export function draw(f, p) {
  if (f.row === 17048) sears(f, p);
  else west(f, p);
  return true;
}
