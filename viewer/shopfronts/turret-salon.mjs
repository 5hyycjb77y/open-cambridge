// 1426 Cambridge. Keep the little eight-sided turret, the front
// porch and the broader residential bay on separate City wall runs.
import { pivot } from "../neighborhood-joinery.mjs";
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { arcade } from "./arcade.mjs";
import { band, facing, flight, letters, light } from "./joinery.mjs";
import { shrub, surface } from "./shed-parts.mjs";

export const turretSalon = {
  7420: {
    bearing: 0.88,
    frontWidth: 2.58,
    minW: 1.72,
    minH: 2.43,
    groundSection: true,
    kind: "wood",
    tone: 0xb3917a,
    floors: 3,
    paint: exterior,
    exteriorNote:
      "The September 2025 view shows a black awning turning around the salon, sash above the display and red garage doors. The steps follow two City stair outlines. The paired doorway depths, covered parts of the storefront, garage widths and rear openings are estimates.",
  },
};

const cream = 0xe9e6de,
  bark = 0x533a32,
  walnut = 0x382924,
  oxide = 0x8f3932,
  coping = 0xaba79a;
const canvas = 0x242327,
  piping = 0x423c3a,
  oak = 0x8e5f42;

function doubleHung(f, p, x, y, w, h, z = 0.206) {
  light(f, p, x, y, w, h, { frame: cream, rows: 2, kind: 0, z, bar: 0.115 });
  if (!f.fine) return;
  for (const side of [-1, 1]) {
    p.box(x + side * (w / 2 + 0.133), y - 0.24, z - 0.072, 0.189, h + 0.48, 0.284, bark);
    p.box(x, side < 0 ? y - 0.263 : y + h + 0.081, z - 0.05, w + 0.53, 0.185, 0.354, bark);
    p.box(x + (side * w) / 6, y + h * 0.5, z + 0.036, 0.044, h * 0.5, 0.063, cream);
  }
  p.box(x, y + h * 0.75, z + 0.048, w, 0.047, 0.058, cream);
}

// Join the bowed fabric at the bisector of each corner. The eave
// sweeps around eight flats, then turns IN at the two straight runs.
// The two inside mitres shorten the fabric as it projects out.
const wrap = [32.16, 79.28, 66.89, 32.17, 0.88, 326.49, 295.13, 258.87, 246.15, 303.62];
function awning(f, p, i, a = 0, b = f.w) {
  const tan = (u, v) => Math.tan(((((u - v + 540) % 360) - 180) * Math.PI) / 360);
  const left = i === 0 ? 0 : tan(wrap[i - 1], wrap[i]),
    right = i === wrap.length - 1 ? 0 : tan(wrap[i], wrap[i + 1]);
  const profile = [
    [11.92, 0.017],
    [11.77, 0.84],
    [11.27, 1.58],
    [10.49, 1.98],
    [9.74, 2.04],
    [9.13, 2.04],
  ];
  const edge = (k, end) => {
    const [y, d] = profile[k];
    return [end ? b + right * d : a - left * d, y, d];
  };
  for (let j = 1; j < profile.length; j++) {
    p.form([edge(j - 1, 0), edge(j - 1, 1), edge(j, 1), edge(j, 0)], 0, canvas, j < 3 ? "plan" : "wall");
  }
  const [u, y, d] = edge(5, 0);
  const w = edge(5, 1)[0] - u;
  p.box(u + w / 2, y - 0.025, d, w, 0.066, 0.083, piping);
  if (i === 0 || i === 9)
    p.form(
      [...profile.map(([y, z]) => [i === 0 ? a : b, y, z]), [i === 0 ? a : b, 9.13, 0]],
      0,
      canvas,
      "side",
    );
  if (i === 4) letters(f, p, f.w / 2, 9.31, d + 0.045, 3.59, 1.07, "SALON", cream);
}

function turn(f, p, i) {
  const half = f.w / 2;
  awning(f, p, i);
  p.box(half, -0.4, 0.023, f.w + 0.06, 3.32, 0.12, oxide);
  for (const [y, h, d, c] of [
    [2.83, 0.47, 0.24, walnut],
    [4.99, 0.17, 0.28, bark],
    [22.9, 0.31, 0.24, bark],
    [23.18, 0.73, 0.41, oak],
    [23.84, 0.25, 0.58, walnut],
    [24.05, 0.2, 0.66, bark],
  ]) {
    p.box(half, y, d * 0.45, f.w + d * 0.56, h, d, c);
  }
  light(f, p, half, 5.18, f.w - 0.16, 4.23, { frame: walnut, kind: 6, seed: 0.13, z: 0.157 });
  if (i === 2 || i === 4 || i === 6) doubleHung(f, p, half, 16.98, f.w - 0.29, 5.18);
  if (i === 4) {
    // The conical roof is already in the mesh. Only its tip is pale.
    p.column(1.08, 30.43, -4.26, 0.58, 0.58, cream);
    p.column(1.08, 30.98, -4.26, 0.26, 0.43, cream);
  }
}

// A short covered recess, with wood siding all the way back on both
// ends. The front edge of the approach runs from x=-1.0 to 7.5.
// A second flight on this lot goes to 1426-R on the opposite wall.
function porch(f, p) {
  const deck = 2.98,
    lintel = 10.97,
    depth = 1.93;
  f.recess = arcade(f, lintel, [
    [-Infinity, 0.84, 0],
    [0.84, 9.52, depth, lintel, deck - 0.21],
    [9.52, Infinity, 0],
  ]);
  p.box(5.18, lintel, -depth / 2, 8.71, 0.22, depth + 0.15, oak);
  for (const x of [0.84, 9.52]) p.box(x, deck, -depth / 2, 0.16, lintel - deck, depth + 0.12, bark);
  const inner = pivot(p, 0, -depth, 0);
  p.box(4.31, deck - 0.37, -0.53, 10.57, 0.37, 2.84, coping);
  p.box(4.31, -0.45, 0.413, 10.42, deck + 0.09, 0.826, oxide);
  for (const x of [3.13, 7.21]) door(f, inner, x, 3.07, 7.16, walnut, 0.207, deck + 0.132);
  p.box(5.17, deck, -1.45, 0.38, lintel - deck, 0.96, bark);
  p.box(5.17, 9.07, -0.781, 0.33, 0.64, 0.48, cream);
  for (const h of [9.01, 9.69]) p.box(5.17, h, -0.781, 0.44, 0.077, 0.55, walnut);
  flight(f, p, 3.24, 8.44, deck, 4.85, 5, oxide, 0.87, [-0.84, 7.32]);
  surface(
    f,
    p,
    [
      [-1.1, 4.68],
      [7.54, 4.68],
      [7.54, 6.86],
      [-1.1, 10.43],
    ],
    coping,
  );
  p.box(f.w / 2, lintel - 0.06, 0.055, f.w, 0.38, 0.49, bark);
  band(f, p, 13.04, 0.26, 0.44, walnut);
  rail(p, -0.34, 13.17, 4.88, 16.05, 0.21, 0.21, 0.43, bark);
  rail(p, 4.88, 16.05, f.w + 0.36, 13.17, 0.21, 0.21, 0.43, bark);
  letters(f, p, 5.17, 11.43, 0.157, 2.47, 0.84, "1426", cream, bark);
  // A low brick planter follows the diagonal return of the walk.
  const garden = pivot(p, 8.31, 5.12, 0.39);
  garden.box(5.3, -0.37, 0, 10.6, 1.56, 0.62, 0x924936);
  garden.box(5.3, 1.19, 0, 10.69, 0.17, 0.85, coping);
  for (const x of [0, 10.6]) {
    garden.box(x, -0.37, 0, 1.17, 2.55, 1.16, 0x884632);
    garden.box(x, 2.18, 0, 1.37, 0.16, 1.37, coping);
  }
  if (f.fine) {
    for (let i = 0; i < 4; i++) shrub(f, p, 10.06 + 2.22 * i, 2.93 - 0.79 * i, 2.25);
    for (const y of [1.44, 2.83]) garden.box(5.3, y, 0, 10.52, 0.082, 0.082, walnut);
    for (let i = 0.66; i < 10.24; i += 0.49) garden.box(i, 1.31, 0, 0.069, 1.68, 0.071, walnut);
  }
}

function sideShop(f, p) {
  for (const x of [3.31, 10.52]) doubleHung(f, p, x, 16.9, 3.21, 5.23);
  light(f, p, 4.97, 5.18, 9.33, 4.22, { frame: walnut, kind: 6, seed: 0.13, cols: 2 });
  awning(f, p, 9, 0, 11.16);
  p.box(5.83, -0.34, 0.036, 11.67, 3.14, 0.098, oxide);
  for (const x of [4.33, 8.52]) light(f, p, x, 0.68, 2.49, 1.64, { frame: cream, z: 0.231, kind: 0 });
  p.box(5.83, 2.81, 0.098, 11.67, 0.49, 0.34, walnut);
  p.box(4.98, 4.95, 0.145, 9.86, 0.21, 0.34, bark);
}

// The low side vestibule ends below the projecting upstairs light.
// Leave a break between its cornice and the head of the lower sash.
function gable(f, p) {
  rail(p, -0.15, 24.21, 10.09, 36.67, 0.24, 0.23, 0.54, walnut);
  rail(p, 10.09, 36.67, 20.24, 24.78, 0.24, 0.23, 0.54, walnut);
  doubleHung(f, p, 11.98, 27.21, 5.21, 3.13);
  p.box(11.98, 27.14, 0.265, 0.28, 3.29, 0.18, bark);
  for (const y of [5.85, 17.19]) doubleHung(f, p, 13.02, y, 3.04, 5.44);
  p.box(5.23, 16.39, 0.68, 6.39, 7.49, 1.43, 0x986949);
  doubleHung(f, p, 5.21, 16.98, 2.52, 5.34, 1.61);
  p.box(5.23, 23.76, 0.72, 6.67, 0.24, 1.76, walnut);
  p.box(4.13, -0.17, 0.771, 8.38, 11.64, 1.66, 0xaf8666);
  p.box(4.13, 11.33, 0.843, 8.77, 0.55, 1.92, bark);
  p.box(4.13, 11.85, 0.85, 8.81, 0.14, 2.08, coping);
  const x = 2.08,
    y = ground(f, x, 1.8);
  p.box(x, y - 0.08, 1.677, 3.41, 7.79, 0.23, walnut);
  p.box(x, y, 1.811, 2.97, 7.38, 0.11, oxide);
  if (f.fine) {
    p.box(x + 1.03, y + 3.49, 1.928, 0.17, 0.27, 0.18, cream);
    for (const h of [1.62, 5.25])
      for (const u of [-0.66, 0.66]) p.box(x + u, y + h - 1.39, 1.891, 1.07, 2.78, 0.11, 0x81382d);
  }
}

function garage(f, p) {
  band(f, p, 0.06, 9.75, 0.12, 0x87493a);
  band(f, p, 9.76, 0.28, 0.41, walnut);
  for (const x of [5.29, 15.46]) {
    const y = ground(f, x);
    p.box(x, y - 0.28, 0.163, 9.1, 7.88, 0.24, walnut);
    p.box(x, y - 0.16, 0.284, 8.64, 7.34, 0.149, oxide);
    if (!f.fine) continue;
    for (const off of [-3.26, -1.08, 1.08, 3.26])
      for (let j = 0; j < 4; j++) p.box(x + off, y + 0.17 + j * 1.73, 0.362, 1.96, 1.51, 0.07, 0x7b4035);
    p.box(x, 7.99, 0.14, 9.59, 0.37, 0.67, coping);
  }
}

function rear(f, p) {
  const x = 9.61,
    y = 1.92;
  p.box(x, y - 0.48, 0.985, 4.27, 0.48, 2.08, coping);
  flight(f, p, x, 4.27, y, 3.74, 2, bark, 2.02, [7.66, 11.56]);
  p.box(x, y, 0.156, 3.23, 7.32, 0.183, bark);
  p.box(x, y + 0.18, 0.275, 2.93, 6.95, 0.09, oxide);
  if (f.fine) p.box(x - 1.22, y + 3.12, 0.39, 0.13, 0.52, 0.16, coping);
  for (const u of [3.37, 15.89]) for (const h of [5.42, 15.61]) doubleHung(f, p, u, h, 2.59, 5.34);
}

function exterior(f, p) {
  const { w, h, base } = f;
  if (base) {
    if (base > 26) doubleHung(f, p, w / 2, 0.85, base > 26.2 ? 3.96 : 4.05, 2.62);
    else if (base > 16 && w > 10) doubleHung(f, p, 5.63, 0.51, 2.54, 5.33);
    return true;
  }
  if (h < 11) {
    if (facing(f, 302) && w > 20) garage(f, p);
    return true;
  }
  if (h < 14) {
    if (w > 10) porch(f, p);
    else band(f, p, 13.04, 0.26, 0.44, walnut);
    return true;
  }
  const i = wrap.findIndex((b, k) => k > 0 && k < 9 && facing(f, b, 0.08));
  if (i > 0 && w > 1.9 && w < 2.8) {
    turn(f, p, i);
    return true;
  }
  band(f, p, h - 1.1, 0.85, 0.32, oak);
  band(f, p, h - 0.31, 0.28, 0.52, walnut);
  if (facing(f, 32) && w > 7) {
    awning(f, p, 0, 1.91, w);
    doubleHung(f, p, 5.8, 16.84, 2.48, 5.26);
    light(f, p, 4.91, 5.18, 5.56, 4.21, { frame: walnut, kind: 6, seed: 0.13 });
  } else if (facing(f, 304, 0.5) && w > 15) sideShop(f, p);
  else if (facing(f, 302) && w > 20) gable(f, p);
  else if (facing(f, 212) && w > 19) rear(f, p);
  else if (facing(f, 342) || facing(f, 26) || facing(f, 70)) {
    doubleHung(f, p, w / 2, 16.47, Math.min(2.84, w - 0.43), 5.28);
    if (!facing(f, 342)) doubleHung(f, p, w / 2, 5.51, Math.min(2.84, w - 0.43), 5.18);
  } else if (facing(f, 122) && w > 12) {
    for (const x of [w * 0.26, w * 0.74]) for (const y of [5.46, 16.47]) doubleHung(f, p, x, y, 2.72, 5.18);
  }
  return true;
}
