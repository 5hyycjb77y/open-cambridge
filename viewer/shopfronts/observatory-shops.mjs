// Observatory Hill. One brick corner, three City address points on 209-23.
// Keep the other building on lot 230-71 entirely outside this drawing.
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { pivot, planter } from "../neighborhood-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { band, facing, letters, light } from "./joinery.mjs";
import { coversRoof, roofBox } from "./flat-roof.mjs";

export const observatoryShops = {
  16803: {
    address: "163 Huron Ave",
    bearing: 133.59,
    frontWidth: 52.81,
    seams: true,
    kind: "brick",
    tone: 0x8e4c39,
    roof: 0x656364,
    floors: 1,
    paint: exterior,
    exteriorNote:
      "Photos in the 171 Huron zoning file show Armando’s exposed sign, the bricked-in panel and Hi-Rise’s tall windows. The older City view shows the diagonal entrance under the cleaners’ canopy. Aerial views and 2021 laser points help locate the canopy and roof equipment. Recess depths, finishes, furniture and details behind the tree are estimates.",
  },
};
const black = 0x241f20,
  wood = 0x443737,
  bronze = 0x382c2b,
  dark = 0x1c1c20,
  iron = 0x323137,
  stone = 0xcac7b7,
  granite = 0x968c80,
  ochre = 0xbf854e,
  terra = 0xac6d46,
  pale = 0xe2d2ac,
  blue = 0x19395c;

// Each street has its own pavement level and door plane. The taller
// transoms on Huron stand back with the door, those on Concord stay flush.
function recess(f, p, a, b, deep, head, x, width, h, tone) {
  const span = b - a;
  const mid = (a + b) / 2;
  f.recess = arcade(f, head, [
    [-Infinity, a, 0],
    [a, b, deep],
    [b, Infinity, 0],
  ]);
  const y = ground(f, x, -deep + 0.29);
  p.box(mid, y - 0.44, -deep * 0.48, span + 0.16, 0.47, deep + 0.78, granite);
  p.box(mid, head - 0.107, -deep * 0.47, span + 0.23, 0.23, deep + 0.66, bronze);
  for (const j of [a, b]) {
    p.box(j, y - 0.15, -deep * 0.49, 0.166, head - y + 0.178, deep + 0.3, tone);
    p.box(j, y - 0.151, 0.156, 0.239, head - y + 0.216, 0.196, tone);
  }
  const q = pivot(p, 0, -deep, 0);
  q.box(mid, y, 0.058, span, head - y, 0.18, tone);
  door(f, q, x, width, h, tone, 0.271, y);
  return q;
}

// The relief on Huron repeats in the diagonal. Each light panel has
// a small diamond and a square tile above it. None of these is glass.
function pier(f, p, x, w, y) {
  p.box(x, 0.17, 0.077, w + 1.05, 18.886, 0.219, 0x824738);
  p.box(x, y, 0.214, w, 11.849 - y, 0.178, stone);
  p.box(x, 12.031, 0.219, w + 0.071, w + 0.071, 0.262, pale);
  p.box(x, 14.136, 0.251, w + 0.387, 1.788, 0.261, ochre);
  if (!f.fine) return;
  const diamond = (a, b, r, z, c) =>
    p.form(
      [
        [a - r, b],
        [a, b - r],
        [a + r, b],
        [a, b + r],
      ],
      z,
      c,
    );
  diamond(x, 12.031 + (w + 0.071) / 2, w * 0.48, 0.365, terra);
  diamond(x, 15.01, w * 0.601, 0.391, terra);
  diamond(x, 15.01, w * 0.358, 0.402, pale);
  for (const dir of [-1, 1]) {
    p.box(x + dir * (w / 2 + 0.174), 13.584, 0.233, 0.111, 3.045, 0.206, terra);
    for (const bottom of [11.788, 13.496, 16.274, 18.125])
      p.box(x + dir * (w / 2 + 0.401), bottom, 0.231, 0.338, 0.313, 0.158, pale);
  }
}
function course(f, p) {
  band(f, p, 18.921, 0.33, 0.43, granite);
  band(f, p, 17.867, 0.251, 0.202, terra);
  band(f, p, 13.268, 0.478, 0.245, bronze);
  if (!f.fine) return;
  for (const y of [13.024, 13.762, 16.714, 17.594]) band(f, p, y, 0.125, 0.303, ochre);
  for (let x = 0.372; x < f.w - 0.118; x += 0.579) p.box(x, 17.014, 0.121, 0.429, 0.542, 0.193, 0x9b5c40);
}

function huron(f, p) {
  course(f, p);
  for (const x of [17.846, 24.614, 37.796, 51.275]) pier(f, p, x, 1.033, 1.827);
  // The former small opening to the right of Armando's was filled
  // with brick by the time of the 171 Huron filing. Keep its seam.
  p.box(21.161, 0.183, 0.058, 3.751, 13.021, 0.142, 0x8c4d3d);
  p.box(21.161, 0.146, 0.179, 3.795, 0.362, 0.261, granite);
  if (f.fine)
    for (let i = 0; i < 44; i++) {
      const y = 0.628 + i * 0.281;
      p.box(21.161, y, 0.136, 3.734, 0.028, 0.041, 0xaa7e69);
      for (let x = 19.59 + (i % 2) * 0.443; x < 22.9; x += 0.886)
        p.box(x, y, 0.139, 0.031, 0.284, 0.036, 0xaa7e69);
    }
  p.box(31.247, 0.024, 0.116, 10.871, 1.066, 0.307, granite);
  p.box(31.276, 12.695, 0.081, 10.147, 0.182, 0.365, bronze);
  // At 163 the narrow door sits behind a timber return to the
  // left of the three lower panes and three high, divided lights.
  const q = recess(f, p, 0.641, 5.126, 3.093, 14.071, 2.941, 3.151, 7.843, wood);
  light(f, q, 2.882, 10.071, 3.607, 1.962, { kind: 4, frame: wood, z: 0.25, cols: 2 });
  p.box(10.968, 0.067, 0.1, 10.927, 1.237, 0.328, granite);
  p.box(10.968, 1.233, 0.121, 10.927, 12.627, 0.369, wood);
  light(f, p, 10.913, 3.798, 8.821, 4.618, {
    kind: 6,
    cols: 3,
    frame: black,
    z: 0.414,
    bar: 0.16,
    seed: 0.601,
  });
  light(f, p, 10.913, 9.357, 8.821, 2.963, { kind: 4, cols: 3, frame: bronze, z: 0.41, bar: 0.247 });
  for (const y of [3.559, 8.506, 8.989, 12.378, 13.528]) p.box(10.968, y, 0.334, 10.827, 0.234, 0.283, black);
  p.box(5.681, 0.297, 0.314, 1.178, 13.322, 0.482, wood);
  p.box(16.085, 1.138, 0.314, 0.741, 12.48, 0.482, wood);
  if (f.fine) {
    for (let j = 0; j < 3; j++) {
      for (const dx of [-0.56, 0.56]) p.box(7.973 + j * 2.94 + dx, 9.357, 0.448, 0.058, 2.96, 0.058, bronze);
      for (const y of [10.036, 11.61]) p.box(7.973 + j * 2.94, y, 0.453, 2.798, 0.055, 0.081, bronze);
    }
    // A printed sheet fills the lower part of the first pane.
    p.box(7.742, 4.013, 0.442, 1.927, 3.003, 0.036, 0xe2dcca);
    p.box(7.748, 6.698, 0.47, 1.348, 0.101, 0.035, 0x4e4741);
    for (const x of [7.307, 8.185])
      for (let i = 0; i < 10; i++)
        p.box(x, 4.277 + 0.216 * i, 0.469, i % 4 === 3 ? 0.529 : 0.69, 0.041, 0.032, 0x817266);
    planter(p, 5.943, ground(f, 5.943, 1.368) - 0.086, 1.368, 1.313, 0xb16f52);
  }
  p.box(11.4, 14.228, 0.617, 6.841, 2.755, 1.296, 0xb5793e);
  p.box(11.4, 14.356, 1.288, 6.674, 2.498, 0.13, 0xf3d792);
  letters(f, p, 11.4, 15.612, 1.369, 5.766, 1.121, "Armando’s", 0x4f432b);
  letters(f, p, 11.4, 14.398, 1.369, 6.303, 1.228, "PIZZA & SUBS", 0xac3421);
  // The black frame at the other end carries a separate display
  // around the corner from the cleaners' entrance.
  p.box(44.775, 0.051, 0.106, 10.617, 1.055, 0.34, granite);
  p.box(44.775, 1.082, 0.124, 10.617, 12.206, 0.313, dark);
  light(f, p, 44.775, 2.739, 9.526, 5.624, { kind: 4, cols: 3, bar: 0.183, frame: iron, z: 0.34 });
  light(f, p, 44.775, 9.151, 9.526, 3.187, { kind: 4, cols: 3, bar: 0.23, frame: iron, z: 0.342 });
  for (const y of [2.536, 8.618, 12.542]) p.box(44.775, y, 0.303, 10.514, 0.225, 0.313, iron);
  p.apron(
    [
      [0.19, -0.06],
      [f.w, -0.06],
      [f.w, 1.284],
      [0.19, 1.934],
    ],
    0xc7beba,
  );
}

// The 2021 section across the shade runs from about 14.4 ft at
// the wall through 13.1 ft at 2.5 ft out, to an 8.4 ft hem.
function cleaners(f, p) {
  course(f, p);
  for (const x of [1.158, 15.501]) pier(f, p, x, 0.923, 1.749);
  p.apron(
    [
      [0.083, -0.116],
      [f.w - 0.112, -0.116],
      [f.w - 0.112, 0.941],
      [13.181, 0.941],
      [13.181, 4.346],
      [1.991, 4.346],
      [1.991, 0.942],
      [0.083, 0.942],
    ],
    0xbfb9af,
  );
  const q = recess(f, p, 6.028, 14.31, 1.893, 12.363, 10.954, 3.963, 7.604, iron);
  light(f, q, 10.244, 8.448, 7.541, 2.792, { kind: 4, frame: dark, cols: 2, z: 0.23 });
  for (const [x, w] of [
    [7.532, 2.322],
    [13.605, 0.887],
  ])
    light(f, q, x, 1.526, w, 6.281, { kind: 4, frame: dark, z: 0.257 });
  p.box(4.053, 0.078, 0.121, 3.599, 12.645, 0.325, iron);
  light(f, p, 4.057, 2.354, 2.966, 6.152, { kind: 4, frame: dark, z: 0.323 });
  const a = 2.069,
    b = 13.821;
  const contour = [
    [0.139, 14.321],
    [1.473, 13.754],
    [2.564, 13.117],
    [3.412, 12.291],
    [4.108, 11.179],
    [4.421, 9.698],
  ];
  for (let i = 1; i < contour.length; i++) {
    const [d, y] = contour[i - 1],
      [v, z] = contour[i];
    const col = i === 1 ? 0x294b6b : blue;
    p.form(
      [
        [a, y, d],
        [a, z, v],
        [b, z, v],
        [b, y, d],
      ],
      0,
      col,
      i > 3 ? "wall" : "plan",
    );
    for (const x of [a, b])
      p.form(
        [
          [x, 9.698, 0],
          [x, y, d],
          [x, z, v],
        ],
        0,
        blue,
        "side",
      );
  }
  p.box((a + b) * 0.5, 8.468, 4.364, b - a, 1.249, 0.143, blue);
  p.box((a + b) * 0.5, 8.414, 4.41, b - a, 0.087, 0.122, 0x9da5a7);
  letters(f, p, 7.948, 8.757, 4.461, 10.741, 0.694, "IMPERIAL CLEANERS", 0xe5e1d6);
  if (f.fine)
    for (const x of [a + 0.075, b - 0.075]) {
      p.box(x, 9.572, 2.158, 0.119, 0.119, 4.437, iron);
      p.box(x, 9.584, 0.312, 0.139, 4.288, 0.113, iron);
    }
}

// Slatted benches flank the clear approach to the bakery. Keep
// seasonal tables and barriers out of the street and traffic path.
function bench(f, p, x) {
  const y = ground(f, x, 1.687);
  const teak = 0x95603b,
    oak = 0xab7246;
  p.box(x, y + 1.398, 1.623, 5.824, 0.17, 1.582, teak);
  for (const end of [x - 2.729, x + 2.729]) {
    p.box(end, y - 0.177, 2.301, 0.147, 2.357, 0.152, teak);
    p.box(end, y - 0.177, 0.918, 0.173, 3.45, 0.166, teak);
    p.box(end, y + 2.148, 1.672, 0.276, 0.123, 1.846, oak);
  }
  p.box(x, y + 3.164, 0.917, 5.814, 0.184, 0.22, teak);
  if (f.fine) for (let i = -10; i <= 10; i++) p.box(x + i * 0.251, y + 1.56, 0.931, 0.143, 1.652, 0.118, oak);
  else p.box(x, y + 1.56, 0.931, 5.364, 1.652, 0.136, oak);
}
function bakery(f, p) {
  const head = 14.539;
  band(f, p, 18.932, 0.318, 0.402, granite);
  for (const x of [1.651, 14.297, 42.338, 70.141]) {
    p.box(x, -0.821, 0.057, 2.731, 17.258, 0.202, 0x834839);
    p.box(x, 1.876, 0.192, 0.919, 12.333, 0.22, stone);
    for (const side of [-1, 1]) {
      p.box(x + side * 0.812, 14.512, 0.167, 0.457, 0.446, 0.166, stone);
      p.box(x + side * 0.812, 18.526, 0.167, 0.457, 0.473, 0.166, stone);
    }
    p.column(x, 16.341, 1.424, 1.094, 0.361, iron);
    p.column(x, 16.254, 1.424, 1.122, 0.115, 0xf4d8a4);
    p.box(x, 16.916, 0.79, 0.106, 0.109, 1.672, iron);
    p.column(x, 16.609, 1.424, 0.124, 0.401, iron);
    if (f.fine) p.box(x, 16.697, 0.21, 0.415, 0.638, 0.131, bronze);
  }
  const j = 35.229,
    k = 40.838;
  const q = recess(f, p, j, k, 3.549, 9.998, 38.045, 3.584, 7.85, black);
  light(f, q, 38.051, 8.342, 4.979, 1.168, { kind: 4, z: 0.271, frame: iron });
  // Brick returns and oak soffit inside the inset, visible in the
  // bakery's own oblique view. Keep the transom on the street plane.
  for (const [x, side] of [
    [j, 1],
    [k, -1],
  ]) {
    p.box(x + side * 0.106, -0.277, -1.624, 0.139, 10.133, 3.465, 0x874436);
    if (f.fine)
      for (let t = 0; t < 37; t++)
        p.box(x + side * 0.181, 0.004 + t * 0.269, -1.647, 0.023, 0.025, 3.383, 0xad8066);
  }
  p.box(38.03, 9.822, -1.592, 5.421, 0.097, 3.54, 0xb1733d);
  // The road drops toward the right. The high course stays level.
  for (const [a, b, n, sill, seed] of [
    [3.254, 12.745, 1, 1.239, 0.592],
    [15.874, 35.229, 2, 1.048, 0.574],
    [43.915, 68.522, 3, 0.902, 0.71],
  ]) {
    const mid = (a + b) / 2,
      w = b - a;
    p.box(mid, -0.932, 0.106, w, sill + 0.917, 0.298, black);
    p.box(mid, sill - 0.097, 0.173, w, 10.268 - sill, 0.254, black);
    light(f, p, mid, sill, w - 0.749, 9.876 - sill, {
      kind: 6,
      cols: n,
      frame: dark,
      z: 0.355,
      bar: 0.513,
      seed,
    });
    for (const x of [a + 0.147, b - 0.147]) p.box(x, sill, 0.331, 0.351, 10.029 - sill, 0.304, iron);
  }
  for (const [a, b, n] of [
    [3.254, 12.745, 1],
    [15.874, 35.229, 2],
    [j, k, 1],
    [43.915, 68.522, 3],
  ]) {
    const mid = (a + b) / 2,
      w = b - a;
    p.box(mid, 9.889, 0.171, w, head - 9.889, 0.312, dark);
    light(f, p, mid, 10.639, w - 0.781, 3.282, { kind: 4, cols: n, frame: dark, z: 0.362, bar: 0.514 });
    if (f.fine)
      for (let i = 0; i < n; i++) p.box(a + ((i + 0.5) * w) / n, 10.636, 0.403, 0.075, 3.291, 0.085, iron);
    p.box(mid, 9.901, 0.282, w, 0.567, 0.349, iron);
    p.box(mid, head - 0.316, 0.3, w, 0.366, 0.355, iron);
  }
  letters(f, p, 30.132, 5.075, 0.413, 3.89, 0.928, "Hi-Rise", 0xf2ecdf);
  letters(f, p, 48.143, 4.947, 0.414, 3.72, 0.909, "Hi-Rise", 0xf2ecdf);
  if (f.dist > 187) return;
  bench(f, p, 24.611);
  bench(f, p, 48.067);
  const y = ground(f, 31.695, 1.522);
  p.box(31.695, y - 0.13, 1.567, 5.112, 1.986, 1.662, granite);
  p.box(31.695, y + 1.672, 1.567, 5.199, 0.293, 1.736, stone);
  p.box(31.695, y + 1.912, 1.567, 4.961, 0.092, 1.505, black);
  for (const [i, x] of [30.106, 31.731, 33.259].entries()) {
    const n = f.fine ? 8 : 5,
      base = y + 1.987,
      height = 2.533 + i * 0.176;
    const leaf = (j, r, h) => {
      const a = (j * Math.PI * 2) / n + i,
        radius = r * (1 + 0.114 * Math.sin(a * 3));
      return [x + radius * Math.cos(a) + h * 0.083, base + h * height, 1.563 + radius * Math.sin(a)];
    };
    for (let j = 0; j < n; j++) {
      const plane = Math.abs(Math.sin(((j + 0.5) * Math.PI * 2) / n + i)) > 0.65 ? "wall" : "side";
      const a = leaf(j, 0.671, 0.351),
        b = leaf(j + 1, 0.671, 0.351);
      p.form([leaf(j, 0.438, 0), leaf(j + 1, 0.438, 0), b, a], 0, 0x394a24, plane);
      p.form([a, b, leaf(j, 0, 1)], 0, j % 2 ? 0x597331 : 0x536527, plane);
    }
  }
}

// Use relative rises above the 2021 roof. The original City roof is
// level, about two feet higher near the front and three at the rear.
// Do not translate the existing survey pieces or the tall rear solid.
function rooftop(f, p) {
  if (!f.roof || f.dist > 264) return;
  // Two pale squares turned slightly toward Concord. Check the full
  // enclosing span including the projecting cap on each side.
  for (const [x, d] of [
    [20.491, -13.689],
    [28.308, -15.156],
  ]) {
    if (!coversRoof(f, x, d, 6.749, 6.749)) continue;
    const q = pivot(p, x, d, 0.218);
    q.box(0, f.h - 0.057, 0, 5.114, 2.157, 5.252, 0x98928a);
    q.box(0, f.h + 2.069, 0, 5.334, 0.277, 5.442, 0xd6d3ca);
    if (f.fine) q.box(0, f.h + 2.321, 0, 5.092, 0.078, 5.153, 0xe6e1d9);
  }
  for (const item of [
    [13.315, -21.377, 2.023, 2.042, 2.158],
    [20.419, -21.248, 2.559, 1.717, 1.947],
  ])
    roofBox(f, p, ...item);
  const x = 22.277,
    d = -43.176;
  if (coversRoof(f, x, d, 4.865, 8.718)) {
    roofBox(f, p, x, d, 4.626, 8.386, 5.657);
    p.column(x + 0.651, f.h + 5.653, d - 1.883, 1.827, 0.168, iron);
    if (f.fine) p.column(x + 0.651, f.h + 5.812, d - 1.883, 1.113, 0.075, granite);
  }
  if (coversRoof(f, 34.856, -22.536, 3.927, 2.279)) {
    p.box(34.856, f.h - 0.069, -22.536, 3.668, 3.784, 2.018, 0x90523c);
    p.box(34.856, f.h + 3.656, -22.536, 3.893, 0.244, 2.268, granite);
    for (const x of [34.212, 35.495]) p.column(x, f.h + 3.887, -22.536, 1.027, 0.259, bronze);
  }
}
function exterior(f, p) {
  if (f.base) return true;
  if (f.front) {
    rooftop(f, p);
    huron(f, p);
  } else if (facing(f, 83.64, 0.046)) cleaners(f, p);
  else if (facing(f, 31.7, 0.046)) bakery(f, p);
  return true;
}
