// Two approaches to the north portico. The stair facing the street
// meets a short landing, then a second run. The walk from the court
// climbs east of the porch, following mapped ironwork 11496.
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";
import { blend, guard } from "./ramp-rails.mjs";

const cream = 0xf3e6c9,
  lip = 0xd6c9a9,
  brown = 0x60392e,
  red = 0x934f37,
  brick = 0x8e4c38,
  stone = 0xb7ada0,
  ashlar = 0x8f8379,
  iron = 0x293936,
  copper = 0x618080,
  dark = 0x263136,
  white = 0xf1ebd7;
const door = 25.492,
  deck = 7.074;
const ground = (f, x, z) => (f.rise?.(x, z) ?? 0) + 0.36;

function capitals(p, x, z, w) {
  for (const [y, span, h, tone] of [
    [16.201, 0.97, 0.181, brown],
    [16.382, 1.088, 0.282, red],
    [16.664, 1.251, 0.244, brick],
    [16.908, 1.39, 0.177, red],
    [17.085, 1.53, 0.251, brown],
  ])
    p.box(x, y, z, w * span, h, w * span, tone);
}

function supports(f, p) {
  for (const s of [-1, 1]) {
    const x = s * 7.281,
      z = 11.725;
    for (const d of [z, 0.454]) {
      p.box(x, deck - 0.31, d, 1.275, 9.64, 1.253, brick);
      p.box(x, deck - 0.073, d, 1.496, 0.51, 1.478, brown);
      capitals(p, x, d, 1.051);
      for (const y of [7.82, 10.45, 13.28]) p.box(x, y, d, 1.305, 0.55, 1.303, brown);
      if (f.fine) {
        for (const a of [-0.376, 0, 0.376]) p.box(x + a, 16.677, d + 0.637, 0.242, 0.207, 0.164, red);
        for (let j = 0; j < 24; j++) p.box(x, 7.524 + j * 0.366, d + 0.629, 1.221, 0.026, 0.032, 0xa37b62);
      }
    }
    // The two round shafts sit on square bases at the head of the walk.
    const cx = 2.989 * s;
    p.box(cx, deck - 0.042, z, 1.286, 2.682, 1.295, brown);
    p.box(cx, 9.332, z, 1.408, 0.373, 1.401, red);
    p.column(cx, 9.689, z, 1.172, 0.27, brown);
    p.column(cx, 9.945, z, 0.928, 0.307, red);
    p.column(cx, 10.207, z, 0.827, 6.024, 0x99533d);
    for (const y of [10.327, 12.226, 14.198, 16.068]) p.column(cx, y, z, 0.891, 0.111, brown);
    capitals(p, cx, z, 0.914);
    if (f.fine) {
      p.column(cx, 16.408, z, 1.024, 0.139, brown);
      for (const a of [-0.442, -0.221, 0, 0.221, 0.442]) p.column(cx + a, 16.598, z + 0.538, 0.141, 0.367, red);
    }
    p.box(s * 7.272, 17.295, 6.127, 0.92, 0.968, 12.276, cream);
    p.box(s * 7.29, 17.221, 6.127, 1.122, 0.186, 12.376, lip);
  }
  p.box(0, 18.259, 6.901, 18.302, 0.517, 13.813, cream);
  p.box(0, 17.327, 11.729, 15.824, 0.974, 0.912, cream);
  p.box(0, 17.265, 11.729, 15.969, 0.183, 1.023, lip);
  p.box(0, 17.914, 11.744, 16.034, 0.154, 1.036, lip);
  p.box(0, 18.601, 13.767, 18.466, 0.365, 0.198, cream);
  p.box(0, 18.903, 13.843, 18.561, 0.17, 0.23, copper);
  p.sign(0, 17.409, 12.235, 6.84, 0.466, "PARSONS BUILDING", null, dark);
  for (const x of [-3.124, 3.124]) p.box(x, 17.981, 5.941, 0.301, 0.302, 11.651, cream);
  for (const s of [-1, 1]) {
    p.box(9.124 * s, 18.63, 6.927, 0.176, 0.353, 13.811, cream);
    p.box(9.173 * s, 18.936, 6.938, 0.269, 0.173, 13.842, copper);
    if (!f.fine) continue;
    for (let j = 0; j < 9; j++) p.box(s * 8.424, 18.053, 0.777 + j * 1.448, 1.398, 0.291, 0.278, white);
  }
  if (!f.fine) return;
  for (let j = 0; j < 13; j++) p.box(-8.441 + j * 1.407, 18.07, 12.933, 0.258, 0.256, 1.465, white);
  for (let j = 0; j < 63; j++) p.box(-7.76 + j * 0.25, 18.049, 12.167, 0.132, 0.134, 0.172, cream);
  p.column(7.834, 5.98, 12.753, 0.195, 12.708, copper);
  // Wood panel and a glazed upper light, recessed behind a broad surround.
  p.box(0, deck - 0.023, 0.225, 4.737, 8.396, 0.547, cream);
  p.box(0, deck, 0.547, 3.535, 7.954, 0.245, 0x71432b);
  glazing(f, p, 0, 10.112, 2.636, 4.152, { kind: 3, z: 0.723, tint: 0x5c351e, bar: 0.122 });
  for (const s of [-1, 1]) p.box(0.732 * s, 7.54, 0.688, 1.276, 2.037, 0.108, 0x865033);
  p.box(1.383, 9.862, 0.872, 0.117, 1.04, 0.413, 0xb59459);
  p.box(3.281, 10.604, 0.251, 1.315, 1.532, 0.417, dark);
  p.box(4.602, 10.868, 0.309, 0.742, 1.116, 0.545, 0x8b352e);
}

function porch(f, p) {
  p.box(0, 0.126, 6.603, 15.641, deck - 0.321, 13.215, brick);
  p.box(0, deck - 0.316, 6.697, 15.917, 0.316, 13.432, stone);
  // Side piers and the cheek walls keep the front clear for the stair.
  for (const s of [-1, 1]) {
    const x = s * 3.487;
    p.box(x, 5.355, 15.423, 0.962, 3.43, 6.289, brown);
    p.box(x, 8.774, 15.41, 1.092, 0.272, 6.382, 0xa26b54);
    p.box(x, 5.159, 18.197, 1.104, 3.617, 1.071, brick);
    p.box(x, 8.721, 18.183, 1.213, 0.38, 1.139, brown);
    p.box(s * 5.4, 6.879, 12.52, 3.47, 2.207, 0.95, brown);
    p.box(s * 5.4, 9.062, 12.52, 3.565, 0.265, 1.08, red);
    p.box(s * 7.282, 6.593, 10.761, 1.133, 2.472, 2.851, brick);
  }
  // The door and transom remain visible from Mount Auburn Street.
  if (!f.fine) {
    p.box(0, deck, 0.159, 4.494, 8.322, 0.357, cream);
    p.box(0, deck, 0.386, 3.688, 7.882, 0.185, 0x68432e);
    p.glass(0, 10.09, 0.534, 2.67, 4.18, 3);
  }
  supports(f, p);
}
// Each flight carries its own grade and rails. Use the same profile for
// camera lift so each tread rises gradually over the length of its going.
function run(p, f, profile, width) {
  for (let i = 1; i < profile.length; i++) {
    const [a, high] = profile[i - 1],
      [b, low, steps = 0] = profile[i],
      length = b - a;
    if (!steps) {
      rail(p, a, high - 0.167, b, low - 0.167, 0, 0.334, width, stone);
      p.box((a + b) / 2, 0.079, 0, length - 0.012, Math.min(high, low) - 0.27, width - 0.182, ashlar);
    } else {
      for (let j = 0; j < steps; j++) {
        const y = blend(high, low, (j + 0.5) / steps),
          x = a + (length * (j + 0.5)) / steps;
        p.box(x, 0.076, 0, length / steps + 0.002, y - 0.09, width, ashlar);
        p.box(x, y - 0.126, 0, length / steps + 0.082, 0.126, width + 0.063, stone);
        if (f.fine) p.box(x + length / steps / 2 - 0.139, y, 0.001, 0.053, 0.018, width - 0.17, iron);
      }
    }
  }
  return (x) => {
    for (let i = 1; i < profile.length; i++) {
      const [a, h] = profile[i - 1],
        [b, k] = profile[i];
      if (x >= a && x <= b) return blend(h, k, (x - a) / (b - a));
    }
  };
}

function street(f, p) {
  const end = f.rise ? 36.024 : 43.94,
    y = ground(f, door, end);
  const path = [
    [13.418, deck],
    [15.17, 6.748],
    [19.604, 6.748],
    [22.739, 5.699, 2],
    [25.957, 5.699],
    [34.898, f.rise ? Math.max(3.02, y + 0.074) : 2.76, 6],
    [end, y, f.rise ? 1 : 5],
  ];
  const level = run(pivot(p, door, 0, -Math.PI / 2), f, path, 5.762);
  for (const s of [-1, 1]) {
    const x = door + s * 2.653;
    for (let j = 2; j < path.length; j++) {
      const [z, h] = path[j - 1],
        [d, k] = path[j];
      guard(p, x, z, x, d, h, k);
    }
    p.box(x, deck + 0.01, 13.946, 0.159, 2.93, 0.169, iron);
  }
  p.apron(
    [
      [door - 2.899, 18.52],
      [door + 2.899, 18.52],
      [door + 2.899, 46.48],
      [door - 2.899, 46.48],
    ],
    0xbcb3a5,
  );
  const signX = door + 7.11,
    foot = ground(f, signX, 34.42);
  for (const s of [-1, 1]) p.box(signX + s * 2.343, foot - 0.252, 34.42, 0.238, 5.621, 0.245, iron);
  p.box(signX, foot + 0.985, 34.42, 4.564, 3.868, 0.141, dark);
  p.sign(signX, foot + 4.004, 34.526, 4.452, 0.763, "MOUNT AUBURN HOSPITAL", 0x842133, white);
  p.sign(signX, foot + 2.61, 34.553, 3.643, 0.646, "Parsons", null, white);
  p.sign(signX, foot + 1.867, 34.553, 3.683, 0.654, "Building", null, white);
  return level;
}

function eastWalk(f, p) {
  const center = 6.586,
    foot = f.rise ? -24.425 : -30.482,
    toe = ground(f, foot, center),
    top = door - 7.916;
  const path = [
    [-top, deck],
    [5.085, 6.849],
    [8.77, 6.602],
    [14.815, 4.623, 4],
    [19.657, 4.623],
    [-foot, toe, f.rise ? 4 : 8],
  ];
  const level = run(pivot(p, 0, center, Math.PI), f, path, 5.369);
  p.apron(
    [
      [foot + 0.23, 3.876],
      [foot + 0.23, 9.263],
      [-32.28, 9.263],
      [-32.28, 3.876],
    ],
    0xc1b6a8,
  );
  // The thin rail returns to the side of the porch. The opposite
  // rail follows segment 1 between the corner and the top of the rise.
  const z = (x) => 9.239 + (15.128 - x) * 0.0093;
  const rails = [[-15.128, level(-15.128)], ...path.slice(1), [33.281, ground(f, -33.281, z(-33.281))]];
  for (let j = 1; j < rails.length; j++) {
    const [a, h] = rails[j - 1],
      [b, k] = rails[j];
    guard(p, -a, z(-a), -b, z(-b), h, k, true);
    if (j > 1 && j < rails.length - 1) guard(p, -a, 4.084, -b, 4.084, h, k);
  }
  return (x, z) => (z >= 3.89 && z <= 9.265 ? level(-x) : undefined);
}

export function parsonsPorch(f, p) {
  porch(f, pivot(p, door, 0, 0));
  courtFence(f, p);
  const side = eastWalk(f, p),
    front = street(f, p);
  f.walkLevel = (x, z) => {
    if (Math.abs(x - door) < 7.948 && z >= 0 && z <= 13.418) return deck;
    if (Math.abs(x - door) < 2.881 && z > 13.418) return front(z);
    return side(x, z);
  };
}
// First length of 10417 and 37% of the next. Leave the retaining
// wall underneath it and both turns of the original fence in place.
function courtFence(f, p) {
  for (const [x, z, a, b, bays] of [
    [-33.3462, 10.31, -90.9462, 10.1008, 8],
    [-90.9462, 10.1008, -129.2077, 10.191, 5],
  ]) {
    const w = Math.hypot(a - x, b - z),
      q = pivot(p, x, z, Math.atan2(z - b, a - x));
    for (let j = 0; j < bays; j++) {
      const t = j / bays,
        m = (j + 1) / bays,
        s = w * t,
        end = w * m,
        y = ground(f, blend(x, a, t), blend(z, b, t)),
        high = ground(f, blend(x, a, m), blend(z, b, m));
      q.box(s, y - 0.23, 0, 0.185, 4.81, 0.185, iron);
      q.box(s, y + 4.58, 0, 0.262, 0.132, 0.262, iron);
      for (const h of [1.741, 4.15]) rail(q, s, y + h, end, high + h, 0, 0.118, 0.131, iron);
      if (f.dist > 332) continue;
      for (let i = 1; i < 14; i++) {
        const k = i / 14;
        q.box(blend(s, end, k), blend(y, high, k) + 0.148, 0, 0.072, 4.343, 0.078, iron);
      }
    }
  }
}
