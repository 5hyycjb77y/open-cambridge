// The old square brick building just behind the Concord Avenue hedge.
// The photograph looks through the drive gate, along the left wall.
import roof from "./concord-yard-roof.json" with { type: "json" };
import { sectionShell } from "./survey-section.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { weave } from "./wire.mjs";
import { climbers } from "./service-yard.mjs";

export const concordYard = {
  name: "Concord Avenue · Brick storehouse",
  kind: "brick",
  tone: 0x815042,
  roof: 0x514e43,
  floors: 1,
  bearing: 210.3525,
  frontWidth: 20.5544,
  surveyBase: 9.61524,
  minW: 3,
  minH: 3.5,
  shapeNote:
    "The City sketch gives a 20 ft square. The roof follows the scan and the pale rim in the 2026 flight. The older photo shows thick growth. Its present extent and the brick colour are estimates.",
  displayShape: (shape, size) =>
    sectionShell(
      shape,
      size,
      roof,
      [8, 12],
      [
        [0, 0, -20.535, 16.306],
        [1, 0, 0, 0.268],
        [2, 0, 0, 16.306],
        [5, 20.554, 0, 16.306],
        [6, 20.554, -20.535, 0.268],
        [7, 20.554, -20.535, 16.306],
      ],
    ),
  draw,
};

const edge = 0xd7d4c5,
  joint = 0x8b897d,
  footing = 0x716b5e;

function yardGate(f, pen) {
  // The two gates share a center post. The end posts meet the existing
  // fence on segment 4 of 6795 at the edge of the mapped drive.
  const p = pivot(pen, 0, 13.42665, -0.007106);
  const z = 0,
    left = -16.417,
    right = -6.287,
    small = -2.652;
  const base = (f.rise?.(...p.point(-10, z)) ?? 0) + 0.572;
  const top = base + 6.804;
  const metal = 0x818982,
    tube = 0x9da8a3;
  for (const x of [left, right, small]) {
    const y = (f.rise?.(...p.point(x, z)) ?? 0) - 0.16;
    p.column(x, y, z, 0.289, top - y + 1.09, metal);
    p.column(x, top + 1.071, z, 0.318, 0.098, tube);
  }
  for (const [a, b] of [
    [left + 0.234, right - 0.229],
    [right + 0.213, small - 0.221],
  ]) {
    for (const y of [base, top]) p.box((a + b) / 2, y - 0.094, z, b - a, 0.188, 0.151, tube);
    for (const x of [a, b]) p.column(x, base, z, 0.163, top - base, tube);
    if (f.dist < 160) weave(p, a, b - a, base, top - base, z - 0.066, metal, null, 0.416);
  }
  if (f.fine) {
    for (const x of [left, right, small])
      for (const h of [base + 0.538, top - 0.481]) p.box(x, h, z + 0.036, 0.56, 0.211, 0.299, metal);
    for (const h of [top + 0.36, top + 0.781]) p.box((left + small) / 2, h, z, small - left, 0.031, 0.032, metal);
    for (const [x, w] of [
      [right - 1.622, 1.655],
      [small - 1.482, 1.013],
    ])
      p.box(x, base + 3.27, z + 0.138, w, 1.291, 0.083, 0xdad7cb);
    p.box(right - 1.622, base + 4.206, z + 0.186, 1.615, 0.271, 0.048, 0x9d4436);
    p.box(right, base + 2.874, z + 0.188, 0.616, 0.179, 0.243, footing);
  }
}

function draw(f, p) {
  if (f.base > 1) return true;
  const w = f.w,
    high = f.h;
  p.box(w / 2, -0.391, 0.071, w + 0.097, 1.203, 0.189, footing);
  p.box(w / 2, 0.728, 0.142, w + 0.107, 0.113, 0.328, 0x867a6a);
  // The three strips are the outer drip, the return across the top
  // of the brick parapet and the narrow band visible from below.
  p.box(w / 2, high - 0.271, 0.062, w + 0.123, 0.148, 0.263, joint);
  p.box(w / 2, high - 0.183, 0.132, w + 0.169, 0.219, 0.305, edge);
  p.box(w / 2, high - 0.004, -0.433, w + 0.276, 0.098, 1.383, edge);
  if (f.fine) {
    for (let i = 1; i <= 6; i++) p.box((i * w) / 7, high - 0.178, -0.421, 0.029, 0.285, 1.431, joint);
    for (let i = 1; i < 8; i++) p.box((w * i) / 8, -0.158, 0.171, 0.034, 0.858, 0.031, 0x575349);
  }
  if (f.front) {
    // The old patch at the roof centre is absent in the last flight.
    // Leave the new surface unbroken.
    climbers(f, p, [
      [3.67, 2.577, 5.61],
      [6.917, 2.773, 6.834],
      [10.521, 2.541, 5.806],
      [13.488, 2.096, 5.303],
      [16.612, 2.999, 7.077],
      [19.441, 1.079, 5.493],
    ]);
    yardGate(f, p);
  } else if (f.bearing > 290 && f.bearing < 307) {
    climbers(f, p, [
      [1.86, 1.744, 4.705],
      [4.688, 2.378, 4.607],
      [10.107, 2.13, 8.688],
      [10.831, 0.835, 13.201],
    ]);
  }
  return true;
}
