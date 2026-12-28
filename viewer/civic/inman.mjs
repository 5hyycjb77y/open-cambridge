// 51 Inman and 1 West share one shell. The short end on Inman Place
// continues past the brick at the corner, but steps down in height.
import { arched, archTrim, roundHead, stroke } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";

const light = 0xbfb19a,
  red = 0x8f4838,
  dark = 0x603326,
  black = 0x302e29,
  trim = 0xe7dec9;

export const inman = {
  name: "51 Inman Street",
  kind: "brick",
  tone: 0x864235,
  roof: 0x454442,
  bearing: 116.52,
  frontWidth: 78.16,
  floors: 3,
  draw,
};

function sash(f, p, x, y, w) {
  const tall = y > 8,
    h = tall ? 8.33 : 3.52;
  p.box(x, y - 0.07, 0.057, w + 0.63, h + 0.27, 0.24, dark);
  glazing(f, p, x, y, w, h, { z: 0.272, rows: 2, cols: w > 5 ? 2 : 1, kind: 0, tint: black, bar: 0.18 });
  p.box(x, y - 0.31, 0.16, w + 0.62, 0.32, 0.54, light);
  if (tall && f.dist < 224) {
    p.form(
      [
        [x - w / 2 - 0.34, y + h + 0.17],
        [x - w / 2 - 0.71, y + h + 1.41],
        [x + w / 2 + 0.71, y + h + 1.41],
        [x + w / 2 + 0.34, y + h + 0.17],
      ],
      0.147,
      dark,
    );
    if (f.fine)
      for (let k = -4; k <= 4; k++)
        stroke(p, x + (k * (w + 0.44)) / 9, y + h + 0.21, x + (k * (w + 1.12)) / 9, y + h + 1.35, 0.17, w / 9, red);
  }
}
function door(f, p) {
  const x = f.w / 2,
    y = (f.rise?.(x) ?? 0) + 0.51,
    spring = 12.51;
  arched(p, x, spring, 0.182, 4.41, 4.86, y, 0x201f20);
  archTrim(p, x, spring, 0.245, 4.4, 4.85, 1.41, dark);
  if (f.dist < 255) roundHead(p, x, spring, 0.31, 4.52, 4.97, 1.29, red, 0x7a382c, 25);
  for (const s of [-1, 1]) {
    p.box(x + 5.11 * s, y - 0.65, 0.124, 1.44, spring - y + 0.73, 0.35, dark);
    p.box(x + 5.59 * s, 11.54, 0.15, 2.54, 1.25, 0.59, light);
    p.box(x + 5.49 * s, y - 0.54, 0.16, 2.26, 1.22, 0.73, light);
    glazing(f, p, x + s * 1.81, y + 0.39, 3.21, 7.16, { kind: 3, z: 0.36, tint: black });
    p.box(x + s * 0.47, y + 2.53, 0.43, 0.19, 1.73, 0.27, light);
  }
  glazing(f, p, x, 8.26, 7.48, 3.66, { cols: 3, z: 0.387, tint: black });
  p.box(x, y - 0.39, 0.35, 8.87, 0.48, 0.89, light);
  p.box(x, 18.73, 0.19, 1.92, 1.37, 0.33, light);
  p.sign(x, 18.82, 0.38, 1.56, 1.21, "51", null, black, 0, false, 0);
  p.apron(
    [
      [x - 5, 0],
      [x + 5, 0],
      [x + 5, 1.65],
      [x - 5, 1.65],
    ],
    0xc7bdad,
  );
}
function front(f, p) {
  const x = f.w / 2;
  door(f, p);
  for (const s of [-1, 1]) {
    for (const d of [10.48, 17.97, 25.4, 32.81]) {
      sash(f, p, x + s * d, 2.12, 3.34);
      for (const y of [10.89, 24.73, 38.58]) sash(f, p, x + s * d, y, 3.59);
    }
    for (const y of [24.73, 38.58]) {
      sash(f, p, x + s * 2.22, y, 3.15);
      if (s > 0) p.box(x, y - 0.31, 0.173, 8.64, 0.32, 0.58, light);
    }
    for (const y of [6.69, 21.73]) p.box(x + s * 22.31, y, 0.176, 32.73, 0.41, 0.57, y < 10 ? light : dark);
    p.box(x + s * 28.27, 53.37, -0.84, 20.87, 1.55, 1.96, red);
    p.box(x + s * 28.27, 54.88, -0.83, 21.4, 0.34, 2.29, black);
  }
}

function draw(f, p) {
  const { w, h } = f,
    x = w / 2;
  if (f.base || w < 9 || h > 60) return true;
  p.box(x, -1.29, 0.07, w, 2.94, 0.31, 0x746359);
  p.box(x, 35.83, 0.07, w, 0.35, 0.32, 0x54665e);
  const y = Math.min(h, 51);
  p.box(x, y - 0.31, 0.24, w + 0.86, 0.45, 1.24, trim);
  p.box(x, y - 1.97, 0.12, w + 0.35, 1.72, 0.83, 0xcbbfa9);
  p.box(x, y - 2.27, 0.17, w + 0.59, 0.37, 0.91, trim);
  p.box(x, h - 0.19, -0.04, w + 0.28, 0.25, 0.54, black);
  if (f.fine && f.dist < 140) for (let j = 0.52; j < w; j += 1.21) p.box(j, y - 1.96, 0.56, 0.46, 0.61, 0.55, trim);
  if (f.front) front(f, p);
  else if (f.bearing < 35) {
    if (w < 18) {
      for (const [y, width] of [
        [12.03, 6.89],
        [24.73, 6.89],
        [38.58, 3.52],
      ])
        sash(f, p, 6.25, y, width);
    } else {
      for (const a of [3.31, 9.82, 16.14, 24.48, 30.88, 37.14, 45.62, 51.91, 58.22, 66.48, 72.88, 79.23]) {
        const mid = [9.82, 30.88, 51.91, 72.88].includes(a);
        for (const b of [10.85, 24.73, 38.58])
          if (b < 38 || (a > 16 && a < 68) || mid) sash(f, p, a, b, mid ? 4.71 : 3.36);
      }
      p.box(x, 7.18, 0.148, w, 0.38, 0.46, red);
    }
  } else {
    const count = Math.round(w / 8.45);
    for (let j = 0; j < count; j++)
      for (const y of [2.41, 10.89, 24.73, 38.58]) sash(f, p, ((j + 0.5) * w) / count, y, 3.91);
  }
  return true;
}
