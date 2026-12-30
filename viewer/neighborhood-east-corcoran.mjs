// Corcoran Park maintenance building. Feet from the left end of the
// three-bay wall. The address at the middle bay belongs to this garage.
import { signature } from "./homes/roof-levels.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import { site, facing, ground } from "./neighborhood-east-joinery.mjs";
import { rail } from "./district-stonework.mjs";
import { letters } from "./shopfronts/joinery.mjs";

const chalk = 0xf6f5eb, milk = 0xe4e3da, gray = 0xbabbb3, white = 0xfafbf7;
const slate = 0x8c9186, metal = 0xa8afad, iron = 0x515659, sienna = 0x833e30;
const width = 39.167, left = 13.327, right = 25.691;

export const corcoran = {
  1275: site("267-30", "Corcoran Park · maintenance garage", "painted block", milk, 1, 94.27, "civic", {
    sourceParcels: "[[10350,100]]", sourceDate: "2010-04-14", sourceHeight: 19.7, sourcePeak: 19.017,
    requiresTerrain: true, keepAutomatic: true,
    frontX: -11587.24, frontY: -424.21, frontWidth: right - left, minW: 1.2, minH: 2.4, section: true, upper: true, groundSection: true,
    displayShape: garage, roof: slate,
    address: "13 Corcoran Lane", courtView: [-11562, -433, -11588, -424], courtHeight: 8.85,
    exteriorSource: {
      label: "Cambridge Housing Authority · Corcoran Park",
      url: "https://cambridge-housing.org/departments/planning/planning-projects/corcoran-park-modernization/",
    },
    exteriorNote:
      "The City point for 13 Corcoran Lane falls behind the middle garage door. The three bays and lettering follow the 2023 and 2024 City views. The roof planes follow the 2021 laser scan. The panel joints, trim and shaded end walls are estimates.",
  }),
};

// Four planes share a point where the cross-gable meets the long ridge.
// The rear eave follows the diagonal boundary, dropping toward the shed.
const peak = 19.41657, cx = 19.18011, cy = 11.94232;
const front = (x, y) => peak - .0039763 * (x - cx) + .6460533 * (y - cy);
const back = (x, y) => peak + .0013197 * (x - cx) - .6473013 * (y - cy);
const south = (x, y) => peak + .6462628 * (x - cx) + .0241027 * (y - cy);
const north = (x, y) => peak - .6552973 * (x - cx) - .0060748 * (y - cy);
// The short ridge is slightly skewed. At the lane it lies just north of the junction.
const nose = cx + (.0241027 + .0060748) * cy / (.6462628 + .6552973);
const ridge = x => cy + .005296 * (x - cx) / 1.2933546;
const rear = x => 18.546 + .30364 * x;
const valley = (side, x) => cy + (side(x, cy) - front(x, cy)) / (front(x, 1) - front(x, 0) - (side(x, 1) - side(x, 0)));

function garage(shape, {base}) {
  if (base !== 26.123441696166992 || signature(shape) !== 2311782540) return shape;
  const top = [cx, cy], a = [left, valley(south, left)], b = [right, valley(north, right)];
  const r = x => [x, ridge(x)];
  return courtShell(shape, base, 6, 8, [
    [[[0, 0], [left, 0], a, r(left), r(0)], front],
    [[a, top, r(left)], front],
    [[[left, 0], [nose, 0], top, a], south],
    [[[nose, 0], [right, 0], b, top], north],
    [[top, b, r(right)], front],
    [[[right, 0], [width, 0], r(width), r(right), b], front],
    [[r(0), r(width), [width, rear(width)], [0, rear(0)]], back],
  ]);
}

// Bay offsets measured along the wall, left to right from the lane.
// The middle bay is the only one beneath the lettering. The light
// horizontal panel seams are illustrative. There is no residential glass.
function overhead(f, p, x, w, top) {
  const foot = ground(f, x, .63);
  const h = top - foot;
  p.box(x, foot - .284, .185, w + .36, .35, .644, gray);
  p.box(x, foot + .023, .091, w + .29, h + .204, .23, iron);
  p.box(x, foot + .099, .211, w, h - .099, .16, 0xe4e6e7);
  for (const s of [-1, 1]) {
    const edge = x + s * (w / 2 + .233);
    p.box(edge, foot - .33, .241, .291, h + .679, .609, chalk);
    p.box(edge + s * .13, foot - .289, .546, .075, h + .322, .097, white);
  }
  p.box(x, top + .06, .33, w + .788, .344, .587, chalk);
  p.box(x, top + .388, .352, w + .928, .103, .74, white);
  if (!f.fine) return;
  for (let i = 1; i < 5; i++) {
    const level = foot + h * i / 5;
    p.box(x, level, .297, w, .041, .026, 0x929b9f);
    p.box(x, level + .037, .301, w, .033, .032, white);
  }
  // A low pull, latch and dark rubber sweep sit in front of the slab.
  p.box(x, foot + .047, .312, w, .092, .086, iron);
  for (const a of [x - .261, x + .261]) p.box(a, foot + .491, .362, .084, .231, .141, metal);
  p.box(x, foot + .537, .419, .572, .087, .101, iron);
  p.box(x - w * .326, foot + 2.748, .328, .23, .294, .081, metal);
  p.column(x - w * .326, foot + 2.844, .42, .078, .112, iron);
}

// A broad apron fills the strip of automatic lawn between the door
// sills and City walk 1402. It ends before the brick patch by the shed.
function apron(p) {
  const end = x => 8.523 - x * .00063;
  p.apron([[-.27, .027], [width, .027], [width, end(width)], [-.27, end(-.27)]], 0xe8ddc5);
  // The two lines between the bays and the three shorter joint lines
  // share the fall of the apron, even where the drive turns.
  for (const x of [6.735, 13.096, 19.571, 26.019, 32.741]) {
    const a = x - .027, b = x + .027;
    p.apron([[a, .519], [b, .519], [b, end(b)], [a, end(a)]], 0xa79b85, true);
  }
}

function eave(p, len, a, b) {
  rail(p, 0, a - .509, len, b - .509, .431, .371, 1.054, milk);
  rail(p, 0, a - .254, len, b - .254, .942, .355, .165, chalk);
  rail(p, 0, a - .165, len, b - .165, 1.022, .165, .279, white);
  rail(p, 0, a - .125, len, b - .125, .591, .101, 1.214, slate);
}

function light(p, x, h) {
  p.box(x, h, .339, .413, .923, .381, 0x896450);
  p.box(x, h + .14, .523, .299, .592, .219, 0xffefd3);
  p.box(x, h + .727, .518, .482, .142, .411, metal);
}

function wing(f, p, first) {
  const offset = first ? 0 : right;
  overhead(f, p, first ? 7.416 : 31.938 - right, first ? 9.776 : 10.048, first ? 8.068 : 8.013);
  eave(p, f.w, front(offset, 0), front(offset + f.w, 0));
  const pipe = first ? .614 : f.w - .645;
  const h = front(offset + pipe, 0);
  p.box(pipe, .255, .198, .304, h - .814, .384, metal);
  p.box(pipe, h - 1.027, .54, .343, .307, .828, milk);
  if (!f.fine) return;
  for (const level of [1.34, 5.83, 9.63]) p.box(pipe, level, .243, .352, .102, .374, gray);
  p.box(pipe, .477, .417, .314, .239, .581, gray);
  if (!first) light(p, f.w - 1.313, 7.14);
}

function rake(p, a, y, b, h, d) {
  rail(p, a, y - .302, b, h - .302, d / 2, .536, d, milk);
  rail(p, a, y - .09, b, h - .09, d, .445, .227, chalk);
  rail(p, a, y + .051, b, h + .051, d + .077, .165, .361, white);
}

function cross(f, p) {
  const x = 19.572 - left;
  overhead(f, p, x, 9.723, 7.965);
  const face = f.w / 2;
  p.box(face, 8.473, .187, f.w - .304, 6.594, .521, 0xeee8d9);
  const peakX = nose - left;
  const top = south(left + peakX, 0);
  p.form([[.162, 8.567], [f.w - .162, 8.567], [f.w - .162, 15.06], [peakX, top - .15], [.162, 15.06]], .48, 0xeee8d9, "wall");
  for (const [a, b, y] of [[.227, -.539, south(left, 0)], [f.w - .227, f.w + .539, north(right, 0)]]) {
    p.box(a, 8.419, .492, .38, y - 8.861, .336, chalk);
    p.box(a, y - 1.024, .606, .542, .392, .601, milk);
    p.box(a, y - .75, .73, .714, .214, .823, white);
    rake(p, b, y - .236, peakX, top, 1.397);
  }
  for (const a of [.21, f.w - .21]) light(p, a, 7.017);
  p.box(face, 8.483, .514, f.w - .02, .137, .33, gray);
  p.box(face, 8.617, .491, f.w - .039, .131, .534, chalk);
  letters(f, p, x, 10.836, .509, 9.332, 1.987, "CORCORAN", sienna);
  letters(f, p, x, 9.394, .51, 4.816, 2.074, "PARK", sienna);
  if (f.fine) {
    p.box(x, 13.622, .553, .279, .529, .225, gray);
    p.box(x, 13.86, .768, .37, .224, .427, metal);
    p.box(x, 13.765, .93, .344, .114, .196, 0xfff6de);
  }
}

function ends(f, p, short) {
  const x = short ? 0 : width;
  const depth = rear(x), high = ridge(x);
  const at = y => short ? depth - y : y;
  const top = front(x, high);
  for (const [y, z] of [[-.744, front(x, -.744)], [depth + .411, back(x, depth + .411)]]) {
    const a = at(y), b = at(high);
    if (a < b) rake(p, a, z, b, top, .544);
    else rake(p, b, top, a, z, .544);
  }
  // A pale board crosses the masonry below the end vent.
  const axis = at(high), level = front(x, 0) - 1.309;
  const end = Math.min(depth, high + (top - level - .487) / .6473);
  p.box(at(end / 2), level, .091, end, .404, .24, chalk);
  p.box(axis, top - 3.215, .084, 1.505, 1.486, .207, milk);
  p.box(axis, top - 3.09, .197, 1.198, 1.214, .053, iron);
  if (f.fine) for (let i = 0; i < 6; i++) p.box(axis, top - 3.004 + i * .19, .26, 1.142, .081, .184, metal);
  if (short) {
    const u = at(11.562), h = ground(f, u);
    p.box(u, h - .242, .118, 3.724, 7.422, .264, gray);
    p.box(u, h, .246, 3.15, 6.819, .092, 0x7a95aa);
    p.box(u, h - .241, .418, 3.576, .32, .733, metal);
    if (f.fine) {
      p.box(u - 1.249, h + 2.721, .36, .152, .52, .175, iron);
      p.column(u - 1.248, h + 2.933, .452, .151, .196, metal);
    }
  } else {
    // The two City views disagree at the bottom of this end.
    // Only show the utility box that is visible in the later view.
    p.box(3.84, 3.13, .243, 1.123, 1.473, .52, metal);
    p.box(3.84, 3.201, .506, .972, 1.314, .108, gray);
    p.column(3.741, -.11, .251, .152, 3.31, metal);
  }
}

export function drawCorcoran(f, p) {
  if (f.front) cross(f, p);
  else if (facing(f, 94.27)) {
    const first = Math.abs(f.w - left) < .01;
    wing(f, p, first);
    if (first) apron(p);
  } else if (facing(f, 184.27)) ends(f, p, true);
  else if (facing(f, 4.27)) ends(f, p, false);
  else {
    eave(p, f.w, back(width, rear(width)), back(0, rear(0)));
    // One high flue on the rear slope by the end nearest the shed.
    const x = 35.254, y = 19.961;
    const a = (width - x + .30364 * (rear(width) - y)) * width / f.w;
    const d = (y - rear(x)) * width / f.w;
    const h = back(x, y);
    p.column(a, h - .329, d, .469, 3.316, metal);
    p.column(a, h + 2.963, d, .653, .173, gray);
  }
  return true;
}
