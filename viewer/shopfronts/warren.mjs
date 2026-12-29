// The Warren Street house is the second BLDG on the pizza shop lot.
// Inventory sheet 127713 shows two front windows per storey on the
// flats, a narrow third on the diagonal, and a second bay facing south.
import { signature } from "../homes/roof-levels.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { facing, light } from "./joinery.mjs";

const wall = 0x79716a,
  trim = 0xece6d9,
  sand = 0xd4cbb5,
  iron = 0x3c3733,
  earth = 0x514947,
  wood = 0x7c4f35,
  frame = 0xe3ddd2,
  board = 0x4c4944,
  white = 0xfff7e4;
export const warren = {
  6850: {
    bearing: 280.68,
    frontWidth: 9.57,
    kind: "wood",
    tone: wall,
    roof: 0x514b4f,
    requiresTerrain: true,
    minW: 2.45,
    minH: 5,
    upper: true,
    seams: true,
    floors: 3,
    displayShape: caps,
    paint: exterior,
    address: "10 Warren St",
    exteriorNote:
      "The City places 10 and 10½ Warren Street on this building behind the shop. The small Commission print guides the angled upper windows, canopy and shadowed entries. The scan and later aerials guide the roof and two brick stacks. The door positions, finish and covered portions are estimates.",
  },
};

// The main deck and entry roof are about a foot below the seated
// City surfaces. The stair head has its own short flat and long slope.
function caps(shape, size) {
  if (signature(shape) !== 2009604966) return shape;
  const vertices = shape.vertices.slice();
  for (let i = 0; i < vertices.length; i += 3) {
    const h = vertices[i + 2] - size.base;
    if (h > 30) vertices[i + 2] = size.base + 34.57;
    else if (h > 10) vertices[i + 2] = size.base + 12.48;
  }
  for (const k of [0, 3, 6, 9]) vertices[k * 3 + 2] = size.base + 40.675;
  for (const k of [1, 8]) vertices[k * 3 + 2] = size.base + 37.16;
  return { ...shape, vertices };
}

function exterior(f, p) {
  const a = facing(f, 280.68, 0.1),
    w = f.w;
  if (f.h > 15) {
    p.box(w / 2, f.h - 0.914, 0.089, w, 0.711, 0.203, earth);
    p.box(w / 2, f.h - 0.193, 0.147, w, 0.318, 0.341, iron);
    if (f.fine) {
      p.box(w / 2, f.h - 1.143, 0.131, w, 0.236, 0.311, sand);
      p.box(w / 2, f.h + 0.057, 0.165, w, 0.159, 0.42, frame);
      for (const x of [0.099, w - 0.099])
        p.box(
          x,
          Math.max(0.16, 12.351 - f.base),
          0.073,
          0.192,
          f.h - Math.max(0.16, 12.351 - f.base) - 1.135,
          0.128,
          earth,
        );
    }
  }
  if (f.front) {
    for (const y of [14.642, 24.508]) sash(f, p, 4.847, y, 3.103, 5.744);
    canopy(f, p, true);
    stacks(f, p);
  } else if (a && f.base) {
    for (const y of [14.635, 24.407]) sash(f, p, 3.413, y, 3.125, 5.622);
  } else if (a) canopy(f, p, false);
  else if (f.base && facing(f, 231.52, 0.21)) {
    for (const y of [14.72, 24.643]) sash(f, p, 1.65, y, 2.277, 5.357);
  } else if (!f.base && facing(f, 231.43, 0.21)) {
    for (const y of [14.66, 24.575]) sash(f, p, 1.549, y, 2.223, 5.119);
  } else if (facing(f, 190.68, 0.1) && w > 17 && w < 17.3) {
    // Only the top sash peeks between the two bays in the print.
    sash(f, p, 7.18, 24.89, 2.454, 4.766);
  } else if (facing(f, 190.68, 0.1) && w < 2.79) {
    p.box(w / 2, 10.58, 0.17, w, 1.877, 0.347, trim);
    p.box(w / 2, 12.398, 0.179, w, 0.17, 0.397, iron);
  }
  return true;
}

function sash(f, p, x, bottom, w, h) {
  const y = bottom - f.base;
  light(f, p, x, y, w, h, { kind: 0, rows: 2, split: 0.482, frame: trim, sill: sand, z: 0.184, bar: 0.134 });
  if (f.fine) {
    for (const side of [-1, 1]) p.box(x + side * (w / 2 + 0.126), y - 0.064, 0.122, 0.173, h + 0.218, 0.234, trim);
    p.box(x, y + h - 0.032, 0.132, w + 0.411, 0.218, 0.276, frame);
    p.box(x, y + h + 0.142, 0.203, w + 0.565, 0.092, 0.41, white);
  }
}
// The sill points and the shape of the canopy are better supported
// than the dark panels between the posts. Leave the entrances unlabelled.
// The left wall and the setback under the right bay meet at a return.
function canopy(f, p, left) {
  const w = f.w,
    d = left ? 1.364 : 2.411;
  f.recess = arcade(f, 10.561, [[-Infinity, Infinity, d]]);
  // The sidewalk crosses the two bays at a slight angle. Carry the
  // walk under each door to the corresponding depth of the recess.
  const start = left ? -0.825 : -1.058,
    end = left ? -1.058 : -1.276;
  p.apron(
    [
      [0.024, -d - 0.026],
      [w - 0.024, -d - 0.026],
      [w - 0.024, end + 0.041],
      [0.024, start + 0.041],
    ],
    0xd1c6b4,
    true,
  );
  p.box(w / 2, 10.512, -d * 0.455, w, 0.125, d * 1.091, shade);
  p.box(w / 2, 10.548, 0.19, w, 1.789, 0.407, sand);
  p.box(w / 2, 10.614, 0.38, w, 0.287, 0.236, trim);
  p.box(w / 2, 11.009, 0.391, w, 1.287, 0.156, frame);
  p.box(w / 2, 12.223, 0.374, w, 0.207, 0.423, white);
  p.box(w / 2, 12.416, 0.364, w, 0.139, 0.522, iron);
  const post = left ? 0.306 : w - 0.319;
  p.box(post, 0.232, 0.095, 0.519, 10.354, 0.498, wall);
  p.box(post, 0.281, -d / 2, 0.348, 10.29, d + 0.025, board);
  if (!left) {
    p.box(0.027, 0.228, -1.867, 0.126, 10.379, 1.113, board);
    p.box(4.057, 0.25, 0.019, 0.492, 10.316, 0.375, earth);
  }
  const x = left ? 6.684 : 5.915;
  const foot = ground(f, x, 0.06);
  p.box(x, foot - 0.166, 0.065 - d / 2, 3.52, 0.219, d + 0.208, 0x999287);
  p.box(x, foot + 0.062, 0.141 - d, 3.064, 7.473, 0.138, left ? wood : earth);
  for (const a of [x - 1.612, x + 1.612]) p.box(a, foot + 0.038, 0.154 - d, 0.204, 7.816, 0.231, iron);
  p.box(x, foot + 7.654, 0.157 - d, 3.419, 0.19, 0.279, iron);
  p.glass(x, foot + 0.659, 0.262 - d, 2.412, 6.249, 3, left ? 0.765 : 0.442);
  p.box(x, foot + 3.284, 0.331 - d, 2.62, 0.166, 0.119, sand);
  p.box(x + 0.863, foot + 3.057, 0.393 - d, 0.123, 0.524, 0.091, trim);
  if (left) {
    light(f, p, 2.715, 5.67, 2.909, 1.908, { kind: 0, frame: iron, cols: 2, z: 0.221 - d });
    p.box(2.715, 0.215, 0.091 - d, 3.28, 5.101, 0.157, board);
    if (f.fine) {
      for (let i = 0; i < 5; i++) p.box(1.41 + i * 0.649, 0.333, 0.18 - d, 0.065, 4.925, 0.094, iron);
    }
  } else light(f, p, 1.925, 5.738, 2.535, 1.84, { kind: 0, frame: iron, cols: 2, z: 0.211 - d });
}

const shade = 0x8e8378;
function stacks(f, p) {
  if (Math.abs(f.h - 34.57) > 0.02) return;
  for (const [x, d, top, w] of [
    [7.844, 17.84, 38.48, 1.652],
    [7.149, 28.71, 38.816, 1.831],
  ]) {
    p.box(x, 34.512, -d, w, top - 34.67, 1.437, 0x825542);
    p.box(x, top - 0.204, -d, w + 0.198, 0.194, 1.634, 0xc29a7e);
    p.box(x, top - 0.026, -d, w - 0.601, 0.084, 0.809, 0x403834);
    if (f.fine) {
      for (let i = 0; i < 3; i++) p.box(x, top - 0.47 - i * 0.348, -d, w + 0.062, 0.078, 1.512, 0x96604d);
    }
  }
}
