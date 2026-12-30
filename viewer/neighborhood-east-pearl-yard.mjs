// Two brick chimney stacks and two different bays distinguish the rear
// Pearl Street house from the front dwelling on this parcel.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground, ink, brass } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import { boards, roofEdge } from "./neighborhood-east-eaves.mjs";
import { casing } from "./neighborhood-east-casing.mjs";
import { light } from "./shopfronts/joinery.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { rail } from "./district-stonework.mjs";

const straw = 0xf0d99e, cream = 0xf9f1df, ivory = 0xfffbef;
const brick = 0x954937, graphite = 0x3d4247, gravel = 0xbab2a5;

export const pearlYard = {
  3860: site("711-32", "249 Pearl Street", "wood", straw, 3, 128.71, "residential", {
    sourceParcels: "[[7784,100]]", sourceDate: "2010-04-14", sourceHeight: 37.9, sourcePeak: 32.4,
    requiresTerrain: true, keepAutomatic: true, upper: true, section: true, groundSection: "piers",
    minH: 2.65, minW: 1.53, frontWidth: 9.897, displayShape: triple, roof: graphite,
    address: "249 Pearl Street",
    courtView: [752, -6999, 724, -6974], courtHeight: 15.5,
    exteriorSource: {
      label: "Cambridge Historical Commission · 249 Pearl (rear)",
      url: "https://cdash.cambridgema.gov/s/cdash/item/118114",
    },
    exteriorNote:
      "The front porch sits to the left of a three-storey bay. A second bay faces the garages. The historical photograph shows the same approach between the neighboring houses. The two brick stacks and yellow siding follow the City views. The hidden porch door, rails, planting and obscured windows are estimates.",
  }),
};

const x0 = 19.347, y0 = 25.39;
const street = 7.238, back = 43.18, right = 33.51, rear = 32.844;
const roof = (x, y) => 32.284 + (x - x0) * (x < x0 ? -.02324 : .03187)
  + (y - y0) * (y < y0 ? -.02211 : .02073);
const lip = -.753, ceiling = 11.736;
const canopy = (x, y) => 12.385 + .01083 * x + .10129 * y;

// In the obliques the white cornice reaches well past the front
// windows. A distinct soffit keeps the roof edge at the laser line
// without pulling the glass forward on the three faces below.
const soffit = 32.105;
const wall = [[0, street], [11.154, street], [14.786, 4.179], [x0, 4.179],
  [19.973, 4.179], [23.613, street], [right, street]];
const edge = [[0, 5.461], [10.514, 5.461], [14.146, 2.402], [x0, 2.402],
  [20.616, 2.402], [24.256, 5.461], [right, 5.461]];

function cornice(p) {
  // The return of this ledge and the porch cover overlap in plan but
  // sit twenty feet apart. Give the higher ledge its own closed rim.
  const point = ([x, y], h) => [x - 23.613, h, street - y];
  const top = q => point(q, roof(...q)), base = q => point(q, soffit);
  for (let i = 1; i < edge.length; i++) {
    const l = edge[i - 1], r = edge[i], a = wall[i - 1], b = wall[i];
    const rim = [l, r, b, a];
    p.form(rim.map(top), 0, graphite, "plan");
    p.form(rim.reverse().map(base), 0, cream, "plan");
    p.form([top(a), top(b), base(b), base(a)], 0, cream, "wall");
    p.form([base(l), base(r), top(r), top(l)], 0, ivory, "wall");
    const hem = (q, dy) => {
      const [x, y] = q;
      return point([x, y - .044], roof(x, y) + dy);
    };
    p.form([hem(l, -.112), hem(r, -.112), hem(r, .033), hem(l, .033)], 0, roofTrim, "wall");
  }
  for (const i of [0, edge.length - 1]) {
    const end = [top(edge[i]), top(wall[i]), base(wall[i]), base(edge[i])];
    p.form(i ? end.reverse() : end, 0, ivory, "side");
  }
}

function triple(shape, { base }) {
  if (base !== 12.939315795898438 || signature(shape) !== 2298443749) return shape;
  const strip = (l, b, r, t) => [[[l, b], [r, b], [r, t], [l, t]], roof];
  return courtShell(shape, base, 32, 34, [
    strip(0, street, x0, y0), strip(x0, street, rear, y0),
    strip(0, y0, x0, back), strip(x0, y0, rear, back),
    strip(rear, street, right, 20.018),
    [[[11.154, street], [14.786, 4.179], [x0, 4.179], [x0, street]], roof],
    [[[x0, street], [x0, 4.179], [19.973, 4.179], [23.613, street]], roof],
    [[[rear, 20.018], [right, 20.018], [35.074, 23.481], [35.074, y0], [rear, y0]], roof],
    [[[rear, y0], [35.074, y0], [35.074, 28.427], [rear, 32.227]], roof],
    [[[0, lip], [15.19, lip], [15.19, 4.179], [0, 4.179]], canopy, ceiling],
    [[[0, 4.179], [14.786, 4.179], [11.154, street], [0, street]], canopy, ceiling],
  ]);
}

const floor = 3.527, face = 7.841, tread = 0x9b9e9c, pale = 0xe8e8dd;
const roofTrim = 0xb7b3a3, door = 0x414f50;

function entry(f, p) {
  // The flight and taller middle post are visible from Pearl. The
  // location within the shaded wall is approximate.
  const x = 9.321;
  p.box(x, floor - .061, .191, 3.757, .156, .644, tread);
  p.box(x, floor + .052, .066, 3.551, 7.033, .172, cream);
  p.box(x, floor + .101, .124, 3.063, 6.859, .132, door);
  p.box(x, floor + 7.044, .188, 3.754, .162, .447, ivory);
  light(f, p, x, floor + 3.616, 2.372, 2.951, {
    frame: pale, rows: 3, cols: 3, z: .239, kind: 3, bar: .066,
  });
  if (f.fine) {
    for (const side of [-1, 1]) {
      p.box(x + side * 1.711, floor + .127, .177, .261, 6.924, .224, ivory);
      p.box(x + side * .633, floor + .5, .218, 1.112, 2.798, .071, 0x5a696c);
      p.box(x + side * .633, floor + .628, .257, .887, 2.55, .067, door);
    }
    p.box(x - 1.36, floor + 2.958, .216, .141, .364, .131, brass);
    p.box(x - 1.36, floor + 3.042, .389, .146, .153, .276, brass);
  }
  casing(f, p, 4.56, 7.324, 2.247, 3.686, ivory, cream);
}

function panel(f, p, length) {
  p.box(length / 2, floor + .026, 0, length, 2.192, .254, pale);
  p.box(length / 2, floor + .07, 0, length, .266, .346, cream);
  p.box(length / 2, floor + 2.177, 0, length, .177, .344, ivory);
  p.box(length / 2, floor + 2.343, 0, length, .093, .432, tread);
  if (!f.fine) return;
  for (let x = .327; x < length - .211; x += .249)
    p.box(x, floor + .319, .123, .026, 1.876, .024, 0xc3c4bb);
}

function steps(f, p) {
  const mid = 10.648, run = 2.976, foot = ground(f, mid, face + run);
  const rise = (floor - foot) / 5;
  for (let k = 0; k < 4; k++) {
    const y = floor - (k + 1) * rise, z = face + (k + .5) * run / 4;
    p.box(mid, foot - .517, z, 6.144, y - foot + .419, run / 4 + .041, pale);
    p.box(mid, y - .113, z + .039, 6.219, .113, run / 4 + .137, tread);
    if (f.fine) p.box(mid, y - .071, z + run / 8 + .113, 6.13, .062, .045, ivory);
  }
  for (const s of [-1, 1]) {
    const end = pivot(p, mid + s * 3.028, face, -Math.PI / 2);
    rail(end, -.192, floor + .068, run + .033, foot + rise - .073, 0, .486, .19, cream);
    rail(end, -.355, floor + 2.607, run - .18, foot + rise + 2.636, 0, .173, .231, ivory);
    rail(end, -.355, floor + 2.729, run - .18, foot + rise + 2.758, 0, .094, .264, tread);
    end.box(run - .119, foot - .142, 0, .296, 2.862 + rise, .308, ivory);
    end.box(run - .119, foot + rise + 2.691, 0, .391, .131, .386, cream);
    if (f.fine || f.dist < 170) for (let i = 0; i < 8; i++) {
      const d = .057 + i * .346;
      end.box(d, floor - (d + .33) * 4 * rise / (run + .175) - .081,
        0, .108, 2.669, .113, ivory);
    }
  }
}

function porch(f, p) {
  const width = 14.864, z = face - .334, end = street - lip;
  const middle = 7.574;
  // Only the left eleven feet reach the main wall. The right end
  // abuts the splayed face of the bay at the last canopy triangle.
  for (const [x, w, start] of [[5.577, 11.154, 0], [13.009, 3.71, 3.059]]) {
    const d = face - start;
    p.box(x, -.422, face - d / 2, w, floor + .246, d, 0x908678);
    p.box(x, floor - .334, face - d / 2, w, .238, d + .08, pale);
    p.box(x, floor - .107, face - d / 2, w, .107, d + .154, tread);
  }
  p.form([[11.154, floor, 0], [14.786, floor, 3.059], [11.154, floor, 3.059]], 0, tread, "plan");
  if (f.fine) {
    for (let k = 1; k <= 15; k++) {
      const d = k * .444, span = Math.min(width, 11.154 + d * 3.632 / 3.059);
      p.box(span / 2, floor - .01, d, span, .015, .02, 0x707875);
    }
    for (let x = .366; x < 7.2; x += .314)
      p.box(x, .382, face + .031, .129, floor - .699, .106, pale);
  }
  // Pale boards below the low canopy follow the clipped corner.
  // The lower plinth meets the skew survey edge beside the stair.
  p.box(3.711, -.113, 7.953, 7.464, .736, .861, 0x948a7f);
  p.box(14.297, -.138, 7.828, 1.187, .711, .314, 0x948a7f);
  p.box(5.577, ceiling - .132, end / 2, 11.154, .154, end, cream);
  p.box(13.172, ceiling - .132, (end + 3.059) / 2, 4.036, .154, end - 3.059, cream);
  p.form([[11.154, ceiling - .132, 0], [14.786, ceiling - .132, 3.059],
    [11.154, ceiling - .132, 3.059]], 0, cream, "plan");
  if (f.fine) for (let i = 1; i < 25; i++) {
    const d = i * .312, span = Math.min(15.19, 11.154 + d * 3.632 / 3.059);
    p.box(span / 2, ceiling - .146, d, span, .022, .02, 0xc8bda7);
  }
  entry(f, p);
  for (const x of [.468, middle, 14.302]) {
    p.box(x, floor, z, .462, ceiling - floor + .093, .471, ivory);
    for (const [y, w, h] of [[floor, .684, .19], [floor + .178, .568, 2.127],
      [floor + 2.282, .624, .126], [11.202, .571, .346], [11.519, .793, .246]])
      p.box(x, y, z, w, h, w, cream);
    if (f.fine) p.box(x, floor + 2.4, z + .242, .261, 5.329, .062, pale);
  }
  panel(f, pivot(p, .468, z, 0), middle - .468);
  panel(f, pivot(p, .468, 0, -Math.PI / 2), z);
  panel(f, pivot(p, 14.302, z, Math.PI / 2), z - 2.743);
  p.box(14.064, floor + .026, z, .729, 2.274, .257, pale);
  p.box(14.064, floor + 2.284, z, .825, .16, .335, ivory);
  steps(f, p);
  p.box(7.595, 11.598, z, 15.195, .434, .777, cream);
  p.box(7.595, 11.922, end, 15.344, .228, .319, ivory);
  p.box(7.595, 11.49, end - .085, 15.2, .462, .471, cream);
  rail(p, -.164, canopy(0, lip) - .063, 15.381, canopy(15.19, lip) - .063, end + .09, .133, .382, roofTrim);
  for (const x of [0, 15.19]) {
    const edge = pivot(p, x, 0, -Math.PI / 2), start = x ? street - 4.179 : 0;
    const a = canopy(x, street - start), b = canopy(x, lip);
    rail(edge, start, a - .213, end, b - .213, 0, .314, .243, cream);
    rail(edge, start, a - .047, end + .126, b - .047, 0, .119, .361, roofTrim);
  }

  // A broad landing tapers into a long, slightly skewed concrete path.
  p.apron([[.076, 8.303], [7.516, 8.071], [7.516, 10.7], [13.724, 10.7], [13.724, 7.904],
    [15.104, 7.897], [17.743, 10.324], [13.187, 15.648], [14.117, 71.87],
    [10.935, 71.877], [9.853, 15.642], [6.066, 12.4], [.047, 11.387]], 0xc6beac);
}

// The two chimney clusters also appear in the 2023 and 2026 aerials.
// Keep both, including the wider stack above the back of the house.
function stacks(p) {
  for (const [x, y, w, depth, top] of [[16.19, 26.45, 3.274, 1.808, 38.41],
    [23.92, 17.89, 2.953, 1.626, 37.992]]) {
    const u = x - 23.613, z = street - y, low = roof(x, y) - .173;
    p.box(u, low, z, w + .585, .393, depth + .652, graphite);
    p.box(u, low + .295, z, w + .339, .352, depth + .34, 0x635556);
    p.box(u, low + .531, z, w, top - low - .927, depth, brick);
    p.box(u, top - .439, z, w + .15, .251, depth + .16, 0x794035);
    p.box(u, top - .227, z, w + .286, .229, depth + .291, gravel);
    for (const side of [-1, 1])
      p.box(u + side * w / 4, top - .024, z, w * .37, .073, depth - .485, ink);
    for (let h = low + .763; h < top - .485; h += .248)
      p.box(u, h, z, w + .026, .023, depth + .03, 0xb98c76);
  }
  const x = 18.524, y = 31.28, at = roof(x, y);
  p.column(x - 23.613, at - .064, street - y, 1.151, .207, graphite);
  p.column(x - 23.613, at + .12, street - y, .373, 1.048, tread);
  p.column(x - 23.613, at + 1.121, street - y, .603, .161, ivory);
}

function sashes(f, p, panes) {
  for (const [x, sill, w, h, unit] of panes) {
    casing(f, p, x, sill - f.base, w, h, ivory, cream);
    if (!unit || (!f.fine && f.dist > 214)) continue;
    const bottom = sill - f.base - 1.141, width = Math.min(1.812, w - .13);
    p.box(x, bottom, .653, width, 1.104, 1.219, pale);
    p.box(x, bottom + .161, 1.262, width - .182, .712, .061, 0x625e59);
    if (f.fine) {
      for (let k = 0; k < 6; k++)
        p.box(x, bottom + .192 + k * .119, 1.332, width - .147, .052, .105, tread);
      for (const s of [-1, 1])
        rail(pivot(p, x + s * width * .371, 0, -Math.PI / 2), 0, bottom - .926,
          .982, bottom, 0, .081, .081, graphite);
    }
  }
}

function rearScreens(f, p) {
  // The left corner of the rear elevation is dark behind horizontal
  // white rails. Keep it a shallow screen with no room lighting.
  for (const y of [3.445, 12.422, 21.357]) {
    const x = rear - 4.024;
    p.box(x, y, .068, 7.913, 8.742, .152, 0x454947);
    if (p.clearGlass && f.dist < 266) p.clearGlass(x, y + 2.683, .165, 7.555, 5.871);
    p.box(x, y, .146, 7.954, 2.548, .186, 0xb4bcc0);
    p.box(x, y + 2.511, .205, 8.033, .156, .361, cream);
    p.box(x, y - .251, .203, 8.005, .367, .407, ivory);
    p.box(x, y + 8.597, .171, 7.954, .179, .298, ivory);
    for (const side of [-1, 1])
      p.box(x + 3.841 * side, y, .188, .282, 8.782, .279, pale);
    if (f.fine) for (let i = -12; i <= 12; i++)
      p.box(x + i * .291, y + .093, .244, .056, 2.421, .072, pale);
  }
  sashes(f, p, [[16.762, 7.887, 1.141, 3.09], [16.762, 16.832, 1.103, 3.118],
    [16.762, 25.886, 1.127, 3.177]]);
}

function fascia(f, p, x, y, X, Y) {
  const a = roof(x, y), b = roof(X, Y);
  let valley;
  if ((x - x0) * (X - x0) < 0) valley = [Math.abs(x - x0), roof(x0, y)];
  if ((y - y0) * (Y - y0) < 0) valley = [Math.abs(y - y0), roof(x, y0)];
  // The canopy cuts a narrow strip off the bay's first wall run.
  // Its left corner board belongs against the splay, not at the cut.
  boards(f, p, f.base ? 0 : 2.517, x === 15.19 ? null : a, b, 0x958371, cream);
  if (y > street || Y > street) roofEdge(f, p, a, b, cream, ivory, roofTrim, valley);
}

export function drawPearlYard(f, p) {
  if (f.front) {
    fascia(f, p, 23.613, street, right, street);
    sashes(f, p, [[4.722, 7.367, 1.997, 3.804], [4.807, 16.348, 2.006, 3.638, true],
      [4.727, 25.313, 1.813, 3.546]]);
    stacks(p);
    cornice(p);
  } else if (facing(f, 128.71)) {
    if (f.base) {
      fascia(f, p, 0, street, 11.154, street);
      sashes(f, p, [[6.117, 16.338, 2.253, 3.826], [6.099, 25.147, 2.261, 3.887]]);
    } else if (f.w > 11) porch(f, p);
    else {
      fascia(f, p, 15.19, 4.179, 19.973, 4.179);
      sashes(f, p, [[2.304, 7.398, 2.211, 3.657], [2.238, 16.377, 2.183, 3.627],
        [2.267, 25.309, 2.002, 3.519, true]]);
    }
  } else if (facing(f, 168.81) && f.base) {
    fascia(f, p, 11.154, street, 14.786, 4.179);
    sashes(f, p, [[2.278, 16.119, 1.665, 3.843], [2.309, 24.992, 1.638, 4.075]]);
  } else if (facing(f, 88.67)) {
    fascia(f, p, 19.973, 4.179, 23.613, street);
    sashes(f, p, [[2.408, 7.198, 1.453, 3.813], [2.432, 16.195, 1.383, 3.757],
      [2.427, 24.955, 1.386, 3.811]]);
  } else if (facing(f, 38.71)) {
    if (f.w > 12) {
      fascia(f, p, right, street, right, 20.018);
      sashes(f, p, [[5.856, 6.838, 2.416, 4.003, true], [5.747, 15.827, 2.346, 4.024],
        [5.981, 24.654, 2.836, 3.912]]);
    } else if (f.w > 9) {
      fascia(f, p, rear, 32.227, rear, back);
      sashes(f, p, [[5.93, 16.165, 2.338, 3.699], [5.933, 25.17, 2.356, 3.794, true]]);
    } else {
      fascia(f, p, 35.074, 23.481, 35.074, 28.427);
      sashes(f, p, [[2.214, 7.126, 2.401, 3.77, true], [2.282, 16.103, 2.579, 3.714],
        [2.299, 25.237, 2.391, 3.758]]);
    }
  } else if (facing(f, 63.02)) {
    fascia(f, p, right, 20.018, 35.074, 23.481);
    sashes(f, p, [[1.791, 6.815, 2.096, 4.064], [1.754, 16.091, 1.809, 3.849],
      [2.043, 25.215, 1.527, 3.734, true]]);
  } else if (facing(f, 8.31)) {
    fascia(f, p, 35.074, 28.427, rear, 32.227);
    sashes(f, p, [[2.074, 7.625, 1.993, 3.518], [2.033, 16.606, 2.011, 3.473],
      [2.086, 25.678, 2.011, 3.473]]);
  } else if (facing(f, 218.71)) {
    fascia(f, p, 0, back, 0, street);
    sashes(f, p, [[15.437, 7.306, 2.763, 3.787], [15.531, 16.397, 2.737, 3.815],
      [15.542, 25.238, 2.749, 3.814]]);
    light(f, p, 24.673, 19.189, 1.297, 1.213, { frame: ivory, z: .172, kind: 0 });
  } else if (facing(f, 308.71)) {
    fascia(f, p, rear, back, 0, back);
    rearScreens(f, p);
  }
}
