// The fence makes a short inward jog at the gate. Trace the entire survey
// line so the painted sections terminate at the original survey corners.
import { archTrim, rail, disk } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { array } from "./tobin-roofs.mjs";

export const schoolFence = [
  42867, -40929, 42529, -41564, 43413, -42054, 43432, -42019, 43574, -42103, 43554, -42135, 43860, -42307, 43902,
  -42307, 43919, -42301, 43962, -42264, 43969, -42244, 44022, -42059, 44064, -41893, 44129, -41666, 44162, -41540,
  44098, -41525,
];
const iron = 0x242832,
  red = 0xb53329,
  blue = 0x286692,
  white = 0xf0ece1;

function arch(f, p) {
  const x = 101.26,
    z = 48.69,
    y = (f.rise?.(x, z) ?? 0) + 7.39;
  for (const j of [-1, 1]) {
    const a = x + j * 7.02;
    p.box(a, y - 7.62, z, 2.06, 5.97, 2.23, 0x8a827d);
    p.box(a, y - 2.04, z, 2.13, 0.45, 2.32, 0x4a4643);
    for (const dx of [-0.87, 0.87]) p.box(a + dx, y - 1.65, z, 0.14, 1.91, 0.2, iron);
    p.box(a, y - 0.34, z, 1.91, 0.41, 0.26, white);
  }
  archTrim(p, x, y, z, 6, 6, 2.09, iron);
  archTrim(p, x, y, z + 0.052, 6.18, 6.18, 1.73, blue);
  const lettering = "FLETCHER MAYNARD ACADEMY";
  if (f.dist < 207) {
    for (let i = 0; i < lettering.length; i++) {
      const angle = (i - (lettering.length - 1) / 2) * 0.119;
      if (lettering[i] === " ") continue;
      p.sign(
        x + 7.03 * Math.sin(angle),
        y + 7.03 * Math.cos(angle) - 0.64,
        z + 0.15,
        0.88,
        1.28,
        lettering[i],
        null,
        white,
        0,
        false,
        -angle,
      );
    }
    for (const a of [-0.469, 0.469])
      rail(
        p,
        x + 6.08 * Math.sin(a),
        y + 6.08 * Math.cos(a),
        x + 8.02 * Math.sin(a),
        y + 8.02 * Math.cos(a),
        z + 0.14,
        0.21,
        0.26,
        iron,
      );
  }
}

function boundary(f, p) {
  const line = [];
  for (let i = 0; i < schoolFence.length; i += 2) {
    const a = schoolFence[i] / 10 - f.X,
      b = schoolFence[i + 1] / 10 - f.Y;
    line.push([a * f.u + b * f.v, a * f.v - b * f.u]);
  }
  for (let i = 1; i < line.length; i++) {
    const [x, z] = line[i - 1],
      [X, Z] = line[i],
      dx = X - x,
      dz = Z - z,
      w = Math.hypot(dx, dz);
    const r = pivot(p, x, z, Math.atan2(-dz, dx)),
      gate = i === 4;
    const face = i === 2 || i === 6,
      small = f.dist > (f.mobile ? 115 : 204);
    const ground = (t) => (f.rise?.(x + dx * t, z + dz * t) ?? 0) + 0.38;
    const bar = (t) => ground(t) + (gate ? 4.71 : 4.34) + (face ? 0.68 * Math.cos(t * w * 0.207) : 0);
    const n = Math.ceil(w / (face ? 4.65 : 7.44));
    for (let j = 0; j < n; j++) {
      const a = j / n,
        b = (j + 1) / n,
        h = bar(a),
        k = bar(b),
        bottom = ground(a);
      rail(r, w * a, bottom + 0.34, w * b, ground(b) + 0.34, 0, 0.12, 0.13, iron);
      rail(r, w * a, h, w * b, k, 0, face ? 0.98 : 0.16, 0.16, face ? blue : iron);
      r.box(a * w, bottom - 0.22, 0, 0.2, h - bottom + 0.89, 0.2, iron);
      if (face && !small) {
        r.column(a * w, h + 0.52, 0, 0.4, 0.31, red);
        for (const s of [0.27, 0.5, 0.73]) disk(r, w * (a + (b - a) * s), h + (k - h) * s, 0.136, 0.105, white, 6);
      }
      if (!small) {
        const bars = Math.ceil((w * (b - a)) / 0.73);
        for (let l = 1; l < bars; l++) {
          const t = a + ((b - a) * l) / bars,
            base = ground(t);
          r.box(w * t, base + 0.12, 0, 0.082, h + ((k - h) * l) / bars - base - 0.1, 0.09, iron);
        }
      }
    }
  }
  arch(f, p);
}

// Two cabled cones in the blue play surface. The sloping members run in
// vertical planes that meet at the mast. Bottom rings are level estimates.
export function climbingNet(f, p, x, z) {
  const y = (f.rise?.(x, z) ?? 0) + 0.49,
    peak = 13.7;
  p.column(x, y - 0.27, z, 0.34, peak + 0.27, iron);
  p.column(x, y + peak, z, 0.57, 0.54, red);
  const n = 6;
  for (let i = 0; i < n; i++) {
    const r = pivot(p, x, z, (i * Math.PI) / 3, y);
    const t = (i * Math.PI) / 3;
    const foot = (f.rise?.(x + 8.17 * Math.cos(t), z - 8.17 * Math.sin(t)) ?? 0) + 0.29 - y;
    rail(r, 0, peak, 8.17, foot, 0, 0.14, 0.14, iron);
    r.column(8.17, foot - 0.06, 0, 0.43, 0.36, iron);
    if (f.fine)
      for (const h of [3.97, 8.3]) {
        const radius = (8.17 * (peak - h)) / (peak - foot);
        pivot(r, 0.75 * radius, (Math.sqrt(3) * radius) / 4, Math.PI / 3).box(0, h, 0, radius, 0.13, 0.14, blue);
        r.column(radius, h - 0.19, 0, 0.42, 0.38, red);
        rail(r, radius, h, 0, h + 1.14, 0, 0.1, 0.11, iron);
      }
  }
}
export function yard(f, p) {
  boundary(f, p);
  if (f.dist > 246) return;
  p.apron(
    [
      [-7, 1],
      [138.42, 0],
      [148.94, 44.8],
      [143.7, 52.43],
      [109.91, 52.16],
      [109.9, 48.42],
      [92.7, 48],
      [92.6, 51.83],
      [-7, 51.45],
    ],
    0x696966,
  );
  p.apron(
    [
      [89, 0],
      [123, 0],
      [108, 26],
      [114, 49],
      [86, 49],
      [94, 28],
      [84, 14],
    ],
    0xd3bc99,
    true,
  );
  p.apron(
    [
      [29, 24],
      [46, 7],
      [71, 7],
      [87, 23],
      [87, 36],
      [72, 50],
      [44, 50],
      [29, 35],
    ],
    0x7ca4b2,
    true,
  );
  for (const [x, z] of [
    [42, 29],
    [66, 31],
  ])
    climbingNet(f, p, x, z);
  p.apron(
    [
      [0, 22],
      [18, 22],
      [24, 28],
      [24, 34],
      [18, 39],
      [0, 39],
    ],
    0x708e81,
    true,
  );
  for (let j = 0; j < 10; j++)
    p.apron(
      [
        [3.5 * j, 4],
        [3.5 * j + 3.35, 4],
        [3.5 * j + 3.35, 8.5],
        [3.5 * j, 8.5],
      ],
      j % 2 ? 0x839fa5 : 0x908faf,
      true,
    );
}

// Recessed play roof and main roof. Keep the colored runs below the
// parapet, outside the elevator overrun, on the actual lower roof plane.
export function playRoof(f, p) {
  const y = 39.05;
  p.form(
    [
      [-6.4, y, -61],
      [78.47, y, -60],
      [55.17, y, -159.32],
      [-6.1, y, -160.28],
    ],
    0,
    0xc0af93,
    "plan",
  );
  for (const x of [19.4, 26.9, 34.4])
    p.box(x, y + 0.057, -117.94, 6.79, 0.09, 67.72, x === 26.9 ? 0x8979a0 : 0x789caf);
  for (const [x, z] of [
    [3.8, -83],
    [3.8, -139],
    [46, -133],
    [11.59, -108],
  ]) {
    p.box(x, y + 0.07, z, 14.5, 0.1, 11.04, 0x74ae90);
    p.box(x + 7.48, y + 0.08, z, 3.53, 0.11, 8.61, 0x74b0bb);
  }
  for (let i = 0; i < 3; i++) {
    const x = 6.83 + i * 16.51;
    p.box(x, 48.32, -70.06, 16, 0.37, 15.7, 0xf9f4e7);
    for (const a of [-7.83, 7.83]) for (const d of [-77.57, -62.52]) p.box(x + a, y, d, 0.21, 9.29, 0.23, 0x817e77);
  }
  for (const [l, r, b, a] of [
    [0.36, 13.9, -42, -31],
    [7, 13.9, -30, -9],
    [14.16, 27, -36, -31],
    [14.16, 34.4, -30, -25],
    [50, 77.65, -28, -6.5],
    [50, 70.28, -45.5, -40],
    [50, 63.4, -39, -34],
    [50, 77.65, -33.7, -28.4],
    [42.32, 49.4, -28, -17.42],
  ]) {
    array(f, p, l, r, b, a, f.h, f.h + 1.54, Math.ceil((r - l) / 7), false);
  }
}
export function windsorRoof(f, p) {
  for (const [l, r, b] of [
    [-9, 29, -28],
    [29.6, 52, -28],
    [52.41, 63.7, -20],
    [82, 115.9, -28],
    [116.17, 127.7, -20],
    [128, 144.38, -28],
    [148.6, 187.4, -28],
  ]) {
    array(f, p, l, r, b, -6.58, f.h, f.h + 1.56, Math.round((r - l) / 5.5), false);
  }
}
