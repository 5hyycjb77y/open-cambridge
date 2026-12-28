// Station Nine. The little red fanlight sits over the separate pedestrian
// door to the right of the engine bay. Its muntins divide the six letters.
import { arc, archTrim, roundHead, stroke } from "../district-stonework.mjs";
import { sash } from "../district-frontage.mjs";
import { glazing } from "./glazing.mjs";

const white = 0xeae8de,
  stone = 0xc1b5a3,
  green = 0x485654,
  red = 0x8b2420,
  iron = 0x373838;

export const lexington = {
  name: "Lexington Avenue Firehouse",
  kind: "brick",
  tone: 0xa15741,
  roof: 0xdedcd5,
  bearing: 255.43,
  frontWidth: 29.33,
  floors: 2,
  draw,
};

function crown(f, p, y) {
  const w = f.w,
    x = w / 2;
  p.box(x, y - 3.38, 0.24, w + 0.23, 0.35, 0.96, white);
  p.box(x, y - 3.06, 0.18, w, 2.14, 0.73, 0xcecdc3);
  p.box(x, y - 1.21, 0.52, w + 1.15, 0.46, 1.78, white);
  p.box(x, y - 0.79, 0.69, w + 1.79, 0.26, 2.21, stone);
  p.box(x, y - 0.55, 0.7, w + 1.94, 0.25, 2.39, white);
  p.box(x, y - 0.29, 0.54, w + 1.81, 0.2, 2.16, green);
  if (f.dist < 277) {
    const n = Math.floor(w / 2.02);
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) * w) / n;
      p.box(a, y - 1.78, 0.71, 0.47, 0.63, 0.93, white);
      if (f.fine) p.box(a, y - 1.65, 1.06, 0.39, 0.42, 0.74, white);
    }
  }
}

function fanlight(f, p) {
  const x = f.w * 0.499,
    y = 7.44,
    level = (f.rise?.(x) ?? 0) + 0.57;
  p.box(x, level - 0.2, 0.099, 5.36, y - level + 0.26, 0.33, white);
  p.box(x, level, 0.24, 3.69, y - level - 0.37, 0.15, 0xd5d3ca);
  p.box(x, level + 0.15, 0.31, 3.44, y - level - 0.7, 0.11, white);
  p.box(x, level - 0.87, 0.55, 5.57, 0.89, 1.47, stone);
  glazing(f, p, x, level + 3.48, 2.26, 2.98, { cols: 2, rows: 2, tint: white, z: 0.602 });
  p.form(arc(x, y, 2.51, 2.51), 0.26, red);
  archTrim(p, x, y, 0.32, 2.31, 2.31, 0.41, white);
  archTrim(p, x, y, 0.29, 2.72, 2.72, 1.28, 0x703327);
  if (f.dist < 265) roundHead(p, x, y, 0.34, 2.81, 2.81, 1.13, 0x954433, 0x9e503e, 23);
  p.box(x, y - 0.12, 0.34, 5.36, 0.21, 0.25, white);
  if (f.fine) {
    for (const r of [0.43, 1.49]) archTrim(p, x, y, 0.357, r, r, 0.098, white);
    for (let j = -3; j <= 3; j++) {
      const a = (j * Math.PI) / 8,
        s = Math.sin(a),
        c = Math.cos(a);
      const r = j % 2 ? 1.53 : 0.52;
      stroke(p, x + r * s, y + r * c, x + 2.34 * s, y + 2.34 * c, 0.361, 0.09, white);
      if (j === 3) continue;
      const t = a + Math.PI / 16;
      p.sign(
        x + 1.95 * Math.sin(t),
        y - 0.4 + 1.95 * Math.cos(t),
        0.369,
        0.97,
        0.8,
        "ENGINE"[j + 3],
        null,
        0xffebbf,
        0,
        false,
        -t,
      );
    }
    p.sign(x, y, 0.371, 0.76, 0.58, "9", null, white);
    p.sign(x, y + 3.17, 0.41, 1.24, 0.73, "167", white, iron);
    p.box(x, level + 0.14, 0.39, 3.09, 0.61, 0.11, 0xa18c63);
    for (const s of [-1, 1]) {
      p.box(x + s * 0.71, level + 0.93, 0.37, 1.15, 2.07, 0.048, 0xd6d6cc);
      p.box(x + s * 0.71, level + 1.04, 0.4, 0.92, 1.86, 0.05, white);
    }
    p.box(x - 1.41, level + 2.35, 0.54, 0.19, 0.47, 0.39, iron);
    p.box(x + 4.46, 7.41, 0.34, 0.65, 0.65, 0.77, red);
  }
  crown(f, p, f.h);
  p.apron(
    [
      [x - 2.9, 0],
      [x + 2.9, 0],
      [x + 2.9, 4],
      [0, 5],
      [0, 1.2],
      [x - 2.9, 1.1],
    ],
    0xddd7cc,
  );
}

function front(f, p) {
  const x = f.w / 2,
    level = (f.rise?.(x) ?? 0) + 0.39;
  // One overhead leaf, six lights across, seven sections high.
  p.box(x, level - 0.62, 0.15, 19.35, 12.3 - level, 0.37, white);
  p.box(x, level - 0.58, 0.46, 19.7, 0.6, 1.15, stone);
  glazing(f, p, x, level + 0.28, 18.42, 10.7 - level, {
    rows: 7,
    cols: 6,
    kind: 3,
    z: 0.51,
    tint: white,
    bar: 0.21,
  });
  p.box(x, 11.38, 0.18, 20.67, 0.27, 0.75, stone);
  for (const s of [-1, 1]) {
    p.box(x + s * 12.03, 9.36, 0.53, 1.2, 0.48, 1.16, iron);
    p.box(x + s * 12.03, 9.27, 0.86, 0.98, 0.11, 0.52, 0xffdda4);
    p.box(x + s * 12.14, -1.09, 0.04, 4.66, 1.91, 0.43, stone);
    p.column(x + s * 9.72, level - 0.52, 0.76, 1.19, 1.37, stone);
  }
  for (const a of [7, 14.66, 22.32]) {
    glazing(f, p, a, 15.99, 3.22, 5.47, { rows: 2, tint: white, bar: 0.21 });
    p.box(a, 15.64, 0.16, 4.19, 0.34, 0.74, stone);
    p.box(a, 21.69, 0.09, 3.96, 0.77, 0.27, 0x783825);
  }
  crown(f, p, f.h - 1.37);
  p.box(x, f.h - 0.34, 0.03, f.w + 0.58, 0.29, 0.73, green);
  p.apron(
    [
      [5, 0],
      [25.49, 0],
      [27.6, 22.21],
      [4.73, 22.21],
    ],
    0xc9c3b8,
  );
  p.apron(
    [
      [x, 0],
      [x + 0.35, 0],
      [x + 0.8, 22],
      [x + 0.45, 22],
    ],
    0xf5eee2,
    true,
  );
  // Low plant and ductwork in the centre of the white roof.
  p.box(13.3, 27.11, -32.2, 5.82, 3.38, 4.88, 0xb6b9b6);
  p.box(13.3, 30.44, -32.2, 6.16, 0.16, 5.12, 0xe5e4db);
  p.box(10.91, 27.25, -39.1, 2.74, 2.19, 10.19, 0x969b98);
}
function draw(f, p) {
  if (f.front) front(f, p);
  else if (Math.abs(f.bearing - 255.43) < 1) fanlight(f, p);
  else {
    const long = f.w > 42;
    const positions =
      f.w > 70
        ? [7.7, 19.3, 30.9, 45, 56.5, 67.4]
        : long
          ? [8.4, 20.4, 34.4, 43.1]
          : f.w > 12
            ? [4.31, f.w - 4.31]
            : [];
    for (const x of positions) {
      if (!f.base) sash(f, p, x, 4.11, 3.07, 6.27, white, stone);
      if (f.h + f.base > 24) sash(f, p, x, 16.86 - f.base, 3.04, 5.6, white, stone);
    }
    if (f.h > 7)
      p.box(
        f.w / 2,
        (f.left + f.right) / 2 - 0.39,
        0.13,
        f.w,
        0.36,
        0.59,
        green,
        Math.atan2(f.right - f.left, f.w),
      );
  }
  return true;
}
