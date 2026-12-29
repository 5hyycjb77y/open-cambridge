// 25–29 River. The long face looks into the rental lot. Its four
// pairs of lights are between the two canopied entries. The roll-up
// doors can be seen from the opposite end of the lot, near Western.
import { ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { arc, rail } from "../district-stonework.mjs";
import { arcade } from "./arcade.mjs";
import { coversRoof } from "./flat-roof.mjs";
import { band, entrance, facing, letters, light } from "./joinery.mjs";
import { surface } from "./shed-parts.mjs";

export const riverRental = {
  4767: {
    bearing: 60.42,
    frontWidth: 58.39,
    upper: false,
    kind: "stucco",
    tone: 0xe5e0da,
    roof: 0x48494c,
    floors: 2,
    seams: true,
    paintedYard: true,
    fanTops: { 3033: 18.17 },
    paint: exterior,
    exteriorNote:
      "The October 2024 City view and three listing photos show six dark shades along the lot and two open service bays at the back. The round hood facing River is partly hidden by a tree. The service interior, colors, lettering and details facing the adjoining lot are estimates. The 2021 scan supplies the fan height.",
  },
};

const frame = 0x222426,
  canvas = 0x191c23,
  trim = 0xe6e4dd,
  aluminum = 0x9a9c99,
  chrome = 0xb9bcb9;
const bulbs = 0xf7f5dc;
const bays = [
  [17.53, 5.89, 6.79],
  [26.51, 7.85, 8.78],
  [39.15, 7.91, 8.89],
  [48.25, 5.8, 6.88],
];

// Individual box lights rather than a strip. The short conduit turns
// the corner over the left door and repeats halfway along the wall.
function lighting(f, p, x, y, arm = false) {
  if (f.dist > 245) return;
  p.box(x, y - 0.37, 0.28, 1.28, 0.74, 0.61, 0x393a3b);
  p.box(x, y - 0.22, 0.588, 1.09, 0.39, 0.11, bulbs);
  if (!arm || !f.fine) return;
  p.box(x + 0.89, y - 0.09, 0.11, 1.48, 0.12, 0.21, frame);
  p.box(x + 1.48, y - 0.06, 0.17, 0.27, 0.83, 0.36, frame);
  p.box(x + 1.48, y + 0.63, 0.64, 0.19, 0.21, 1.17, frame);
  p.box(x + 1.48, y + 0.45, 1.19, 0.72, 0.51, 0.49, frame);
  p.box(x + 1.48, y + 0.48, 1.444, 0.58, 0.31, 0.069, bulbs);
  p.box(x, y + 0.35, 0.09, 0.085, 1.94, 0.132, 0x625f5a);
}

function glazing(f, p, x, y, w, h, seed) {
  light(f, p, x, y, w, h, { frame, cols: 3, kind: 5, bar: 0.161, seed });
  if (!f.fine) return;
  // Fixed centre with darker aluminum surrounds on the sliders.
  for (const side of [-1, 1])
    p.box(x + (side * w) / 6 - 0.084, y + 0.074, 0.266, 0.042, h - 0.148, 0.068, aluminum);
  p.box(x, y - 0.124, 0.154, w + 0.37, 0.103, 0.421, 0x686965);
}

function shade(f, p, x, w, entry = false) {
  const a = x - w / 2,
    b = x + w / 2,
    tip = entry ? 3.18 : 2.82;
  const high = 10.47,
    hem = 8.43;
  p.form(
    [
      [a, high, 0.045],
      [a, hem, tip],
      [b, hem, tip],
      [b, high, 0.045],
    ],
    0,
    canvas,
    "plan",
  );
  for (const u of [a, b]) {
    p.form(
      [
        [u, high, 0.045],
        [u, hem, tip],
        [u, hem, 0.045],
      ],
      0,
      0x14151a,
      "side",
    );
    if (f.fine) p.box(u, hem - 0.08, tip / 2, 0.058, 0.078, tip, frame);
  }
  p.box(x, hem - 0.97, tip - 0.032, w, 0.99, 0.085, canvas);
  if (f.fine) {
    p.box(x, hem - 0.979, tip - 0.022, w + 0.03, 0.057, 0.101, frame);
    p.box(x, high - 0.071, 0.066, w + 0.052, 0.13, 0.181, frame);
  }
  if (!entry) return;
  p.box(a + 0.56, hem - 0.833, tip + 0.027, 1.1, 0.729, 0.061, 0x16815b);
  letters(f, p, x, hem - 0.824, tip + 0.079, w - 0.2, 0.728, "enterprise", 0xfffef4);
}

function rooftop(f, p) {
  // This small pale rectangle casts a long shadow in both aerials.
  // A second, broader housing is already present as survey fan 3033.
  const x = 23.18,
    d = -26.28,
    z = 14.765;
  if (!coversRoof(f, x, d, 2.53, 2.1, z)) return;
  p.box(x, z - 0.082, d, 2.53, 0.44, 2.1, 0x777672);
  p.box(x, z + 0.31, d, 2.22, 4.46, 1.81, 0xb6afa0);
  p.box(x, z + 4.74, d, 2.48, 0.26, 2.05, 0xe2ded2);
  p.box(x, z + 4.99, d, 0.74, 0.09, 0.81, 0x444443);
}

const paving = 0x736f69,
  paint = 0xf5efdc;

function stripe(p, a, b, x, y, w) {
  const r = w / (2 * Math.hypot(y - b, x - a)),
    u = (y - b) * r,
    v = (x - a) * r;
  p.apron(
    [
      [a - u, b + v],
      [a + u, b - v],
      [x + u, y - v],
      [x - u, y + v],
    ],
    paint,
    true,
  );
}

// Each queue runs toward River. The last two stop short of Franklin
// where the lot narrows. Keep the arrowheads off the sidewalk.
function forecourt(f, p) {
  // The two sidewalk edges miss the parking polygon by up to three
  // feet. Both aerials show continuous paving across the driveway.
  p.apron(
    [
      [-7.22, 2.81],
      [-5.66, 2.7],
      [-9.72, 54.55],
      [-11.5, 53.79],
    ],
    0xaca28e,
  );
  p.apron(
    [
      [-11.5, 53.79],
      [-9.72, 54.55],
      [69.55, 21.26],
      [74.3, 12.87],
      [70.86, 21.32],
      [-9.9, 55.53],
    ],
    0xaca28e,
  );
  p.apron(
    [
      [-7.04, 0],
      [0, 0],
      [0, 1.46],
      [-5.66, 2.7],
      [-7.22, 2.81],
    ],
    paving,
  );
  p.apron(
    [
      [0, 0],
      [f.w, 0],
      [f.w, 1.79],
      [0, 1.46],
    ],
    paving,
  );
  if (f.dist > 222) return;
  for (const [d, end] of [
    [11.82, 57.44],
    [19.71, 57.32],
    [27.35, 50.79],
    [35.52, 31.83],
  ])
    stripe(p, -3.68, d, end, d + 0.08, 0.382);
  for (const [x, d] of [
    [50.86, 7.04],
    [50.79, 15.51],
    [50.78, 23.59],
    [27.06, 31.35],
  ]) {
    p.apron(
      [
        [x, d],
        [x + 3.02, d - 1.45],
        [x + 3.02, d - 0.56],
        [x + 6.52, d - 0.56],
        [x + 6.52, d + 0.56],
        [x + 3.02, d + 0.56],
        [x + 3.02, d + 1.45],
      ],
      paint,
      true,
    );
  }
}

// The hatched path turns with the wall of the service wing. Its sides
// lean west by nearly three feet between the two ends in both flights.
function access(p) {
  const a = [-17.08, 2.35],
    b = [-9.79, 2.5],
    c = [-12.25, 20.37],
    d = [-19.54, 19.22];
  for (const [i, j] of [
    [a, b],
    [b, c],
    [c, d],
    [d, a],
  ])
    stripe(p, ...i, ...j, 0.36);
  for (const seg of [
    [-17.64, 7.63, -12.13, 2.61],
    [-18.27, 12.08, -10.31, 5.11],
    [-18.86, 16.72, -10.94, 9.76],
    [-17.18, 19.41, -11.63, 14.5],
  ])
    stripe(p, ...seg, 0.328);
  stripe(p, -1.33, 4.16, -3.23, 21.19, 0.37);
}

function rental(f, p) {
  const x = f.w / 2;
  p.box(x, 16.03, 0.894, f.w + 3.9, 0.96, 1.86, 0xc5c4bd);
  p.box(x, 16.12, 1.822, f.w + 4.04, 1.02, 0.148, trim);
  p.box(x, 17.07, 0.84, f.w + 4.06, 0.103, 2.31, aluminum);
  for (const [i, [cx, w, width]] of bays.entries()) {
    glazing(f, p, cx, 11.33, w, 3.19, 0.14 + i * 0.22);
    glazing(f, p, cx, 3.69, w, 3.2, 0.87 - i * 0.18);
    shade(f, p, cx, width);
  }
  for (const [cx, w] of [
    [9.86, 3.39],
    [54.12, 3.13],
  ]) {
    entrance(f, p, cx, w, 7.22, frame, 0.157);
    shade(f, p, cx, 4.12, true);
    if (f.fine) {
      p.box(cx, 3.09, 0.331, w - 0.35, 0.133, 0.086, chrome);
      p.box(cx, 4.69, 0.34, 1.34, 0.33, 0.055, 0xe2e0cc);
    }
  }
  lighting(f, p, 1.42, 14.18, true);
  lighting(f, p, 31.97, 14.18, true);
  lighting(f, p, 53.53, 14.18);
  forecourt(f, p);
  rooftop(f, p);
}

// A separate dark, rounded hood under the tree on River. Below the
// straight cornice the other ground-floor opening is set higher.
function river(f, p) {
  const x = 14.79;
  p.apron(
    [
      [0, 0],
      [f.w, 0],
      [f.w, 5.87],
      [0, 3.61],
    ],
    0xafa895,
  );
  band(f, p, 15.72, 0.73, 0.95, aluminum);
  entrance(f, p, x, 3.11, 7.28, frame, 0.14);
  light(f, p, 22.48, 3.69, 4.26, 4.08, { frame, cols: 2, kind: 5 });
  const points = arc(x, 7.75, 2.81, 2.29, f.fine ? 16 : 8);
  p.form(points, 2.18, canvas);
  for (let i = 1; i < points.length; i++) {
    const [u, y] = points[i - 1],
      [v, z] = points[i];
    p.form(
      [
        [u, y, 0.04],
        [u, y, 2.18],
        [v, z, 2.18],
        [v, z, 0.04],
      ],
      0,
      canvas,
      "plan",
    );
  }
  p.box(x, 7.29, 2.14, 5.64, 0.48, 0.14, canvas);
  if (f.fine) {
    p.box(x - 2.53, 4.01, 0.14, 1.22, 2.11, 0.19, aluminum);
    p.box(x - 2.53, 4.13, 0.25, 1.1, 1.91, 0.07, trim);
    p.box(20.53, 8.52, 0.147, 9.66, 0.1, 0.23, 0x696866);
  }
}

function endWall(f, p) {
  p.apron(
    [
      [0, 0],
      [f.w, 0],
      [f.w, 7.039],
      [0, 5.87],
    ],
    0xafa895,
  );
  band(f, p, 16.05, 0.99, 1.92, trim);
  glazing(f, p, 7.45, 11.29, 5.54, 3.24, 0.62);
  if (f.fine) {
    p.box(5.06, 10.72, 0.081, 9.13, 0.109, 0.145, aluminum);
    p.box(9.63, 10.49, 0.37, 0.43, 0.41, 0.8, frame);
  }
}

function serviceWall(f, p) {
  band(f, p, 16.61, 0.48, 0.53, trim);
  light(f, p, 5.9, 3.27, 2.91, 3.71, { frame, cols: 2, kind: 5 });
  const bottom = ground(f, 3.37, 0.83);
  for (const x of [3.37, 7.97]) {
    p.column(x, ground(f, x, 0.83) - 0.19, 0.83, 0.58, 3.94, 0xe1ae31);
  }
  if (f.dist > 192) return;
  p.box(2.93, bottom - 0.32, 0.67, 0.11, 6.72, 0.134, aluminum);
  p.box(2.93, bottom + 4.85, 0.75, 1.17, 1.68, 0.094, trim);
  p.box(2.93, bottom + 4.92, 0.824, 1.05, 1.52, 0.066, 0x185998);
  for (const [a, b, x, y] of [
    [0.23, 13.65, 1.77, 15.09],
    [1.77, 15.09, 3.37, 9.18],
    [3.37, 9.18, 5.31, 8.27],
  ])
    rail(p, a, b, x, y, 0.15, 0.113, 0.128, aluminum);
}

// Through the second opening the short rails of the side window are
// visible on the west wall. The side wall is slightly out of square
// with the two openings. Use its real frame for both sides of that sash.
function sideSash(f, p) {
  const x = 9.48;
  light(f, p, x, 3.54, 5.87, 4.22, { frame: aluminum, kind: 2, rows: 2 });
  const inside = pivot(p, x, -0.057, Math.PI);
  inside.box(0, 3.41, 0, 6.29, 4.49, 0.088, 0x70716b);
  inside.box(0, 3.55, 0.058, 5.94, 4.15, 0.067, 0xd9d9cb);
  inside.box(0, 5.31, 0.16, 6.02, 0.23, 0.24, 0x66655c);
  inside.box(0, 3.32, 0.29, 6.33, 0.24, 0.76, 0xbebcb3);
}

function service(f, p) {
  const depth = 19.1,
    cut = 10.27;
  // The centre post only separates the two doors. Carry the open
  // floor across the gap and leave a sightline to the side window.
  const openings = [
    [0.54, 10.59],
    [12.84, 22.73],
  ];
  f.recess = arcade(f, cut, [
    [-Infinity, 0.54, 0],
    [0.54, 10.59, depth],
    [10.59, 12.84, 0],
    [12.84, 22.73, depth],
    [22.73, Infinity, 0],
  ]);
  band(f, p, 14.36, 0.53, 0.39, trim);
  p.apron(
    [
      [-12.03, 0.41],
      [0.41, -0.36],
      [23.31, -0.36],
      [23.31, 1.07],
      [-12.03, 2.03],
    ],
    paving,
  );
  if (f.dist < 222) access(p);
  surface(
    f,
    p,
    [
      [0.36, 0.14],
      [24.45, 0.14],
      [24.14, -depth],
      [0.36, -depth],
    ],
    0x77736e,
    0.439,
  );
  p.box(0.44, -0.27, -depth / 2, 0.31, 10.59, depth, 0xa49d8d);
  p.box(12.16, cut - 0.04, -depth / 2, 24.08, 0.24, depth, 0x696558);
  p.box(12.12, -0.46, 0.17 - depth, 24.14, 10.75, 0.24, 0x56524e);
  for (const [a, b] of openings) {
    const x = (a + b) / 2,
      w = b - a;
    const y = a > 11 ? 9.36 : 9.98;
    p.box(x, y, -0.48, w, cut - y + 0.09, 1.07, 0xb2aea1);
    p.box(x, cut, 0.058, w + 0.43, 0.36, 0.39, 0xcac7bf);
    for (const j of [a, b]) {
      const center = j + (j === a ? -0.203 : 0.203);
      p.box(center, -0.41, -0.81, 0.44, cut + 0.43, 1.77, 0xada797);
      p.box(center, -0.08, 0.074, 0.51, cut + 0.17, 0.148, trim);
      if (!f.fine) continue;
      p.box(j, -0.19, -1.43, 0.126, cut + 0.21, 0.163, 0x615d58);
      p.box(j, 9.91, -9.82, 0.13, 0.17, 16.74, aluminum);
    }
    if (!f.fine) continue;
    p.box(x, y, -0.051, w - 0.09, 0.096, 0.27, 0x413f39);
    for (let h = y + 0.25; h < cut; h += 0.265) p.box(x, h, 0.062, w - 0.04, 0.029, 0.067, 0x77726a);
    for (const d of [-4.5, -12.6]) {
      p.box(x, 9.95, d, 5.02, 0.32, 0.61, 0x757369);
      p.box(x, 9.87, d, 4.77, 0.09, 0.46, bulbs);
    }
  }
  if (f.dist > 240) return;
  // A small double lamp over the left bay. Only the hanging hose,
  // tracks and nearest part of the side return are clear in the photo.
  for (const x of [4.57, 5.01]) {
    p.box(x, 12.81, 0.238, 0.32, 0.33, 0.55, frame);
    p.box(x, 12.87, 0.523, 0.29, 0.211, 0.07, trim);
  }
  if (!f.fine) return;
  p.box(4.77, 12.39, 0.052, 0.112, 1.57, 0.213, aluminum);
  const hose = [
    [7.39, 10.22],
    [7.62, 8.9],
    [8.34, 5.96],
    [8.96, 3.24],
    [8.79, 2.94],
    [8.43, 2.86],
    [8.18, 3.17],
    [8.1, 4.43],
  ];
  for (let j = 1; j < hose.length; j++) rail(p, ...hose[j - 1], ...hose[j], -3.67, 0.133, 0.132, frame);
  p.box(4.3, 4.09, -depth + 0.52, 3.31, 2.41, 0.61, 0x454444);
  p.box(4.3, 4.29, -depth + 0.841, 2.89, 2.02, 0.076, 0x232423);
}

function exterior(f, p) {
  if (f.front) rental(f, p);
  else if (facing(f, 149.85, 0.1)) river(f, p);
  else if (facing(f, 150.33, 0.1)) endWall(f, p);
  else if (facing(f, 327.9, 0.1)) serviceWall(f, p);
  else if (facing(f, 331.61, 0.1)) service(f, p);
  else if (facing(f, 240.31, 0.1)) sideSash(f, p);
  return true;
}
