// 229 Elm Street after the 2022 renovation. The two old porch polygons
// no longer describe the doors. The building and both flights are drawn
// against the front-right face of 385-40, independently of those polygons.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { rail } from "./district-stonework.mjs";
import { light } from "./shopfronts/joinery.mjs";

const putty = 0xded2c0, panel = 0xb0c0bc, cream = 0xf7f3e9, white = 0xe6e8e6;
const grey = 0x88847c, ink = 0x222329, iron = 0x303034, roof = 0x4b5056;
const oak = 0xc98e5a, maple = 0xe4b47e, grain = 0x9b6038, copper = 0x99503c;
export const elmBay = {
  6727: site("385-40", "229 Elm Street", "wood", putty, 3, 114.282, "residential", {
    sourceParcels: "[[3374,100]]",
    sourceDate: "2010-04-14",
    sourcePeak: 33.161,
    sourceHeight: 37.5,
    requiresTerrain: true,
    keepAutomatic: true,
    displayShape: renovated,
    roof,
    section: true,
    groundSection: "piers",
    minW: 1.2,
    frontWidth: 8.91,
    // From Elm, between the two street trees. Keep the bay and its
    // adjoining entrance together in the narrow portrait view.
    streetView: [4378.45, -2083.58, 4342.1, -2091.6, 16.69],
    exteriorSource: {
      label: "229 Elm Street · 2022 exterior, photo 14",
      url: "https://www.movoto.com/cambridge-ma/229-elm-st-apt-3-cambridge-ma-02139-300_73053867/",
    },
    exteriorNote:
      "The 2022 photograph shows the paneled bay and the two entrances under suspended hoods. The 2023 and 2024 City views show two stacked windows in the back wall. The two rooflights are visible again in the 2026 aerial. The older laser scan predates the changes. The far side, stair dimensions, roof slope and finishes are estimates.",
  }),
};

// The 8.97 ft photo control is on the exposed corner trim.
const left = -14.18, right = 8.91, back = 57.97, street = .24;
const corner = -12.72, outer = -9.51, inner = -2.88, nose = -2.84;
const rim = 33.39, drain = [-3.07, 30.35], fall = .68;
const court = [[left, street], [right, street], [right, back], [left, back]];
const bay = [[corner, street], [outer, nose], [inner, nose], [0, street]];
const outline = [court[0], ...bay, ...court.slice(1)];

// The old survey has a lower patch on the southwest corner. Both
// later aerials show a continuous membrane and a mark near the middle.
// Let the four shallow planes meet there. Keep the old source solid.
function renovated(shape, { base }) {
  if (base !== 10.80008316040039 || signature(shape) !== 3454702670) return shape;
  const [x, y] = drain;
  const slope = [
    (_, b) => rim - fall * (b - street) / (y - street),
    a => rim - fall * (right - a) / (right - x),
    (_, b) => rim - fall * (back - b) / (back - y),
    a => rim - fall * (a - left) / (x - left),
  ];
  return courtShell(shape, base, 24, 26, [
    ...court.map((point, i) => [[point, court[(i + 1) % 4], drain], slope[i]]),
    [bay, () => rim],
  ]);
}

// Return a mitered point at each turn. The white fascia wraps both
// oblique faces without square box ends projecting beyond the corner.
function offset(depth) {
  const normal = outline.map(([x, y], i) => {
    const [a, b] = outline[(i + 1) % outline.length];
    const d = Math.hypot(b - y, x - a);
    return [(b - y) / d, (x - a) / d];
  });
  return outline.map(([x, y], i) => {
    const [u, v] = normal[(i || outline.length) - 1], [s, t] = normal[i];
    const m = depth / (1 + u * s + v * t);
    return [x + (u + s) * m, y + (v + t) * m];
  });
}

function ribbon(p, inside, outside, low, high, face, top, underside) {
  const a = offset(inside), b = offset(outside);
  const vertex = ([x, y], h) => [x, h, street - y];
  for (let i = 0; i < outline.length; i++) {
    const j = (i + 1) % outline.length;
    const plane = Math.abs(b[i][0] - b[j][0]) < .1 ? "side" : "wall";
    const slab = [a[i], b[i], b[j], a[j]];
    p.form(slab.map(point => vertex(point, high)), 0, top, "plan");
    p.form(slab.reverse().map(point => vertex(point, low)), 0, underside, "plan");
    p.form([vertex(b[i], low), vertex(b[j], low), vertex(b[j], high), vertex(b[i], high)], 0, face, plane);
    if (high > rim)
      p.form([vertex(a[j], low), vertex(a[i], low), vertex(a[i], high), vertex(a[j], high)], 0, grey, plane);
  }
}

function roofwork(f, p) {
  ribbon(p, -.083, .39, 32.39, 33.356, cream, grey, cream);
  ribbon(p, -.152, 1.073, 33.354, 34.008, white, roof, cream);
  ribbon(p, -.19, 1.137, 34.009, 34.154, cream, 0xb5b7b4, grey);
  for (const [x, y] of [[-2.36, 16.32], [-4.68, 46.28]]) {
    const h = y < drain[1] ? rim - fall * (y - street) / (drain[1] - street)
      : rim - fall * (back - y) / (back - drain[1]);
    const z = street - y;
    p.box(x, h - .137, z, 4.51, .455, 1.88, 0x77817c);
    p.box(x, h + .314, z, 4.58, .102, 1.938, 0xbcc2b8);
    p.box(x, h + .411, z, 4.17, .109, 1.54, 0x83b1b8);
    if (f.fine) p.box(x, h + .518, z + .665, 4.09, .015, .075, white);
  }
  p.column(drain[0], rim - fall - .02, street - drain[1], .96, .091, grey);
  p.column(drain[0], rim - fall + .059, street - drain[1], .49, .073, ink);
}

// The projecting bay and the tall stripe over the driveway entrance have
// large, nearly flush panels. The black sash lines up across the joint.
function cladding(f, p, x, width, joints) {
  p.box(x, .39, .049, width, 32.04, .133, panel);
  for (const side of [-1, 1])
    p.box(x + side * (width / 2 - .092), .36, .141, .19, 32.074, .163, cream);
  if (!f.fine) return;
  for (const s of joints)
    p.box(s, .426, .123, .052, 31.992, .025, white);
  for (const y of [5.67, 10.827, 15.605, 20.719, 24.94, 30.079])
    p.box(x, y, .121, width - .426, .036, .021, grey);
}

function sash(f, p, x, sill, w = 2.52, h = 4.94, faced = false) {
  // Let the openings on the drive sit close to the siding. The
  // long sightline makes even an inch or two of reveal conspicuous.
  const drive = facing(f, 24.282);
  const z = drive ? (faced ? .182 : .112) : (faced ? .269 : .158);
  light(f, p, x, sill, w, h, { z, frame: ink, kind: 0, rows: h > 2.7 ? 2 : 1, bar: .121 });
  if (!f.fine) return;
  p.box(x, sill - .164, z - .012, w + .363, .114, .326, iron);
  p.box(x, sill + h + .106, z + .034, w + .346, .042, .219, iron);
}

function bayLights(f, p) {
  const face = facing(f, 114.282);
  const x = face ? 3.492 : f.w / 2;
  const w = face ? 2.46 : 2.59;
  cladding(f, p, f.w / 2, f.w, [x - w / 2 - .126, x + w / 2 + .126]);
  for (const sill of [5.768, 15.715, 25.034])
    sash(f, p, x, sill, w, 4.879, true);
}

// Both projecting canopies hang from a pair of high fixing plates.
// The dark wedge behind the shade is above the door, clear of its glass.
function hood(f, p, x, y, width, depth) {
  p.box(x, y, depth / 2, width, .196, depth, cream);
  p.box(x, y - .063, depth / 2, width - .198, .072, depth - .18, oak);
  p.box(x, y + .19, depth / 2, width + .066, .061, depth + .065, grey);
  p.box(x, y - .177, depth * .45, .954, .127, .717, ink);
  p.box(x, y - .196, depth * .45, .681, .028, .508, white);
  for (const d of [-1, 1]) {
    const a = x + d * (width / 2 - .611);
    p.box(a, y + 1.812, .117, .381, .379, .261, white);
    p.box(a, y + 1.901, .257, .179, .177, .12, iron);
    const strut = pivot(p, a, 0, -Math.PI / 2);
    rail(strut, .234, y + 1.993, depth - .317, y + .191, 0, .069, .068, iron);
    if (f.fine) p.box(a, y + .226, depth - .321, .147, .118, .24, iron);
  }
}

function door(f, p, x, level, front) {
  const w = front ? 2.985 : 2.907;
  // Recess the door slightly behind its casing, including the high light.
  const z = front ? .075 : .153;
  for (const side of [-1, 1])
    p.box(x + side * (w / 2 + .177), level, z + .018, .366, 7.015, .356, cream);
  p.box(x, level + 7, z + .018, w + .72, .36, .356, cream);
  p.box(x, level + .101, z - .078, w, 6.908, .156, iron);
  p.box(x, level, z + .066, w + .009, .148, .415, grey);
  if (front) {
    light(f, p, x, level + 5.205, 1.822, 1.13, { z: z + .068, frame: ink, kind: 0, bar: .064 });
    if (f.fine) {
      for (const d of [-.565, .565]) {
        p.box(x + d, level + .63, z + .023, .97, 3.994, .067, ink);
        p.box(x + d, level + .739, z + .061, .81, 3.776, .039, iron);
      }
      p.box(x - 2.396, level + 1.382, .112, .349, .423, .33, iron);
      p.box(x - 2.396, level + 1.512, .274, .072, .161, .063, white);
    }
  }
  p.box(x - 1.26, level + 2.503, z + .051, .203, .573, .116, ink);
  if (f.fine) p.box(x - 1.11, level + 2.677, z + .148, .411, .096, .141, iron);
}

// Each side has an open timber screen on the landing and matching
// sloping boards down the flight. The lower shoe sits on the last tread.
function handrail(f, p, width, depth, level, rise, run, steps, turned = false) {
  const foot = depth + (steps - .22) * run;
  const end = level - steps * rise;
  for (const s of [-1, 1]) {
    const u = s * (width / 2 - .139);
    const side = pivot(p, u, 0, -Math.PI / 2);
    const open = turned && s > 0;
    for (const [d, h] of [[.312, level], [depth - .104, level], [foot, end]]) {
      if (open && d === .312) continue;
      p.box(u, h - .038, d, .225, 3.222, .225, oak);
      if (f.fine) p.box(u, h, d, .268, .309, .268, iron);
    }
    if (!open) rail(side, .185, level + 3.21, depth, level + 3.21, 0, .166, .306, maple);
    rail(side, depth - .046, level + 3.208, foot + .14, end + 3.126, 0, .166, .303, maple);
    for (let j = 0; j < 6; j++) {
      const y = .343 + .482 * j;
      if (!f.fine && j % 2 === 0) continue;
      if (!open) rail(side, .301, level + y, depth - .105, level + y, 0, .271, .156, oak);
      rail(side, depth - .114, level + y, foot, end + y, 0, .258, .155, grain);
    }
  }
}

// Four masonry rises to Elm. The second flight turns along the drive
// from a timber platform. Neither uses the earlier south-side steps.
function frontSteps(f, p) {
  const x = 6.287, width = 5.017, depth = 4.091, run = .934, level = 3.014;
  const foot = ground(f, x, depth + 3 * run);
  const rise = (level - foot) / 4;
  const landing = pivot(p, x, 0, 0);
  landing.box(0, -.284, depth / 2, width, level + .101, depth, copper);
  landing.box(0, level - .186, depth / 2, width + .122, .186, depth + .157, 0xaf9584);
  for (let i = 1; i <= 3; i++) {
    const h = level - i * rise, d = depth + (i - .5) * run;
    landing.box(0, -.24, d, width - .053, h + .102, run + .004, copper);
    landing.box(0, h - .139, d + .047, width + .045, .139, run + .091, 0xbfa38e);
  }
  // Short bed joints under the projecting nosings, turning the corner
  // with an extra pair of courses at each rise along the drive side.
  if (f.fine) {
    for (let i = 0; i <= 3; i++) {
      const span = i ? width - .053 : width;
      const face = depth + i * run, y = level - i * rise;
      const bed = y - (rise + .14) / 2;
      landing.box(0, bed, face + .004, span, .018, .016, 0xb49483);
      for (let j = 0; j < 2; j++) {
        const h = (rise - .174) / 2;
        for (let u = .292 + j * .389; u < span; u += .778)
          landing.box(u - span / 2, bed - h + j * (h + .017), face + .004, .018, h, .016, 0xb49483);
      }
      if (i) {
        const side = pivot(landing, span / 2, 0, -Math.PI / 2);
        for (let j = 0; j < 2 * (4 - i); j++) {
          const h = rise / 2, start = y - .14 - (j + 1) * h;
          side.box(face - run / 2, start, -.006, run, .019, .019, 0xb49483);
          side.box(face - (.231 + j % 2 * .389), start, -.007, .018, h, .019, 0xb49483);
        }
      }
    }
  }
  handrail(f, landing, width, depth, level, rise, run, 3);
  // Short concrete toe between the lowest riser and the skew of walk 2290.
  p.apron([[3.77, 6.84], [8.81, 6.84], [8.81, 7.12], [3.77, 7.18]]);
  if (f.fine) {
    const side = pivot(landing, width / 2, 0, -Math.PI / 2);
    for (let j = 0; j < 8; j++) {
      const h = .488 + j * .309;
      side.box(depth / 2, h, -.006, depth - .031, .024, .019, 0xb49483);
      for (let u = .357 + (j % 2) * .389; u < depth; u += .778)
        side.box(u, h + .024, -.008, .024, .284, .022, 0xb49483);
    }
  }
  hood(f, p, x, 10.973, 5.313, 4.196);
  door(f, p, x, level, true);
}

function landing(f, p) {
  const x = 39.07, length = 4.293, width = 3.261, level = 2.507;
  const a = x - length / 2, b = x + length / 2, run = 1.193;
  const foot = ground(f, b + 2 * run, width / 2), rise = (level - foot) / 3;
  hood(f, p, x, 10.622, 5.042, 3.641);
  door(f, p, x, level, false);
  p.box(x, level - .541, width / 2, length, .447, width, white);
  p.box(x, level - .095, width / 2, length + .175, .095, width + .159, maple);
  for (const k of [a + .21, b - .21])
    p.box(k, -.167, width - .184, .236, level - .351, .231, grain);
  const steps = pivot(p, a, width / 2, Math.PI / 2);
  // Two treads, three risers. Return the last riser to the paving.
  for (let i = 0; i < 3; i++) {
    const h = level - rise * i;
    const bottom = i === 2 ? foot - .131 : h - rise - .09;
    steps.box(0, bottom, length + i * run - .041, width, h - bottom - .084, .144, cream);
    if (i < 2)
      steps.box(0, h - rise - .151, length + (i + .5) * run, width + .052, .151, run + .086, oak);
  }
  for (const u of [.123, width - .123])
    rail(p, b - .178, level - .297, b + 2.099 * run, foot, u, .466, .177, white);
  handrail(f, steps, width, length, level, rise, run, 2, true);
  for (let j = 0; j < 6; j++) {
    if (!f.fine && j % 2 === 0) continue;
    p.box(a + .31, level + .217 + j * .482, width / 2, .146, .261, width - .204, grain);
  }
  p.box(a + .312, level + 3.117, width / 2, .302, .166, width - .059, maple);
  p.box(a + .312, level, .198, .219, 3.162, .217, oak);
}

// Two short runs of pickets either side of the path shown in the 2022
// photograph. Both later overheads show the walk opening to the garden.
function gardenGate(f, p, x, a, b) {
  const h = ground(f, x, (a + b) / 2);
  for (const d of [a + .157, b - .157])
    p.box(x, h - .312, d, .315, 3.506, .315, maple);
  for (const y of [.582, 2.172])
    p.box(x + .06, h + y, (a + b) / 2, .147, .229, b - a - .544, oak);
  const count = Math.round((b - a) / .549);
  for (let j = 0; j < count; j++) {
    const d = a + .314 + (j + .5) * (b - a - .628) / count;
    p.box(x - .073, h + .092, d, .124, 2.628, .291, maple);
    if (f.fine)
      p.box(x - .073, h + 2.618, d, .205, .204, .122, maple, Math.PI / 4, Math.PI / 2);
  }
}

function driveway(f, p) {
  // Axis along the photographed driveway, starting at the street end
  // of the house. Run up to the mapped paving without covering it.
  const end = 48.223;
  const drive = d => 26.671 + .01553 * (d - 1.59);
  const a = 7.574, b = 11.932;
  for (const [l, r, tint] of [[.07, a, 0x79767a], [a, b, 0xc6c1b5], [b, 20.771, 0x79767a]])
    p.apron([[drive(l), l], [end, l], [end, r], [drive(r), r]], tint, false, "stripe");
  gardenGate(f, p, end, .24, a);
  gardenGate(f, p, end, b, 20.771);
  landing(f, p);
  cladding(f, p, 35.557, 9.368, [31.959, 35.519, 39.284]);
  sash(f, p, 2.675, 6.456, 2.809, 4.856);
  for (const u of [22.293, 25.569]) sash(f, p, u, 5.668, 2.429, 4.824);
  sash(f, p, 25.503, 16.56, 2.462, 3.197);
  sash(f, p, 24.291, 25.827, 2.39, 3.304);
  for (const u of [33.397, 37.565])
    for (const y of [15.271, 24.505]) sash(f, p, u, y, 2.546, 4.542, true);
  sash(f, p, 33.509, 6.735, 2.501, 3.372, true);
  sash(f, p, 43.658, 6.054, 2.428, 4.041);
  sash(f, p, 47.762, 25.754, 2.083, 2.915);
  sash(f, p, 45.653, 18.117, 2.473, 1.582);
  if (f.fine) {
    for (const u of [21.721, 24.151, 27.84, 30.566]) {
      p.box(u, 4.139, .107, .494, .457, .251, white);
      p.box(u, 4.313, .224, .566, .201, .317, cream);
    }
  }
}

// In the narrow passage the high pairs show clearly in both City
// views. Below them the two short shades and timber screens obscure
// the wall. Leave the space behind each screen unassigned.
function passage(f, p) {
  const x = y => back - y;
  for (const y of [7.34, 50.83])
    sash(f, p, x(y), 15.617, 2.478, 4.86);
  sash(f, p, x(7.41), 5.76);
  sash(f, p, x(13.19), 16.519, 2.406, 3.26);
  sash(f, p, x(16.411), 24.975);
  for (const y of [21.519, 37.166]) {
    const center = x(y);
    cladding(f, p, center, 9.339, [center - 3.43, center, center + 3.43]);
    for (const side of [-1, 1])
      sash(f, p, center + side * 1.805, 15.559, 2.516, 4.779, true);
    p.box(center, 10.949, .937, 7.316, .28, 1.921, white);
    p.box(center, 11.225, .943, 7.352, .094, 1.952, roof);
    p.box(center, .062, 2.975, 7.317, 3.597, .142, oak);
    for (const s of [-1, 1])
      p.box(center + s * 3.595, .062, 1.572, .162, 3.597, 2.91, grain);
    if (f.fine) {
      for (let i = 1; i <= 14; i++)
        p.box(center - 3.641 + i * .482, .28, 3.049, .04, 3.382, .033, grain);
      p.box(center, 3.654, 2.964, 7.417, .084, .211, maple);
    }
  }
  for (const y of [37.154, 46.75, 51.229])
    sash(f, p, x(y), 24.983, 2.47, 4.807, y < 40);
  sash(f, p, x(46.406), 5.971, 2.512, 4.751);
}

function baseboard(f, p) {
  const w = f.w;
  p.box(w / 2, -.348, .018, w, 2.442, .104, 0xbdb7ac);
  p.box(w / 2, 2.067, .079, w, .367, .147, white);
  if (f.fine) p.box(w / 2, 2.39, .074, w, .074, .198, cream);
  for (const x of [.199, w - .199])
    p.box(x, 2.424, .046, .394, 30.003, .118, white);
}

export function drawElmBay(f, p) {
  baseboard(f, p);
  if (f.front) {
    roofwork(f, p);
    sash(f, p, 5.579, 15.706, 2.493, 4.873);
    sash(f, p, 5.579, 24.952, 2.493, 4.844);
    frontSteps(f, p);
  } else if (facing(f, 24.282)) driveway(f, p);
  else if (facing(f, 204.282)) passage(f, p);
  else if (facing(f, 294.282)) {
    // One stack offset toward the drive. No ground-floor window.
    for (const y of [15.66, 24.976]) sash(f, p, 8.533, y, 2.421, 4.79);
  } else if (f.w > 3.5) bayLights(f, p);
  return true;
}
