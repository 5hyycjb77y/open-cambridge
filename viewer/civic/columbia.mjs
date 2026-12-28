import { rail, stroke } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";
import { porch, board } from "./columbia-porch.mjs";
import { seamedPlane } from "./standing-seams.mjs";
import { columbiaShell, peak } from "./columbia-roof.mjs";
export const columbia = {
  name: "Kingdom Empowerment Center",
  kind: "wood",
  tone: 0xece2cc,
  roof: 0x645b55,
  frontWidth: 20.957,
  bearing: 113.359,
  groundSection: true,
  floors: 2,
  minW: 2.9,
  minH: 4,
  seams: true,
  peak,
  displayShape: columbiaShell,
  shapeNote:
    "The 2021 laser sections separate the shallow aisle from the nave and lower the small gable on Columbia Street by nearly five feet.",
  draw,
};

const plaster = 0xece2cc,
  white = 0xfff9e8,
  cream = 0xf3ead6,
  dull = 0xbfb29c,
  grey = 0x928878,
  smoke = 0x80776c,
  slate = 0x584b41,
  brick = 0x82533f;
function sash(f, p, x, y, w, h, z = 0.25, cols = 1) {
  p.box(x, y - 0.186, z - 0.201, w + 0.856, h + 0.461, 0.293, white);
  glazing(f, p, x, y, w, h, { kind: 1, tint: dull, cols, z, transom: h > 4 ? 1.52 : 1 });
  p.box(x, y - 0.274, z + 0.02, w + 0.683, 0.167, 0.489, cream);
  if (f.fine) p.box(x, y + h + 0.19, z - 0.013, w + 0.751, 0.167, 0.399, dull);
}
function verge(p, x, y, X, Y, z, w = 0.412) {
  rail(p, x, y - 0.38, X, Y - 0.38, z - 0.17, w + 0.21, 0.572, dull);
  rail(p, x, y - 0.18, X, Y - 0.18, z, w, 0.425, cream);
  rail(p, x, y + 0.061, X, Y + 0.061, z + 0.019, 0.112, 0.552, white);
  rail(p, x, y + 0.178, X, Y + 0.178, z - 0.057, 0.148, 0.692, slate);
}
function cap(f, p) {
  if (f.roof?.length !== 45) return;
  const { X, Y, u, v } = f;
  for (const face of f.roof) {
    const tri = face.map(([a, b, h]) => [(a - X) * u + (b - Y) * v, (a - X) * v - (b - Y) * u, h]);
    seamedPlane(f, p, tri, () => ({ tone: 0x675b52, seam: 0x4c423b, courses: true, spacing: 0.606 }));
  }
  // White plant enclosure, with three dark fans along its short edge.
  for (let j = 0; j < 3; j++) {
    const z = -91.941 - 2.32 * j;
    p.column(16.04, 29.431, z, 1.989, 0.252, smoke);
    p.column(16.04, 29.653, z, 1.534, 0.178, 0x3f3e39);
    if (f.fine) for (let k = 0; k < 3; k++) p.box(16.04, 29.831, z, 1.524, 0.049, 0.07, grey, 0, (k * Math.PI) / 3);
  }
  p.box(24.62, 22.83, -88.237, 15.63, 7.97, 1.45, grey);
  p.box(24.62, 30.719, -88.26, 15.91, 0.249, 1.617, 0x89968b);
}
function high(f, p) {
  const x = 25.926,
    z = -9.608;
  for (const s of [-1, 1]) {
    verge(p, x, 38.514, x + s * (s < 0 ? 12.97 : 13.959), s < 0 ? 21.11 : 19.795, -8.107, 0.733);
    const c = x + s * 2.323;
    for (const y of [14.78, 21.37])
      glazing(f, p, c, y, 4.256, y > 20 ? 6.463 : 5.164, {
        z: z + 0.241,
        kind: 1,
        tint: dull,
        cols: 2,
        bar: 0.132,
      });
    p.box(x + s * 4.71, 14.31, z + 0.109, 0.483, 13.86, 0.356, cream);
  }
  p.box(x, 14.3, z + 0.151, 0.527, 13.92, 0.351, dull);
  p.box(x, 20.131, z + 0.114, 9.74, 1.122, 0.389, dull);
  p.box(x, 28.034, z + 0.207, 10.28, 0.294, 0.633, white);
  p.box(x, 28.296, z + 0.206, 10.61, 0.162, 0.784, dull);
  // Staggered fish-scale shingles only in the small field above the windows.
  if (f.dist < (f.mobile ? 98 : 175)) {
    for (let j = 0; j < 15; j++) {
      const y = 28.65 + 0.49 * j;
      const count = (36.25 - y) / 1.36 - 0.46;
      for (let k = -11 + (j % 2) / 2; k <= 11; k++) {
        const a = k * 0.613;
        if (Math.abs(a) > count) continue;
        p.form(
          [
            [x + a - 0.302, y + 0.474],
            [x + a + 0.302, y + 0.474],
            [x + a + 0.302, y + 0.122],
            [x + a + 0.157, y],
            [x + a - 0.157, y],
            [x + a - 0.302, y + 0.122],
          ],
          z + 0.101,
          (j + Math.abs(k)) % 3 < 1 ? cream : 0xe4d9c0,
        );
        stroke(p, x + a - 0.168, y, x + a + 0.16, y, z + 0.124, 0.035, dull);
      }
    }
  }
  p.box(x, 32.178, z + 0.134, 1.012, 1.569, 0.22, grey);
  for (let j = 0; j < 6; j++) p.box(x, 32.166 + j * 0.263, z + 0.291, 1.062, 0.116, 0.133, cream);
}
function small(f, p) {
  verge(p, -0.357, 12.526, 11.47, 20.138, 0.328);
  verge(p, 11.47, 20.138, 21.05, 13.642, 0.328);
  p.form(
    [
      [10.417, 15.324],
      [12.517, 15.324],
      [12.517, 16.628],
      [11.47, 17.213],
      [10.417, 16.628],
    ],
    0.179,
    slate,
  );
  for (let j = 0; j < 4; j++) p.box(11.47, 15.403 + j * 0.37, 0.226, j === 3 ? 1.71 : 2.148, 0.131, 0.2, dull);
  for (const x of [4.35, 15.981]) sash(f, p, x, 6.125, 1.486, 5.529);
  p.box(11.486, 2.69, 0.15, 0.272, 11.158, 0.414, cream);
  p.box(11.486, 2.61, 0.216, 0.408, 0.478, 0.518, dull);
  p.box(16.11, 13.131, 0.215, 9.37, 0.36, 0.449, plaster);
  // Narrow secondary peak and rake above the window beside the board.
  p.form(
    [
      [11.48, 13.22],
      [20.73, 13.22],
      [20.73, 13.819],
      [15.988, 16.578],
      [11.48, 13.819],
    ],
    0.414,
    plaster,
  );
  for (let j = 0; j < 7; j++) {
    const w = 8.644 - j * 1.236;
    p.box(15.988, 13.715 + j * 0.404, 0.439, w, 0.086, 0.081, dull);
  }
  for (const s of [-1, 1]) verge(p, 15.988, 16.578, 15.988 + s * 4.825, 13.48, 0.687, 0.199);
  board(f, p);
}
function east(f, p) {
  for (const [x, w] of [
    [6.11, 3.8],
    [23.66, 4.66],
    [42.556, 4.28],
  ])
    sash(f, p, x, 8.34, w, 8.525, 0.268, 2);
  p.box(f.w / 2, 18.57, 0.29, f.w + 0.28, 0.39, 0.824, dull);
  p.box(f.w / 2, 18.91, 0.33, f.w + 0.55, 0.235, 0.942, cream);
  for (const x of [0.45, 53.75]) p.box(x, 1.369, 0.257, 0.228, 17.51, 0.283, dull);
  for (let j = 0; j < 9; j++) p.box(3 + j * 6.296, 19.394 - j * 0.081, -0.336, 0.125, 0.947, 0.17, 0x53463b);
  p.box(52.734, 2.57, 0.869, 2.36, 20.134, 1.68, brick);
  p.box(52.734, 22.374, 0.869, 2.68, 0.532, 1.983, grey);
}
function foundation(f, p, a = 0, b = f.w) {
  const x = (a + b) / 2;
  p.box(x, -0.511, 0.058, b - a, 3.178, 0.171, grey);
  p.box(x, 2.493, 0.179, b - a + 0.142, 0.132, 0.273, smoke);
  p.box(x, 2.626, 0.159, b - a + 0.079, 0.193, 0.358, cream);
  for (const x of [a + 0.154, b - 0.154]) p.box(x, 2.781, 0.091, 0.287, f.h - 3.039, 0.232, cream);
}
function draw(f, p) {
  const w = f.w,
    at = (width) => Math.abs(w - width) < 0.09;
  if (f.base > 0) {
    if (f.base > 22) {
      f.kind = "metal";
      f.tone = 0xbab6a6;
    }
    return true;
  }
  if (f.front) {
    foundation(f, p);
    cap(f, p);
    high(f, p);
    small(f, p);
  } else if (at(18.27)) {
    foundation(f, p, 7.54);
    foundation(f, p, 0, 0.73);
    porch(f, p);
    verge(p, 7.61, 12.832, 13.21, 16.2, 0.359, 0.271);
    verge(p, 13.21, 16.2, 18.596, 14.032, 0.359, 0.271);
    sash(f, p, 13.21, 6.359, 1.407, 5.521);
    p.box(17.934, 2.883, 0.254, 0.195, 11.363, 0.231, cream);
    p.box(18.065, 2.739, 0.218, 0.358, 0.334, 0.365, dull);
    // Stop the gate at the edge of 86-44. The long City fence continues
    // across a different lot and stays in the ordinary furniture pass.
    for (let i = 0; i < 12; i++)
      p.box(19.434, 0.371 + i * 0.414, 0.02, 2.294, 0.395, 0.171, i % 3 ? 0xa36b42 : 0x96613c);
    for (const a of [18.378, 20.49]) p.box(a, 0.34, 0.122, 0.209, 5.121, 0.226, 0x855438);
    rail(p, 18.378, 5.093, 20.49, 0.741, 0.167, 0.175, 0.173, 0xb77b50);
  } else if (at(56.17)) {
    foundation(f, p);
    east(f, p);
  } else if (at(9.29)) {
    foundation(f, p);
    sash(f, p, 4.244, 7.872, 2.942, 5.223, 0.274, 2);
    p.box(w / 2, 13.653, 0.201, w + 0.486, 0.366, 0.729, dull);
  } else if (at(39.26) || at(26.51)) {
    foundation(f, p);
    p.box(w / 2, f.h - 0.29, 0.219, w + 0.08, 0.314, 0.597, dull);
    if (at(39.26)) for (const x of [7.32, 24.61]) sash(f, p, x, 6.01, 2.911, 5.85, 0.226, 2);
  } else {
    f.tone = brick;
    f.kind = "brick";
    p.box(w / 2, -0.3, 0.092, w, 2.732, 0.191, smoke);
    if (at(21.71)) {
      verge(p, 0, 19.221, 10.04, 32.656, 0.29);
      verge(p, 10.04, 32.656, w, 20.319, 0.29);
      for (const x of [6.11, 13.128]) sash(f, p, x, 9.34, 3.993, 8.701, 0.298, 2);
    }
  }
  return true;
}
