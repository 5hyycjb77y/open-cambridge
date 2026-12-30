// The rear dwelling behind 378 Broadway. The point on 448-12 and
// the older house facing the street are not this curved entrance.
import { signature } from "./homes/roof-levels.mjs";
import { pivot, planter } from "./neighborhood-joinery.mjs";
import { rail } from "./district-stonework.mjs";
import { site } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";

const cedar = 0xb7764b, bronze = 0x353235, nickel = 0xb1aaa0, ivory = 0xeee7da;
export const broadwayCourt = {
  5987: site("448-2", "Rear house on the 378 Broadway parcel", "wood", cedar, 2, 27.94, "residential", {
    sourceParcels: "[[54,100]]",
    sourceDate: "2010-04-14",
    sourcePeak: 26.58,
    sourceHeight: 29.6,
    requiresTerrain: true,
    keepAutomatic: true,
    roof: 0x564d4c,
    displayShape: setback,
    section: true,
    groundSection: "piers",
    frontWidth: 24.908,
    brickAxis: [-0.88347, 0.4685],
    courtView: [1771, -2601, 1746, -2607],
    courtHeight: 9.56,
    exteriorSource: {
      label: "Cambridge Historical Commission · Broadway rear house",
      url: "https://cdash.cambridgema.gov/s/cdash/item/10612",
    },
    exteriorNote:
      "A glazed door and three panels on each side follow the curve of the entry. The upstairs windows turn two corners beneath a metal roof edge. The 2009 and 2016 photographs guide the front, garden steps and terrace. Roof and deck heights follow the 2021 scan. Hidden walls, trim, paving, pots and railing spacing are estimates. The City address point is on the street house. No separate address or unit is assigned here.",
  }),
};

// Plan coordinates run from City vertex 20 along the eave towards 23.
// The 2010 solid closes the nose of the canopy all the way to grade.
// Set the entry wall back to the seven chords seen in the 2016 view.
const radius = 16.4015, west = -9.136, shoulder = 14.941, end = radius + west;
const angles = [0, 0.2222, 0.4533, 0.6895, 0.9248, 1.1504, 1.3681, Math.PI / 2];
function arc(t, extra = 0) {
  const r = radius + extra;
  return [end - r * Math.cos(t), radius - r * Math.sin(t)];
}
const joints = angles.map(t => arc(t));
joints[0] = [west, radius];
joints[7] = [end, 0];
const roof = 23.65, deck = 14.66, brow = 10.99, under = 10.061;
// Laser returns at deck height extend under the upstairs eaves.
// The eave edges at 20.51 and 18.095 are not wall positions.
const overhang = 1.695;
const right = 32.173, step = 20.51 - overhang, side = 18.095 - overhang, deep = 31.23;
const left = -12.415, rear = 38.902, lip = 42.17, turn = 27.244;
const screen = -14.52, jog = 17.737, outer = 44.193, edgeX = 34.541;

function setback(shape, { base }) {
  if (base !== 28.4143009185791 || signature(shape) !== 575714203) return shape;
  const parts = [];
  function piece(path, top, bottom = 0) {
    parts.push([path, () => top, bottom]);
  }
  function strip(l, r, a, b, height = roof, bottom = 0) {
    piece([[l, a], [r, a], [r, b], [l, b]], height, bottom);
  }

  // Split two chords exactly where they pass under the upper corners.
  const [a, b, c, d, e, f, g, h] = joints;
  const across = [west + (b[0] - west) * (shoulder - radius) / (b[1] - radius), shoulder];
  const along = [0, e[1] - e[0] * (f[1] - e[1]) / (f[0] - e[0])];
  piece([across, b, c, d, e, along, [0, shoulder]], brow);
  piece([[west, shoulder], across, a], roof, under);
  piece([a, across, [0, shoulder], [0, 24.991], [west, 24.991]], roof);
  piece([along, f, g, h, [right, 0], [right, side], [0, side]], roof);
  piece([[0, 0], [f[0], 0], f, along], roof, under);
  piece([[f[0], 0], [g[0], 0], g, f], roof, under);
  piece([[g[0], 0], h, g], roof, under);

  // The low terrace returns around the upper rooms. The last band
  // projects past the downstairs garden wall, leaving the landing open.
  strip(0, step, side, 24.991);
  // The lower sidelights and stone screen project past the wing above.
  strip(screen, left, 24.991, 31.74, deck);
  strip(left, step, 24.991, 28.316);
  strip(left, -1.469, 28.316, rear);
  strip(-1.469, 1.736, 28.316, 34.175, 26.38);
  strip(-1.469, 1.149, 34.175, rear);
  strip(1.736, step, 28.316, deep);
  strip(1.736, step, deep, 34.175, deck);
  strip(1.149, step, 34.175, rear, deck);
  strip(step, right, side, 21.36, deck);
  strip(step, 31.701, 21.36, turn, deck);
  strip(step, 33.243, turn, rear, deck);
  strip(left, 33.243, rear, lip, deck, 13.742);
  strip(jog, 33.243, lip, outer, deck, 13.742);
  strip(33.243, edgeX, turn, outer, deck, 13.742);
  return courtShell(shape, base, 20, 23, parts);
}

// Dark frames extend just beyond the reflective face. Each light has
// the normal of its own chord, including at the two glazed corners.
function pane(p, x, y, w, h, kind = 0, seed = null) {
  p.box(x, y - 0.117, 0.044, w + 0.234, h + 0.234, 0.186, bronze);
  p.glass(x, y, 0.169, w, h, kind, seed);
}

function lobby(p, fine) {
  const sill = -0.268;
  for (let i = 0; i < 7; i++) {
    const [x, y] = joints[i], [X, Y] = joints[i + 1];
    const width = Math.hypot(X - x, Y - y);
    const q = pivot(p, (x + X) / 2, -(y + Y) / 2, Math.atan2(Y - y, X - x));
    q.box(0, -1.48, 0.014, width + 0.05, 1.48 + sill, 0.251, 0xa49784);
    q.box(0, sill, 0.011, width, under - sill, 0.129, bronze);
    q.box(-width / 2, sill, 0.118, 0.22, under - sill, 0.245, 0x413d3b);
    if (i === 6) q.box(width / 2, sill, 0.118, 0.193, under - sill, 0.224, bronze);
    const span = width - 0.4;
    pane(q, 0, 7.739, span, 1.625, 5, 0.021);
    q.box(0, 7.506, 0.178, width - 0.196, 0.153, 0.089, 0x443e3d);
    if (i === 3) {
      pane(q, 0, 0.891, width - 1.177, 6.205, 3, 0.79);
      q.box(0, sill, 0.22, width - 0.32, 0.091, 0.368, nickel);
      q.box(0, -1.391, 0.429, width - 0.327, 0.858, 0.745, 0x92867a);
      q.box(0, -0.533, 0.429, width - 0.344, 0.079, 0.783, 0xc7bba7);
      if (!fine) continue;
      q.box(1.52, 2.901, 0.242, 0.105, 0.521, 0.117, nickel);
      q.box(1.357, 2.997, 0.348, 0.443, 0.072, 0.112, ivory);
      q.box(-1.755, 2.129, 0.345, 0.644, 0.846, 0.377, 0x595658);
      q.box(-1.755, 2.931, 0.353, 0.691, 0.168, 0.501, 0x878283);
    } else {
      pane(q, 0, 0.025, span, 1.712, 5, 0.281);
      const light = [0.338, 0.619, 0.266, null, 0.823, 0.024, 0.754][i];
      pane(q, 0, 2.016, span, 5.406, 0, light);
      q.box(0, 1.772, 0.177, width - 0.206, 0.184, 0.113, 0x453d3c);
    }
  }
}

// The white fascia curves continuously in front of the seven flats.
// Model its soffit and top in plan, then wrap the shallow metal cap
// over the outer edge. Keep the front light strip clear of the glass.
function canopy(p, fine) {
  const over = 1.837;
  const ceiling = under - 0.034;
  function band(a, b, c, d) {
    const path = [a, b, c, d];
    for (const [h, color] of [[ceiling, 0xcbaa87], [brow + 0.018, 0x534d48]])
      p.form(path.map(([x, y]) => [x, h, -y]), 0, color, "plan");
    for (const [low, high, color] of [
      [ceiling, brow - 0.273, ivory],
      [brow - 0.273, brow - 0.073, 0x786968],
      [brow - 0.073, brow + 0.018, 0x4e4947],
    ]) {
      p.form([
        [c[0], low, -c[1]], [d[0], low, -d[1]],
        [d[0], high, -d[1]], [c[0], high, -c[1]],
      ], 0, color, Math.abs(c[0] - d[0]) < Math.abs(c[1] - d[1]) ? "side" : "wall");
    }
  }
  for (let j = 0; j < 7; j++) {
    const n = 4;
    for (let k = 0; k < n; k++) {
      const at = t => arc(angles[j] + (angles[j + 1] - angles[j]) * t / n, over);
      const edge = t => joints[j].map((v, i) => v + (joints[j + 1][i] - v) * t / n);
      band(edge(k), edge(k + 1), at(k + 1), at(k));
    }
    if (fine && j % 2) {
      const [x, y] = arc((angles[j] + angles[j + 1]) / 2, 0.988);
      p.column(x, ceiling - 0.047, -y, 0.397, 0.052, bronze);
      p.column(x, ceiling - 0.055, -y, 0.26, 0.023, 0xffedcc);
    }
  }
  band([west, 23.93], joints[0], arc(0, over), [west - over, 23.93]);
  p.box(west - over / 2, ceiling, -23.93, over, brow - ceiling, 0.076, ivory);
  band(joints[7], [24.12, 0], [24.12, -over], arc(Math.PI / 2, over));
  p.box(24.115, ceiling, over / 2, 0.077, brow - ceiling, over, ivory);
}

// Short, unequal ledgestone courses on the two returns and the pier
// between the upper corner windows. Use the solid tint at a distance.
function ledge(p, l, r, low, high, fine) {
  p.box((l + r) / 2, low, 0.155, r - l, high - low, 0.482, 0xa39483);
  p.box((l + r) / 2, high, 0.193, r - l + 0.118, 0.122, 0.594, 0xd6ccbc);
  if (!fine) return;
  const colors = [0x99816b, 0xc7b39d, 0xdeceb9, 0x897c71, 0xb7a99c, 0xb2947f, 0xd9bfa1];
  const count = Math.ceil((high - low) / 0.228);
  const h = (high - low) / count;
  for (let j = 0; j < count; j++) {
    const y = low + j * h;
    let a = l + 0.009;
    for (let i = 0; a < r - 0.045; i++) {
      const k = i * 47 + j * 41 + i * j * 13;
      const b = Math.min(r - 0.008, a + (i ? 0.73 : 0.273) + (k % 37) * 0.037);
      p.form([[a, y], [b, y], [b, y + h - 0.018], [a, y + h - 0.018]],
        0.429 + (k % 5) * 0.012, colors[k % colors.length]);
      a = b + 0.022;
    }
  }
}

function upper(p, fine) {
  const sideWall = pivot(p, 0, 0, -Math.PI / 2);
  const wing = pivot(p, 0, -shoulder, 0);
  const flank = pivot(p, west, 0, -Math.PI / 2);
  // Two pairs of corner lights. The short, high returns have
  // different widths and sills to the long panes beside them.
  pane(sideWall, -1.162, 15.692, 2.125, 5.987);
  pane(p, 1.244, 15.692, 2.303, 5.987);
  pane(p, 5.255, 20.625, 3.986, 1.122, 5);
  pane(p, 23.627, 20.61, 4.199, 1.137, 5);
  pane(p, 28.671, 20.61, 4.701, 1.137, 5);
  pane(sideWall, -4.061, 17.928, 2.097, 2.326, 0, 0.621);
  pane(sideWall, -5.375, 20.716, 4.783, 1.071, 4);
  pane(sideWall, -13.133, 15.857, 2.796, 5.881, 0, 0.263);
  pane(wing, -7.978, 17.588, 2.099, 4.162);
  pane(wing, -4.36, 20.616, 3.714, 1.124, 4);
  pane(flank, -16.217, 17.588, 2.317, 4.162);
  pane(flank, -19.519, 20.603, 2.572, 1.164, 4);
  pane(pivot(p, left, 0, -Math.PI / 2), -37.14, 20.603, 2.474, 1.164, 4);
  ledge(wing, -2.251, -0.658, brow + 0.035, 22.457, fine);
  // The tall side light above the low stone base has its own transom.
  const recess = pivot(p, 0, -24.991, 0);
  pane(recess, -13.65, 5.95, 1.376, 5.408, 0, 0.192);
  pane(recess, -13.65, 11.735, 1.376, 1.029, 4);
  ledge(recess, screen, west, -1.781, 3.582, fine);
  ledge(recess, screen - 1.467, screen, -1.79, 15.436, fine);
  ledge(pivot(p, screen - 1.08, 0, -Math.PI / 2), -30.664, -25.016, -1.77, 15.413, fine);
  p.box(screen - 0.734, -1.775, -27.868, 1.468, 17.21, 5.663, 0xa59179);
  p.box(screen - 0.734, 15.436, -28.035, 1.558, 0.123, 5.999, 0xd6ccbc);
  p.box((screen + left) / 2, deck - 0.248, -24.987, left - screen, 0.269, 0.223, 0x66555b);
  ledge(p, end, 15.105, -1.27, 1.797, fine);
  ledge(p, 15.105, 29.692, -1.29, 15.491, fine);
  pane(flank, -17.777, 7.667, 1.917, 1.588, 4);
  if (fine) {
    flank.box(-17.632, 6.901, 0.16, 0.481, 0.417, 0.407, 0x9a2c1d);
    flank.box(-17.633, 6.969, 0.369, 0.19, 0.216, 0.076, 0xdda999);
    flank.box(-17.341, 2.526, 0.116, 0.529, 0.467, 0.273, nickel);
    flank.box(-17.341, 2.595, 0.301, 0.294, 0.299, 0.169, 0x9f3423);
  }
}

// A thin white edge and darker metal flashing return around the
// stepped roof. Mitre the outward corners in plan to avoid seams.
function eaves(p) {
  const course = [
    [0, 0], [right, 0], [right, side], [step, side], [step, deep], [1.736, deep],
    [1.736, 34.175], [1.149, 34.175], [1.149, rear], [left, rear], [left, 24.991],
    [west, 24.991], [west, shoulder], [0, shoulder],
  ];
  const edge = course.map(([x, y], i) => {
    const [a, b] = course.at(i - 1), [c, d] = course[(i + 1) % course.length];
    const w = overhang;
    return [x + w * Math.sign(d - b), y - w * Math.sign(c - a)];
  });
  for (let i = 0; i < course.length; i++) {
    const a = edge.at(i - 1), b = edge[i];
    const path = [course.at(i - 1), course[i], b, a];
    for (const [h, color] of [[roof - 1.051, 0xbba48a], [roof + 0.018, 0x564d4c]])
      p.form(path.map(([x, y]) => [x, h, -y]), 0, color, "plan");
    const q = pivot(p, a[0], -a[1], Math.atan2(b[1] - a[1], b[0] - a[0]));
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]);
    q.box(w / 2, roof - 1.051, -0.052, w, 0.786, 0.139, ivory);
    q.box(w / 2, roof - 0.265, -0.033, w, 0.303, 0.181, 0x605551);
  }
  p.box(0.134, 26.21, -31.245, 3.413, 0.218, 6.089, nickel);
  p.box(0.134, 26.428, -31.245, 3.166, 0.064, 5.807, 0x494645);
}

// The rear photo shows planters in the deck edge with dark open
// railings between. The top line follows returns around 17.6 feet.
function guard(p, length, bays, fine) {
  const w = length / bays;
  p.box(length / 2, deck + 2.953, 0, length + 0.078, 0.105, 0.167, 0x584539);
  for (let i = 0; i <= bays; i++) {
    p.box(i * w, deck, 0, 0.142, 3, 0.138, bronze);
    if (!i) continue;
    const at = (i - 0.5) * w;
    if (i % 2 === 0) {
      p.box(at, deck + 0.117, -0.474, w - 0.19, 2.433, 1.141, 0x86553b);
      p.box(at, deck + 2.557, -0.471, w - 0.21, 0.016, 1.053, 0x51473a);
      if (fine) for (let j = 0; j < 7; j++)
        p.box(at, deck + 0.151 + j * 0.344, 0.123, w - 0.201, 0.295, 0.112, 0xb17a53);
    } else {
      for (let j = 0; j < 7; j++)
        p.box(at, deck + 0.322 + j * 0.38, 0, w - 0.133, 0.038, 0.044, nickel);
    }
  }
}

function terrace(p, fine) {
  // Glazing facing the terrace on two sides of the upper floor.
  const long = pivot(p, 0, -deep, Math.PI);
  const short = pivot(p, step, 0, Math.PI / 2);
  for (const x of [4.021, 7.194, 13.74, 16.967])
    pane(long, -x, 14.963, 2.917, 7.093, 0, x < 9 ? 0.346 : 0.526);
  for (const y of [21.205, 24.582])
    pane(short, y, 14.963, 3.148, 7.093, 0, 0.212);

  // Follow the short offset at the back of the deck in both the
  // City plan and the garden photograph. The rail sits inside the lip.
  function fascia(q, length) {
    q.box(length / 2, 13.755, 0, length, 0.721, 0.268, ivory);
    q.box(length / 2, 14.476, 0, length, 0.214, 0.319, 0x735444);
  }
  fascia(pivot(p, left, -lip, 0), jog - left);
  fascia(pivot(p, jog, -lip, Math.PI / 2), outer - lip);
  fascia(pivot(p, jog, -outer, 0), edgeX - jog);
  fascia(pivot(p, edgeX, -turn, Math.PI / 2), outer - turn);
  const low = 40.821, high = 42.198, corner = jog + 0.292;
  const outerRail = 33.021, innerRail = 30.673, notch = 27.671;
  guard(pivot(p, outerRail, -high, Math.PI), outerRail - corner, 4, fine);
  guard(pivot(p, corner, -high, -Math.PI / 2), high - low, 1, fine);
  guard(pivot(p, corner, -low, Math.PI), corner + 12.068, 8, fine);
  guard(pivot(p, innerRail, -side, Math.PI / 2), notch - side, 3, fine);
  guard(pivot(p, outerRail, -notch, Math.PI), outerRail - innerRail, 1, fine);
  guard(pivot(p, outerRail, -notch, Math.PI / 2), high - notch, 4, fine);
  guard(pivot(p, -12.068, -low, -Math.PI / 2), low - rear, 1, fine);
  if (fine) {
    function boards(l, r, a, b) {
      const n = Math.ceil((b - a) / 0.56), w = (b - a) / n;
      for (let i = 0; i < n; i++)
        p.box((l + r) / 2, deck + 0.007, -a - w * (i + 0.5), r - l, 0.037, w - 0.029, i % 3 ? 0x906246 : 0x956b4c);
    }
    boards(step, innerRail, side, notch);
    boards(step, outerRail, notch, deep);
    boards(1.736, outerRail, deep, low);
    boards(corner, outerRail, low, high);
  }
}

// Six rises from the draped lawn to the raised floor. The City's
// stair runs from depth 42.425 to 46.945 and is 3.85 feet wide.
function steps(f, p) {
  const center = 2.697, floor = 2.913;
  const back = 42.425, toe = 46.945, going = (toe - back) / 5;
  const grade = (f.rise?.(center - end, -toe) ?? -0.815) + 0.182;
  const rise = (floor - grade) / 6;
  for (let i = 0; i < 5; i++) {
    const y = floor - (i + 1) * rise;
    const at = back + going * i;
    p.box(center, y - 0.119, -at - going / 2, 3.846, 0.119, going - 0.009, 0x875538);
    p.box(center, y - rise, -at - 0.059, 3.761, rise - 0.121, 0.101, 0x69432d);
    p.box(center, y - 0.099, -at - going, 3.872, 0.088, 0.069, 0xb07a53);
  }
  for (const x of [0.868, 4.52]) {
    const s = pivot(p, x, 0, Math.PI / 2);
    rail(s, back, floor - 0.229, toe, grade - 0.229, 0, 0.423, 0.121, 0x624134);
    for (let i = 0; i <= 2; i++) {
      const at = (toe - back) * i / 2, y = floor - rise * 5 * i / 2;
      s.box(back + at, y - 0.415, 0, 0.085, 3.437, 0.103, nickel);
    }
    for (let j = 0; j <= 7; j++) {
      const w = j === 7 ? 0.109 : 0.039, y = floor + 0.338 + 0.378 * j;
      rail(s, back, y, toe, y - 5 * rise, 0, w, w, nickel);
    }
    s.box(40.64, floor + 2.938, 0, 3.57, 0.096, 0.121, nickel);
    s.box(39.076, floor - 0.12, 0, 0.108, 3.098, 0.092, nickel);
  }
}

function garden(f, p) {
  const q = pivot(p, 0, -rear, Math.PI);
  const openings = [-10.135, -6.891, -3.646, -0.403, 2.697, 7.964, 11.312, 14.659];
  for (const x of openings) {
    const door = x === 2.697;
    const w = door ? 2.673 : x < 2 ? 2.924 : 3.035;
    pane(q, -x, 3.171, w, 7.387, door ? 3 : 0, door ? 0.866 : null);
    pane(q, -x, 10.859, w, 2.359, 4, 0.212);
  }
  for (const x of [-8.332, 5.56, 17.273]) {
    p.box(x, -1.06, -41.745, 0.95, 14.838, 0.903, 0x9b8b79);
    ledge(pivot(p, x, -41.932, Math.PI), -0.468, 0.468, -1.063, 13.622, f.fine);
  }
  p.box(2.937, 2.463, -40.659, 30.512, 0.45, 3.531, 0x79492e);
  p.box(2.937, 2.404, -40.65, 30.388, 0.134, 3.51, bronze);
  for (const x of [-11.477, -4.454, 1.302, 4.093, 11.379, 17.596])
    p.box(x, -1.11, -41.84, 0.377, 3.546, 0.41, 0x554a40);
  p.box(-1.517, -0.851, -43.459, 4.201, 2.18, 2.063, 0xa3917e);
  p.box(-1.517, 1.33, -43.459, 4.302, 0.116, 2.131, ivory);
  steps(f, p);
}

function courtyard(f, pen, p) {
  // The brick stops in the court, before the driveway narrows back
  // to the street. A contrasting arc of stone meets the central leaf.
  const ring = [[west, -24.9], [-18.55, -24.9], [-20.69, -2.678], [-10.42, 10.424],
    [24.917, 10.44], [24.917, 0], ...joints.slice().reverse().map(([x, y]) => [x, -y])];
  pen.apron(ring.map(([x, z]) => [x - end, z]), 0xaa5944, false, "brick");
  const path = [];
  for (const r of [2.192, -0.011]) for (let i = 0; i <= 10; i++) {
    const t = 0.45 + 0.071 * (r > 0 ? i : 10 - i);
    const [x, y] = arc(t, r);
    path.push([x - end, -y]);
  }
  pen.apron(path, ivory, true, "stripe");

  // The mat sits on the light arc, clear of the sill. The four
  // pots flanking it appear in the later view of the court.
  const t = (angles[3] + angles[4]) / 2;
  const [x, y] = arc(t, 1.436);
  const grade = (x, y) => f.rise?.(x - end, -y) ?? -0.814;
  p.box(x, grade(x, y) + 0.392, -y, 2.97, 0.06, 1.362, 0x433632, 0, t - Math.PI / 2);
  if (f.fine) for (const a of [0.472, 0.59, 1.016, 1.134]) {
    const [s, d] = arc(a, 1.327);
    planter(p, s, grade(s, d) + 0.341, -d, 1.184, 0x68644f, 0xcac583);
  }
}

export function drawBroadwayCourt(f, pen) {
  if (!f.front) return true;
  // The ledgestone already covers a solid foot. Its short courses
  // below grade must not each grow a foundation down the driveway.
  const p = pivot({ ...pen, form: pen.object ?? pen.form }, -end, 0, 0);
  lobby(p, f.fine);
  canopy(p, f.fine);
  upper(p, f.fine);
  eaves(p);
  terrace(p, f.fine);
  garden(f, p);
  courtyard(f, pen, p);
  return true;
}
