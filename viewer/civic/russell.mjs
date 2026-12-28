// Mayor Sheila Doyle Russell Youth and Community Center.
// The City roof is measured from the low end of the property. Walk seats
// the entire building at its high Huron entrance. Preserve the slope of
// the triangular atrium and the short panel supports above the gym.
import { arcade } from "../shopfronts/arcade.mjs";
import { panel } from "./solar-field.mjs";
import { glazing } from "./glazing.mjs";
import { aluminum, light, iron, zinc, sill, atrium, entrance, gardenReturn } from "./russell-atrium.mjs";

const change = 14.93;
function upper(shape, { base }) {
  const { vertices: v, index } = shape;
  if (v.length !== 327 || index.length !== 480) return shape;
  const vertices = v.slice();
  let first = 0,
    second = 0;
  for (let i = 2; i < v.length; i += 3) {
    const h = v[i] - base;
    if (h < 0.15) continue;
    if (h < 40.8 || h > 54.62) return shape;
    if (Math.abs(h - 43.332) < 0.01) {
      vertices[i] = base + 27.46;
      first++;
    } else {
      vertices[i] -= change;
      second++;
    }
  }
  return first === 17 && second === 79 ? { ...shape, vertices } : shape;
}
export const russell = {
  name: "Mayor Sheila Doyle Russell Youth and Community Center",
  tone: 0xb1a590,
  kind: "metal",
  roof: 0xc5c6bf,
  frontWidth: 17.435,
  bearing: 14.9271,
  groundSection: true,
  floors: 2,
  displayShape: upper,
  peak: 39.68,
  seams: true,
  shapeNote:
    "The entry is uphill from the gym. The illustration shows the surveyed roof heights relative to the Huron entrance.",
  draw,
};

// Three visibly tilted fields, one terminating two modules short.
// Follow the eight City triangles including the notch, in the gym frame.
export function russellPanels(f, p) {
  const plates = [];
  for (const tri of f.roof ?? []) {
    const points = tri.map(([a, b, h]) => [
      (a - f.X) * f.u + (b - f.Y) * f.v,
      (a - f.X) * f.v - (b - f.Y) * f.u,
      h,
    ]);
    if (!points.every(([x, z]) => x > 5.9 && x < 52.7 && z < -76.9 && z > -119)) continue;
    const heights = points.map((q) => q[2]);
    if (Math.max(...heights) - Math.min(...heights) < 0.6) continue;
    plates.push(points);
  }
  if (plates.length !== 8) return;
  for (const points of plates)
    panel(
      f,
      p,
      points,
      0x27384a,
      (109.689 * Math.PI) / 180,
      [
        [-117.45, -86.02, -13.86, -3.94],
        [-117.45, -86.02, 0.72, 10.17],
        [-117.45, -86.02, 14.71, 24.64],
      ],
      5.15,
      3.12,
      -117.16,
    );
}
function signWall(f, p) {
  const { w, h } = f,
    x = w / 2;
  p.box(x, -0.23, 0.28, w + 0.37, 1.88, 0.68, sill);
  p.box(x, 1.63, 0.101, w + 0.09, 11.47, 0.16, 0x97a2a4);
  for (let i = 0; i <= 14; i++) {
    const y = 1.66 + i * 0.795;
    p.box(x, y, 0.18, w, 0.048, 0.097, 0x819093);
  }
  p.box(x, h - 0.81, 0.36, w + 0.31, 0.82, 1.19, aluminum);
  p.box(x, h - 0.13, 0.49, w + 0.62, 0.22, 1.42, light);
  const pitch = (w - 1.29) / 4;
  for (let i = 0; i < 4; i++) {
    const a = 0.52 + (i + 0.5) * pitch;
    glazing(f, p, a, 13.19, pitch - 0.41, h - 14.63, { kind: 5, tint: iron, cols: 1, z: 0.304 });
    p.box(a - 0.13 * pitch, 13.16, 0.537, 0.19, h - 14.33, 0.297, aluminum);
    p.box(a - 0.313 * pitch, 20.91, 0.544, pitch * 0.354, 0.21, 0.294, aluminum);
  }
  for (let k = 0; k <= 4; k++) p.box(0.52 + k * pitch, 13.09, 0.41, 0.27, h - 13.76, 0.48, light);
  for (const y of [13.01, h - 1.38]) p.box(x, y, 0.429, w + 0.28, 0.212, 0.64, light);
  // Raised metal letters and their small wall washers.
  for (const a of [7.21, 15.51, 23.86]) {
    p.box(a, 10.17, 0.55, 0.14, 0.26, 1.15, iron);
    p.box(a, 10.07, 1.08, 1.33, 0.38, 0.51, aluminum);
    p.box(a, 9.95, 1.09, 1.11, 0.12, 0.34, light);
  }
  for (const [Y, width, height, text] of [
    [8.01, 22.61, 1.03, "MAYOR SHEILA DOYLE RUSSELL"],
    [6.12, 24.07, 1.52, "YOUTH & COMMUNITY CENTER"],
  ]) {
    p.sign(15.55, Y - 0.096, 0.265, width, height, text, null, 0x415255);
    p.sign(15.49, Y, 0.36, width, height, text, null, 0xe4e1d9);
  }
  // The two walkways join at the glass corner, well inside the sidewalk.
  p.apron(
    [
      [0.21, 0.18],
      [30.49, 0.18],
      [31.89, 15.84],
      [49.25, 16.32],
      [48.47, 24.41],
      [19.95, 20.48],
      [0.24, 18.59],
    ],
    0xb8af9e,
  );
  p.apron(
    [
      [-20.19, 17.96],
      [-12.58, 10.51],
      [2, 11.88],
      [2, 18.75],
    ],
    0xb0aaa0,
  );
  for (const [a, b, r] of [
    [8.12, 14.09, 3.29],
    [30.12, 17.24, 3.47],
    [46.83, 18.82, 2.58],
  ]) {
    const y = (f.rise?.(a, b) ?? 0) + 0.32;
    // Low stones at the ends of the foundation beds.
    const ring = Array.from({ length: 7 }, (_, i) => [
      a + Math.cos(i * 0.898) * r * 0.66,
      y + (i % 2 ? 0.34 : 0.56) * r,
      b + Math.sin(i * 0.898) * r * 0.47,
    ]);
    for (let i = 0; i < 7; i++) {
      const c = ring[i],
        d = ring[(i + 1) % 7];
      const surface = p.object ?? p.form;
      surface(
        [c, d, [d[0], y - 0.14, d[2]], [c[0], y - 0.14, c[2]]],
        0,
        i % 3 === 1 ? 0x868071 : 0xa6a08e,
        Math.abs(c[0] - d[0]) > Math.abs(c[2] - d[2]) ? "wall" : "side",
      );
      surface([c, d, [a, y + 0.74 * r, b]], 0, i % 3 === 2 ? 0xbcb4a4 : 0xafa994, "plan");
    }
  }
}

const clay = [0xa68c74, 0xc5b299, 0x917464, 0xb69e86, 0x896854];
function tiles(f, p, start, w) {
  const height = f.h - 6.62,
    n = f.dist < (f.mobile ? 153 : 294) ? 15 : 6;
  for (let i = 0; i < n; i++) {
    const h = height / n,
      y = 1.03 + i * h;
    const parts = n === 6 ? 2 : 5;
    for (let j = 0; j < parts; j++) {
      const l = start + (j === 0 ? 0 : ((j - 0.25 * (i % 2)) * w) / parts);
      const r = start + (j === parts - 1 ? w : ((j + 1 - 0.25 * (i % 2)) * w) / parts);
      p.form(
        [
          [l, y],
          [r - 0.07, y],
          [r - 0.07, y + h - 0.072],
          [l, y + h - 0.072],
        ],
        0.098,
        clay[(j + i * 3 + Math.floor(i * 0.5)) % 5],
      );
    }
  }
}
function gym(f, p, distant) {
  const { w, h } = f,
    x = w / 2;
  if (w < 9) return;
  const court = w > 34 && w < 35;
  const glazed = w > 83 && w < 86;
  const upper = w > 67 && w < 69;
  if (court) f.tone = 0xac917b;
  else if (!glazed && !upper) f.tone = 0xab917a;
  if (distant) return;
  if (court) {
    f.recess = arcade(f, 1.26, [[-Infinity, Infinity, 9.15]]);
    f.trimGrade = -22;
    p.box(x, 0.31, -4.37, w + 0.04, 1.23, 9.8, iron);
    glazing(f, p, 5.13, 1.53, 9.69, h - 7.01, { kind: 5, tint: aluminum, cols: 2, rows: 3 });
    tiles(f, p, 10.29, w - 10.35);
    for (let i = 0; i < 7; i++) {
      const a = 1.11 + i * 5.32;
      p.column(a, -17.24, -0.48, 0.86, 17.98, sill);
    }
    // The slope exposes a lower tier behind the column line.
    if (f.rise) {
      for (let k = 0; k < 6; k++)
        glazing(f, p, 3.72 + k * 5.29, -10.52, 4.91, 9.78, { z: -8.83, tint: iron, kind: 4, cols: 2 });
      p.box(x, -10.95, -4.74, w + 0.07, 0.57, 9.5, sill);
    }
    f.trimGrade = 0;
  } else if (glazed) {
    glazing(f, p, x, 1.35, w - 0.44, h - 6.51, { kind: 5, tint: iron });
    for (let i = 0; i <= 15; i++) p.box(((w - 0.48) * i) / 15 + 0.21, 1.28, 0.47, 0.23, h - 5.2, 0.39, light);
    for (const y of [1.17, 7.87, 13.16, 15.71]) p.box(x, y, 0.416, w, 0.22, 0.418, aluminum);
    p.box(x, -0.47, 0.17, w, 1.71, 0.43, iron);
    if (f.rise)
      for (let i = 0; i < 11; i++) {
        const a = (w * (i + 0.5)) / 11,
          low = f.rise(a, 0.58) + 1.33;
        if (low < -3) glazing(f, p, a, low, 6.91, -0.89 - low, { tint: aluminum, kind: 4, cols: 2 });
      }
  } else {
    if (upper) {
      glazing(f, p, x, 13.13, w - 0.78, h - 14.61, { kind: 4, cols: 11, tint: aluminum });
      p.box(x, -0.19, 0.14, w, 1.61, 0.39, sill);
      p.box(x, 13.01, 0.42, w, 0.18, 0.94, light);
    } else {
      if (f.dist < 318) {
        for (let i = 0; i < 14; i++) {
          const y = 1.06 + i * 1.72;
          p.box(x, y, 0.12, w, 0.139, 0.27, clay[(3 * i) % 5]);
        }
      }
      if (w > 100) {
        for (const a of [14, w - 14]) {
          const start = (f.rise?.(a, 0.9) ?? 0) + 0.69;
          f.trimGrade = start - 0.91;
          glazing(f, p, a, start, 6.8, 7.63, { kind: 3, cols: 2, tint: iron });
          p.box(a, start + 8.2, 1.27, 8.44, 0.38, 3.13, zinc);
          f.trimGrade = 0;
        }
      }
    }
  }
  if (h > 28.9)
    glazing(f, p, x, h - 5.31, w - 0.42, 4.31, {
      kind: 5,
      cols: Math.max(1, Math.round(w / 5.42)),
      tint: aluminum,
    });
  p.box(x, h - 0.78, 0.27, w + 0.39, 0.49, 0.88, zinc);
  p.box(x, h - 0.29, 0.41, w + 0.59, 0.33, 1.08, light);
}

function draw(f, p) {
  if (f.base > 0) return;
  const distant = f.dist > (f.mobile ? 346 : 520);
  if (distant) {
    if (f.w > 12) {
      const curtain = f.front || (f.w > 53 && f.w < 55) || (f.w > 16 && f.w < 17) || (f.w > 83 && f.w < 86);
      const low = curtain ? 0.63 : f.h < 28 ? 13.1 : f.h - 5.27;
      p.glass(f.w / 2, low, 0.15, f.w - 0.27, f.h - low - 0.79, 5);
      p.box(f.w / 2, f.h - 0.78, 0.38, f.w + 0.42, 0.84, 1.2, aluminum);
    }
  }
  // The simplified glazing still sits on the same painted wall.
  const { w, bearing } = f;
  if (f.front) {
    if (!distant) atrium(f, p);
    russellPanels(f, p);
  } else if (w > 30 && w < 31 && bearing < 17) {
    f.tone = 0x95a0a4;
    if (!distant) signWall(f, p);
  } else if (w > 16 && w < 17 && bearing > 98 && bearing < 101) {
    if (!distant) entrance(f, p);
  } else if (w > 53 && w < 55 && bearing > 300) {
    if (!distant) gardenReturn(f, p);
  } else gym(f, p, distant);
}
