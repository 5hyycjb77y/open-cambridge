// Francis J. McCrehan Memorial Bath House, facing the Rindge service
// drive. The measured long façades stop at the eaves, not the chimney.
import { rail } from "../district-stonework.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { seamedPlane } from "./standing-seams.mjs";
import { deck } from "./mccrehan-deck.mjs";
import { poolSurface } from "./mccrehan-water.mjs";

const metal = 0x619485,
  green = 0x3e665d,
  graphite = 0x414340,
  stone = 0xa59e91,
  steel = 0x829192,
  bright = 0xc9d0cd,
  silver = 0xb9c2bc,
  ivory = 0xf4edd6;

export const mccrehan = {
  name: "Francis J. McCrehan Memorial Pool",
  kind: "brick",
  tone: 0x844f40,
  roof: metal,
  bearing: 178.1944,
  frontWidth: 74.339,
  floors: 1,
  groundSection: true,
  seams: true,
  paintedYard: true,
  poolSurface,
  shapeNote:
    "The bathhouse roof and the large basin follow City geometry. The smaller basin became a spray deck. The entrance, lettering, equipment and summer water are illustrated.",
  draw,
};

function roof(f, p) {
  if (f.roof?.length !== 6) return;
  const { X, Y, u, v } = f;
  const finish = ({ dz }) => ({ tone: dz < 0 ? 0x76a494 : 0x629589, seam: green, lip: 0xadc2b4, spacing: 1.506 });
  for (const face of f.roof) {
    seamedPlane(
      f,
      p,
      face.map(([x, y, h]) => [(x - X) * u + (y - Y) * v, (x - X) * v - (y - Y) * u, h]),
      finish,
    );
  }
  p.box(f.w / 2, 18.526, -23.25, f.w + 1.992, 0.433, 0.885, metal);
  p.box(37.163, 22.681, -23.19, 3.966, 0.396, 3.997, stone);
  p.column(37.163, 23.026, -23.19, 1.761, 0.216, graphite);
  p.column(37.163, 23.111, -23.19, 1.317, 0.136, 0x282a29);
  for (const [x, z] of [
    [13.65, -11.88],
    [22.34, -30.28],
    [50.1, -33.52],
    [72.61, -33.13],
  ]) {
    const y = 9.497 + Math.min(-z * 0.394, (45.71 + z) * 0.408);
    p.column(x, y - 0.1, z, 0.268, 1.479, steel);
    p.column(x, y + 1.267, z, 0.38, 0.198, silver);
  }
}

function louver(f, p, x, y, w, h, z = 0.12) {
  p.box(x, y, z, w, h, 0.27, graphite);
  p.box(x, y - 0.068, z + 0.14, w + 0.347, 0.169, 0.681, stone);
  if (f.dist > 184) return;
  const n = Math.floor(h / 0.193);
  for (let i = 0; i < n; i++) p.box(x, y + 0.065 + (i * h) / n, z + 0.173, w - 0.321, 0.078, 0.111, steel);
}
function door(f, p, x, pair = false, d = 0) {
  const y = (f.rise?.(x) ?? 0) + 0.36,
    w = pair ? 6.587 : 3.493;
  p.box(x, y - 0.143, 0.097 - d, w + 0.312, 7.422, 0.24, graphite);
  p.box(x, y - 0.075, 0.191 - d, w, 7.233, 0.188, steel);
  p.box(x, y - 0.024, 0.302 - d, w - 0.12, 0.754, 0.081, silver);
  if (pair) p.box(x, y, 0.319 - d, 0.076, 7.18, 0.108, graphite);
  for (const s of pair ? [-1, 1] : [1]) {
    const a = x + s * (pair ? 0.36 : w / 2 - 0.389);
    p.box(a, y + 3.008, 0.331 - d, 0.147, 0.341, 0.189, graphite);
    p.box(a + (pair ? 1 : -1) * s * 0.176, y + 3.176, 0.517 - d, 0.544, 0.097, 0.086, bright);
  }
  p.box(x, y + 7.257, 0.187 - d, w + 0.671, 0.271, 0.726, stone);
}

function entrance(f, p) {
  const x = f.w / 2,
    d = 2.371,
    half = 5.371;
  f.recess = arcade(f, 8.173, [
    [-Infinity, x - half, 0],
    [x - half, x + half, d],
    [x + half, Infinity, 0],
  ]);
  for (const s of [-1, 1]) {
    p.box(x + s * half, 0, -d / 2, 0.232, 8.187, d + 0.113, stone);
    p.box(x + s * (half + 1), 5.97, 0.241, 0.937, 0.548, 0.52, graphite);
    p.box(x + s * (half + 1), 5.987, 0.509, 0.616, 0.397, 0.132, ivory);
    louver(f, p, x + s * 20.11, 6.661, 5.813, 1.587);
  }
  p.box(x, 8.093, -d / 2, half * 2, 0.134, d + 0.082, stone);
  p.box(x, 0.16, -d / 2 + 0.183, half * 2, 0.212, d + 0.431, stone);
  door(f, p, x, true, d);
  p.sign(x, 8.113, 0.299, 18.419, 1.024, "FRANCIS J. McCREHAN MEMORIAL POOL", 0x2b504b, ivory);
  p.apron(
    [
      [20.22, 0.08],
      [51.13, 0.08],
      [55.07, 3.21],
      [19.846, 3.21],
    ],
    0xccc5b8,
  );
}
function gable(f, p) {
  const x = f.bearing > 200 ? 22.43 : 23.24;
  for (const [a, b] of [
    [-0.87, x],
    [f.w + 0.87, x],
  ]) {
    rail(p, a, 9.157, b, 18.655, 0.411, 0.506, 1.373, green);
    rail(p, a, 9.389, b, 18.91, 0.461, 0.148, 1.473, metal);
  }
  louver(f, p, x, 11.21, 6.236, 3.591);
  if (f.bearing > 200) {
    // Low bank against the western wall, approximately four feet high.
    p.box(19.61, -0.389, 1.353, 15.521, 4.369, 2.795, 0x93948e);
    p.box(19.61, 3.982, 1.412, 15.751, 0.394, 3.056, silver);
    for (let j = 0; j <= 4; j++) p.box(11.932 + j * 3.847, 0.094, 2.797, 0.167, 3.964, 0.207, steel);
    door(f, p, 35.234);
  } else {
    door(f, p, 31.92, true);
    louver(f, p, 12.35, 1.989, 6.12, 4.97);
  }
}
function draw(f, p) {
  if (f.base > 9) return;
  const { w, h } = f;
  if (w < 50) {
    gable(f, p);
    return;
  }
  p.box(w / 2, h - 0.532, 0.694, w + 1.913, 0.307, 1.897, graphite);
  p.box(w / 2, h - 0.237, 1.618, w + 2.053, 0.33, 0.386, green);
  p.box(w / 2, h + 0.061, 1.693, w + 2.212, 0.119, 0.44, metal);
  for (const a of [0.787, w - 0.787]) {
    p.column(a, -0.168, 0.316, 0.384, h - 0.121, green);
    rail(p, a - 0.289, 1.018, a, 0.53, 0.332, 0.411, 0.412, green);
  }
  if (f.front) {
    entrance(f, p);
    roof(f, p);
    deck(f, p);
  } else {
    door(f, p, 10.366);
    door(f, p, 36.921, true);
    door(f, p, 63.28);
    louver(f, p, 19.573, 5.923, 5.447, 1.82);
    louver(f, p, 54.441, 5.923, 5.447, 1.82);
  }
}
