// Pointed lights on the Norfolk Street gable, cut back in three courses.
// The tracery is a small pattern of stone ribs over dark and pale glazing.
import { archTrim, arched, disk, stroke } from "../district-stonework.mjs";
import { archRows } from "./open-arches.mjs";
import { glazing } from "./glazing.mjs";
export const red = 0x96533f,
  shade = 0x593329,
  deep = 0x65382b,
  edge = 0xa3614f,
  stone = 0x9f8164,
  buff = 0xc2a987,
  granite = 0xaca39a,
  lead = 0x4f473f,
  copper = 0x538077,
  night = 0x343334;
function rose(p, x, y, d, r) {
  disk(p, x, y, d, r, stone, 18);
  disk(p, x, y, d + 0.041, r * 0.846, shade, 18);
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * i) / 3;
    disk(p, x + r * 0.465 * Math.cos(a), y + r * 0.465 * Math.sin(a), d + 0.072, 0.296 * r, 0xcabfa2, 9);
  }
  disk(p, x, y, d + 0.082, 0.263 * r, 0xb8b5a8, 11);
}
export function light(f, p, x, y, r, Y, rise, d = 0.24, split = false, pattern = true) {
  arched(p, x, Y, d - 0.095, r + 0.026, rise + 0.045, y, night, true);
  const b = split ? 2 : 1,
    pane = r / b;
  for (let i = 0; i < b; i++) {
    const a = x + (2 * i + 1 - b) * pane;
    const peak = Math.min(rise * 0.58, 1.36 * pane);
    arched(p, a, Y, d + 0.017, pane - 0.148, peak, Y - 0.16, 0x989894, true);
    if (d < 0 && pattern) {
      // The protective fronts on the three tall lights are pale and
      // almost opaque in both exterior photographs. Keep the dark ribs.
      const unit = (Y - y - 0.16) / 3;
      for (let j = 0; j < 3; j++) {
        const bottom = y + 0.18 + j * unit,
          left = a - pane + 0.15,
          right = a + pane - 0.15;
        p.form(
          [
            [left, bottom],
            [right, bottom],
            [right, bottom + unit - 0.13],
            [left, bottom + unit - 0.13],
          ],
          d + 0.12,
          [0xb7b6ac, 0xc7c6bb, 0xcfcfc4][j],
        );
      }
    } else
      glazing(f, p, a, y + 0.184, pane * 2 - 0.28, Y - y - 0.184, {
        tint: lead,
        rows: Math.max(2, Math.round((Y - y) / 3.94)),
        bar: 0.097,
        z: d + 0.093,
        kind: 4,
      });
    archTrim(p, a, Y, d + 0.26, pane - 0.135, peak, 0.16, stone, true);
    if (f.fine && pattern && d >= 0)
      for (let k = 0; k < 3; k++) {
        const c = a + (k - 1) * 0.53 * pane;
        stroke(p, c, y + 0.25, c, Y, d + 0.241, 0.038, buff);
      }
  }
  if (pattern) {
    if (split) {
      p.box(x, y, d + 0.284, 0.284, Y - y, 0.36, stone);
      p.box(x, Y - 0.32, d + 0.32, 0.7, 0.37, 0.42, buff);
      rose(p, x, Y + rise * 0.531, d + 0.256, r * 0.452);
      for (const s of [-1, 1]) {
        archTrim(p, x + s * r * 0.538, Y + rise * 0.262, d + 0.264, r * 0.266, r * 0.291, 0.119, stone, true);
        stroke(p, x + s * 0.23, Y, x + s * r * 0.864, Y + rise * 0.232, d + 0.289, 0.162, buff);
      }
    } else if (f.fine && rise > 2.12) rose(p, x, Y + rise * 0.551, d + 0.27, r * 0.34);
  }
}
export function gableLights(f, p) {
  const x = f.w / 2,
    d = 1.39;
  const rows = [
    [
      10.46,
      [
        [3.28, 1.15, 15.14, 1.87, true],
        [f.w - 3.26, 1.15, 15.14, 1.87, true],
      ],
    ],
    [
      30.81,
      [
        [x - 7.52, 1.954, 44.08, 3.83, true],
        [x, 3.654, 45.8, 5.98, true],
        [x + 7.52, 1.954, 44.08, 3.83, true],
      ],
    ],
    [
      55.58,
      [
        [x - 4.69, 1.164, 61.1, 2.06, true],
        [x, 1.721, 63.51, 2.85, true],
        [x + 4.69, 1.164, 61.1, 2.06, true],
      ],
    ],
  ];
  archRows(f, p, rows, d, red, shade);
  for (const [bottom, set] of rows)
    for (const [a, r, spring, rise] of set) {
      const center = r > 3;
      light(f, p, a, bottom, r, spring, rise, -d + 0.022, center, bottom === 30.81);
      archTrim(p, a, spring, 0.146, r + 0.012, rise, 0.32, stone, true);
      for (const side of [-1, 1]) p.box(a + side * (r + 0.159), bottom, 0.081, 0.31, spring - bottom, 0.26, edge);
      p.box(a, bottom - 0.284, -0.44, 2 * r + 0.69, 0.33, 1.98, stone);
    }
}
