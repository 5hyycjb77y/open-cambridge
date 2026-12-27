// 61–67 Smith Place. The 2023 view looks diagonally past the delivery
// doors to the long office wall. Keep the third overhead door at the
// edge of that view and leave the rest of the loading wall unassigned.
import { rail } from "../district-stonework.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { band, entrance, facing, light } from "./joinery.mjs";
import { lamp, shutter, surface } from "./shed-parts.mjs";

export const smithWarehouse = {
  12897: {
    bearing: 189,
    frontWidth: 208.93,
    groundSection: true,
    groundInset: 34,
    minW: 1.6,
    minH: 5,
    kind: "metal",
    tone: 0x9f998d,
    floors: 2,
    use: "industrial",
    paint: warehouse,
    exteriorNote:
      "The three visible loading doors turn the corner toward the two mapped shelters. Door sizes in shadow and the framing beneath the roofs are estimates. The openings leave the original walking boundary in place.",
  },
};
const rim = 0xe0dfd6,
  dark = 0x484746,
  zinc = 0x84847e,
  beam = 0x605c57;

function loading(f, p) {
  const depth = 1.08,
    top = 11.57,
    runs = [];
  let prev = -Infinity;
  for (const [x, w, side] of [
    [141.72, 12.51, 132.48],
    [167.81, 12.73, 157.92],
    [193.53, 12.67, 183.31],
  ]) {
    const a = x - w / 2,
      b = x + w / 2;
    runs.push([prev, a, 0], [a, b, depth]);
    prev = b;
    for (const j of [a, b]) {
      p.box(j, -0.66, -depth / 2, 0.23, top + 0.65, depth + 0.14, beam);
      p.box(j, -0.65, 0.04, 0.14, top + 0.76, 0.26, 0x877b69);
    }
    p.box(x, top - 0.18, -depth / 2, w, 0.23, depth + 0.13, dark);
    const q = pivot(p, 0, -depth, 0);
    shutter(f, q, x, w - 0.36, ground(f, x, -depth), top - 0.23, 0xd1d2cc, 0x6b6c68);
    surface(
      f,
      p,
      [
        [a, -depth],
        [b, -depth],
        [b, 0],
        [a, 0],
      ],
      0x827e76,
    );
    const sill = ground(f, side);
    p.box(side, sill - 0.24, 0.106, 3.98, 7.43, 0.265, rim);
    p.box(side, sill, 0.268, 3.36, 6.93, 0.144, 0x696a68);
    light(f, p, side, sill + 7.73, 3.15, 2.28, { frame: rim, sill: rim, bar: 0.19 });
    // Keep pedestrian doors solid. Only the small transoms are glazed.
    if (f.fine) {
      p.box(side + 1.36, sill + 2.84, 0.382, 0.21, 0.62, 0.12, rim);
      p.box(side, sill + 7.18, 0.21, 4, 0.44, 0.463, dark);
      p.column(b + 0.92, ground(f, b + 0.92, 1.07) - 0.18, 1.07, 0.49, 3.62, 0xb49040);
    }
  }
  runs.push([prev, Infinity, 0]);
  f.recess = arcade(f, top, runs);
  const start = 200.02;
  if (f.fine)
    for (let y = 2.75; y < top; y += 0.56) p.box((start + f.w) / 2, y, 0.051, f.w - start, 0.05, 0.12, zinc);
  p.box((start + f.w) / 2, 1.62, 0.096, f.w - start, 0.63, 0.215, rim);
}

function sideWall(f, p) {
  band(f, p, -0.56, 2.23, 0.159, 0x867f74);
  band(f, p, 1.66, 0.63, 0.21, rim);
  band(f, p, 9.17, 0.65, 0.194, rim);
  f.kind = "wood"; // Use the horizontal lap shader along the office.
  p.box(0.16, 0.18, 0.114, 0.37, f.h - 0.19, 0.34, rim);
  lamp(f, p, 35.63, 17.69);
  if (f.fine) {
    p.box(35.63, 12.81, 0.108, 0.094, 4.97, 0.136, dark);
    p.box(35.63, 12.56, 0.14, 0.49, 0.49, 0.19, dark);
    for (const x of [17.1, 31.32, 46.06]) {
      p.box(x, 7.96, 0.217, 1.07, 1.52, 0.127, rim);
      p.box(x, 8.99, 0.292, 0.857, 0.17, 0.077, 0x8d5947);
    }
    for (const x of [1.83, 2.86, 3.88]) p.box(x, 18.11, 0.09, 0.87, 1.16, 0.19, 0xc1bdb1);
    p.column(0, ground(f, 0, 1.17) - 0.28, 1.17, 0.53, 3.47, 0xb89851);
  }
  if (f.fine)
    for (const x of [5.48, 14.52, 23.56, 32.41, 41.44, 50.48])
      surface(
        f,
        p,
        [
          [x, 3.13],
          [x + 0.24, 3.13],
          [x + 0.24, 19.91],
          [x, 19.91],
        ],
        0xbcb5a0,
        0.454,
      );
}

// The mapped porch is a filled volume in the 2010 mesh. Keep the
// pitched roof and the triangles above it. Return the low wall to
// the plane of the office, leaving the open ends clear of the posts.
function shelter(f, p) {
  const d = 11.23,
    top = f.h - 0.42,
    w = f.w;
  f.recess = arcade(f, top, [[-Infinity, Infinity, d]]);
  const q = pivot(p, 0, -d, 0);
  const sub = { ...f, rise: (x, z) => f.rise?.(x, z - d) ?? 0 };
  p.box(w / 2, top - 0.12, 0.061, w + 0.35, 0.52, 0.34, zinc);
  p.box(w / 2, -0.46, -d + 0.014, w, top + 0.47, 0.109, 0x847761);
  p.box(w / 2, top, -d + 0.02, w, 14.81 - top, 0.1, dark);
  entrance(sub, q, 11.43, 4.45, 8.73, rim, 0.33);
  shutter(sub, q, 27.98, 13.26, ground(sub, 27.98), 10.37, 0x595957, dark);
  lamp(f, q, 11.43, 9.88);
  const soffit = (x, z) => [x, top - (z * 3.28) / d, z];
  p.form([soffit(0, 0), soffit(w, 0), soffit(w, -d), soffit(0, -d)], 0, 0x665e55, "plan");
  for (const x of [0.31, 19.46, w - 0.36]) {
    const base = ground(f, x, -0.41) - 0.37;
    p.box(x, base, -0.39, 0.29, top - base, 0.31, 0xb1ada0);
    p.box(x, base, -0.39, 0.42, 1.17, 0.47, dark);
    if (f.fine) {
      const edge = pivot(p, x, 0, -Math.PI / 2);
      rail(edge, -d, top + 3.07, 0, top - 0.2, 0, 0.36, 0.24, dark);
      rail(edge, -3.61, top + 0.79, -0.44, top - 2.04, 0, 0.21, 0.216, dark);
    }
  }
  for (let j = 0; j < 3; j++) {
    const a = (j * w) / 3,
      b = ((j + 1) * w) / 3;
    surface(
      f,
      p,
      [
        [a, -d],
        [b, -d],
        [b, 1.09],
        [a, 1.09],
      ],
      0x76726b,
    );
  }
}

function annex(f, p) {
  // The second porch ends short of the wall corner, where the
  // footprint steps in again. Keep the solid strip behind its edge.
  const span = 34.13,
    top = 10.82,
    depth = 3.47;
  f.recess = arcade(f, top, [
    [-Infinity, span, depth],
    [span, Infinity, 0],
  ]);
  p.box(span, 0, -depth / 2, 0.21, top, depth + 0.11, beam);
  p.box(span / 2, top - 0.15, -depth / 2, span, 0.16, depth + 0.21, beam);
  p.box(span / 2, top - 0.12, 0.17, span, 0.52, 0.51, rim);
  p.box(span / 2, top + 0.34, 0.096, span, 8.97, 0.26, 0x85827b);
  if (f.fine) for (let x = 0.67; x < span; x += 1.17) p.box(x, top + 0.36, 0.24, 0.071, 8.92, 0.131, 0x97958c);
  for (const x of [0.22, 16.76, span - 0.24]) p.box(x, -0.42, -0.18, 0.28, top + 0.46, 0.31, 0xb1b1a9);
  surface(
    f,
    p,
    [
      [0, 0],
      [0, -depth],
      [span, -depth],
      [span, 0],
    ],
    0x88837b,
  );
}

function officeWindows(f, p, xs) {
  const y = 18.12 - f.base;
  f.kind = "wood";
  for (const [x, w] of xs) {
    p.box(x, y - 0.28, 0.106, w + 0.61, 5.17, 0.25, rim);
    light(f, p, x, y, w, 4.55, { frame: rim, z: 0.364, kind: 1, bar: 0.16 });
  }
}

function warehouse(f, p) {
  const { w, h } = f;
  const length = (x) => Math.abs(w - x) < 0.1;
  if (length(11.23) && h < 12) {
    f.recess = arcade(f, h - 0.42, [[-Infinity, Infinity, null]]);
    rail(
      p,
      0,
      (facing(f, 189) ? 14.78 : h) - 0.18,
      w,
      (facing(f, 189) ? h : 14.78) - 0.18,
      0.05,
      0.42,
      0.22,
      rim,
    );
  } else if (facing(f, 189) && length(3.51)) {
    f.recess = arcade(f, 10.82, [[-Infinity, Infinity, null]]);
  } else if (facing(f, 99) && length(41.65)) shelter(f, p);
  else {
    band(f, p, h - 0.22, 0.23, 0.29, 0xdfded5);
    if (f.front) loading(f, p);
    else if (facing(f, 99)) {
      if (length(57.23)) sideWall(f, p);
      else if (length(37.27)) annex(f, p);
      else if (length(20.7)) {
        officeWindows(f, p, [
          [5.97, 3.61],
          [10.69, 3.7],
        ]);
        band(f, p, 9.17, 0.65, 0.194, rim);
        surface(
          f,
          p,
          [
            [0, 0],
            [w, 0],
            [w, 10.31],
            [7.18, 10.31],
            [7.18, 4.46],
            [0, 4.46],
          ],
          0xac9e89,
        );
      } else if (length(41.82))
        officeWindows(f, p, [
          [5.86, 3.39],
          [14.31, 3.57],
          [27.61, 3.46],
          [34.44, 3.49],
        ]);
      else if (length(12.42)) officeWindows(f, p, [[6.54, 3.56]]);
    }
  }
  return true;
}
