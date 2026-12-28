// Front of the new Vassal Lane school. Read the curved canopy and broad
// approach separately from the earlier driveway in the ground layer.
import { rail } from "../district-stonework.mjs";

const frame = 0xe1e0d9,
  steel = 0x616765,
  limestone = 0xc2b6a6,
  cap = 0xe6e1d8;
function beam(p, [x, z], [X, Z], y, w, h, color) {
  p.box((x + X) / 2, y, (z + Z) / 2, Math.hypot(X - x, Z - z), h, w, color, 0, Math.atan2(z - Z, X - x));
}
function walkWall(f, p, path, guard) {
  for (let j = 1; j < path.length; j++) {
    const a = path[j - 1],
      b = path[j];
    const low = Math.min(f.rise?.(...a) ?? 0, f.rise?.(...b) ?? 0) - 0.82;
    beam(p, a, b, low, 1.15, 0.89 - low, limestone);
    beam(p, a, b, 0.88, 1.44, 0.29, cap);
    if (guard) beam(p, a, b, 2.68, 0.113, 0.13, steel);
  }
  if (guard) for (const [x, z] of path) p.box(x, 1, z, 0.12, 1.74, 0.12, steel);
}

export function mainEntry(f, p) {
  // The rack widens toward the drop-off. Each leg follows the edge above
  // it. V arms open across the façade, clear of the pedestrian path.
  const line = (x) => 14.78 + 0.0052 * (x + 11) ** 2;
  const left = -30,
    width = 78,
    strips = 16,
    step = width / strips;
  for (let i = 0; i < strips; i++) {
    const a = left + i * step,
      b = a + step,
      A = line(a),
      B = line(b);
    const back = a < -22 ? -2.3 : 0.03;
    const points = [
      [a, back],
      [b, back],
      [b, B],
      [a, A],
    ];
    for (const [y, tone] of [
      [12.38, 0x354553],
      [11.97, 0xc2c8c6],
    ])
      p.form(
        points.map(([x, z]) => [x, y, z]),
        0,
        tone,
        "plan",
      );
    beam(p, [a, A], [b, B], 11.63, 0.49, 0.9, frame);
    if (f.dist < 240) {
      p.box(a, 11.61, A / 2, 0.24, 0.89, A, frame);
      for (let j = 1; j < A / 6; j++) p.box(a + step / 2, 12.38, j * 6, step, 0.035, 0.087, 0x94a2ab);
    }
  }
  for (const [x, d] of [
    [left, line(left)],
    [48, line(48)],
  ])
    p.box(x, 11.61, d / 2, 0.5, 0.92, d, frame);
  for (const a of [-25.5, -3.6, 18.5, 39.6]) {
    const d = line(a) - 3.07;
    const ground = Math.min(2, (f.rise?.(a, d) ?? 0) - 0.67);
    p.column(a, ground, d, 0.55, 3.21 - ground, frame);
    for (const k of [-1, 1]) rail(p, a, 3.05, a + 3.46 * k, 11.93, d, 0.42, 0.5, frame);
  }
  if (f.dist > 291) return;
  p.apron(
    [
      [-48, -1.8],
      [-23, -1.8],
      [-23, 1],
      [55, 0],
      [62, 6],
      [55, 30],
      [63, 42],
      [71, 72],
      [61, 96],
      [48, 96],
      [59, 72],
      [55, 53],
      [46, 34],
      [21, 22],
      [2, 18],
      [-48, 18],
    ],
    0xe6dfd5,
  );
  // Lawn on the inside of the new turn, over part of the old drive.
  p.gravel?.(
    [
      [-95, 10, 33],
      [-67, 14, 41],
      [-48, 18, 46],
      [-26, 18, 51],
      [0, 19, 57],
      [20, 23, 65],
      [39, 33, 73],
      [52, 51, 79],
    ],
    0x80944c,
  );
  walkWall(
    f,
    p,
    [
      [-47, 23],
      [-30, 20],
      [-13, 20],
      [4, 22],
      [18, 26],
      [31, 32],
      [38, 37],
    ],
    false,
  );
  walkWall(
    f,
    p,
    [
      [56, 28],
      [60, 36],
      [65, 48],
      [68, 61],
    ],
    true,
  );
  // Columns at the threshold and the cycle hoops right of the canopy.
  if (f.dist < 182) {
    for (let j = 0; j < 4; j++) {
      const z = 6 + 3.1 * j,
        x = 56.3;
      const ground = (f.rise?.(x, z) ?? 0) + 0.2;
      for (const a of [-1, 1]) p.box(x + a, ground, z, 0.15, 2.3, 0.15, steel);
      for (let k = 0; k < 5; k++) {
        const a = (Math.PI * k) / 5,
          b = (Math.PI * (k + 1)) / 5;
        rail(
          p,
          x + Math.cos(a),
          ground + 2.3 + Math.sin(a),
          x + Math.cos(b),
          ground + 2.3 + Math.sin(b),
          z,
          0.15,
          0.15,
          steel,
        );
      }
    }
  }
}
