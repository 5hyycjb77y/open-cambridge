// The survey read the shallow aisle and steep nave as one roof.
// Derivation, coverage and out-of-sample check in docs/audit/columbia_roof.py.
import section from "./columbia-section.json" with { type: "json" };

import { sectionShell } from "./survey-section.mjs";

export const peak = Math.max(...section.vertices.map((p) => p[3]));
export function columbiaShell(shape, size) {
  return sectionShell(
    shape,
    size,
    section,
    [59, 108],
    [
      [18, 10.6, 0, 24.92],
      [24, 24.75, -9.61, 38.82],
      [37, 41.62, -77.07, 33.39],
      [42, 24.75, -87.48, 38.82],
    ],
  );
}
