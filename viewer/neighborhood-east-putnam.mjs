// The two addresses share a stair behind 510 Putnam. Work in feet from
// the left jamb of the City's long front wall, toward the bay at left.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground, ink, brass } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import { casing } from "./neighborhood-east-casing.mjs";
import { light } from "./shopfronts/joinery.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { rail } from "./district-stonework.mjs";

const straw = 0xead3a0, ivory = 0xf5f2e9, trim = 0xdddcd1;
const stone = 0xa19d92, slate = 0x575758, tin = 0x999b9a;
const spruce = 0x3d5753, red = 0x935443;

export const putnamCourt = {
  3778: site("719-17", "512 and 514 Putnam Avenue", "wood", straw, 2, 219.69, "residential", {
    sourceParcels: "[[1900,100]]", sourceDate: "2010-04-14", sourceHeight: 30, sourcePeak: 26.171,
    requiresTerrain: true, keepAutomatic: true,
    upper: true, section: true, groundSection: "piers", minW: 1.5, minH: 2.7,
    frontWidth: 13.13, displayShape: house, roof: slate,
    address: "512 and 514 Putnam Avenue",
    courtView: [864, -7215, 890, -7200], courtHeight: 10.5,
    exteriorSource: {
      label: "Cambridge Historical Commission · 512–514 Putnam Avenue",
      url: "https://cdash.cambridgema.gov/s/cdash/item/117338",
    },
    exteriorNote:
      "The parcel photo shows 510. Two City address points and one flight of steps mark the porch beside this bay. The 2021 laser survey locates the roof edges and two chimneys. City views show red siding in 2023 and pale yellow in 2024. The doors under the porch, shaded windows, back screens and planting are estimates.",
  }),
};

// The laser survey catches the window sills behind the old bay and
// the porch roof on both sides of the original entrance wall.
const left = -14.43, right = 13.13;
const street = 2.84, elbow = 45.36, back = 53.35;
const lip = -4.13, ceiling = 12.115;
const deck = (x, y) => 25.927 - .0529 * y - .0008 * x;
const canopy = (x, y) => 13.825 - .02546 * x + .19647 * y;
function house(shape, { base }) {
  if (base !== 14.541923522949219 || signature(shape) !== 2561695242) return shape;
  const shed = (x, y) => deck(x, elbow) - (y - elbow) * (.118 - .003 * x);
  return courtShell(shape, base, 11, 13, [
    [[[left, street], [right, street], [right, elbow], [left, elbow]], deck],
    [[[left, street], [-10.51, -.88], [-3.36, -.88], [0, street]], deck],
    [[[-13.98, elbow], [12.75, elbow], [12.75, back], [-13.98, back]], shed],
    [[[0, lip], [right, lip], [right, street], [0, street]], canopy, ceiling],
  ]);
}

const floor = 2.705, face = 5.99, run = 3.295;
const apron = 0x938478, board = 0xb2a38e;

function entry(f, p, x, hand) {
  // Keep the two leaves together behind the measured flight. Nothing
  // above the shared lintel assigns a door to a particular unit.
  p.box(x, floor + .06, .122, 3.14, 7.384, .259, trim);
  p.box(x, floor + .13, .241, 2.853, 7.158, .124, spruce);
  p.box(x, floor, .194, 3.182, .13, .463, stone);
  light(f, p, x, floor + 3.22, 2.131, 3.504, { rows: 2, kind: 0, frame: ivory, z: .383, bar: .087 });
  if (!f.fine) return;
  for (const side of [-1, 1]) {
    p.box(x + .577 * side, floor + .46, .342, .98, 2.282, .081, 0x50665d);
    p.box(x + .577 * side, floor + .56, .388, .776, 2.081, .026, spruce);
    p.box(x + 1.48 * side, floor + .115, .278, .096, 7.241, .116, ivory);
  }
  p.box(x + 1.238 * hand, floor + 2.655, .364, .17, .627, .168, brass);
  p.box(x + 1.238 * hand, floor + 2.842, .472, .192, .183, .159, 0xd6b678);
}

function post(p, x, z) {
  p.box(x, floor, z, .372, ceiling - floor + .08, .372, ivory);
  for (const [y, w, h] of [[floor, .62, .187], [floor + .17, .504, 2.214],
    [floor + 2.37, .563, .126], [11.643, .536, .28], [11.895, .694, .258]]) {
    p.box(x, y, z, w, h, w, trim);
  }
}

function skirt(f, p, w) {
  // Deep white panels below the openings on the two porch returns.
  p.box(w / 2, floor + .119, 0, w, 2.055, .172, trim);
  p.box(w / 2, floor + 2.169, 0, w, .17, .335, ivory);
  p.box(w / 2, floor + 2.332, 0, w, .089, .454, board);
  if (!f.fine) return;
  p.box(w / 2, floor + .128, .073, w, .193, .151, ivory);
  for (let x = .234; x < w - .09; x += .273)
    p.box(x, floor + .32, .085, .033, 1.866, .022, 0xb8bcb3);
}

function porch(f, p) {
  // Deck and frame extend to the top edge of the City stairs. The
  // outer post stays to the right of their wider end.
  const center = right / 2, edge = street - lip;
  p.box(center, -.37, face / 2, right, floor + .12, face, stone);
  p.box(center, floor - .344, face / 2, right + .173, .254, face + .089, trim);
  p.box(center, floor - .099, face / 2, right + .263, .099, face + .125, apron);
  if (f.fine) for (let k = 1; k < 15; k++)
    p.box(center, floor - .01, k * .417, right + .219, .017, .014, 0x655c51);
  entry(f, p, 5.62, 1);
  entry(f, p, 8.874, -1);
  p.box(7.247, floor + .09, .178, .194, 7.486, .374, ivory);
  p.box(7.247, floor + 7.435, .146, 6.813, .438, .41, trim);
  p.box(7.247, floor + 7.868, .218, 7.076, .124, .526, ivory);
  if (f.fine) {
    p.box(7.247, 10.153, .399, 2.498, .456, .121, spruce);
    p.sign(7.247, 10.195, .487, 2.314, .36, "512–514", null, ivory);
    for (const x of [3.255, 11.215]) {
      p.box(x, 8.355, .179, .385, .899, .432, ink);
      p.box(x, 8.502, .382, .32, .558, .116, 0xe3d5b6);
      p.box(x, 9.059, .315, .522, .116, .412, ink);
    }
  }

  const a = .322, b = 5.705, c = 12.85, z = face - .204;
  for (const x of [a, b, c]) post(p, x, z);
  skirt(f, pivot(p, a, z, 0), b - a);
  const gate = 11.472;
  skirt(f, pivot(p, gate, z, 0), c - gate);
  p.box(gate, floor, z, .278, 2.493, .412, ivory);
  p.box(gate, floor + 2.426, z, .367, .111, .493, trim);
  skirt(f, pivot(p, c, z, Math.PI / 2), z);
  skirt(f, pivot(p, a, 0, -Math.PI / 2), z);

  // The landing has five rises down to the surface, with four treads.
  const mid = 8.61, foot = ground(f, mid, face + run), rise = (floor - foot) / 5;
  for (let i = 0; i < 4; i++) {
    const d = face + (i + .5) * run / 4, top = floor - (i + 1) * rise;
    const width = 5.08 - i * .093;
    p.box(mid, foot - .668, d, width, top - foot + .588, run / 4 + .028, stone);
    p.box(mid, top - .101, d + .033, width + .131, .101, run / 4 + .126, board);
  }
  for (const hand of [-1, 1]) {
    const side = pivot(p, mid + 2.353 * hand, face, -Math.PI / 2);
    rail(side, -.06, floor + 2.683, run, floor - rise * 4 + 2.683, 0, .111, .124, ink);
    for (const k of [0, 3]) {
      const d = (k + .62) * run / 4;
      side.box(d, floor - (k + 1) * rise - .146, 0, .126, 2.838 + .38 * rise, .125, ink);
    }
  }

  // Three horizontal bands below a roof draining to the right.
  const eave = canopy(0, lip);
  p.box(center, 11.715, z, right + .036, .428, .593, trim);
  p.box(center, 12.013, edge, right + .16, .367, .246, ivory);
  rail(p, -.133, eave - .082, right + .133, canopy(right, lip) - .082, edge + .09, .269, .31, trim);
  rail(p, -.177, eave, right + .177, canopy(right, lip), edge + .165, .11, .415, tin);
  for (const x of [0, right]) {
    const end = pivot(p, x, 0, -Math.PI / 2);
    end.box(edge / 2, 12.003, 0, edge, .309, .175, ivory);
    rail(end, 0, canopy(x, street) - .128, edge, canopy(x, lip) - .128, 0, .238, .281, trim);
    rail(end, 0, canopy(x, street), edge + .163, canopy(x, lip), 0, .117, .422, tin);
  }
}

function bay(f, p) {
  const middle = f.w / 2, flat = facing(f, 219.69);
  casing(f, p, middle, 6.274, flat ? 2.225 : 2.277, 4.814, ivory, trim);
  casing(f, p, middle, 16.325, flat ? 2.228 : 2.302, 4.734, ivory, trim);
  if (flat && (f.fine || f.dist < 230)) {
    // White window unit visible beneath the lower sash in 2024.
    p.box(middle, 6.123, .616, 1.671, .948, 1.028, trim);
    p.box(middle, 6.301, 1.123, 1.483, .621, .071, slate);
    if (f.fine) for (let k = 0; k < 5; k++)
      p.box(middle, 6.326 + k * .128, 1.182, 1.544, .061, .112, tin);
  }
}

function frontage(f, p) {
  const bottom = f.front || f.base < .05;
  if (bottom) {
    p.box(f.w / 2, -.042, .053, f.w + .026, 2.142, .133, 0x988575);
    p.box(f.w / 2, 2.081, .107, f.w + .077, .163, .27, trim);
  }
  if (f.front) return;
  for (const end of [.159, f.w - .159])
    p.box(end, bottom ? 2.22 : 0, .092, .342, f.h - (bottom ? 2.281 : .061), .19, ivory);
  p.box(f.w / 2, f.h - .658, .123, f.w + .174, .522, .283, trim);
  p.box(f.w / 2, f.h - .154, .192, f.w + .306, .174, .472, ivory);
  p.box(f.w / 2, f.h - .023, .273, f.w + .373, .092, .665, tin);
}

function side(f, p, east) {
  // There is a short light in the fourth stack, and no ground-floor
  // opening under the sash beside the porch. The opposite run is
  // inferred behind trees, retaining the two pairs of measured sills.
  const bays = east ? [6.093, 18.404, 24.735, 29.592, 35.73, 41.182] :
    [6.75, 18.283, 24.79, 29.86, 35.13, 41.24];
  for (const [k, s] of bays.entries()) {
    const x = east ? s - street : elbow - s;
    if (k === 3) {
      casing(f, p, x, 18.184, 1.857, 2.637, ivory, trim);
      casing(f, p, x, 8.663, 1.807, 2.369, ivory, trim);
    } else if (k === 0) {
      casing(f, p, x, 16.324, 2.121, 4.696, ivory, trim);
    } else {
      const upper = k > 3 ? 16.592 : 16.509;
      casing(f, p, x, upper, 2.176, 20.877 - upper, ivory, trim);
      casing(f, p, x, 7.083, 2.114, 3.971, ivory, trim);
    }
  }
  for (const end of [.168, f.w - .168])
    p.box(end, 2.2, .092, .357, 22.851, .19, ivory);
  p.box(f.w / 2, -.052, .053, f.w + .018, 2.161, .124, 0x988575);
  p.box(f.w / 2, 2.104, .109, f.w + .123, .131, .253, trim);

  // The roof falls to the back, while the two raised edges stay
  // nearly level. Cover the taper between the side wall and its cap.
  const begin = east ? 25.79 : 25.52, end = east ? 25.49 : 25.81;
  const span = f.w;
  const a = deck(east ? right : left, east ? street : elbow);
  const b = deck(east ? right : left, east ? elbow : street);
  p.form([[0, a - .17], [span, b - .17], [span, end - .026], [0, begin - .026]], .054, straw);
  p.form([[0, begin - .026], [span, end - .026], [span, b - .17], [0, a - .17]], -.46, slate);
  rail(p, -.243, begin - .335, span + .218, end - .335, .201, .652, .443, trim);
  rail(p, -.392, begin - .1, span + .267, end - .1, .316, .206, .582, ivory);
  rail(p, -.417, begin, span + .283, end, -.137, .133, 1.657, slate);
  // Close the inward face between the flat edge and the sloping roof.
  p.form([[0, a - .1], [span, b - .1], [span, end], [0, begin]], -.935, tin);
  p.form([[span, b - .174, -.963], [span, end, -.963],
    [span, end, .384], [span, b - .174, .384]], 0, tin, "side");
  p.form([[0, a - .174, .384], [0, begin, .384], [0, begin, -.963], [0, a - .174, -.963]], 0, tin, "side");
}

function screens(f, p) {
  // The white belt and upright at the shaded west end are visible
  // together only in the older view. The panel divisions are estimates.
  const west = facing(f, 309.69);
  if (f.w < 10 && !west) {
    for (const at of [6.692, 16.218]) casing(f, p, 3.629, at, 2.182, 4.255, ivory, trim);
    return;
  }
  const starts = west ? [2.01, 5.914] : [16.054, 20.186, 24.317];
  if (!west) {
    for (const x of [3.61, 9.69]) {
      casing(f, p, x, 6.473, 2.394, 4.462, ivory, trim);
      casing(f, p, x, 16.201, 2.314, 4.369, ivory, trim);
    }
  }
  for (const [at, head] of [[3.12, 12.92], [13.048, 21.81]]) {
    const center = (starts[0] + starts.at(-1)) / 2;
    const w = west ? 3.896 : 4.133;
    for (const x of starts) {
      p.box(x, at, .073, w, 2.436, .157, trim);
      // Reflect the yard faintly over the dark screen. No room behind it.
      p.box(x, at + 2.371, .06, w, head - at - 2.402, .113, 0x454b49);
      if (p.clearGlass && f.dist < 248)
        p.clearGlass(x, at + 2.471, .146, w - .118, head - at - 2.612);
      p.box(x - w / 2 + .083, at, .146, .196, head - at, .203, ivory);
      if (f.fine) {
        for (let d = -1.54; d < 1.66; d += .364) p.box(x + d, at, .16, .035, 2.41, .036, 0xb9b9ae);
        p.box(x, head - 2.137, .15, w, .105, .138, trim);
        p.box(x, at + 2.428, .144, .052, head - at - 2.51, .106, 0x959a8b);
      }
    }
    p.box(starts.at(-1) + w / 2 - .088, at, .134, .196, head - at, .213, ivory);
    p.box(center, at + 2.375, .141, w * starts.length, .131, .263, ivory);
    p.box(center, at - .14, .108, w * starts.length, .216, .27, ivory);
    p.box(center, head - .141, .102, w * starts.length, .163, .296, ivory);
  }
}

// The paired banks of low vents are distinct from the two tall stacks.
// Work in the doorway frame below the membrane, even on the upper roof.
function roofDetails(f, p) {
  for (const [x, y, w, depth, top] of [[-12.064, 16.17, 1.89, 1.731, 30.25], [.035, 37.763, 2.221, 1.853, 28.13]]) {
    const z = street - y, low = deck(x, y) - .23;
    p.box(x, low, z, w + .424, .526, depth + .397, tin);
    p.box(x, low + .191, z, w, top - low - .408, depth, red);
    p.box(x, top - .432, z, w + .193, .257, depth + .193, 0x774434);
    p.box(x, top - .192, z, w + .276, .192, depth + .28, stone);
    p.box(x, top - .033, z, w - .594, .058, depth - .571, ink);
    if (f.fine) for (let h = low + .773; h < top - .571; h += .262)
      p.box(x, h, z, w + .015, .024, depth + .016, 0xb69579);
  }
  for (const [x, y] of [[-8.534, 8.16], [7.544, 8.135], [-9.63, 20.84], [7.02, 21.07], [-10.28, 36.794], [7.387, 36.568]]) {
    const z = street - y, at = deck(x, y);
    p.box(x, at - .108, z, 1.503, .187, 1.537, 0x444444);
    p.column(x, at + .042, z, .586, .623, 0x734939);
    p.column(x, at + .633, z, .808, .164, 0x925a45);
    if (f.fine) p.column(x, at + .779, z, .548, .043, ink);
  }
  p.column(1.739, deck(1.739, 31.03) - .067, street - 31.03, .241, .957, tin);
}

function garden(p) {
  // Follow the pale L from the steps to the end of drive 189.
  p.apron([
    [-14.56, 10.394], [5.872, 10.94], [6.14, 9.227],
    [11.04, 9.227], [10.97, 12.963], [5.488, 14.158],
    [-17.773, 13.937], [-17.864, 10.707],
  ], 0xbeb6a4);
}

export function drawPutnam(f, p) {
  if (f.front) {
    porch(f, p);
    roofDetails(f, p);
    garden(p);
  } else if (f.base > 12) {
    frontage(f, p);
    casing(f, p, 3.118, 16.359 - f.base, 2.358, 4.713, ivory, trim);
    casing(f, p, 9.422, 16.302 - f.base, 2.269, 4.691, ivory, trim);
  } else if (f.w > 40) {
    side(f, p, facing(f, 129.69));
  } else {
    frontage(f, p);
    if (facing(f, 39.69) || facing(f, 129.69) || facing(f, 309.69)) screens(f, p);
    else bay(f, p);
  }
}
