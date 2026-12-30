// South deck, east window wall and offset service room of the BB&N
// Wood Studio. Use only the existing elevations on A.5–A.7.
import { glazing } from "./glazing.mjs";
import { deck, platform } from "./wood-deck.mjs";

const red = 0x9c4338,
  trim = 0x71332b,
  frame = 0x9e4a3a,
  umber = 0x472e28,
  oak = 0xc68e54,
  gilt = 0xecd28c,
  metal = 0x474141,
  white = 0xe1dccc;

export const woodStudio = {
  name: "Wood Studio · BB&N",
  kind: "wood",
  tone: red,
  // Keep Walk’s shingle material on the two original hip roofs.
  floors: 1,
  bearing: 181.4167,
  frontWidth: 31.9145,
  terrace: true,
  minW: 4.3,
  groundSection: true,
  draw,
};

function cornice(f, p) {
  const { w, h } = f;
  p.box(w / 2, 0.11, 0.128, w + 0.08, 0.49, 0.24, trim);
  for (const x of [0.136, w - 0.136]) p.box(x, 0.13, 0.159, 0.414, h - 0.24, 0.37, frame);
  p.box(w / 2, h - 0.67, 0.279, w + 0.21, 0.63, 0.55, trim);
  p.box(w / 2, h - 0.46, 0.63, w + 2.12, 0.48, 1.35, umber);
  p.box(w / 2, h - 0.09, 0.584, w + 2.67, 0.179, 1.51, metal);
  if (f.dist > 248) return;
  const n = Math.ceil(w / 1.8);
  for (let i = 0; i <= n; i++) {
    const x = (i * w) / n;
    if (f.front && x > 14.69 && x < 19.51) continue;
    p.box(x, h - 0.96, 0.77, 0.254, 0.51, 1.04, trim);
    if (f.fine) p.box(x, h - 0.87, 1.31, 0.228, 0.361, 0.08, frame);
  }
}

function lights(f, p, x, w, cols = 5, sill = 4.98, h = 4.78) {
  p.box(x, sill - 0.31, 0.23, w + 0.67, 0.32, 0.76, trim);
  p.box(x, sill - 0.12, 0.31, w + 0.61, 0.167, 0.76, frame);
  glazing(f, p, x, sill, w, h, { z: 0.294, kind: 5, rows: 4, cols, tint: frame, bar: 0.109 });
  p.box(x, sill + h / 2 - 0.091, 0.43, w + 0.26, 0.19, 0.221, trim);
  if (f.dist < 183) {
    for (const side of [-1, 1]) p.box(x + side * (w / 2 + 0.098), sill, 0.286, 0.197, h + 0.05, 0.43, trim);
  }
}

function lamp(p, x, y) {
  p.box(x, y + 0.36, 0.35, 0.97, 0.23, 0.78, metal);
  p.box(x, y - 0.02, 0.51, 0.89, 0.45, 0.52, white);
}

function nameplate(f, p, x) {
  const y = (t) => 9.19 - 0.065 * t * t;
  const arc = Array.from({ length: 11 }, (_, i) => (i - 5) * 0.457);
  p.form([...arc.map((t) => [x + t, y(t)]), ...arc.reverse().map((t) => [x + t, y(t) + 0.89])], 0.35, umber);
  if (f.dist > 173) return;
  for (const [i, c] of [..."WOOD STUDIO"].entries()) {
    if (c === " ") continue;
    const a = 0.362 * (i - 5);
    p.sign(x + a, y(a) + 0.082, 0.423, 0.365, 0.697, c, null, gilt, 0, false, -Math.atan(0.13 * a));
  }
}

function south(f, p) {
  const x = 17.15;
  lights(f, p, 8.17, 4.39, 6, 4.92, 4.94);
  lights(f, p, 23.65, 4.39, 6, 4.92, 4.94);
  p.box(x, deck, 0.18, 3.65, 6.94, 0.412, trim);
  p.box(x, deck, 0.43, 3.09, 6.81, 0.27, oak);
  glazing(f, p, x, deck + 2.04, 2.57, 4.32, { kind: 3, z: 0.627, cols: 3, rows: 3, bar: 0.111, tint: oak });
  for (const t of [-0.67, 0.67]) p.box(x + t, deck + 0.29, 0.585, 1.22, 1.53, 0.092, 0xa46537);
  p.box(x + 1.24, deck + 2.43, 0.749, 0.17, 0.71, 0.29, metal);
  nameplate(f, p, x);
  p.box(12.88, 6.18, 0.209, 2.04, 2.13, 0.22, umber);
  if (f.fine)
    for (let i = 0; i < 6; i++) p.box(12.88, 6.43 + i * 0.23, 0.351, i < 4 ? 1.17 : 0.77, 0.048, 0.052, 0xa5947c);
  lamp(p, 12.54, 9.02);
  platform(f, p);
}

function rear(f, p) {
  if (f.bearing > 225) {
    lights(f, p, 6.16, 2.78, 3);
    p.box(13.65, 3.05, 0.138, 3.61, 5.37, 0.24, umber);
    p.box(13.65, 3.22, 0.351, 3.24, 5.02, 0.19, red);
    lamp(p, 9.32, 9.11);
  } else if (f.bearing > 75 && f.bearing < 110) {
    const x = 9.83;
    for (const s of [-1, 1]) {
      const a = x + s * 1.53;
      p.box(a, deck, 0.188, 2.98, 6.56, 0.31, trim);
      glazing(f, p, a, deck + 2.79, 2.48, 3.2, { z: 0.377, kind: 4, cols: 2, tint: frame });
      p.box(a, deck + 0.43, 0.351, 2.46, 2.03, 0.123, red);
    }
    const y = f.rise?.(x, 2.16) ?? 0;
    for (let j = 0; j < 4; j++)
      p.box(x, y - 0.11, 0.57 + j * 1.06, 7.99, deck + 0.11 - y - ((deck - y) * j) / 4, 1.1, 0x9d8779);
    for (const t of [-3.84, 3.84]) {
      const h = 2.87;
      p.box(x + t, deck, 0.66, 0.137, h, 0.15, metal);
      p.box(x + t, y + 0.43, 3.92, 0.137, h, 0.15, metal);
      p.box(
        x + t,
        (deck + y + 0.43) / 2 + h - 0.07,
        2.29,
        Math.hypot(deck - y - 0.43, 3.26),
        0.14,
        0.14,
        metal,
        -Math.atan2(deck - y - 0.43, 3.26),
        -Math.PI / 2,
      );
    }
  }
}

function draw(f, p) {
  cornice(f, p);
  if (f.front) south(f, p);
  else if (f.w > 50) {
    const east = f.bearing < 150;
    for (const x of [6.63, 13.73, 21.73, 30.51, 38.66, 45.83]) {
      if (x === 21.73 && !east) {
        p.box(x, 1.46, 0.169, 3.64, 7.32, 0.273, trim);
        p.box(x, 1.61, 0.313, 3.15, 6.94, 0.19, red);
        p.box(x + 1.2, 4.44, 0.49, 0.24, 0.26, 0.21, metal);
        continue;
      }
      const narrow = x < 10 || x > 42;
      lights(f, p, x, narrow ? 2.81 : 4.37, narrow ? 3 : 5);
    }
    if (east) {
      lamp(p, 2.37, 8.67);
      for (const x of [0.48, 51.51]) p.column(x, 0.39, 0.522, 0.224, 9.87, metal);
    }
  } else if (f.w > 18 && f.w < 21) rear(f, p);
}
