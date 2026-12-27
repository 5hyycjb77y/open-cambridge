// 315 Broadway and 166 Prospect belong to different sides of the same
// two-storey City solid. The shorter, striped face fronts Broadway.
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { band, facing, letters, light } from "./joinery.mjs";
import { shrub } from "./shed-parts.mjs";

export const prospectCorner = {
  5389: {
    address: "315 Broadway",
    bearing: 207,
    frontWidth: 31.14,
    kind: "brick",
    tone: 0x984f3d,
    minH: 5,
    minW: 2.2,
    floors: 2,
    use: "office",
    paint: offices,
    exteriorNote:
      "The 315 Broadway sign and the short flight facing the sidewalk come from the September 2024 corner view and the aerials. The bays behind trees, courtyard door and rear treads are estimates.",
  },
};

const cream = 0xc3a681,
  dark = 0x393939,
  cap = 0x646663,
  stone = 0xafa998;

function glazing(f, p, x, w, n, y = 15.04, h = 5.84) {
  light(f, p, x, y, w, h, { frame: dark, cols: n, bar: 0.17, kind: 4 });
  p.box(x, y - 0.14, 0.197, w + 0.17, 0.14, 0.41, cap);
}

// The front stairs turn left along the building. The 2026 overhead view
// shows a narrow landing and two nosings west of the door. Keep the
// outer rail over the landing, leaving a level tread across the opening.
function steps(f, p) {
  const x = 28.62,
    top = ground(f, 23.95, 1.45) + 1.47;
  const depth = 2.97;
  p.box(28.58, top - 2.11, 1.42, 4.91, 2.11, 3.11, stone);
  for (let i = 0; i < 2; i++) {
    const high = top - (i + 1) * 0.49,
      u = 25.53 - i * 1.17;
    p.box(u, high - 1.36, depth / 2, 1.21, 1.36, depth, stone);
    p.box(u, high - 0.12, depth / 2, 1.28, 0.12, depth + 0.11, 0x898681);
  }
  door(f, p, x, 3.18, 6.81, dark, 0.211, top + 0.12);
  p.box(x, top + 0.59, 0.368, 2.85, 2.7, 0.064, 0x6e7970);
  if (f.fine) {
    rail(p, 24.12, top + 1.92, 26.16, top + 2.87, depth - 0.1, 0.114, 0.121, dark);
    rail(p, 26.16, top + 2.87, 30.82, top + 2.87, depth - 0.1, 0.114, 0.121, dark);
    for (const u of [24.12, 26.16, 30.82])
      p.box(u, top - (u < 25 ? 1.1 : 0.1), depth - 0.1, 0.104, 2.97, 0.114, dark);
  }
}

function broadway(f, p) {
  glazing(f, p, 13.27, 23.34, 5);
  glazing(f, p, 28.47, 3.15, 1);
  glazing(f, p, 16.51, 11.91, 4, 1.44, 6.64);
  p.box(16.51, 1.39, 0.255, 12.18, 1.82, 0.18, 0x686153);
  p.box(16.51, 3.23, 0.282, 12.18, 0.16, 0.21, dark);
  p.box(13.84, 12.51, 0.129, 16.93, 1.72, 0.33, cream);
  letters(f, p, 13.84, 12.64, 0.332, 16.56, 1.47, "Cambridge Music Consortium", 0xefece3, 0x2c5176);
  steps(f, p);
  p.apron([
    [0, 3.29],
    [23.42, 3.29],
    [23.42, 0],
    [f.w, 0],
    [f.w, 10.7],
    [0, 10.7],
  ]);
  if (f.dist > 245) return;
  for (const u of [2.17, 5.38, 8.3, 12.45, 16.17, 20.54, 22.47])
    shrub(f, p, u, 1.52, u === 22.47 ? 1.79 : 2.49);
  if (f.fine)
    for (const u of [6.63, 7.86, 9.27]) {
      const h = ground(f, u, 0.63);
      p.column(u, h - 0.17, 0.63, 0.24, 3.57, cap);
      p.box(u, h + 1.68, 0.63, 0.94, 0.8, 0.52, dark);
    }
}

// A second pair of runs is mapped on the back wall of the north wing.
// The mapped outer edges touch wall 6254. Stop each tread before the
// inside face of that wall, retaining its gentle change in direction.
function back(f, p) {
  for (const [a, b] of [
    [3.65, 19.88],
    [23.57, 28.56],
  ]) {
    for (let i = 0; i < 3; i++) {
      const d = (a < 20 ? 5.1 : 5.36) - i * 1.31,
        base = ground(f, (a + b) / 2, d) - 0.31;
      p.box((a + b) / 2, base, d / 2, b - a, 0.31 + (i + 1) * 0.48, d, stone);
    }
  }
}

function offices(f, p) {
  if (f.base) return true;
  band(f, p, f.h - 0.24, 0.28, 0.28, cap);
  if (f.h > 24) {
    band(f, p, 22.84, 0.71, 0.17, cream);
    band(f, p, 11.28, 0.69, 0.17, cream);
  }
  if (f.front) broadway(f, p);
  else if (facing(f, 297) && f.w > 50) {
    // Only the Broadway end is visible through the tree.
    glazing(f, p, 38.13, 20.73, 4);
    glazing(f, p, 43.08, 12.46, 4, 1.23, 6.9);
  } else if (facing(f, 297) && f.w > 23 && f.w < 24) glazing(f, p, 11.58, 17.46, 4);
  else if (facing(f, 207) && f.w > 8 && f.w < 9) {
    p.apron([
      [0, 0],
      [f.w, 0],
      [f.w, 7],
      [0, 7],
    ]);
    door(f, p, 4.72, 3.22, 6.99, dark, 0.19);
  } else if (facing(f, 117) && f.w > 33 && f.w < 34) back(f, p);
  return true;
}
