// The assessor sketch describes a flat 20 × 18 foot brick building.
// Its photograph shows a gabled structure. Use the flat roof visible
// in four aerials and the measured white square, with no assumed door.
import roof from "./walden-yard-roof.json" with { type: "json" };
import { sectionShell } from "./survey-section.mjs";
import { climbers } from "./service-yard.mjs";

export const waldenYard = {
  name: "Walden Street · Utility building",
  kind: "brick",
  tone: 0xa46c52,
  roof: 0x434648,
  floors: 1,
  bearing: 298.1847,
  frontWidth: 20.9294,
  surveyBase: 29.72845,
  minW: 3,
  minH: 3,
  shapeNote:
    "The plan, four aerial views and 2021 first returns support a flat roof with a green edge and a white raised square. The scan labels are vegetation. The photograph shows a different roof. Openings are unresolved.",
  displayShape: (shape, size) =>
    sectionShell(
      shape,
      size,
      roof,
      [8, 12],
      [
        [0, 0, -19.618, 18.85],
        [1, 0, 0, -0.168],
        [2, 0, 0, 18.85],
        [5, 20.929, 0, 18.85],
        [6, 20.928, -19.618, -0.168],
        [7, 20.928, -19.618, 18.85],
      ],
    ),
  draw,
};

const copper = 0x629381,
  shadow = 0x385f52,
  head = 0x84af96;
// The equipment is a solid part of the fitted roof. Add only its
// finish and the metal return below the lid. No guessed grilles.
function cover(p) {
  const a = 9.17,
    b = 13.74,
    back = -12.741,
    near = -8.472;
  const x = (a + b) / 2,
    z = (back + near) / 2;
  const w = b - a,
    d = near - back;
  const top = 18.91;
  p.box(x, top - 0.597, z, w + 0.062, 0.426, d + 0.062, 0xa3a8a3);
  p.box(x, top - 0.202, z, w + 0.158, 0.235, d + 0.169, 0xdddcd1);
  p.box(x, top - 0.261, z, w + 0.195, 0.081, d + 0.201, 0x626661);
  for (const t of [x - 0.762, x + 0.762]) p.box(t, top + 0.022, z, 0.044, 0.04, d + 0.073, 0xc4c5bf);
}

function draw(f, p) {
  if (f.base > 1) return true;
  const w = f.w,
    top = f.h;
  const grade = f.rise?.(w / 2, 0.022) ?? 0;
  // The terrain model smooths the steep drop from Walden to the tracks.
  // Extend the base course down to that terrain without moving the roof.
  const low = Math.min(-0.322, grade - 0.483);
  p.box(w / 2, low, 0.033, w + 0.046, 0.525 - low, 0.113, 0x837e70);
  p.box(w / 2, 0.436, 0.083, w + 0.18, 0.192, 0.213, 0x9b9685);
  p.box(w / 2, top - 0.811, 0.076, w + 0.134, 0.193, 0.285, shadow);
  p.box(w / 2, top - 0.683, 0.123, w + 0.223, 0.691, 0.353, copper);
  p.box(w / 2, top - 0.092, -0.54, w + 0.317, 0.163, 1.689, head);
  p.box(w / 2, top - 0.741, 0.343, w + 0.284, 0.068, 0.12, head);
  if (f.fine) {
    for (let i = 0; i <= 5; i++) {
      const x = 0.259 + (i * (w - 0.518)) / 5;
      p.box(x, top - 0.692, -0.561, 0.062, 0.806, 1.814, 0x78a18a);
      p.box(x, top - 0.679, 0.366, 0.049, 0.673, 0.042, shadow);
    }
  }
  if (f.front) {
    cover(p);
    climbers(f, p, [
      [4.534, 2.493, 8.716],
      [7.489, 2.435, 9.643],
      [9.85, 2.096, 11.119],
      [12.718, 2.568, 8.587],
      [15.617, 1.65, 7.822],
    ]);
  }
  return true;
}
