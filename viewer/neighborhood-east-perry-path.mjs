// 8½ Perry is the blue house at the end of the path. The lot's front
// gable at 8 Perry has a separate saved drawing.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground, ink, brass } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import { boards, roofEdge } from "./neighborhood-east-eaves.mjs";
import { casing } from "./neighborhood-east-casing.mjs";
import { light } from "./shopfronts/joinery.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { rail } from "./district-stonework.mjs";

const blue = 0xafc9db, trim = 0xe7eaeb, white = 0xfaf9f1;
const slate = 0x575a5e, stone = 0x9d948b, tin = 0x9a9b9a;

export const perryPath = {
  4298: site("676-15", "8½ Perry Street", "wood", blue, 3, 37.5, "residential", {
    sourceParcels: "[[4468,100]]", sourceDate: "2010-04-14", sourceHeight: 42.4, sourcePeak: 37.228,
    requiresTerrain: true, keepAutomatic: true, upper: true, section: true, groundSection: "piers",
    minH: 2.65, minW: 1.55, frontWidth: 21.3, displayShape: house, roof: slate,
    address: "8½ Perry Street",
    courtView: [1517, -5907, 1491, -5935], courtHeight: 15.8,
    exteriorSource: {
      label: "Cambridge Historical Commission · 8A Perry (rear)",
      url: "https://cdash.cambridgema.gov/s/cdash/item/118305",
    },
    exteriorNote:
      "The historical inventory calls this rear house 8A. The City now places 8½ at its porch. Look for the three-sided bay on the left and the short flight beyond the landing. Their outlines match both the old photograph and the 2023 and 2024 City views. The roof drains toward the middle. The door panels, rails, sheltered windows and yard finishes are estimates.",
  }),
};

// Survey feet from the corner on the City's front wall. The membrane
// slopes toward a shallow low point. A raised rectangle at the far
// right stands about eight feet higher than the rest of the roof.
const street = .465, back = 33.48;
const left = -25.89, right = 19.48, split = 11.61;
const u = -2.506, v = 20.185;
function surface(x, y) {
  return 35.071 + (x - u) * (x < u ? -.01728 : .02143)
    + (y - v) * (y < v ? -.02287 : .03503);
}
const high = (x, y) => 43.083 + .02493 * x + .00495 * y;
const porchLeft = -10.241, porchRight = -1.82, lip = -4.78, ceiling = 11.543;
const hood = (x, y) => 14.208 + .145 * (y - street) - Math.abs(x + 6.03) * .164;

function house(shape, { base }) {
  if (base !== 11.824758529663086 || signature(shape) !== 3127459868) return shape;
  const strip = (l, b, r, t) => [[[l, b], [r, b], [r, t], [l, t]], surface];
  return courtShell(shape, base, 17, 16, [
    strip(left, street, u, v), strip(u, street, right, v),
    strip(left, v, u, back), strip(u, v, split, back),
    strip(split, v, right, 22.36),
    [[[split, 22.36], [right, 22.36], [right, back], [split, back]], high],
    [[[left, street], [-23.02, -2.58], [-16.42, -2.58], [-12.46, street]], surface],
    ...[porchLeft, -6.03].map((a, i) => {
      const b = i ? porchRight : -6.03;
      return [[[a, lip], [b, lip], [b, street], [a, street]], hood, ceiling];
    }),
  ]);
}

const floor = 3.38, edge = street - lip, face = 4.995;
const deck = 0x9e8772, door = 0x513e33, railPaint = 0xf5f5ec;

function entrance(f, p) {
  // The door is in deep shade. Keep a single estimated, partly glazed
  // leaf behind the older opening, with no inferred unit or door number.
  const x = 4.189;
  p.box(x, floor, .063, 3.59, 7.414, .147, trim);
  p.box(x, floor + .069, .134, 3.028, 7.061, .086, door);
  p.box(x, floor, .263, 3.423, .109, .647, stone);
  light(f, p, x, floor + 3.357, 2.322, 3.284, {
    rows: 2, cols: 2, bar: .082, frame: 0x856b54, z: .226, kind: 3,
  });
  p.box(x, floor + 7.361, .167, 3.835, .214, .407, white);
  if (!f.fine) return;
  for (const side of [-1, 1]) {
    p.box(x + 1.677 * side, floor + .09, .164, .243, 7.273, .165, white);
    p.box(x + .601 * side, floor + .433, .183, 1.067, 2.604, .093, 0x7c6047);
    p.box(x + .601 * side, floor + .531, .229, .906, 2.369, .067, door);
  }
  p.box(x + 1.342, floor + 2.704, .205, .162, .542, .137, brass);
  p.box(x + 1.339, floor + 2.896, .298, .172, .174, .241, brass);
  p.box(.957, floor + 5.319, .114, .471, 1.218, .286, ink);
  p.box(.957, floor + 5.434, .292, .427, .856, .312, 0xf4e6c8);
  p.box(.957, floor + 6.266, .257, .681, .128, .534, ink);
}

function balustrade(f, p, from, to) {
  const middle = (from + to) / 2, width = to - from;
  p.box(middle, floor + .197, 0, width, .173, .209, trim);
  p.box(middle, floor + 2.479, 0, width, .143, .246, white);
  p.box(middle, floor + 2.615, 0, width, .113, .341, railPaint);
  const count = Math.ceil(width / (f.fine ? .357 : .591));
  for (let i = 1; i < count; i++)
    p.box(from + i * width / count, floor + .338, 0, .121, 2.174, .123, white);
}

function stair(f, p) {
  // The mapped rectangle ends at the landing. Four exposed treads
  // descend into the narrower walk, between painted wood stringers.
  const mid = 4.018, run = 4.124, foot = ground(f, mid, face + run);
  const rise = (floor - foot) / 5;
  for (let k = 1; k <= 4; k++) {
    const y = floor - k * rise, z = face + (k - .5) * run / 4;
    p.box(mid, foot - .504, z, 4.325, y - foot + .426, run / 4 + .024, 0xc4b8aa);
    p.box(mid, y - .112, z + .011, 4.508, .112, run / 4 + .116, deck);
  }
  for (const hand of [-1, 1]) {
    const side = pivot(p, mid + hand * 2.217, face, -Math.PI / 2);
    rail(side, -.104, floor - .123, run, foot + .294, 0, .518, .195, white);
    for (const [w, z, h, color] of [[.216, .06, 2.692, white], [.318, .052, 2.839, railPaint],
      [.167, 0, .223, trim]]) {
      rail(side, z, floor + h, run - .189, floor - 4 * rise + h, 0, .146, w, color);
    }
    for (const d of [-.129, run - .161]) {
      const y = d < 0 ? floor : foot;
      side.box(d, y - .153, 0, .304, 3.091 + (d < 0 ? 0 : rise), .307, white);
      side.box(d, y + 2.867 + (d < 0 ? 0 : rise), 0, .416, .118, .425, trim);
    }
    if (f.fine || f.dist < 155) for (let t = 1; t < 10; t++) {
      const u = t / 10;
      side.box(.032 + (run - .224) * u, floor - 4 * rise * u + .241, 0, .106, 2.446, .107, white);
    }
  }
}

function porch(f, p) {
  const center = f.w / 2;
  p.box(center, -.153, face / 2, f.w - .359, floor - .205, face, stone);
  p.box(center, floor - .376, face / 2, f.w - .129, .283, face + .056, trim);
  p.box(center, floor - .121, face / 2, f.w - .062, .121, face + .097, deck);
  if (f.fine) for (let i = 1; i < 12; i++)
    p.box(center, floor - .008, i * .39, f.w - .072, .013, .018, 0x745944);
  p.box(center, ceiling - .148, edge / 2, f.w, .183, edge, 0xf5efdb);
  if (f.fine) for (let i = 1; i < 17; i++)
    p.box(center, ceiling - .159, i * .304, f.w, .018, .018, 0xbdb4a6);
  entrance(f, p);
  const leftPost = .415, rightPost = f.w - .415;
  for (const x of [leftPost, rightPost]) {
    p.box(x, floor, 4.681, .425, ceiling - floor + .107, .425, railPaint);
    for (const [y, w, h] of [[floor, .686, .196], [floor + .189, .551, 2.407],
      [floor + 2.571, .634, .146], [11.134, .578, .207], [11.332, .746, .232]])
      p.box(x, y, 4.681, w, h, w, trim);
    balustrade(f, pivot(p, x, 0, -Math.PI / 2), .052, 4.681);
  }
  const outside = pivot(p, 0, 4.681, 0);
  balustrade(f, outside, leftPost, 1.801);
  balustrade(f, outside, 6.235, rightPost);
  stair(f, p);

  // A shallow peaked hood with a pale inset triangle above the beam.
  p.box(center, 11.361, 4.793, f.w + .052, .453, 1.027, trim);
  p.box(center, 11.301, 4.743, f.w + .136, .152, 1.074, white);
  p.box(center, 11.791, edge, f.w + .223, .185, .368, white);
  const ridge = hood(-6.03, lip);
  for (const x of [0, f.w]) {
    const top = hood(porchLeft + x, lip), side = pivot(p, x, 0, -Math.PI / 2);
    const a = x === 0 ? -.167 : center, b = x === 0 ? center : x + .167;
    rail(p, a, x === 0 ? top - .17 : ridge - .17, b, x === 0 ? ridge - .17 : top - .17,
      edge + .042, .282, .241, white);
    rail(p, a, x === 0 ? top : ridge, b, x === 0 ? ridge : top, edge + .09, .115, .349, tin);
    rail(side, 0, top + .612, edge, top - .1, 0, .241, .264, white);
    rail(side, 0, top + .709, edge + .182, top, 0, .133, .362, tin);
  }
  // The front house projects slightly over the line of the walk in
  // the saved model. Offset the central slabs to pass outside the trim.
  p.apron([[1.669, 9.006], [6.339, 9.006], [4.653, 16.414], [3.396, 28.323],
    [3.148, 39.618], [3.961, 61.126], [.204, 61.096], [-.503, 39.693],
    [-.222, 28.22], [1.039, 15.979]], 0xbeb6a7);
}

// Wall-local centers, sill heights from the building base, glass sizes.
// The two oblique returns have narrower openings than the middle face.
function windows(f, p, panes) {
  for (const [x, y, w, h] of panes) casing(f, p, x, y - f.base, w, h, white, trim);
}

function behind(f, p) {
  // Only the lower part of this wall is visible through the trees.
  // Carry the broad opening up the stack. Keep the smaller lights
  // separate and leave the enclosed corner blank.
  windows(f, p, [
    [29.604, 7.119, 2.728, 4.286], [29.604, 16.633, 2.602, 4.398], [29.604, 26.444, 2.602, 4.398],
    [21.69, 8.592, 1.756, 3.109], [14.125, 8.307, 1.175, 3.569], [10.328, 8.52, 1.107, 2.757],
  ]);
  for (const x of [25.37, 19.682]) {
    const y = ground(f, x, 1.33);
    p.box(x, y - .377, 1.422, 2.849, .523, 2.674, stone);
    p.box(x, y + .117, 1.42, 2.537, 2.29, 2.332, 0x7d8077);
    p.column(x, y + 2.381, 1.426, 1.939, .051, ink);
    if (f.fine) {
      p.column(x, y + 2.413, 1.426, .416, .051, tin);
      for (let i = 0; i < 13; i++)
        p.box(x, y + .387 + i * .138, 2.598, 2.153, .053, .057, 0x535a59);
    }
  }
}

function roofTrim(f, p) {
  const x = u - porchRight, z = street - 19.56, y = surface(u, 19.56);
  p.column(x, y - .103, z, 2.523, .184, tin);
  p.column(x, y + .048, z, 1.345, .242, trim);
  p.column(x, y + .279, z, 1.83, .126, white);
  p.column(16.246, surface(14.426, 2.56) - .066, street - 2.56, .284, .794, tin);
}

// A roof plane changes slope over the long walls. Use the same
// breakpoints as the shell so that no molding floats at the low spot.
function fascia(f, p, x, y, X, Y, roof = surface) {
  const a = roof(x, y), b = roof(X, Y);
  let valley;
  if ((x - u) * (X - u) < 0) valley = [Math.abs(u - x), roof(u, y)];
  if ((y - v) * (Y - v) < 0) valley = [Math.abs(v - y), roof(x, v)];
  // There are no corner boards on the internal seams above the porch.
  const front = y === street && Y === street;
  boards(f, p, f.base ? 0 : 2.446, front && x !== -12.46 ? null : a, front && X !== right ? null : b,
    0x948375, trim);
  roofEdge(f, p, a, b, trim, white, slate, valley);
}

export function drawPerryPath(f, p) {
  if (f.front) {
    fascia(f, p, porchRight, street, right, street);
    windows(f, p, [
      [4.789, 6.291, 2.434, 4.207], [4.748, 16.216, 2.628, 4.404], [4.816, 26.197, 2.706, 4.768],
      [14.803, 6.127, 2.523, 4.512], [14.691, 16.209, 2.513, 4.498], [14.791, 26.211, 2.446, 4.537],
    ]);
    roofTrim(f, p);
  } else if (facing(f, 37.5)) {
    if (f.base > 34) {
      fascia(f, p, split, 22.36, right, 22.36, high);
      p.box(5.429, .04, .071, 3.328, 7.069, .144, trim);
      p.box(5.429, .115, .138, 2.896, 6.776, .093, 0xb8cbd3);
    } else if (f.base > 13) {
      // The roof valley splits off the final 0.686 ft. That strip is
      // too narrow for a wall frame, but the cap runs clear to the
      // right porch post. Follow both slopes from this one frame.
      fascia({ ...f, w: porchRight - porchLeft }, p, porchLeft, street, porchRight, street);
      windows(f, p, [[3.969, 16.566, 2.559, 4.087], [3.989, 26.247, 2.777, 4.643]]);
    } else if (f.w > 8) porch(f, p);
    else if (f.w > 5) {
      fascia(f, p, -23.02, -2.58, -16.42, -2.58);
      windows(f, p, [[3.383, 6.229, 2.551, 4.405], [3.307, 16.472, 2.458, 4.313],
        [3.266, 26.395, 2.741, 4.491]]);
      p.box(3.39, .674, .114, 2.475, 1.271, .204, ink);
      p.box(3.39, 1.906, .171, 2.754, .147, .447, stone);
    } else fascia(f, p, -12.46, street, porchLeft, street);
  } else if (facing(f, 359.94)) {
    fascia(f, p, -16.42, -2.58, -12.46, street);
    windows(f, p, [[2.513, 6.566, 1.587, 4.51], [2.214, 16.534, 1.816, 4.447],
      [2.102, 26.387, 1.862, 4.556]]);
  } else if (facing(f, 84.19)) {
    fascia(f, p, left, street, -23.02, -2.58);
    windows(f, p, [[2.118, 6.361, 1.752, 4.394], [2.156, 16.494, 1.756, 4.441],
      [1.804, 26.578, 1.839, 4.353]]);
  } else if (facing(f, 127.5)) {
    if (f.base) fascia(f, p, split, back, split, 22.36, high);
    else {
      fascia(f, p, left, back, left, street);
      windows(f, p, [[16.91, 6.523, 2.35, 4.262], [16.91, 16.443, 2.351, 4.266],
        [16.91, 26.355, 2.375, 4.32]]);
    }
  } else if (facing(f, 217.5)) {
    if (f.w < 10) fascia(f, p, right, back, split, back, high);
    else {
      fascia(f, p, split, back, left, back);
      behind(f, p);
    }
  } else if (facing(f, 307.5)) {
    if (f.w < 12) fascia(f, p, right, 22.36, right, back, high);
    else fascia(f, p, right, street, right, 22.36);
  }
}
