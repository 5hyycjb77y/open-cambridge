// Harvard School / City Hall Annex, 344 Broadway. Broadway and Inman
// both have high pediments. The lettered entry faces Broadway only.
import { arc, archTrim, rail, stroke } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";

const ochre = 0xab5539,
  red = 0x97432e,
  shadow = 0x743e30,
  sandstone = 0xc8ab88,
  sand = 0xb5906f,
  slate = 0x49453c,
  ink = 0x2d302e,
  limestone = 0xd4cab8;
export const annex = {
  name: "City Hall Annex",
  kind: "brick",
  tone: ochre,
  roof: 0xd6d5c8,
  bearing: 27.54,
  frontWidth: 25.43,
  floors: 4,
  draw,
};

// Shallow segmental heads. Individual stones and the key are seen best
// from across Broadway. Keep the silhouette at the coarser levels.
function window(f, p, x, y, width, height, lintel) {
  const h = height - 0.55,
    w = width - 0.22,
    spring = y + h;
  p.form(arc(x, spring - 0.1, w / 2 + 0.22, 0.79), 0.123, ink);
  glazing(f, p, x, y, w, h, { z: 0.23, rows: 2, cols: w > 6 ? 2 : 1, tint: ink });
  p.box(x, y - 0.31, 0.18, width + 0.65, 0.33, 0.78, sand);
  if (f.fine) {
    for (const a of w > 6 ? [-0.39, -0.25, -0.11, 0.11, 0.25, 0.39] : [-0.24, 0, 0.24])
      stroke(p, x + a * w, y, x + a * w, spring, 0.338, 0.063, ink);
    for (const q of [0.27, 0.73]) stroke(p, x - w / 2, y + h * q, x + w / 2, y + h * q, 0.339, 0.069, ink);
  }
  if (!lintel) return;
  const thick = lintel === 3 ? 2.23 : 1.67;
  const n = f.dist < 225 ? 7 : 1;
  const point = (t, r) => [x + (width / 2 + 0.25 + r * 0.21) * t, spring + 0.75 - t * t * 0.8 + r * thick];
  for (let k = 0; k < n; k++) {
    const a = (k * 2) / n - 1,
      b = ((k + 1) * 2) / n - 1;
    const top = k === 3 ? 1.08 : 1,
      l = n === 1 ? 0 : 0.004;
    p.form(
      [
        point(a + l, 0),
        point((a + b) / 2, 0),
        point(b - l, 0),
        point(b - l, top),
        point((a + b) / 2, top),
        point(a + l, top),
      ],
      0.286,
      k % 2 ? sandstone : sand,
    );
  }
}

function stack(f, p, x, w, entry = false) {
  if (!entry) window(f, p, x, 1.36, w, 5.33, 0);
  for (const [i, y] of [12.18, 26.65, 41.42].entries()) window(f, p, x, y, w, i === 2 ? 10.6 : 9.68, i + 1);
}

function arcade(f, p, count, bottom, step = 0) {
  const pitch = f.w / count;
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5) * pitch,
      h = bottom + step * Math.min(i, count - 1 - i);
    const r = pitch / 2 - 0.42;
    archTrim(p, x, h, 0.28, r, 1.35, 0.78, shadow);
    archTrim(p, x, h + 0.27, 0.42, r, 1.35, 0.81, red);
    if (step) {
      p.form(
        [
          [x - 0.37, h + 1.81],
          [x + 0.37, h + 1.81],
          [x + 0.7, h + 3.63],
          [x - 0.7, h + 3.63],
        ],
        0.47,
        sandstone,
      );
      p.box(x, h + 3.64, 0.26, 1.68, 0.36, 0.95, sand);
    }
    if (i && f.dist < 218) {
      const a = x - pitch / 2,
        low = bottom + step * Math.min(i - 1, count - 1 - i);
      p.box(a, low - 0.23, 0.19, 0.92, h - low + 0.66, 0.59, red);
      for (let k = 0; k < 3; k++)
        p.box(a, low - 0.35 - k * 0.26, 0.25, 1.09 - 0.23 * k, 0.27, 0.73 - k * 0.15, shadow);
    }
  }
}

function gable(f, p, broadway) {
  const x = broadway ? 12.1 : 12.5,
    tip = broadway ? 73.38 : 72.9;
  const a = broadway ? 0.79 : 2.22,
    b = broadway ? 22.1 : 21.8;
  arcade(f, p, 6, 60.12, 1.84);
  for (const end of [a, b]) {
    rail(p, end, 66.89, x, tip, 0.18, 0.54, 1.14, slate);
    rail(p, end, 66.19, x, tip - 0.72, 0.17, 0.66, 0.93, sand);
    if (f.fine)
      for (let i = 0; i < 10; i++) {
        const t = (i + 0.5) * 0.1;
        p.box(end + (x - end) * t, 64.89 + (tip - 66.89) * t, 0.31, 0.43, 0.69, 0.58, red);
      }
  }
  p.form(
    [
      [x - 1.1, tip],
      [x + 1.1, tip],
      [x + 0.42, 64.17],
      [x - 0.42, 64.17],
    ],
    0.87,
    sandstone,
  );
  p.box(x, tip - 0.18, -0.36, 2.43, 0.55, 3.07, slate);
  p.box(x, 55.49, 0.089, 12.56, 3.06, 0.34, shadow);
  p.box(x, 55.73, 0.23, 12.02, 2.58, 0.15, broadway ? red : sandstone);
  for (const s of [-1, 1]) {
    const at = f.w / 2 + s * (f.w / 2 + 2.21);
    p.box(at, 67.34, -1.52, 4.85, 0.56, 5.04, slate);
    if (f.dist < 255)
      for (let k = 0; k < 9; k++) {
        p.box(at, 55.08 + k * 0.38, 0.61, 0.55 + k * 0.427, 0.41, 0.16 + k * 0.144, red);
      }
  }
}

function solar(f, p) {
  // Four roof fields visible in the City mosaic. A raised spine spans
  // the penthouse, with a lower pair of tables on the back corners.
  for (const [l, r, d, b, y, n] of [
    [-24, 55, -31.58, -16.42, 68.61, 13],
    [-1.56, 28, -15.75, -5.78, 68.61, 10],
    [-31.6, -10.5, -86.1, -62.4, 62.63, 4],
    [37.4, 58.71, -87.33, -57.04, 62.63, 5],
  ]) {
    const w = r - l,
      x = (r + l) / 2,
      z = (d + b) / 2;
    for (const a of [d + 1.11, b - 1.11]) {
      p.box(x, y - 0.77, a, w, 0.57, 0.48, slate);
      for (let i = 0; i <= 4; i++) p.box(l + 1.2 + (i * (w - 2.4)) / 4, 60.15, a, 0.35, y - 60.64, 0.46, slate);
    }
    p.box(x, y - 0.43, z, w, 0.42, b - d, 0x858a91);
    for (let k = 0; k < n; k++) p.box(l + ((k + 0.5) * w) / n, y - 0.14, z, w / n - 0.15, 0.28, b - d, 0x313c50);
    if (f.dist < 240)
      for (let j = d + 3.17; j < b - 0.41; j += 3.17) p.box(x, y + 0.135, j, w, 0.04, 0.11, 0x9fa7b2);
  }
}

function canopy(f, p) {
  const x = f.w / 2;
  for (const a of [x - 10.36, x, x + 10.36]) {
    const y = (f.rise?.(a) ?? 0) + 0.47;
    glazing(f, p, a, y, Math.abs(a - x) < 1 ? 7.23 : 4.21, 9.27 - y, {
      z: 0.4,
      kind: 3,
      tint: ink,
      cols: 2,
      transom: 1.83,
    });
    p.box(a, y - 0.51, 0.58, Math.abs(a - x) < 1 ? 7.57 : 4.57, 0.54, 1.28, slate);
    if (f.fine) for (const s of [-1, 1]) p.box(a + s * 0.41, y + 2.42, 0.64, 0.12, 1.77, 0.19, sandstone);
  }
  for (const d of [-6.48, 6.48]) {
    p.box(x + d, -0.26, 0.63, 4.56, 4.61, 1.52, limestone);
    p.box(x + d, 4.32, 0.11, 4.61, 4.87, 0.62, ochre);
    for (const a of [0.88, 2.66]) p.box(x + d, a, 1.42, 4.47, 0.12, 0.12, shadow);
  }
  p.box(x, 9.12, 3.44, 28.67, 0.94, 7.04, slate);
  p.box(x, 10.01, 3.52, 29.07, 0.24, 7.29, 0x837668);
  p.box(x, 10.27, 6.29, 17.34, 0.12, 0.16, ink);
  p.sign(x, 10.31, 6.34, 17.61, 1.89, "CITY HALL ANNEX", null, 0xffefd8, 0, false, 0);
  if (f.fine) {
    p.sign(x, 9.18, 7.01, 12.69, 0.86, "McCUSKER BUILDING", null, 0xe7d4b4, 0, false, 0);
    p.sign(x, 8.06, 0.59, 2.36, 0.97, "344", null, sandstone, 0, false, 0);
    for (let i = -3; i <= 3; i++) p.box(x + 2.62 * i, 10.24, 6.22, 0.084, 0.57, 0.11, ink);
  }
  p.box(x, 23.68, 0.19, 15.49, 1.85, 0.41, sandstone);
  p.sign(x, 23.82, 0.42, 14.68, 1.52, "HARVARD SCHOOL 1871", null, 0x594539, 0, false, 0);
  p.apron(
    [
      [-1.27, 0],
      [27, 0],
      [27, 5.2],
      [47.83, 13.56],
      [47.19, 18.35],
      [25.18, 10.57],
      [22.32, 10.7],
      [21.1, 18.54],
      [5, 18.54],
      [4.46, 10.8],
      [1.03, 10.71],
      [-1.27, 7.8],
    ],
    0xdedacf,
  );
}

function draw(f, p) {
  if (f.base > 0 || f.w < 5) return true;
  const w = f.w,
    x = w / 2;
  p.box(x, -1.28, 0.036, w, 2.58, 0.26, 0x938372);
  if (!f.front) p.box(x, 8.05, 0.11, w, 0.71, 0.73, sand);
  for (const y of [23.09, 38.79]) p.box(x, y, 0.13, w, 0.41, 0.54, y > 30 ? sand : red);
  if (f.fine)
    for (let j = 1; j < w / 3; j++) {
      const a = j * 3;
      p.box(a, 38.14, 0.13, 0.46, 0.76, 0.54, shadow);
      p.box(a, 37.77, 0.09, 0.29, 0.44, 0.38, red);
    }
  if (f.front || (f.bearing < 120 && f.h > 66)) {
    gable(f, p, f.front);
    for (const a of [2.63, x, w - 2.63]) stack(f, p, a, a === x ? 7.3 : 4.49, f.front);
    if (f.front) {
      canopy(f, p);
      solar(f, p);
    }
  } else if (f.h >= 60) {
    const side = f.bearing > 105 && f.bearing < 130,
      rear = f.bearing > 175;
    const xs = rear ? [0.194, 0.5, 0.806] : side ? [0.235, 0.75] : [0.292, 0.79];
    for (const a of xs) stack(f, p, w * a, 4.93);
    p.box(x, f.h - 0.64, 0.11, w + 0.56, 0.64, 0.89, slate);
    p.box(x, f.h - 1.36, 0.23, w + 0.47, 0.72, 0.91, red);
    arcade(f, p, Math.round(w / 4.29), f.h - 4.16);
    if (f.fine) for (let j = 1; j < w / 1.09; j++) p.box(j * 1.09, f.h - 2.04, 0.34, 0.59, 0.89, 0.61, shadow);
  } else {
    // Glazed stair facing the back lot set away from the original wings.
    f.tone = 0x98928a;
    f.kind = "metal";
    glazing(f, p, x, 1.03, w - 2.26, f.h - 3.3, {
      cols: Math.ceil(w / 4.65),
      rows: 8,
      bar: 0.22,
      tint: slate,
      kind: 1,
      z: 0.51,
    });
  }
  return true;
}
