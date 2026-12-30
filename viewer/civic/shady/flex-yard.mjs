// Local coordinates of the long south recess. The field is lower than
// the court. Walk smooths the bank, so join both stair feet to terrain.
import { pivot } from "../../neighborhood-joinery.mjs";
import { rail } from "../../district-stonework.mjs";
import { blend } from "../ramp-rails.mjs";
import { guard } from "./seventh-windows.mjs";

const stone = 0xaaa195,
  white = 0xd0c6b5,
  iron = 0x625d56;
const ground = (f, x, z) => (f.rise?.(x, z) ?? 0) + 0.373;
export const landing = (f) => (f.rise ? 2.806 : 2.719);
export const eastTop = (f) => (f.rise ? 1.161 : 1.387);

function flagstones(p) {
  // The irregular pale squares run out from the small stair to the path.
  p.apron(
    [
      [7.45, -0.4],
      [20.21, -0.4],
      [20.54, 11.3],
      [17.37, 14.31],
      [17.37, 21.617],
      [11.184, 22.448],
      [11.184, 14.566],
      [7.45, 11.6],
    ],
    0x837a6a,
    false,
    "bed",
  );
  const shade = [0xc7c0ac, 0xb9b4a4, 0xd0c9b7, 0xc9bda7, 0xbab199];
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 4; i++) {
      if (j >= 4 && (i === 0 || i === 3)) continue;
      const x = 7.687 + 3.133 * i,
        z = 0.21 + 3.14 * j;
      p.apron(
        [
          [x, z + 0.094],
          [x + 2.973, z],
          [x + 3.021, z + 2.978],
          [x + 0.083, z + 3.06],
        ],
        shade[(j * 3 + i * 4) % shade.length],
        true,
      );
    }
}

// The survey catches the return of the handrail at the corner. Leave
// the long side of the stair open at the top where it turns to the door.
function steps(f, p) {
  const low = ground(f, 11.963, 5.789),
    high = landing(f);
  const level = (x) => (x <= 7.356 ? high : blend(low, high, (11.963 - x) / 4.607));
  p.box(3.643, -0.487, 4.183, 7.424, high + 0.292, 8.528, stone);
  p.box(3.67, high - 0.214, 4.218, 7.49, 0.216, 8.639, white);
  const dx = 4.607 / 5;
  for (let i = 0; i < 5; i++) {
    const x = 11.963 - dx * (i + 0.5),
      y = level(x);
    p.box(x, -0.321, 5.84, dx, y + 0.242, 5.285, stone);
    p.box(x + 0.054, y - 0.143, 5.84, dx + 0.116, 0.146, 5.348, white);
  }
  for (const z of [3.293, 8.364]) {
    guard(p, 7.356, z, 11.963, z, high, low);
    rail(p, 7.356, high - 0.29, 11.963, low - 0.29, z, 0.423, 0.256, iron);
  }
  guard(p, 7.356, 3.293, 7.356, 0.158, high, high);
  guard(p, 0.274, 8.364, 7.356, 8.364, high, high);
  return (x, z) => {
    if (x >= 0 && x <= 11.963 && z < 8.483 && z > (x > 7.356 ? 3.2 : 0)) return level(x);
  };
}

function field(f, p) {
  const front = 15.618,
    back = 13.752,
    high = eastTop(f),
    a = 36.697,
    b = 52.701;
  const height = (x, z) => blend(ground(f, x, front), high, (front - z) / (front - back));
  p.box((a + b) / 2, -0.425, 8.328, b - a, high + 0.3, 10.848, stone);
  p.box((a + b) / 2, high - 0.148, 8.34, b - a + 0.082, 0.149, 10.971, white);
  for (let i = 0; i < 2; i++) {
    const z = front - (i + 0.5) * 0.933,
      y = height(44.69, z);
    p.box((a + b) / 2, -0.421, z, b - a, y + 0.34, 0.942, stone);
    p.box((a + b) / 2, y - 0.136, z + 0.053, b - a + 0.056, 0.139, 1.039, white);
  }
  for (const x of [a + 0.255, b - 0.255]) {
    guard(p, x, front, x, back, height(x, front), high);
    guard(p, x, back, x, 9.195, high, high);
  }
  // The mapped eave and the normal two-foot clearance stop the
  // walker at the foot of this shallow flight. It needs no lift.
}

function fourSquare(p) {
  // The school photo and 2026 aerial agree on the rotation. Keep
  // the lines on the draped paving and split them at intersections.
  // Follow the turn in footpaths 223 and 224, including the two
  // short branches leading up to the doors.
  p.apron(
    [
      [-72.424, 17.793],
      [-66.95, 20.89],
      [-56.81, 21.78],
      [-54.56, 20.85],
      [-48.07, 21.14],
      [-43.09, 21.32],
      [-42.72, 20.58],
      [-33.92, 20.57],
      [-31.9, 23.98],
      [-29.7, 25.59],
      [-18.56, 25.68],
      [34.63, 18.93],
      [36.18, 17.94],
      [36.9, 13.7],
      [53.91, 13.65],
      [54.17, 17.59],
      [58.65, 17.46],
      [59.332, 24.78],
      [57.09, 24.79],
      [-28.59, 33.61],
      [-31.76, 34.97],
      [-33.54, 37.95],
      [-32.64, 42.25],
      [-39.24, 47.6],
      [-42.49, 44.69],
      [-55.26, 43.62],
      [-55.02, 34.16],
      [-59.99, 32.04],
      [-68.875, 31.797],
      [-82.266, 32.02],
      [-73.431, 29.8],
    ],
    0x736e67,
    true,
    "asphalt",
  );
  const q = pivot(p, -45.96, 31.91, -0.14);
  const line = (x, z, w, d, tint) =>
    p.apron([q.point(x, z), q.point(x + w, z), q.point(x + w, z + d), q.point(x, z + d)], tint, true, "stripe");
  for (const u of [-6.872, 0, 6.872]) {
    line(u - 0.116, -6.99, 0.232, 13.98, 0xf2eddf);
    for (const x of [-6.754, 0.118]) line(x, u - 0.116, 6.636, 0.232, 0xf2eddf);
  }
  for (const x of [-6.39, 0.475]) {
    const tint = x < 0 ? 0xe5c47b : 0xa7bcca;
    line(x, 6.334, 5.91, 0.157, tint);
    line(x, 0.44, 0.148, 5.896, tint);
  }
}

export function yard(f, p) {
  f.walkLevel = steps(f, p);
  field(f, p);
  flagstones(p);
  fourSquare(p);
  // Finish the south end of the brick, closing around the small tree.
  p.apron(
    [
      [-82.022, -11.042],
      [-82.005, -17.173],
      [-82.081, -37.305],
      [-81.739, -37.305],
      [-81.66, -11.61],
      [-71.009, -11.61],
      [-71.009, -7.81],
      [-77.59, -8.31],
      [-80.69, -6.015],
      [-81.577, -4.505],
      [-84.982, -10.992],
    ],
    0xb1735b,
    true,
    "brick",
  );
  p.apron(
    [
      [-80.69, -6.015],
      [-77.59, -8.31],
      [-71.009, -7.81],
      [-71, 8.62],
      [-69.92, 9.51],
      [-47.221, 9.493],
      [-44.55, 11.83],
      [-44.55, 19.841],
      [-43, 20.839],
      [-48.07, 21.14],
      [-54.56, 20.85],
      [-56.81, 21.78],
      [-66.95, 20.89],
      [-72.424, 17.793],
      [-76.627, 14.441],
      [-77.88, 9.63],
      [-77.79, 5.289],
      [-76.384, 0.329],
      [-81.577, -4.505],
    ],
    0x69543f,
    true,
    "bed",
  );
  for (const [x, z] of [
    [-84.625, -14.854],
    [-79.271, -9.897],
  ]) {
    p.apron(
      [
        [x - 1, z - 1],
        [x + 1, z - 1],
        [x + 1, z + 1],
        [x - 1, z + 1],
      ],
      0xd3cab7,
      true,
      "stripe",
    );
  }
}
