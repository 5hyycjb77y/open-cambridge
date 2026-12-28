// O’Neill Branch. A common 39.4 ft footprint peak is repeated across
// three solids on this parcel. The laser sections put the library roof
// around 17 ft and its link to the school around 14 ft (walk/CIVIC.md).
import { pivot } from "../neighborhood-joinery.mjs";
import { stroke, rail, archTrim } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";

const teal = 0x15768a,
  light = 0x287e84,
  steel = 0x687176,
  granite = 0x908a82,
  slate = 0x515556,
  cream = 0xe4dacc,
  brick = 0x974d39,
  white = 0xece8d9,
  ink = 0x413b38,
  deck = 2.44;
const link = 13.79,
  peak = 17.09;
export const oneill = {
  name: "Mildred A. O’Neill Branch Library",
  kind: "brick",
  tone: brick,
  roof: 0x746f61,
  floors: 1,
  bearing: 26.1243,
  frontWidth: 29.07,
  minW: 2.5,
  height: link,
  peak,
  draw,
};

// Trace the four exterior corners of the main room. The lobby projects
// toward the street and the low connecting corridor runs back to the school.
function roof(f, p) {
  const vertices = [
    [0, 0],
    [52.42, 0.018],
    [89.23, 0.36],
    [89.58, -39.38],
    [52.58, -39.52],
    [0, -39.97],
  ];
  p.form(
    vertices.map(([x, d]) => [x, peak, d]),
    0,
    0x767167,
    "plan",
  );
  for (let i = 0; i < vertices.length; i++) {
    const [x, z] = vertices[i],
      [a, b] = vertices[(i + 1) % vertices.length];
    const q = pivot(p, x, z, Math.atan2(z - b, a - x)),
      w = Math.hypot(a - x, b - z);
    q.box(w / 2, f.h - 0.16, -0.163, w + 0.08, peak - f.h + 0.13, 0.37, brick);
    q.box(w / 2, peak - 0.44, 0, w + 0.31, 0.49, 0.66, steel);
  }
  p.box(35.86, link - 0.017, -47.23, 10.45, 1.26, 5.09, slate);
  p.box(35.86, link + 1.15, -47.23, 10.1, 3.87, 4.78, 0xb4b1a8);
  p.column(32.68, link + 4.98, -47.23, 2.67, 0.32, slate);
}

function nameplate(f, p) {
  const x = 8.58,
    y = 9.59;
  p.box(x, y, 0.14, 13.67, 4.65, 0.38, cream);
  p.sign(x, y + 0.95, 0.43, 13.04, 1.37, "CAMBRIDGE PUBLIC LIBRARY", null, ink, 0, false, 0);
  p.sign(x, y + 0.1, 0.44, 11.27, 0.81, "MILDRED A. O’NEILL BRANCH LIBRARY", null, 0x7f5342, 0, false, 0);
  if (!f.fine) return;
  // Fine line illustration on the top of the plaque.
  const line = (a, b, c, d) => stroke(p, x + a, y + b, x + c, y + d, 0.386, 0.045, granite);
  line(-6.37, 2.29, 6.37, 2.29);
  for (const a of [-5.41, -3.84, -2.27, 2.27, 3.84, 5.41])
    archTrim(p, x + a, y + 2.32, 0.41, 0.73, 0.57, 0.049, granite);
  for (const s of [-1, 1]) {
    line(s * 1.41, 2.31, s * 1.41, 3.54);
    line(s * 1.41, 3.54, 0, 4.34);
    line(s * 0.72, 2.32, s * 0.72, 3.54);
    line(s * 0.72, 3.54, 0, 3.96);
  }
  archTrim(p, x, y + 2.36, 0.428, 0.41, 0.84, 0.057, granite);
}

function approach(f, p) {
  const start = 1.22,
    end = 26.24,
    z = 3.24;
  const bottom = (f.rise?.(start, z) ?? 0) + 0.46;
  rail(p, start, bottom - 0.2, end, deck - 0.2, z, 0.39, 5.27, granite);
  p.form(
    [
      [start, bottom - 0.29],
      [end, deck - 0.29],
      [end, -0.41],
      [start, -0.41],
    ],
    5.71,
    granite,
  );
  for (const d of [0.93, 5.68]) {
    for (let j = 0; j <= 7; j++) {
      const k = j / 7,
        a = start + (end - start) * k,
        y = bottom + (deck - bottom) * k;
      p.box(a, y - 0.22, d, 0.134, 3.68, 0.15, teal);
    }
    for (const h of [0.41, 2.78, 3.42]) rail(p, start, bottom + h, end, deck + h, d, 0.15, 0.15, teal);
    if (f.dist < 211)
      for (let j = 1; j < 42; j++) {
        if (j % 6 === 0) continue;
        const k = j / 42;
        p.box(start + (end - start) * k, bottom + (deck - bottom) * k + 0.41, d, 0.071, 2.42, 0.075, teal);
      }
  }
  p.box(28.63, 0.11, 5.19, 5.18, deck - 0.11, 9.78, granite);
  for (let i = 0; i < 3; i++) p.box(28.61, 0.09, 10.52 + i, 5.19, 1.81 - i * 0.52, 1.03, granite);
  for (const t of [26.29, 30.96]) {
    const r = pivot(p, t, 0, -Math.PI / 2);
    r.box(12.91, 0.38, 0, 0.14, 3.44, 0.13, teal);
    r.box(9.38, deck, 0, 0.14, 3.32, 0.13, teal);
    rail(r, 9.38, deck + 3.24, 12.91, 3.74, 0, 0.153, 0.16, teal);
  }
  p.apron(
    [
      [-1, 0.37],
      [2.34, 0.37],
      [2.34, 5.91],
      [0, 9.32],
      [-4, 9.32],
    ],
    cream,
  );
  p.apron(
    [
      [23.32, 8],
      [32.19, 8],
      [32.19, 17.87],
      [23.23, 19.04],
    ],
    cream,
  );
}

function entrance(f, p) {
  // The teal door faces back down the ramp, perpendicular to the long
  // sign wall. The fascia wraps around onto the short wall with a slit.
  const q = pivot(p, 29.19, 0.26, -1.446);
  q.box(5.37, 13.06, 0.94, 10.94, 0.89, 5.13, steel);
  q.box(5.37, 13.04, 3.54, 10.99, 0.16, 0.12, slate);
  q.box(4.78, deck, 0.13, 9.37, 10.54, 0.46, teal);
  glazing(f, q, 4.76, deck + 0.27, 6.16, 6.97, { cols: 2, tint: teal, z: 0.62, kind: 3, bar: 0.32 });
  for (const a of [0.88, 8.65]) glazing(f, q, a, deck + 0.31, 1.16, 6.98, { z: 0.62, tint: teal });
  glazing(f, q, 4.76, 9.99, 9.14, 2.61, { cols: 3, rows: 2, z: 0.611, tint: teal, bar: 0.22 });
  q.box(4.76, 5.41, 0.83, 6.18, 0.34, 0.27, teal);
  for (const a of [4.28, 5.23]) q.box(a, 5.32, 1.03, 0.157, 1.21, 0.18, cream);
  q.box(0.31, deck, 0.67, 0.33, 10.46, 0.42, light);
  p.box(25.84, 9.34, 0.28, 0.57, 0.83, 0.57, slate);
  p.box(25.84, 9.42, 0.52, 0.25, 0.74, 0.49, white);
}

function draw(f, p) {
  const { w, h, bearing: a } = f;
  if (f.front) {
    roof(f, p);
    nameplate(f, p);
    approach(f, p);
    entrance(f, p);
  } else if (a > 19 && a < 22) {
    p.box(w / 2, h - 0.62, 0.13, w + 0.08, 0.67, 0.72, steel);
    if (w < 9) {
      glazing(f, p, 4.93, 0.95, 1.49, 10.81, { tint: teal, z: 0.37, transom: 1.5 });
      p.form(
        [
          [3.93, 11.94],
          [5.94, 11.94],
          [6.35, 13.07],
          [3.53, 13.07],
        ],
        0.38,
        cream,
      );
      p.box(3.69, 11.72, 0.35, 0.42, 0.41, 0.62, 0x9a3930);
    }
  } else if (a > 107 && a < 111 && w < 6) {
    // The narrow sides together carry the door. Draw it once above.
    f.tone = teal;
  } else if (a > 23 && a < 29 && w > 34) {
    for (const x of [7.42, 18.09, 28.76])
      glazing(f, p, x, 4.17, 6.97, 8.41, { z: 0.29, tint: teal, cols: 2, transom: 2.29 });
  } else if ((a > 290 && w < 24 && w > 18) || (a > 190 && a < 212 && w > 35) || (a > 112 && a < 122 && w > 39)) {
    const n = Math.round(w / 11);
    for (let j = 0; j < n; j++)
      glazing(f, p, ((j + 0.5) * w) / n, 4.21, 6.72, 8.25, { cols: 2, transom: 2.24, tint: teal });
  } else if (w > 9 && w < 35) {
    p.box(w / 2, h - 0.29, 0.11, w, 0.34, 0.55, steel);
    if (w > 14 && !(a > 200 && a < 210 && w > 25))
      glazing(f, p, w / 2, 5.81, w * 0.66, 5.38, { cols: Math.round(w / 4), tint: teal });
  }
  return true;
}
