// Prospect Street. The upper gable, low wrap, office openings and garage
// bays sit on distinct spans of the original mesh.
import { rail } from "../district-stonework.mjs";
import {
  band,
  light,
  entrance,
  cornice,
  letters,
  facing,
  white,
  cream,
  bronze,
  ink,
  iron,
  slate,
  sand,
} from "./joinery.mjs";

const low = { minW: 2.2, minH: 5 };
const pearl = 0xf4f0e6,
  grey = 0x9c978c,
  brick = 0x854b38;
const sash = { frame: pearl, sill: pearl, kind: 0, rows: 2 };

export const prospect = {
  5920: { ...low, kind: "wood", tone: 0xb6aa96, bearing: 117, floors: 2, paint: storeAndGable },
  6033: {
    ...low,
    kind: "brick",
    tone: 0x744139,
    bearing: 117,
    use: "office",
    floors: 1,
    paint: stMary,
    seams: true,
  },
  6462: {
    ...low,
    kind: "brick",
    tone: brick,
    bearing: 118,
    use: "industrial",
    floors: 1,
    paint: prospectAuto,
    seams: true,
  },
};

function storeAndGable(f, p) {
  const { w, h, front } = f;
  const side = facing(f, 27);
  if (f.base > 13 && facing(f, 117)) {
    for (const [x, y, a, b] of [
      [7.63, 2.83, 2.83, 4.19],
      [22.61, 2.62, 2.94, 4.56],
      [11.05, 10.27, 2.48, 4.35],
      [18.65, 10.27, 2.47, 4.41],
    ])
      light(f, p, x, y, a, b, sash);
    for (const edge of [0, w]) {
      rail(p, edge, 10.18, 14.68, 19.89, 0.242, 0.82, 0.74, pearl);
      rail(p, edge, 9.56, 14.68, 19.27, 0.178, 0.22, 0.48, sand);
      const x = edge ? edge - 0.21 : 0.21;
      p.box(x, 0, 0.113, 0.38, 10.31, 0.34, pearl);
      p.box(edge ? edge - 1.77 : 1.77, 9.83, 0.218, 3.53, 0.49, 0.57, pearl);
    }
    return true;
  }
  if (side && h > 21) {
    for (const x of [2.68, 11.68]) light(f, p, x, 16.16, 2.82, 4.44, sash);
    cornice(f, p, pearl, 0.93);
    return true;
  }
  if (side && f.base > 13 && w > 13) {
    light(f, p, 7.06, 2.68, 2.25, 4.6, sash);
    cornice(f, p, pearl, 0.89);
    p.box(0.19, 0, 0.117, 0.37, h, 0.33, pearl);
    if (f.fine)
      for (let i = 0; i < 3; i++) p.box(0.52, 8.21 + i * 0.36, 0.16, 1.07 + i * 0.23, 0.23, 0.39, pearl);
    return true;
  }
  if (!(front || (side && w > 19 && !f.base))) return;
  band(f, p, 0, 0.73, 0.31, grey);
  band(f, p, 10.56, 1.43, 0.43, pearl);
  band(f, p, 11.82, 0.25, 0.78, white);
  if (front) {
    band(f, p, 0.71, 9.79, 0.123, pearl);
    for (const [x, a, n] of [
      [5.47, 7.81, 2],
      [25.46, 14.91, 3],
    ]) {
      light(f, p, x, 3.21, a, 7.02, {
        frame: pearl,
        kind: 1,
        rows: 2,
        cols: n,
        split: 0.764,
        bar: 0.19,
        sill: pearl,
        z: 0.331,
      });
      if (f.fine) {
        for (let i = 1; i < n * 4; i++)
          p.box(x + a * (i / (4 * n) - 0.5), 8.65, 0.411, 0.067, 1.56, 0.077, pearl);
        for (let i = 0; i < n; i++) {
          const u = x + a * ((i + 0.5) / n - 0.5),
            top = 8.46,
            end = 3.59 + 0.23 * ((i + n) % 3);
          p.box(u, end, 0.353, a / n - 0.29, top - end, 0.029, 0xbdb8aa);
          p.box(u, end - 0.07, 0.375, a / n - 0.26, 0.096, 0.056, grey);
        }
      }
      p.box(x, 1.16, 0.113, a - 0.16, 1.35, 0.26, white);
      for (let i = 0; i < n; i++)
        p.box(x + ((i + 0.5) / n - 0.5) * a, 1.34, 0.226, a / n - 0.69, 1.02, 0.16, 0xccc8bd);
    }
    entrance(f, p, 13.87, 4.42, 10.27, white, 0.25);
    entrance(f, p, w - 1.99, 3.05, 10.27, ink, 0.27);
    for (const x of [0.67, 10.58, 16.99, 33.94, w - 0.36]) p.box(x, 0.19, 0.239, 0.69, 10.57, 0.553, pearl);
    letters(f, p, 33.94, 6.43, 0.539, 0.67, 0.43, "213", bronze);
    if (f.fine)
      for (const x of [13.87, w - 1.99])
        for (let i = -2; i <= 2; i++) p.box(x + i * 0.54, 9.16, 0.472, 0.081, 1.07, 0.126, white);
  } else {
    // The photo shows a clipped door surround. Keep the City's
    // square corner and bring the return of the surround onto this face.
    p.box(1.37, 0.22, 0.085, 2.42, 10.34, 0.223, pearl);
    light(f, p, 1.41, 1.13, 1.43, 9.14, { frame: white, rows: 2, split: 0.85, kind: 4, z: 0.293 });
    light(f, p, 6.96, 7.92, 2.38, 1.32, { frame: pearl, kind: 4, cols: 2 });
    for (const x of [0.38, w - 0.34]) p.box(x, 0.26, 0.197, 0.71, 10.46, 0.491, pearl);
  }
  return true;
}

// The 2018 BZA packet labels the property 215–221. Scale the bay rhythm
// and two rear exits to this wall span. Bring the sills down to Walk grade.
function stMary(f, p) {
  const { w, h } = f;
  const brown = 0x39312d;
  if (f.front || facing(f, 207)) {
    band(f, p, h - 0.51, 0.49, 0.74, brown);
    band(f, p, h - 0.15, 0.22, 0.91, 0x598178);
  }
  if (f.front) {
    band(f, p, 0, 2.23, 0.088, brown);
    for (const [x, a] of [
      [5.12, 5.68],
      [13.66, 6.12],
      [37.77, 9.09],
      [49.71, 8.53],
      [61.94, 8.27],
    ]) {
      light(f, p, x, 2.36, a, 5.65, { frame: brown, kind: 1, cols: 2, sill: grey, head: bronze });
      if (f.fine) {
        const sill = x < 17 || x > 59 ? 2.62 : 5.79;
        p.box(x, sill, 0.21, a - 0.34, 7.88 - sill, 0.017, 0xa7a79c);
        for (let y = sill; y < 7.79; y += 0.35) p.box(x, y, 0.224, a - 0.32, 0.075, 0.025, 0x93958e);
      }
    }
    light(f, p, 21.19, 0.72, 4.94, 7.36, { frame: bronze, cols: 2, kind: 4 });
    entrance(f, p, 27.46, 5.94, 8.38, bronze);
    p.box(27.46, 8.61, 0.149, 5.86, 1.13, 0.34, brown);
    letters(f, p, 27.46, 8.74, 0.358, 2.83, 0.93, "215", cream);
    for (const x of [1, 9.46, 18.42, 32.19, 43.78, 55.71, w - 0.74]) p.box(x, 0, 0.097, 0.46, 9.62, 0.33, brown);
    roofApron(f, p);
  } else if (facing(f, 207) || facing(f, 297)) {
    const x = facing(f, 207) ? 3.29 : 30.12;
    p.box(x, 0.09, 0.092, 3.84, 7.36, 0.26, iron);
    p.box(x, 0.38, 0.208, 3.29, 6.71, 0.185, slate);
    p.box(x + 0.99, 3.58, 0.337, 0.43, 0.174, 0.181, sand);
    light(f, p, x, 5.19, 2.37, 1.42, { frame: slate, kind: 4, z: 0.442 });
  }
  return true;
}

// Follow only the two shallow roof slopes. Use the actual triangles and
// a folded edge of oxidized green along the hip, clear of the flat roof.
function roofApron(f, p) {
  if (!f.roof || !f.fine) return;
  for (const tri of f.roof) {
    const y = tri.map((a) => a[2]);
    if (Math.min(...y) > 10.4 || Math.max(...y) < 13.4) continue;
    const path = tri.map(([X, Y, h]) => [
      (X - f.X) * f.u + (Y - f.Y) * f.v,
      h + 0.105,
      (X - f.X) * f.v - (Y - f.Y) * f.u,
    ]);
    p.form(path, 0, 0x576a65, "plan");
  }
  for (let i = 0; i <= 24; i++) {
    const a = 2.55 + i * 2.64;
    p.form(
      [
        [a, 10.44, 0.07],
        [a + 0.073, 10.44, 0.07],
        [a + 0.073, 13.79, -2.23],
        [a, 13.79, -2.23],
      ],
      0,
      0x405951,
      "plan",
    );
  }
}

function serviceDoor(f, p, x, w, h, open) {
  p.box(x, 0, 0.135, w + 0.42, h + 0.16, 0.32, bronze);
  p.box(x, 0.07, 0.318, w - 0.17, h - 0.19, 0.093, open ? 0x282528 : slate);
  const gap = open ? h * 0.72 : 0.16;
  for (let y = gap; y < h - 0.11; y += 0.38) p.box(x, y, 0.371, w - 0.29, 0.31, 0.088, open ? iron : 0x73777a);
  if (!open) light(f, p, x, h * 0.46, w - 1.04, 1.66, { kind: 4, frame: iron, cols: 5, bar: 0.23, z: 0.48 });
  p.box(x, h, 0.243, w + 0.73, 0.22, 0.54, sand);
  for (const a of [x - w / 2, x + w / 2]) p.box(a, 0.11, 0.326, 0.23, h, 0.44, grey);
}

// Four of the five lanterns on the municipal roof are bright in the
// 2026 aerial. Color those slopes in place, leaving the fifth dark.
function roofLights(f, p) {
  if (!f.roof || f.dist > 317) return;
  for (const tri of f.roof) {
    const path = tri.map(([X, Y, z]) => [
      (X - f.X) * f.u + (Y - f.Y) * f.v,
      z + 0.073,
      (X - f.X) * f.v - (Y - f.Y) * f.u,
    ]);
    if (path.some(([x, y, d]) => y < 14.38 || d > 0 || (x < -24 && d < -24))) continue;
    if (!path.some(([, h]) => h > 17.2)) continue;
    p.form(path, 0, path[0][1] > 17 ? white : 0xc8d2d3, "plan");
  }
}

// A square flue sits just behind the little projecting office. Its
// top is visible in the oblique street view and the orthophoto. The
// municipal footprint peak is 30 ft. The 3D mesh stops at the roof lights.
// Draw only on the original supporting plane, without a height override.
function stack(f, p) {
  if (!f.roof || f.dist > 390) return;
  const supported = f.roof.some(
    (tri) =>
      tri.every(([, , y]) => Math.abs(y - 13.57) < 0.09) &&
      tri.some(([X, Y]) => (X - f.X) * f.u + (Y - f.Y) * f.v < -49),
  );
  if (!supported) return;
  const x = -14.27,
    z = -7.76,
    bottom = 13.47,
    top = 28.24,
    color = 0x764737;
  p.box(x, bottom, z, 2.19, top - bottom, 2.23, color);
  p.box(x, 13.59, z, 2.72, 0.63, 2.74, slate);
  if (f.fine) {
    for (let i = 0; i < 32; i++) {
      const y = 14.24 + i * 0.422;
      p.box(x, y, z, 2.215, 0.037, 2.253, 0xa07458);
      for (const side of [-1, 1]) {
        p.box(x + (i % 2 ? -0.48 : 0.24), y, z + side * 1.121, 0.047, 0.412, 0.037, 0xab876b);
        p.box(x + side * 1.1, y, z + (i % 2 ? 0.47 : -0.29), 0.037, 0.412, 0.047, 0xa67f66);
      }
    }
  }
  p.box(x, top - 0.7, z, 2.46, 0.44, 2.46, color);
  p.box(x, top - 0.3, z, 2.72, 0.3, 2.72, sand);
  p.box(x, top, z, 1.67, 0.054, 1.67, ink);
}

function prospectAuto(f, p) {
  const { w, h } = f;
  if (!facing(f, 118)) {
    f.tone = 0x724639;
    band(f, p, h - 0.27, 0.27, 0.34, sand);
    return true;
  }
  if (f.front) {
    f.tone = 0xe0ded4;
    f.kind = "concrete";
    roofLights(f, p);
    stack(f, p);
    serviceDoor(f, p, 16.42, 12.87, 10.31, true);
    serviceDoor(f, p, 35.32, 13.41, 10.31, false);
    for (const x of [5.38, 46.7]) light(f, p, x, 4.39, 4.11, 4.97, { kind: 4, cols: 3, rows: 3, frame: slate });
    band(f, p, 11.13, 2.11, 0.414, 0x284566);
    band(f, p, 11.05, 0.234, 0.461, 0xb13a34);
    letters(f, p, 23.11, 11.64, 0.451, 23.81, 1.25, "AUTO SERVICE", cream);
  } else if (w < 17) {
    f.kind = "concrete";
    f.tone = white;
    band(f, p, 0, 3.73, 0.143, slate);
    light(f, p, 7.13, 5.43, 11.26, 4.71, { kind: 4, cols: 4, frame: iron, sill: sand });
    cornice(f, p, slate, 0.6);
  } else {
    const granite = 0xb99276;
    serviceDoor(f, p, 18.52, 11.47, 10.79, true);
    for (const x of [6.27, 30.28]) {
      light(f, p, x, 5.01, 7.76, 6.67, { frame: bronze, kind: 4, cols: 5, rows: 4, bar: 0.12, sill: granite });
      p.box(x, 7.29, 0.31, 8.02, 0.29, 0.28, bronze);
    }
    for (const x of [1.11, 11.26, 25.66, w - 1.19]) {
      p.box(x, -0.31, 0.144, 2.29, h + 0.73, 0.41, 0x9a5941);
      p.box(x, 0, 0.253, 1.72, 12.16, 0.46, granite);
      p.box(x, 12.53, 0.439, 1.22, 1.14, 0.174, sand);
      p.box(x, h + 0.29, 0.262, 2.47, 0.28, 0.56, 0x744330);
      if (f.fine) {
        for (let i = 1; i <= 5; i++) p.box(x, i * 2.01, 0.491, 1.78, 0.057, 0.041, 0x8c624a);
      }
    }
    band(f, p, 11.85, 0.48, 0.75, granite);
    p.box(18.51, 12.5, 0.273, 13.34, 2.82, 0.651, cream);
    p.box(18.51, 15.29, 0.258, 13.63, 0.16, 0.722, bronze);
    letters(f, p, 18.51, 13.55, 0.633, 12.48, 1.57, "PROSPECT AUTO", 0x9f342d);
    letters(f, p, 18.51, 12.71, 0.64, 4.55, 0.753, "247", iron);
    p.box(11.21, 7.54, 0.526, 1.69, 1.09, 0.109, cream);
    letters(f, p, 11.21, 7.69, 0.606, 1.44, 0.72, "247", 0x9b302d);
  }
  return true;
}
