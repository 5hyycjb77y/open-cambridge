// 31R Smith Place. One building wraps all three sides of the vehicle
// court. The entrance at the head of the stair is a full floor up.
import { rail } from "../district-stonework.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { band, facing, flight, letters, light } from "./joinery.mjs";
import { lamp, surface } from "./shed-parts.mjs";

export const smithYard = {
  12542: {
    bearing: 103,
    frontWidth: 53.55,
    tone: 0x89867b,
    kind: "metal",
    use: "industrial",
    floors: 2,
    minW: 1.2,
    minH: 5,
    groundSection: true,
    groundInset: 34,
    paint: yard,
    exteriorNote:
      "The loading bay, steel stair and side doors face the court. The illustrated openings leave the original collision boundary in place.",
  },
};

const iron = 0x34383c,
  edge = 0xb4b1a7,
  charcoal = 0x49484a,
  wall = 0x83817a;

function personnel(f, p, x, y, w, h, finish, number) {
  p.box(x, y - 0.15, 0.1, w + 0.32, h + 0.34, 0.28, iron);
  p.box(x, y, 0.29, w, h, 0.17, finish);
  if (number) letters(f, p, x, y + h * 0.53, 0.41, 1.44, 1.36, number, 0xeee8d9);
  if (!f.fine) return;
  p.box(x, y - 0.13, 0.31, w + 0.43, 0.17, 0.75, edge);
  p.box(x + w / 2 - 0.38, y + 2.75, 0.435, 0.19, 0.61, 0.13, 0xb8b4a8);
}

function escape(f, p) {
  const landing = 10.42,
    left = 6.81,
    start = 11.63,
    end = 21.27,
    depth = 2.91;
  const foot = ground(f, end, depth / 2);
  const center = (left + start) / 2;
  personnel(f, p, 9.15, landing, 3.32, 7.47, 0xc3c0b7);
  light(f, p, 17.94, 13.89, 6.19, 4.39, { cols: 2, rows: 2, split: 0.67, frame: iron });
  lamp(f, p, 9.16, 20.24);
  p.box(center, landing - 0.36, depth / 2, start - left, 0.36, depth, iron);
  const count = 14;
  for (let i = 0; i < count; i++) {
    const x = start + ((i + 0.5) * (end - start)) / count;
    const y = landing - ((i + 1) * (landing - foot)) / (count + 1);
    p.box(x, y - 0.13, depth / 2, (end - start) / count + 0.09, 0.13, depth, 0x484a49);
  }
  for (const z of [0.23, depth - 0.12]) {
    rail(p, start, landing - 0.21, end, foot + 0.17, z, 0.36, 0.18, iron);
    for (const y of [1.57, 3.09]) {
      rail(p, start, landing + y, end, foot + y, z, 0.14, 0.13, iron);
      if (z > 1) p.box(center, landing + y - 0.07, z, start - left, 0.14, 0.13, iron);
      p.box(left, landing + y - 0.07, depth / 2, 0.13, 0.14, depth, iron);
    }
    for (let i = 0; i <= 4; i++)
      p.box(
        start + (i * (end - start)) / 4,
        landing - (i * (landing - foot)) / 4 - 0.25,
        z,
        0.13,
        3.39,
        0.14,
        iron,
      );
    p.box(left, landing - 0.32, z, 0.15, 3.48, 0.15, iron);
    if (z > 1) {
      p.box(center, landing, z, 0.14, 3.19, 0.14, iron);
    }
  }
  if (f.fine)
    for (const x of [left + 0.14, start - 0.12])
      p.form(
        [
          [x, landing - 0.34, 0],
          [x, landing - 0.34, depth],
          [x, landing - 2.71, 0],
        ],
        0,
        iron,
        "side",
      );
  p.box(23.04, -0.93, 0.53, 0.71, 22.77, 0.67, 0x51463e);
}

// The City walls run to the ground under the two small metal shades.
// Open them just to the soffit. The 2023 flight shows the lower run at
// 6 alongside the upper steel stair, sharing the same strip of paving.
function landing(f, p, six) {
  const depth = six ? 4.14 : 3.64,
    top = six ? 3.79 : 3.48;
  const x = six ? 3.72 : 2.8,
    span = six ? 3.51 : 4.75,
    run = six ? 11.48 : 8.57;
  f.recess = arcade(f, f.h - 0.29, [[-Infinity, Infinity, depth]]);
  const back = pivot(p, 0, -depth, 0);
  personnel(f, back, x, top, 3.16, 6.85, 0x474442, six ? "6" : null);
  p.box(f.w / 2, f.h - 0.38, -depth / 2, f.w, 0.21, depth + 0.1, 0x777570);
  p.box(f.w / 2, top - 0.36, -depth / 2, f.w, 0.36, depth + 0.14, 0x969084);
  for (const u of [0.13, f.w - 0.13]) {
    p.box(u, -1.03, 0, 0.17, top + 1.07, 0.17, iron);
    p.box(u, top + 2.89, -depth / 2, 0.11, 0.117, depth + 0.04, iron);
    p.box(u, top, -0.02, 0.11, 2.93, 0.11, iron);
  }
  flight(f, p, x, span, top, run, six ? 7 : 6, 0x88867e, 0, [x - span / 2 + 0.16, x + span / 2 - 0.16]);
}

// Project the standing seams to the two City roof slopes. The scan and
// the photograph both put the overhead door under the ridge.
function gable(f, p) {
  const left = 24.92,
    right = 37.13,
    h = 11.92,
    d = 5.18;
  const middle = (left + right) / 2;
  f.recess = arcade(f, h, [
    [-Infinity, left, 0],
    [left, right, d],
    [right, Infinity, 0],
  ]);
  for (const x of [left, right]) {
    p.box(x, -1.46, -d / 2, 0.26, h + 1.5, d + 0.06, 0x534e48);
    p.box(x, -1.46, 0.27, 0.27, h + 1.62, 0.45, edge);
  }
  p.box(middle, h - 0.09, -d / 2, right - left, 0.21, d + 0.29, iron);
  p.box(middle, h, 0.19, right - left + 0.53, 0.4, 0.69, edge);
  p.box(middle, -1.45, -d + 0.14, right - left, 13.35, 0.34, 0x222429);
  surface(
    f,
    p,
    [
      [left, -d],
      [right, -d],
      [right, 0],
      [left, 0],
    ],
    0x706f6d,
  );
  personnel(f, p, 13.59, ground(f, 13.59), 3.54, 7.42, 0x3b444d, "8");
  for (const x of [22.2, 38.6]) lamp(f, p, x, 11.34);
  p.box(18.65, 11.54, 0.35, 0.61, 0.93, 0.72, 0xaa5f37);
  p.box(59.04, 5.74, 0.21, 1.51, 0.7, 0.2, 0x982f2b);
  const peak = 31.42;
  rail(p, 0, 22.37, peak, 24.8, 0.17, 0.43, 0.51, charcoal);
  rail(p, peak, 24.8, f.w, 21.22, 0.17, 0.43, 0.51, charcoal);
  const z = (x) => (x < peak ? 22.37 + (2.43 * x) / peak : 24.8 - (3.58 * (x - peak)) / (f.w - peak));
  if (f.fine)
    for (let x = 0.63; x < f.w; x += 1.11) {
      const bottom = x > left && x < right ? h + 0.34 : x > 11.62 && x < 15.63 ? 7.42 : -1.31;
      p.box(x, bottom, 0.075, 0.07, z(x) - bottom - 0.13, 0.16, 0x655f59);
    }
}

function yard(f, p) {
  const { w, h, base } = f;
  if (
    !base &&
    (Math.abs(h - 13.023) < 0.03 || Math.abs(h - 12.38) < 0.03) &&
    w < 6.24 &&
    w > 5.52 &&
    facing(f, 103)
  ) {
    landing(f, p, h > 13);
    return true;
  }
  if (
    !base &&
    w < 4.18 &&
    (Math.abs(h - 13.023) < 0.03 || Math.abs(h - 12.38) < 0.03 || Math.abs(h - 14.493) < 0.03)
  ) {
    f.recess = arcade(f, h > 13 && w > 3.8 ? 12.74 : 12.09, [[-Infinity, Infinity, null]]);
    return true;
  }
  if (facing(f, 103) && w > 61 && !base) gable(f, p);
  else band(f, p, h - 0.26, 0.27, 0.49, charcoal);
  if (f.front) {
    for (const [x, span] of [
      [3.12, 2.54],
      [7.17, 2.99],
      [21.48, 3.06],
      [30.09, 2.99],
    ])
      light(f, p, x, 6.85, span, 3.77, { frame: iron, cols: 2, sill: edge });
    p.box(5.57, 12.69, 0.17, 7.04, 2.8, 0.45, iron);
    p.box(5.57, 12.86, 0.46, 6.72, 2.47, 0.16, 0xdedbd1);
    if (f.fine) for (const y of [13.31, 13.92, 14.53]) p.box(6.27, y, 0.57, 4.28, 0.1, 0.08, 0x404e62);
    // Paint the shared court up to the two perpendicular returns.
    for (const [l, r] of [
      [-7, 10],
      [10, 25],
      [25, 40],
      [40, 54],
      [54, 61.4],
    ]) {
      for (const [a, b] of [
        [0, 22.84],
        [22.84, 44.62],
      ])
        surface(
          f,
          p,
          [
            [l, a],
            [r, a],
            [r, b],
            [l, b],
          ],
          0x777472,
        );
    }
    if (f.fine)
      for (const x of [0.41, 9.27, 18.26, 27.08, 36.14, 45.18, 53.25])
        surface(
          f,
          p,
          [
            [x, 1.4],
            [x + 0.3, 1.4],
            [x + 0.3, 17.72],
            [x, 17.72],
          ],
          0xb9b6aa,
          0.49,
        );
  } else if (facing(f, 13) && Math.abs(w - 26.07) < 0.09) escape(f, p);
  else if (facing(f, 103) && Math.abs(w - 22.55) < 0.1) {
    light(f, p, 3.08, 13.75, 2.91, 4.31, { cols: 2, frame: iron });
    lamp(f, p, 17.71, 17.51);
  } else if (facing(f, 103) && Math.abs(w - 7.11) < 0.1)
    light(f, p, 2.5, 13.75, 2.88, 4.31, { cols: 2, frame: iron });
  else if (facing(f, 103) && Math.abs(w - 8.61) < 0.1 && h < 10) {
    personnel(f, p, 4.25, ground(f, 4.25), 3.3, 7.44, 0x3e4443);
  } else if (!base && h < 14 && facing(f, 103) && w > 6.01) {
    f.tone = 0x61655e;
    band(f, p, h - 0.42, 0.26, 0.82, iron);
  } else if (!base && h > 17 && facing(f, 283) && w > 95) {
    f.tone = wall;
    if (f.fine) for (let x = 0.08; x < w; x += 4.55) p.box(x, -1.36, 0.019, 0.091, h + 1.25, 0.12, 0x736e67);
  }
  return true;
}
