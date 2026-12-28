// Moore Youth Center on Hoyt Field. The parking facade changes from
// a gable to a low eave and then folds twice around the projecting bay.
import { rail, disk } from "../district-stonework.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { glazing } from "./glazing.mjs";
import { seamedPlane } from "./standing-seams.mjs";

const brick = 0x844c38,
  soldier = 0x925f48,
  concrete = 0xaaa49a,
  dark = 0x3d3530,
  silver = 0xbcc4bc,
  slate = 0x65696b,
  white = 0xe5e6db,
  steel = 0x535956;
export const moore = {
  name: "Moore Youth Center",
  frontWidth: 71.472,
  bearing: 265.3961,
  kind: "brick",
  tone: brick,
  roof: 0x787b7e,
  floors: 1,
  seams: true,
  draw,
};

const metal = { tone: 0x81898c, seam: 0x4a5258, lip: 0xb4bab9, spacing: 1.812 };
function finish({ low, center }) {
  if (low > 21.7) return { ...metal, spacing: 1.392, tone: 0x939a9d };
  if (center > 71) return { ...metal, spacing: 1.525, tone: 0x858f94 };
  return metal;
}
export function mooreRoof(f, p) {
  if (f.roof?.length !== 59) return;
  const { X, Y, u, v } = f;
  const plates = f.roof.map((tri) =>
    tri.map(([x, y, h]) => [(x - X) * u + (y - Y) * v, (x - X) * v - (y - Y) * u, h]),
  );
  if (
    !plates.some((t) =>
      t.some(([x, z, h]) => Math.abs(x - 90.41) < 0.02 && Math.abs(z - 19.59) < 0.02 && Math.abs(h - 12.2) < 0.02),
    )
  )
    return;
  for (const t of plates) seamedPlane(f, p, t, finish);
  // Finish only the 3 short gables, one per light on the higher slope.
  for (const [a, z] of [
    [42.344, -24.858],
    [55.68, -24.858],
    [67.48, -24.98],
  ]) {
    p.box(a, 17.84, z, 5.893, 4.246, 0.276, slate);
    glazing(f, p, a, 18.414, 4.88, 3.21, { z: z + 0.169, cols: 3, tint: silver, bar: 0.132, kind: 5 });
    for (const s of [-1, 1]) rail(p, a + 3.13 * s, 22.028, a - 0.18, 23.217, z + 0.188, 0.176, 0.441, silver);
  }
  // Aerial and laser returns show a high screen in front of a lower
  // platform. Its open frame casts a thin broken shadow on the roof.
  const y = 21.84;
  p.box(55.83, 13.2, -8.36, 37.38, 3.32, 8.99, 0x918d83);
  p.box(55.83, 16.45, -8.38, 37.92, 0.47, 9.37, silver);
  p.box(55.78, 16.9, -9.33, 8.869, 4.26, 8.497, concrete);
  p.box(55.78, 21.039, -9.33, 9.11, 0.269, 8.676, 0xacb0ac);
  p.box(55.72, y - 0.62, -4.08, 37.29, 0.82, 0.743, white);
  if (f.dist > 397) return;
  for (let i = 0; i < 8; i++) {
    const x = 37.52 + i * 5.226;
    p.box(x, 15.19, -4.045, 0.398, 6.57, 0.625, silver);
    p.box(x, 16.89, -11.998, 0.363, 1.266, 0.415, slate);
    p.box(x, 18.04, -10.266, 0.309, 0.292, 4.31, white);
  }
  for (const x of [40.49, 46.59, 64.19, 70.52]) {
    p.box(x, 16.52, -8.69, 5.43, 1.88, 6.23, concrete);
    p.column(x, 18.412, -8.69, 3.77, 0.27, steel);
    p.column(x, 18.678, -8.69, 0.872, 0.085, silver);
  }
}
function windowBay(f, p, x, w = 4.29, y = 3.06, h = 6.24) {
  glazing(f, p, x, y, w, h, { tint: dark, z: 0.176, cols: 1, kind: 1, transom: 2.05, bar: 0.183 });
  p.box(x, y - 0.336, 0.294, w + 0.53, 0.287, 0.611, concrete);
  p.box(x, y + h + 0.157, 0.103, w + 0.472, 0.608, 0.374, soldier);
  p.box(x, y + h - 2.037, 0.341, w + 0.113, 0.164, 0.167, dark);
  p.box(x, y + h - 1.927, 0.341, 0.141, 1.961, 0.158, dark);
  if (f.fine)
    for (let j = 1; j <= 12; j++)
      p.box(x + (j / 13 - 0.5) * (w + 0.422), y + h + 0.19, 0.313, 0.036, 0.551, 0.062, 0xb28770);
}
function entrance(f, p) {
  const a = 66.89;
  f.recess = arcade(f, 9.714, [
    [-Infinity, a - 2.995, 0],
    [a - 2.995, a + 2.995, 0.82],
    [a + 2.995, Infinity, 0],
  ]);
  p.box(a, -0.31, 0.316, 6.346, 0.649, 2.577, concrete);
  p.box(a, 0.198, -0.477, 5.97, 9.327, 0.52, steel);
  glazing(f, p, a + 1.071, 0.534, 3.369, 7.008, { z: -0.136, kind: 3, tint: silver, bar: 0.202 });
  glazing(f, p, a - 1.91, 0.534, 1.774, 7.008, { z: -0.131, tint: silver, bar: 0.19 });
  glazing(f, p, a, 7.821, 5.692, 1.58, { z: -0.119, kind: 4, tint: silver, bar: 0.146 });
  p.box(a - 1.994, 3.446, 0.072, 1.799, 0.188, 0.214, silver);
  p.box(a + 0.989, 3.446, 0.072, 3.596, 0.231, 0.217, silver);
  p.box(a - 0.286, 3.374, 0.223, 0.138, 1.923, 0.219, silver);
  p.box(a, 9.533, 0.178, 6.31, 0.259, 0.497, concrete);
  p.box(a - 3.572, 4.173, 0.139, 0.52, 0.84, 0.283, dark);
  disk(p, a - 3.572, 4.661, 0.319, 0.174, white, 12);
  p.box(a - 0.944, 7.786, 0.016, 0.145, 1.587, 0.234, silver);
  p.sign(a + 1.009, 8.541, 0.121, 3.363, 0.818, "MOORE", null, white);
  p.sign(a + 1.009, 7.929, 0.13, 3.445, 0.596, "Youth Center", null, white);
  // Short seat between the window and door, with the path left free.
  for (const u of [58.18, 61.47]) p.box(u, 0.18, 2.727, 0.226, 2.76, 1.408, dark);
  for (const z of [2.26, 2.87, 3.48]) p.box(59.826, 1.528, z, 4.89, 0.219, 0.512, 0x614635);
  p.box(59.826, 2.188, 2.191, 4.886, 0.812, 0.156, 0x614635);
}
function draw(f, p) {
  const { w, h, bearing } = f;
  if (f.base || w < 9) return;
  p.box(w / 2, -0.45, 0.112, w, 1.032, 0.367, 0x6a5750);
  const eave = () => {
    p.box(w / 2, h - 0.685, 0.418, w + 0.443, 0.571, 1.292, dark);
    p.box(w / 2, h - 0.208, 0.76, w + 0.72, 0.252, 1.059, slate);
  };
  if (f.front) {
    mooreRoof(f, p);
    for (const x of [8.77, 16.64, 24.51, 43.01, 51.93]) windowBay(f, p, x);
    for (const x of [-0.316, 35.164]) {
      rail(p, x, h - 0.163, 19.61, 21.987, 0.388, 0.664, 1.419, dark);
      rail(p, x, h + 0.132, 19.61, 22.281, 0.799, 0.227, 1.172, slate);
    }
    p.box(53.263, h - 0.591, 0.36, 36.793, 0.531, 1.511, dark);
    p.box(53.263, h - 0.123, 0.882, 36.793, 0.183, 1.111, slate);
    for (const x of [34.65, 70.746]) p.column(x, 0.17, 0.341, 0.311, h - 0.419, slate);
    entrance(f, p);
  } else if (w > 26 && w < 28) {
    eave();
    for (let j = 0; j < 3; j++) windowBay(f, p, w / 2 + (j - 1) * 7.17, 4.565);
    // Two narrow snow rails and their supports just above the eave.
    for (const y of [0.483, 0.806]) p.box(w / 2, h + y, -0.657, w - 1.49, 0.092, 0.102, silver);
    for (let j = 0; j <= 11; j++) p.box(0.825 + ((w - 1.65) * j) / 11, h + 0.27, -0.69, 0.112, 0.604, 0.18, slate);
  } else if (bearing > 82 && bearing < 89 && w > 91) {
    eave();
    for (let j = 0; j < 10; j++) windowBay(f, p, 5.461 + j * 9.616, 5.374, 7.233, 4.824);
  } else if (bearing > 174 && bearing < 179) {
    eave();
    for (const x of [9.85, 18.31, 26.65, 35.02, 57.13, 65.46]) windowBay(f, p, x);
    glazing(f, p, 46.122, 0.536, 6.41, 7.971, { cols: 2, tint: dark, kind: 3 });
    p.box(46.122, 8.82, 1.523, 8.627, 0.371, 3.436, slate);
  } else if (w > 19) {
    eave();
    for (let i = 0; i < 4; i++) windowBay(f, p, (w * (i + 0.5)) / 4, 4.57, h > 14 ? 5.46 : 3.06);
  }
}
