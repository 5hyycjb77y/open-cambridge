// Painted surfaces in the schoolyard. Coordinates in the gym's eastern
// wall frame. The City path and fence inventory remains underneath.
import { arc, disk, rail } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { climbingNet } from "./fletcher-yard.mjs";

const line = 0xe6e6ce,
  court = 0x586f67,
  mat = 0x708167,
  clay = 0xba7951,
  asphalt = 0x657478,
  brick = 0xad5932,
  gold = 0xd9a132,
  slate = 0x46525d,
  steel = 0xa9acac;
const tau = Math.PI * 2;
const box = (x, z, w, d) => [
  [x - w, z - d],
  [x + w, z - d],
  [x + w, z + d],
  [x - w, z + d],
];
function stripe(p, x, z, w, d) {
  p.apron(box(x, z, w / 2, d / 2), line, true);
}
function paint(p, x, z, w, d) {
  for (const s of [-1, 1]) {
    stripe(p, x + (s * w) / 2, z, 0.23, d);
    stripe(p, x, z + (s * d) / 2, w, 0.23);
  }
}

function hoop(f, p, turn) {
  const q = pivot(p, 139.95, -11.97, turn);
  const [x, z] = q.point(0, -39.44),
    lift = (f.rise?.(x, z) ?? 0) + 0.38;
  q.box(0, lift - 0.33, -39.44, 0.43, 12.74, 0.52, slate);
  q.box(0, lift + 11.6, -37.14, 0.47, 0.38, 4.98, slate);
  q.box(0, lift + 9.1, -34.82, 5.96, 3.72, 0.23, line);
  q.box(0, lift + 9.99, -34.62, 2.18, 1.73, 0.21, slate);
  q.box(0, lift + 10.16, -34.44, 1.77, 1.38, 0.21, line);
  const rim = pivot(q, 0, -33.61, 0);
  for (let i = 0; i < 12; i++) {
    const a = pivot(rim, 0, 0, (tau * i) / 12);
    a.box(0, lift + 9.95, 0.753, 0.44, 0.124, 0.115, brick);
    if (f.fine) a.box(0, lift + 8.77, 0.668, 0.062, 1.18, 0.066, line);
  }
}
function basketball(f, p) {
  const tilt = -0.357,
    q = pivot(p, 139.95, -11.97, tilt);
  q.apron(box(0, 0, 25.5, 38.61), court);
  paint(q, 0, 0, 48.34, 74.5);
  stripe(q, 0, 0, 48.34, 0.26);
  const ring = (p, x, z, r, a, b) =>
    p.apron([...arc(x, z, r + 0.15, r + 0.15, 24, a, b), ...arc(x, z, r - 0.15, r - 0.15, 24, b, a)], line, true);
  ring(q, 0, 0, 5.79, 0, tau);
  for (const turn of [tilt, tilt + Math.PI]) {
    const end = pivot(p, 139.95, -11.97, turn);
    end.apron(box(0, -27.61, 5.88, 9.51), asphalt, true);
    for (const t of [-1, 1]) stripe(end, t * 6.04, -27.61, 0.27, 19.17);
    stripe(end, 0, -17.99, 12.15, 0.24);
    ring(end, 0, -17.99, 6.04, 0, Math.PI);
    ring(end, 0, -34.6, 19.4, 0, Math.PI);
    hoop(f, p, turn);
  }
}

function slide(f, p) {
  const x = -106,
    z = 48,
    y = (f.rise?.(x, z) ?? 0) + 0.43;
  const q = pivot({ ...p, form: p.object ?? p.form }, x, z, 0, y);
  for (const a of [-3.62, 3.62]) {
    for (const b of [-3.22, 3.22]) q.column(a, -0.29, b, 0.31, 15.51, slate);
    rail(q, a, 14.97, 0, 18.48, -3.23, 0.39, 0.29, slate);
  }
  q.box(0, 9.24, 0, 7.86, 0.51, 6.97, slate);
  q.box(0, 9.64, -3.17, 7.31, 5.28, 0.28, gold);
  q.box(0, 9.59, 3.18, 7.37, 5.39, 0.29, slate);
  // A sequence of elliptical rings gives the covered slide depth
  // from the side as well as an open end on the playground.
  const ring = (d, h, r, offset) => arc(offset, h, r, r, 12, 0, tau).map(([u, v]) => [u, v, d]);
  const sections = [
    [3.2, 11.43, 1.69, 0],
    [6.51, 10.34, 1.69, 0.44],
    [10.7, 8.16, 1.75, 1.48],
    [16.9, 5.46, 1.72, 0.76],
    [22.1, 2.62, 1.69, -0.35],
    [25.8, 1.98, 1.74, -0.35],
  ];
  for (let i = 0; i < sections.length - 1; i++) {
    const a = ring(...sections[i]),
      b = ring(...sections[i + 1]);
    for (let j = 0; j < 12; j++)
      q.form([a[j], a[j + 1], b[j + 1], b[j]], 0, [gold, gold, steel, slate, gold][i], "plan");
  }
  disk(q, -0.35, 1.98, 25.81, 1.74, gold, 12);
  disk(q, -0.35, 1.98, 25.86, 1.48, brick, 12);
  disk(q, -0.35, 2.18, 25.92, 1.12, 0x673a28, 12);
  for (const d of [8.9, 18.37]) {
    const h = d < 10 ? 9.11 : 4.93,
      offset = d < 10 ? 1.05 : 0.48;
    for (const u of [-2.17, 2.17]) q.column(u + offset, -0.68, d, 0.18, h + 2.92, steel);
    q.box(offset, h + 1.93, d, 4.68, 0.26, 0.26, steel);
  }
}
export function grounds(f, p) {
  if (f.dist > 308) return;
  f.trimGrade = f.rise?.(0, 0) ?? 0;
  p.apron(
    [
      [-112.1, -8.81],
      [-80.66, -8.84],
      [-80.32, -4.29],
      [-11.51, -4.69],
      [0, 0],
      [102.42, 0],
      [92.42, 19.91],
      [74.61, 23.48],
      [40, 15.22],
      [8.4, 14.71],
      [-28.25, 25.43],
      [-60.51, 26.24],
      [-114.46, 20.25],
    ],
    0xbcb5a4,
  );
  basketball(f, p);
  // Small fenced playing field and two four-square courts.
  const q = pivot(p, 18.44, 83.77, -0.391);
  q.apron(box(0, 0, 30.59, 45.27), 0x607b53);
  paint(q, 0, 0, 57.51, 86.14);
  stripe(q, 0, 0, 57.51, 0.29);
  q.apron(arc(0, 0, 6.1, 6.1, 24, 0, tau).slice(1), 0xc09e61, true);
  p.apron(
    [
      [-98.2, 22.23],
      [-71.07, 29.22],
      [-55.3, 30.7],
      [-46.92, 57.2],
      [-51.07, 64.58],
      [-37.61, 61.41],
      [-5.92, 62.48],
      [7.37, 30.19],
      [8.95, 30.83],
      [25.26, 25.42],
      [8.4, 14.71],
      [-28.25, 25.43],
      [-60.51, 26.24],
    ],
    mat,
  );
  for (const x of [-29.43, -11.5]) {
    const r = pivot(p, x, 34.62, -0.39);
    paint(r, 0, 0, 10.04, 10.04);
    stripe(r, 0, 0, 10.04, 0.19);
    stripe(r, 0, 0, 0.19, 10.04);
  }
  p.apron(
    [
      [-113.31, 21],
      [-98.2, 22.23],
      [-71.07, 29.22],
      [-55.3, 30.7],
      [-46.92, 57.2],
      [-58.42, 77.6],
      [-67.43, 98.56],
      [-90.3, 119.91],
      [-116.67, 107.27],
      [-120, 79],
    ],
    0x497e7e,
  );
  for (const [x, z, r, color] of [
    [-100.31, 33.61, 7.3, clay],
    [-84.84, 60.23, 14.02, 0xe5aa43],
    [-59.29, 51.86, 5.2, 0x885260],
    [-100.2, 88.61, 9.69, 0xd07648],
    [-89.55, 40.31, 3.69, 0xecd45b],
  ])
    p.apron(arc(x, z, r, r, 20, 0, tau).slice(1), color, true);
  climbingNet(f, p, -100.33, 103.46);
  climbingNet(f, p, -98.07, 34.28);
  slide(f, p);
}
