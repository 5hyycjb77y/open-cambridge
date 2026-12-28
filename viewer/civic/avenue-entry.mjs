// The entry wing is rotated about 22 degrees relative to the nave.
// Its three lights sit above a shallow segmental stone arch.
import { arched, archTrim, rail, roundHead, stroke } from "../district-stonework.mjs";
import { openings } from "./open-arches.mjs";
import { red, darkRed, lightRed, brown, granite, limestone, shadow, bronze, gray, belt } from "./avenue-tower.mjs";

function porchRoof(f, p) {
  const { w } = f,
    slate = 0x514b46;
  const a = [-0.65, 24.41, 0.63],
    b = [w + 0.49, 24.41, 0.63],
    c = [23.32, 27.11, -4.21],
    d = [0.05, 27.11, -4.21],
    e = [-2.04, 27.02, -5.15],
    g = [19.73, 27.69, -13.72];
  p.form([a, b, c, d], 0, slate, "plan");
  p.form([a, d, e], 0, 0x5c524b, "plan");
  p.form([e, d, c, g], 0, 0x666059, "plan");
  p.form([a, e, [e[0], 24.29, e[2]], [-0.65, 24.29, 0.63]], 0, darkRed, "side");
  p.box(w / 2, 24.14, 0.46, w + 1.44, 0.29, 1.32, shadow);
  p.box(w / 2, 23.68, 0.29, w + 0.7, 0.56, 0.98, brown);
  if (f.dist > 270) return;
  for (let j = 0; j <= 23; j++) {
    const x = (w * j) / 23;
    p.box(x, 23.35, 0.31, 0.38, 0.46, 0.68, granite);
  }
  // A shallow lean-to over the full width of the vestibule. The
  // stepped coping follows the rake on the short return at left.
  for (let j = 0; j < 6; j++) {
    const t = j / 6;
    p.box(-0.26 - 1.52 * t, 24.37, -0.12 - 0.88 * j, 0.66, 0.67 + j * 0.46, 1.04, red, 0, 0.31);
  }
  if (f.fine)
    for (let j = 0; j < 9; j++) {
      const h = 24.45 + 0.298 * j,
        z = 0.67 - 0.532 * j;
      p.box(w / 2, h, z, w + 1.22 - 0.27 * j, 0.064, 0.17, 0x403a38);
    }
}
function notices(f, p) {
  const x = 4.32,
    y = 5.82;
  p.box(x, y, 0.36, 3.26, 4.43, 0.72, shadow);
  p.box(x, y + 0.23, 0.76, 2.91, 3.94, 0.13, 0x272424);
  p.form(
    [
      [x - 1.65, y + 4.4],
      [x + 1.65, y + 4.4],
      [x, y + 4.99],
    ],
    0.82,
    shadow,
  );
  for (const d of [-1, 1]) rail(p, x, y + 5, x + d * 1.81, y + 4.39, 0.56, 0.18, 1.11, bronze);
  p.sign(x, 9.11, 0.93, 2.06, 0.41, "SUNDAY", null, limestone);
  p.sign(x, 8.59, 0.93, 2.31, 0.41, "WORSHIP", null, limestone);
  if (f.fine)
    for (let j = 0; j < 4; j++) p.box(x, y + 0.63 + j * 0.46, 0.89, j % 2 ? 2.21 : 1.66, 0.07, 0.06, granite);
}
function entrance(f, p, x) {
  const r = 4.28,
    y = 9.86,
    depth = 4.1,
    step = (f.rise?.(x) ?? 0) + 0.68;
  openings(f, p, [x], step, y, r, 1.19, depth, red, brown);
  arched(p, x, y, -depth, r + 0.02, 1.23, step - 0.07, shadow);
  p.box(x, step - 0.56, -1.49, 8.69, 0.57, 5.51, granite);
  p.box(x, step - 0.13, 0.66, 8.93, 0.17, 1.23, limestone);
  p.box(x, step, -3.85, 7.97, 9.43, 0.24, 0x8f2525);
  for (const t of [-1, 1]) {
    const a = x + t * 2.03;
    for (const d of [-1, 1]) p.box(a + d * 1.54, step, -3.61, 0.16, 9.37, 0.18, 0x782421);
    p.box(a, 8.74, -3.65, 3.28, 0.17, 0.14, 0x782421);
    p.box(x + t * 0.34, 4.04, -3.37, 0.14, 1.34, 0.23, bronze);
    p.column(x + t * 1.79, 10.06, -1.49, 0.61, 0.31, 0xe7b56d);
    p.box(x + t * 4.55, step, 0.09, 0.61, y - step, 0.4, darkRed);
    p.box(x + t * 5.97, step, 0.16, 3.01, 8.59, 0.47, lightRed);
    p.box(x + t * 5.97, step, 0.19, 3.05, 1.49, 0.65, granite);
    p.box(x + t * 5.97, 8.43, 0.18, 3.21, 2.67, 0.78, granite);
    p.box(x + t * 7.07, 10.97, 0.24, 0.89, 2.65, 0.87, limestone);
    p.box(x + t * 5.63, 13.39, 0.26, 3.81, 0.64, 0.87, limestone);
    rail(p, x, 15.94, x + t * 3.94, 13.67, 0.26, 0.73, 0.89, limestone);
    if (f.fine) {
      for (let j = 0; j < 20; j++)
        stroke(p, x + t * 4.52, 1.92 + 0.32 * j, x + t * 7.43, 1.92 + 0.32 * j, 0.431, 0.027, 0xc37850);
      for (let j = 0; j < 3; j++)
        stroke(p, x + t * 4.57, 9.16 + j * 0.74, x + t * 7.48, 9.16 + j * 0.74, 0.586, 0.034, gray);
    }
  }
  p.box(x, step, -3.58, 0.13, 9.38, 0.17, 0x622524);
  archTrim(p, x, y, 0.38, r, 1.19, 0.94, gray);
  roundHead(p, x, y, 0.55, r, 1.19, 0.89, limestone, granite, 13);
  for (let j = 0; j < 2; j++) {
    const Y = 3.94 + 4.13 * j;
    arched(p, 1.16, Y, 0.24, 0.92, 0.57, Y - 3.4, darkRed);
    arched(p, 1.16, Y, 0.29, 0.73, 0.4, Y - 3.21, red);
    archTrim(p, 1.16, Y, 0.33, 0.8, 0.49, 0.14, brown);
  }
}
export function foyer(f, p) {
  const x = 14.16;
  entrance(f, p, x);
  notices(f, p);
  for (const i of [-1, 0, 1]) {
    const a = x + i * 3.81;
    arched(p, a, 19.01, 0.14, 1.53, 1.29, 15.43, shadow);
    arched(p, a, 19.01, 0.22, 1.26, 1.08, 15.24, 0x505966);
    archTrim(p, a, 19.01, 0.29, 1.52, 1.29, 0.51, darkRed);
    p.glass(a, 15.27, 0.31, 2.51, 3.67, 4);
    p.box(a, 18.83, 0.37, 2.71, 0.14, 0.17, bronze);
    if (f.fine) for (const v of [-0.41, 0.41]) p.box(a + v, 15.33, 0.438, 0.08, 3.51, 0.153, 0x514644);
  }
  belt(p, f.w / 2, f.w, 14.57, 0.66);
  porchRoof(f, p);
}
