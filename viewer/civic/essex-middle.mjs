// Prospect Hill Academy, 50 Essex. Three groups of five across the
// long classroom fronts, a blind stair wall facing the smaller drive.
import { arc, archTrim, arched, roundHead, stroke } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";
import { openings } from "./open-arches.mjs";
const brick = 0x955441,
  dark = 0x693b31,
  cream = 0xd0bda1,
  stone = 0x937f6c,
  cornice = 0x6c795f,
  tint = 0x473d32,
  blue = 0x234267,
  vent = 0xb7b7a5;
export const middleSchool = {
  name: "Prospect Hill Academy · 50 Essex Street",
  frontWidth: 95.47,
  bearing: 297.45,
  groundSection: true,
  tone: brick,
  roof: 0x47433e,
  kind: "brick",
  floors: 3,
  draw,
};
function window(f, p, x, y, w, h, n) {
  const band = 0.192;
  glazing(f, p, x, y, w, h, { cols: n, rows: 3, z: 0.267, bar: band, tint, kind: 1 });
  p.box(x, y - 0.46, 0.18, w + 0.74, 0.47, 0.75, stone);
  p.box(x, y + h, 0.21, w + 0.59, 0.34, 0.53, dark);
  if (f.dist > (f.mobile ? 220 : 409)) return;
  for (const d of [-1, 1]) {
    const a = x + d * (w / 2 + 0.19);
    p.box(a, y, 0.24, 0.26, h, 0.36, dark);
    p.box(a, y - 0.43, 0.34, 0.45, 0.51, 0.44, cream);
  }
  for (let i = 1; i < n; i++) p.box(x + w * (i / n - 0.5), y, 0.34, 0.26, h, 0.233, tint);
}
function condenser(p, x, y) {
  p.box(x, y, 0.94, 2.9, 1.87, 1.75, vent);
  p.box(x, y + 0.14, 1.84, 2.54, 1.48, 0.09, tint);
  for (let i = -4; i <= 4; i++) p.box(x + 0.25 * i, y + 0.14, 1.93, 0.092, 1.53, 0.116, 0x9e9f91);
  p.box(x, y - 0.19, 0.94, 3.13, 0.19, 1.96, stone);
}
function coping(p, x, w, y, h) {
  p.box(x, y, -0.47, w, h, 1.24, brick);
  p.box(x, y + h - 0.18, -0.41, w + 0.18, 0.23, 1.57, cornice);
}
function longWall(f, p) {
  const { w } = f;
  for (const [i, x] of [16.47, 47.85, 79.19].entries()) {
    for (const [j, y] of [11.29, 24.84, 38.87].entries()) {
      window(f, p, x, y, 23.39, 9.71, 5);
      if (f.front && f.dist < 253) {
        if ((!i && j === 1) || (!i && j === 2))
          for (const k of j === 1 ? [-2, -1, 1] : [-2, 1]) condenser(p, x + k * 4.68, y);
        if (i === 1 && j < 2) condenser(p, x + (j === 0 ? -2 : 2) * 4.68, y);
      }
    }
    for (const a of [-7.12, 0, 7.12]) {
      const low = (f.rise?.(x + a, 0) ?? 0) + 0.52;
      glazing(f, p, x + a, low, 3.84, 6.87 - low, { cols: 2, rows: 2, tint, kind: 4 });
    }
    if (f.fine)
      for (const y of [10.63, 24.14, 38.18])
        for (const s of [-1, 1]) {
          p.box(x + s * 12.34, y - 1.7, 0.072, 0.25, 12.07, 0.182, dark);
        }
  }
  for (const u of [1.45, 31.94, 63.49, w - 1.45]) {
    coping(p, u, 5.11, 55.13, 0.67);
    coping(p, u, 3.14, 55.79, 0.74);
    p.box(u, 51.23, 0.102, 0.66, 0.66, 0.31, cream, Math.PI / 4);
  }
  if (!f.front) return;
  // Four hipped ventilators already belong to the source mesh.
  // Wrap their sides only, keeping the eight short roof slopes visible.
  for (const [x, z] of [
    [32.12, -17.73],
    [32.39, -53.15],
    [63.66, -15.42],
    [63.61, -56.46],
  ]) {
    p.box(x, 52.84, z, 8.18, 3.75, 9.75, 0x713d31);
    if (f.dist < 356) for (let i = 0; i < 5; i++) p.box(x, 53.14 + i * 0.688, z, 8.27, 0.15, 9.98, 0x975440);
  }
  p.box(24.54, 52.77, -35.11, 7.16, 6.42, 11.37, vent);
  p.box(31.26, 52.77, -36.52, 6.61, 5.63, 6.41, 0xadae9f);
  for (const x of [23.04, 26.05]) {
    p.box(x, 59.16, -30.91, 2.6, 0.23, 2.33, tint);
    if (f.dist < 307) for (const i of [-1, 0, 1]) p.box(x + 0.78 * i, 59.37, -30.91, 0.126, 0.098, 2.56, vent);
  }
}
function portal(f, p) {
  const x = f.w / 2,
    y = (f.rise?.(x, 0.6) ?? 0) + 0.71,
    Y = y + 9.07,
    r = 4.42;
  openings(f, p, [x], y, Y, r, r, 1.58, brick, dark);
  arched(p, x, Y, -1.55, r + 0.04, r + 0.17, y, tint);
  arched(p, x, Y, -1.46, r - 0.47, r - 0.47, Y - 0.049, 0x425053);
  for (let i = -3; i <= 3; i++) {
    const angle = Math.PI / 2 + (i * Math.PI) / 8;
    stroke(p, x, Y, x + Math.cos(angle) * (r - 0.54), Y + Math.sin(angle) * (r - 0.54), -1.316, 0.13, stone);
  }
  roundHead(p, x, Y, 0.19, r + 0.06, r + 0.07, 1.33, cream, dark, 11);
  archTrim(p, x, Y, 0.222, r + 1.4, r + 1.4, 0.19, stone);
  glazing(f, p, x, y, 6.22, 8.12, { kind: 3, cols: 2, tint, z: -1.23 });
  p.box(x, y - 0.32, 0.48, 10.35, 0.32, 4.67, stone);
  p.apron(
    [
      [x - 6, 2.82],
      [x + 6, 2.82],
      [x + 6.2, 4.77],
      [x - 6.2, 4.77],
    ],
    0xcabfa9,
  );
  for (const s of [-1, 1]) {
    const a = x + s * (r + 0.79);
    p.box(a, y, 0.38, 1.42, Y - y, 0.96, stone);
    p.box(a, y, 0.84, 0.68, Y - y, 0.42, cream);
    p.box(a, Y - 0.63, 0.43, 1.91, 0.79, 1.21, cream);
    p.box(a, y, 0.47, 1.64, 1.33, 1.18, cream);
    for (const level of [24.38, 39.87]) glazing(f, p, x + s * 7.36, level, 1.76, 6.7, { tint, rows: 2 });
  }
  p.sign(x, y + 8.24, -1.28, 2.42, 0.76, "50", null, cream);
  window(f, p, x, 19.1, 8.94, 7.38, 3);
  window(f, p, x, 30.31, 8.94, 10.78, 3);
  window(f, p, x, 42.26, 8.94, 6.88, 3);
  const top = f.h;
  p.form(arc(x, top - 0.1, 6.82, 3.11), 0.13, brick);
  archTrim(p, x, top - 0.1, 0.19, 6.79, 3.08, 0.38, cornice);
}
function draw(f, p) {
  const { w, h, base } = f,
    x = w / 2;
  if (base) return;
  // Carry the sill courses into the end walls only to the jambs.
  for (const y of w > 40 ? [7.48, 8.02, 51.97] : [51.97]) p.box(x, y, 0.14, w + 0.23, 0.207, 0.41, stone);
  p.box(x, h - 0.28, -0.33, w + 0.21, 0.33, 1.43, cornice);
  if (w > 90) longWall(f, p);
  else if (w < 15) portal(f, p);
  else if (w < 29) {
    const west = w > 28,
      s = west ? 1 : -1;
    const a = west ? w - 5.51 : 5.51;
    for (const y of [7.48, 8.02, 10.63]) {
      const width = w - 8.03;
      p.box(west ? width / 2 : w - width / 2, y, 0.133, width, 0.21, 0.32, y < 9 ? stone : dark);
      p.box(west ? w - 1.5 : 1.5, y, 0.133, 3, 0.21, 0.32, y < 9 ? stone : dark);
    }
    for (const y of [24.05, 38.22, 49.91]) p.box(x, y, 0.133, w, 0.21, 0.29, dark);
    for (const y of [7.11, 24.3, 38.6]) window(f, p, a, y, 4.34, 6.32, 2);
    const b = west ? w - 11.26 : 11.26;
    coping(p, west ? w - 1.55 : 1.55, 3.07, 55.08, 0.75);
    p.box(x + s * 8, 52.5, 0.14, 0.72, 0.72, 0.32, cream, Math.PI / 4);
    if (west) {
      // Narrow blue school banner fixed to the masonry on the Essex side.
      p.box(b, 13.8, 0.379, 3.28, 12.16, 0.61, blue);
      p.sign(b, 23.63, 0.838, 2.38, 0.86, "PHA", null, cream);
      p.sign(b, 18.82, 0.838, 8.33, 0.67, "PROSPECT HILL ACADEMY", null, cream, 0, false, -Math.PI / 2);
    }
  } else {
    for (const a of [10.31, 24.49, w - 24.49, w - 10.31])
      for (const y of [11.29, 24.84, 38.87]) window(f, p, a, y, 9.67, 9.71, 2);
  }
}
