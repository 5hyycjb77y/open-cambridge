// 228 Broadway. The 2010 solid includes two barrel canopies reaching
// the ground. A single striped slope runs over the rebuilt storefront.
// Restrict this change of silhouette to the matching illustration.
import { signature } from "../homes/roof-levels.mjs";
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { band, facing, light, letters } from "./joinery.mjs";

export const broadwayAwning = {
  16892: {
    bearing: 28.84,
    frontWidth: 50.565,
    kind: "brick",
    tone: 0x87614f,
    minH: 5,
    minW: 2.2,
    floors: 1,
    displayShape: rebuilt,
    paint: exterior,
    exteriorNote:
      "The 2010 model predates the restaurant’s 2017 reopening. The rebuilt front has a single striped awning and two large groups of windows facing the parking lot. The lower glass behind parked cars, the service entrance and the sides are estimates.",
  },
};

function rebuilt(shape) {
  if (signature(shape) !== 3664809016) return shape;
  // Vertices 103 to 121 belong to the two projecting awnings.
  // Restore the two rectangular gaps using the existing jambs at
  // the foot and spring of each arch. All roof plant stays in place.
  const index = [],
    a = shape.index;
  for (let i = 0; i < a.length; i += 3)
    if (a[i] < 103 && a[i + 1] < 103 && a[i + 2] < 103) index.push(a[i], a[i + 1], a[i + 2]);
  index.push(94, 98, 100, 94, 100, 101, 99, 96, 97, 99, 97, 102);
  return { ...shape, vertices: shape.vertices.subarray(0, 103 * 3), index: new Uint32Array(index) };
}

const dark = 0x2a2625,
  ash = 0x534a44,
  tan = 0xb2937d,
  stone = 0xdfd1c0,
  milk = 0xfff5e2,
  aluminum = 0xa39e96;
const berry = 0x9d262a,
  walnut = 0x62493e;

function striped(f, p) {
  const start = 0.76,
    span = f.w - 1.47;
  // The laser transects fall from around 12 ft to 9.6 ft in a run
  // of 3.4 ft. Butt the individual stripes at their shared edges.
  const stripes = f.dist > 310 ? 1 : f.mobile && !f.fine ? 70 : 130;
  for (let i = 0; i < stripes; i++) {
    const a = start + (i * span) / stripes,
      b = start + ((i + 1) * span) / stripes;
    p.form(
      [
        [a, 12.19, 0.07],
        [b, 12.19, 0.07],
        [b, 9.55, 3.47],
        [a, 9.55, 3.47],
      ],
      0,
      i % 2 ? milk : tan,
      "plan",
    );
  }
  p.box(start + span / 2, 9.44, 3.43, span, 0.12, 0.134, stone);
  for (const x of [start, start + span]) {
    p.form(
      [
        [x, 12.19, 0.07],
        [x, 9.55, 3.47],
        [x, 9.55, 0.07],
      ],
      0,
      tan,
      "side",
    );
  }
  if (f.fine)
    for (const x of [1.29, 7.95, 14.67, 19.63, 26.12, 32.85, 39.22, 44.51, 49.24]) {
      p.box(x, 9.34, 1.77, 0.099, 0.17, 3.36, ash);
      p.box(x, 9.52, 0.192, 0.116, 2.49, 0.168, ash);
    }
}

function front(f, p) {
  f.tone = stone;
  p.box(f.w / 2, 11.03, 0.065, f.w, 5.21, 0.21, walnut);
  band(f, p, 16.14, 0.31, 0.353, dark);
  // Large opening on the left. The other opening has two vertical
  // lights on either side of the entrance and a continuous transom.
  function glazing(x, w, n, h = 8.71) {
    light(f, p, x, 0.84, w, h, { frame: dark, kind: 6, bar: 0.183, z: 0.232, cols: n, seed: 0.16 });
    p.box(x, 0.62, 0.132, w + 0.26, 0.217, 0.406, ash);
  }
  glazing(7.97, 12.53, 4);
  glazing(23.15, 6, 2, 7.01);
  glazing(35.82, 6.06, 2, 7.01);
  const x = 29.47;
  door(f, p, x, 6.31, 7.36, dark, 0.203, ground(f, x));
  for (const [u, w, n] of [
    [23.15, 6, 2],
    [x, 6.24, 1],
    [35.82, 6.06, 2],
  ])
    light(f, p, u, 8.097, w, 1.45, { z: 0.249, kind: 2, frame: dark, cols: n, bar: 0.18 });
  p.box(x, 7.826, 0.245, 18.95, 0.244, 0.283, dark);
  letters(f, p, x, 8.23, 0.427, 1.48, 0.79, "228", milk);
  if (f.fine) {
    for (const u of [34.28, 37.33]) {
      for (let i = 0; i < 7; i++) p.box(u + (i - 3) * 0.247, 5.96, 0.32, 0.079, 1.9, 0.113, dark);
      p.box(u, 3.89, 0.351, 1.92, 2.17, 0.08, stone);
      p.box(u, 4.61, 0.41, 0.61, 0.68, 0.062, berry, Math.PI / 4);
    }
    for (const u of [1.48, 36.91, 41.02]) p.box(u, 12.58, 0.285, 0.319, 0.23, 0.497, dark);
    for (const u of [16.96, 45.56]) {
      p.box(u, 5.99, 0.151, 1.05, 1.57, 0.104, milk);
      p.box(u, 6.77, 0.225, 1.015, 0.535, 0.064, berry);
    }
  }
  striped(f, p);
  p.box(24.31, 12.96, 0.186, 24.34, 2.11, 0.292, dark);
  p.box(13.11, 12.94, 0.347, 1.75, 2.056, 0.118, berry);
  if (f.dist < (f.mobile ? 164 : 254)) {
    p.sign(13.11, 13.22, 0.449, 1.51, 1.52, "ML", null, milk, 0, false, 0);
    p.sign(25.22, 12.05, 0.409, 23.71, 3.94, "MuLan Restaurant", null, milk, 0, false, 0);
  }
  // The mapped pavement stops at the former projections. Close just
  // this strip to the new wall. The 2023 flight shows two perpendicular
  // sets of bay dividers, with a clear path in front of the doors.
  p.apron(
    [
      [0, 0],
      [f.w, 0],
      [f.w, 1.87],
      [0, 3.06],
    ],
    0x85827e,
  );
  for (const x of [31.41, 40.57])
    p.apron(
      [
        [x, 4.24],
        [x + 0.29, 4.24],
        [x + 0.29, 18.23],
        [x, 18.23],
      ],
      0xe3e0d8,
      true,
    );
  for (const z of [8.92, 17.84, 26.69])
    p.apron(
      [
        [0.16, z],
        [16.87, z],
        [16.87, z + 0.28],
        [0.16, z + 0.28],
      ],
      0xd9d7cd,
      true,
    );
}

function exterior(f, p) {
  if (f.base) {
    f.kind = "metal";
    f.tone = aluminum;
    band(f, p, f.h - 0.39, 0.44, 0.29, ash);
    return true;
  }
  if (f.front && Math.abs(f.w - 50.565) < 0.02 && facing(f, 28.84)) {
    front(f, p);
    return true;
  }
  band(f, p, f.h - 0.32, 0.33, 0.33, dark);
  if (facing(f, 298.84) && f.w > 54) {
    // The estimate follows the exposed side along Clark. Keep the
    // neighboring parcel side entirely blank.
    for (const x of [8.8, 18.8, 28.8, 38.8]) {
      light(f, p, x, 4.3, 6.42, 5.34, { kind: 2, bar: 0.18, cols: 2, frame: ash, rows: 2, split: 0.77 });
      p.box(x, 4.06, 0.175, 6.9, 0.22, 0.51, stone);
    }
    p.box(49.24, 0.07, 0.072, 0.362, f.h - 0.33, 0.39, aluminum);
  } else if (facing(f, 208.84) && f.w > 40) {
    const x = 30.21;
    p.box(x, ground(f, x), 0.124, 3.64, 7.27, 0.327, ash);
    p.box(x + 1.14, 3.31, 0.328, 0.114, 0.77, 0.159, aluminum);
    p.box(x, 7.89, 0.382, 4.12, 0.22, 1.09, aluminum);
    for (const u of [11.5, 17.23]) {
      p.box(u, 6.96, 0.107, 3.62, 2.82, 0.351, dark);
      for (let i = 0; i < 8; i++) p.box(u, 7.1 + i * 0.339, 0.288, 3.5, 0.139, 0.148, aluminum);
    }
  }
  return true;
}
