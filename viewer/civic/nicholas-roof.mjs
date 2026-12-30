// Two different solar fields at the Nicholas Athletic Center. The ice
// rink slopes toward the diamond. The gym is turned to Gerry's Landing.
// Clip each group to its own survey triangles, including the re-entrant
// corner by the clock. All dimensions and offsets are in Walk feet.
import { panel } from "./solar-field.mjs";
import { pivot } from "../neighborhood-joinery.mjs";

const rink = [
  [12, 112, -86, -76],
  [5, 112, -76, -59.5],
  [15, 112, -59.5, -54.2],
  [42.3, 112, -54.2, -48.2],
  [45.6, 112, -48.2, -43],
  [49, 112, -43, -37.2],
  [49, 105.6, -37.2, -26.1],
  [49, 109, -26.1, -20.6],
  [49, 112, -20.6, -15],
  [49, 86, -15, -9.5],
  [96, 112, -15, -9.5],
  [49, 112, -9.5, -4],
  [116, 193.7, -86, -75.3],
  [116, 190.4, -75.3, -47.8],
  [116, 197.4, -47.8, -42.3],
  [119.4, 200.9, -42.3, -36.8],
  [122.6, 204.3, -36.8, -31.3],
  [119.4, 211.1, -31.3, -25.8],
  [116, 221.4, -25.8, -20.3],
  [116, 238.3, -20.3, -14.8],
  [119.4, 174.2, -14.8, -9.3],
  [181, 235, -14.8, -9.3],
  [119.4, 235, -9.3, -4],
];
const gym = [
  [7, 32, -61.7, -6.2],
  [32, 52, -78.3, -6.2],
  [52, 72, -72.8, -6.2],
  [72, 97, -94.9, -6.2],
  [97, 132, -72.8, -6.2],
  [132, 142, -94.9, -6.2],
];

export function athleticRoof(f, p) {
  const turn = ((f.bearing - 70.8316) * Math.PI) / 180;
  const c = Math.cos(turn),
    s = Math.sin(turn);
  const east = pivot(p, 349, -64.1, turn);
  for (const tri of f.roof ?? []) {
    const points = tri.map(([x, y, h]) => [
      (x - f.X) * f.u + (y - f.Y) * f.v,
      (x - f.X) * f.v - (y - f.Y) * f.u,
      h,
    ]);
    if (points.every(([, , h]) => Math.abs(h - 47.729) < 0.08)) {
      const flat = points.map(([x, z, h]) => [(x - 349) * c - (z + 64.1) * s, (x - 349) * s + (z + 64.1) * c, h]);
      panel(f, east, flat, 0x344253, 0, gym, 5, 5.55, 7);
    } else if (points.every(([, , h]) => h < 35.1) && points.some(([, z]) => z > -2)) {
      panel(f, p, points, 0x334760, 0, rink, 3.4, 5.5, 8.2);
    }
  }
}
