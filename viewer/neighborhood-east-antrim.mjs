// 14 Antrim. The unmeshed ring includes the former side hood. In the
// 2024 view a continuous deck meets the straight wall, and the two
// windows on the end still project under their own shallow roof.
import { site, facing } from "./neighborhood-east-joinery.mjs";
import { light } from "./shopfronts/joinery.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { rail } from "./district-stonework.mjs";

const length = 38.74, width = 19.76, ridge = 9.986, projection = 1.97;
const dark = 0x27282c, grey = 0x464347, putty = 0xb1927e, pewter = 0x908f8c;
const timber = 0x774c39, cedar = 0xa46c4c, slate = 0x4c4c51, chalk = 0xd3ccbe;
const deck = 4.17, landing = 12.21, inset = 1.26, gap = 1.39, depth = 6.52 + inset;

// In feet from the north gable along the narrow gap to 12 Antrim.
// The front wall faces the drive, so its drawing x runs in reverse.
function roof(x, y) {
  return 29.396 + 0.00568 * (x - 19) - (y > ridge ? 0.68466 : 0.67109) * Math.abs(y - ridge);
}
const peak = roof(length, ridge);
const ring = "[[[23763,-26545,23801,-26564,23810,-26548,23911,-26601,23901,-26620,23937,-26640,23916,-26679,23880,-26745,23898,-26754,23859,-26827,23841,-26818,23825,-26848,23755,-26980,23581,-26887]]]";

export const antrim = {
  5903: site("368-7", "14 Antrim Street", "wood", 0x44434a, 2, 118.02, "residential", {
    sourceParcels: "[[2578,100]]", sourceHeight: 30.7, sourcePeak: null, sourceDate: null, ring,
    height: peak, keepSummerRoof: true, requiresTerrain: true, fittedFallback: gable,
    frontWidth: length, minW: 1.8, minH: 3, upper: true, section: true, groundSection: "piers",
    // Stand on the south side of the drive so the third-person camera
    // looks under the branches toward the door and not into the canopy.
    roof: slate, address: "14 Antrim Street", courtView: [2401, -2693, 2380, -2680],
    exteriorSource: {
      label: "City of Cambridge · 2023 and 2024 courtyard views",
      url: "https://experience.arcgis.com/experience/a787915721824e38bacf603ba05df035",
    },
    exteriorNote: "The Antrim entrance serves the rear house on the Broadway lot. City views show a change of siding, a long wood deck and steps toward the drive. A 2021 laser scan guides the gable and projecting end. The shadowed door, railings, partly hidden windows and finishes are estimates.",
  }),
};

// Use the same fitted roof from the skyline to the curb. The two small
// returns stop below the main slopes. Split the gable around the bay so
// that no second wall or extra windows survive behind its glass.
function gable(building) {
  const s = antrim[5903];
  if (building[4] !== 5903 || building[0] !== s.id || building[2] !== "BLDG" || building[6] || building[1] !== s.sourceHeight ||
    JSON.stringify(building[5]) !== s.sourceParcels || JSON.stringify(building[3]) !== ring) return;
  const path = building[3][0][0], dx = path.at(-2) - path[0], dy = path.at(-1) - path[1];
  const u = dx / Math.hypot(dx, dy), v = dy / Math.hypot(dx, dy);
  const vertices = [], index = [];
  function point(x, y, z) {
    vertices.push(path[0] / 10 + x * u - y * v, path[1] / 10 + x * v + y * u, z);
    return vertices.length / 3 - 1;
  }
  function quad(a, b, c, d) {
    index.push(a, b, c, a, c, d);
  }
  // Around the foot, counterclockwise, starting beside 12 Antrim.
  const outline = [[0, gap], [length, gap], [length, width - inset], [0, width - inset],
    [0, 15.7], [-projection, 15.7], [-projection, 4.28], [0, 4.28]];
  const foot = outline.map(([x,y]) => point(x, y, 0));
  // Close the underside, with both return corners on its shared edge.
  index.push(foot[1], foot[0], foot[7], foot[1], foot[7], foot[4]);
  quad(foot[1], foot[4], foot[3], foot[2]);
  quad(foot[4], foot[7], foot[6], foot[5]);
  // Points down each wall in the 2021 cloud sit inside the roof ring.
  // The soffits close those strips without projecting the siding or
  // the stairs out to the edge of the shingles.
  const [a, b, c, d, e, f, g, h] = outline.map(([x, y], i) =>
    point(x, y, i < 4 ? roof(x, i < 2 ? 0 : width) - 0.32 : 23.8 + x * 0.28));
  const near = point(0, ridge, roof(0, ridge)), far = point(length, ridge, peak);
  const [A, B, C, D] = [[0, 0], [length, 0], [length, width], [0, width]].map(([x, y]) =>
    [point(x, y, roof(x, y) - 0.32), point(x, y, roof(x, y))]);
  quad(foot[0], foot[1], b, a);
  quad(foot[1], foot[2], c, b);
  quad(foot[2], foot[3], d, c);
  quad(foot[3], foot[4], e, d);
  quad(foot[4], foot[5], f, e);
  quad(foot[5], foot[6], g, f);
  quad(foot[6], foot[7], h, g);
  quad(foot[7], foot[0], a, h);
  // Run from one fascia to the other to cap the two gables.
  function end(at, edge) {
    for (let i = 1; i < edge.length; i++) index.push(at, edge[i - 1], edge[i]);
  }
  end(far, [B[1], B[0], b, c, C[0], C[1]]);
  end(near, [D[1], D[0], d, e, h, a, A[0], A[1]]);
  quad(a, b, B[0], A[0]);
  quad(A[0], B[0], B[1], A[1]);
  quad(A[1], B[1], far, near);
  quad(near, far, C[1], D[1]);
  quad(C[0], D[0], D[1], C[1]);
  quad(c, d, D[0], C[0]);
  quad(e, f, g, h);
  return { vertices, index, floor: 0 };
}

// There are five upstairs sashes. The former wide unit by the tree
// became two, while the next two centers are considerably farther apart.
function sash(f, p, x, y, w = 2.04, h = 4.34, rows = 2, cols = 1) {
  light(f, p, x, y, w, h, { frame: dark, kind: 0, rows, cols, bar: 0.115, split: 0.48, z: 0.204 });
  if (!f.fine && f.dist > 245) return;
  p.box(x, y - 0.206, 0.143, w + 0.532, 0.156, 0.376, grey);
  p.box(x, y + h + 0.133, 0.102, w + 0.482, 0.138, 0.24, dark);
  if (!f.fine) return;
  for (const sign of [-1, 1])
    p.box(x + sign * (w / 2 + 0.172), y - 0.13, 0.088, 0.126, h + 0.242, 0.191, dark);
  p.box(x, y + h + 0.225, 0.125, w + 0.57, 0.049, 0.316, pewter);
}

function entry(f, p) {
  // The old hood is gone in the second view. The door is in shadow.
  // Use the center of the old opening and the height of the landing.
  const x = length - 16.25, y = deck + 0.128;
  p.box(x, y - 0.1, 0.092, 3.61, 7.27, 0.253, dark);
  p.box(x, y, 0.218, 3.054, 6.921, 0.154, timber);
  p.box(x, deck - 0.031, 0.174, 3.5, 0.158, 0.509, pewter);
  light(f, p, x, y + 2.98, 2.18, 3.44, { kind: 0, frame: dark, z: 0.393 });
  if (!f.fine) return;
  p.box(x, y + 0.321, 0.307, 2.445, 2.26, 0.061, 0x573b34);
  p.box(x, y + 0.423, 0.339, 2.237, 2.057, 0.056, timber);
  p.box(x + 1.259, y + 2.71, 0.373, 0.164, 0.447, 0.221, pewter);
  p.box(x + 1.113, y + 2.79, 0.503, 0.418, 0.075, 0.098, pewter);
  // A small sconce and address plate are illustrative.
  p.box(x + 2.415, y + 5.02, 0.112, 0.462, 0.817, 0.251, dark);
  p.box(x + 2.415, y + 5.148, 0.22, 0.324, 0.494, 0.214, 0xe5ce9d);
  p.sign(x + 2.411, y + 4.02, 0.142, 0.81, 0.518, "14", dark, chalk);
}

function court(f, p) {
  for (const x of [3.67, 7.06, 16.01, 24.96, 32.78]) sash(f, p, x, 16.61, 2.02, 3.75);
  sash(f, p, 32.78, 7.62, 2.05, 4.03);
  sash(f, p, 32.22, 1.737, 2.5, 1.117, 1, 2);
  // The deck hides the bottoms of these lights. The pair on the left
  // and the single opening beside the door use the later frame spacing.
  for (const x of [3.67, 7.06]) sash(f, p, x, 5.53, 2.41, 5.78);
  sash(f, p, 16.01, 6.31, 2.15, 4.97);
  entry(f, p);
  porch(f, p);
  if (f.dist > 250) return;
  // A small leader by the driveway corner drops clear of the low light.
  p.box(length - 0.395, 0.97, 0.256, 0.251, 20.47, 0.327, dark);
  rail(pivot(p, length - 0.395, 0.256, -Math.PI / 2), 0, 21.38, inset, 22.17, 0, 0.269, 0.251, dark);
  p.box(length - 0.395, 22.049, inset + 0.134, 0.453, 0.409, 0.491, grey);
  if (f.fine) for (const h of [1.94, 9.73, 18.74])
    p.box(length - 0.395, h, 0.252, 0.32, 0.116, 0.438, pewter);
}

// The two older City decks were separated by a stair. The comparison
// view shows one long platform. Six treads descend along its outer edge
// toward the drive. The rail pattern and supports are illustrative.
function porch(f, p) {
  const a = 1.16, b = length - landing, span = b - a, x = (a + b) / 2;
  const run = 5.33, step = run / 6, inside = 2.68 + inset, mid = (depth + inside) / 2;
  const foot = b + run, y = (f.rise?.(foot, mid) ?? 0) + 0.357;
  const rise = (deck - y) / 7, edge = depth - 0.118, top = deck + 3.03;

  // Finish the strip between the steps and drive 7434. Stop at the
  // kink in the pavement a little beyond the last board.
  p.apron([[a, 0], [length, 0], [length, 1.278],
    [length - 4.621, 1.272], [length - 4.321, 6.815 + inset], [a, 6.941 + inset]],
    0xcab5a0, false, "brick");
  p.box(x, deck - 0.54, depth / 2, span, 0.54, depth, timber);
  p.box(x, deck - 0.23, depth + 0.012, span + 0.044, 0.226, 0.098, cedar);
  p.box(x, deck - 0.825, depth - 0.39, span, 0.37, 0.407, 0x5b392e);
  const n = 5, pitch = (span - 0.24) / n;
  for (let j = 0; j <= n; j++) {
    const at = a + 0.12 + j * pitch;
    p.box(at, 0, depth - 0.39, 0.387, deck - 0.75, 0.387, timber);
    if (f.fine) p.box(at, deck - 0.794, depth / 2, 0.158, 0.288, depth - 0.12, timber);
    p.box(at, deck - 0.065, edge, 0.185, 3.25, 0.185, dark);
  }
  for (const h of [deck + 0.271, top]) {
    p.box(x, h - 0.072, edge, span, 0.144, 0.168, dark);
    p.box(a + 0.12, h - 0.072, edge / 2, 0.168, 0.144, edge, dark);
  }
  if (f.fine) {
    for (let j = 0; j < 14; j++)
      p.box(x, deck - 0.024, depth * (j + 0.5) / 14, span, 0.061, depth / 14 - 0.029, cedar);
    const uprights = f.mobile ? 8 : 12;
    for (let j = 0; j < n; j++) for (let k = 1; k < uprights; k++)
      p.box(a + 0.12 + pitch * (j + k / uprights), deck + 0.31, edge, 0.053, 2.683, 0.053, dark);
    for (let j = 1; j < 15; j++)
      p.box(a + 0.12, deck + 0.31, edge * j / 15, 0.053, 2.681, 0.053, dark);
  }
  p.box(b - 0.12, deck + 0.205, inside / 2, 0.148, 0.131, inside, dark);
  if (f.fine) for (let j = 1; j < 6; j++)
    p.box(b - 0.12, deck + 0.31, j * inside / 6, 0.052, 2.681, 0.052, dark);
  p.box(b - 0.12, top - 0.072, inside / 2, 0.176, 0.144, inside, dark);
  p.box(b - 0.12, deck, inside, 0.181, 3.187, 0.181, dark);
  for (let j = 1; j < 7; j++) {
    const at = b + (j - 0.5) * step, h = deck - rise * j;
    p.box(at, h - rise - 0.062, mid, step, rise - 0.021, depth - inside, timber);
    p.box(at + 0.042, h - 0.108, mid, step + 0.084, 0.108, depth - inside + 0.132, cedar);
  }
  for (const z of [inside, edge]) {
    rail(p, b - 0.12, deck - 0.54, foot, y, z, 0.442, 0.21, timber);
    p.box(foot, y - 0.211, z, 0.194, 3.342, 0.194, dark);
    rail(p, b - 0.12, top, foot, y + 3.03, z, 0.149, 0.184, dark);
    if (f.fine) for (let j = 1; j < 12; j++) {
      const at = b + j * run / 12, h = deck - rise * Math.ceil(j / 2);
      p.box(at, h - 0.021, z, 0.069, top - j * rise * 7 / 12 - h, 0.069, dark);
    }
  }
}

// Two stacks in the old image are absent after the renovation. Place
// the small flashes from the later view directly on their own pitches.
function ridgeTrim(f, p) {
  rail(p, 0, peak, length, roof(0, ridge), ridge - width + inset, 0.126, 0.396, grey);
  for (const [x, y, diameter, height] of [
    [14.27, 15.04, 0.72, 0.65], [21.39, 14.47, 0.312, 1.07],
    [23.54, 3.96, 0.59, 0.54], [30.74, 5.95, 0.217, 0.53],
  ]) {
    const h = roof(x, y), z = y - width + inset, w = diameter + 0.51;
    const path = [[-1,-1], [1,-1], [1,1], [-1,1]].map(([i, j]) => {
      const a = x + i * w / 2, b = y + j * w / 2;
      return [length - a, roof(a, b) + 0.053, b - width + inset];
    });
    p.form(path, 0, 0x656364, "plan");
    p.column(length - x, h - diameter / 2, z, diameter, height + diameter / 2, pewter);
    p.column(length - x, h + height - 0.053, z, diameter + 0.115, 0.141, chalk);
  }
}

function gableEdge(p, center, x, left, right) {
  for (const [u,v,z,w] of [[0, roof(x, left), center, roof(x, ridge)], [center, roof(x, ridge), width, roof(x, right)]]) {
    rail(p, u, v - 0.21, z, w - 0.21, 0.124, 0.452, 0.348, grey);
    rail(p, u, v, z, w, 0.132, 0.107, 0.408, slate);
  }
}

export function drawAntrim(f, p) {
  const w = f.w;
  // Low buff foundation under dark boards. Keep the narrow gap beside
  // the neighboring roof clear of windows and trim beyond the roof edge.
  if (!f.base) {
    p.box(w / 2, -0.24, 0.035, w, 3.39, 0.123, putty);
    p.box(w / 2, 3.149, 0.087, w, 0.158, 0.208, grey);
    if (f.fine) for (const x of [0.126, w - 0.126])
      p.box(x, 3.27, 0.052, 0.252, f.h - 3.462, 0.143, grey);
  }
  if (f.front) {
    court(f, p);
    ridgeTrim(f, p);
    const h = roof(length, width), r = roof(0, width);
    rail(p, 0, h - 0.234, length, r - 0.234, inset, 0.263, 0.086, grey);
    rail(p, 0, h - 0.116, length, r - 0.116, inset + 0.101, 0.234, 0.356, chalk);
  } else if (facing(f, 28.02) && w > 10) {
    // The earlier view has a bank of narrow lights. Use the two wider
    // upstairs openings in the later image. The lower pair is estimated.
    for (const x of [4.03, 7.42]) {
      sash(f, p, x, 16.17, 2.22, 4.51);
      sash(f, p, x, 6.75, 2.22, 4.51);
      sash(f, p, x, 1.246, 2.04, 1.398, 1);
    }
    p.box(w / 2, 22.83, 0.103, w + 0.44, 0.403, 0.313, grey);
    p.box(w / 2, 23.188, 0.124, w + 0.49, 0.11, 0.427, pewter);
    const start = 15.7 - width;
    // The main bargeboards are behind the face of the projecting bay.
    gableEdge(pivot(p, start, -projection, 0), width - ridge, 0, width, 0);
  } else if (facing(f, 208.02)) {
    gableEdge(pivot(p, -gap, 0, 0), ridge, length, 0, width);
    // The tree hides this opening in 2024. It is visible in 2023.
    sash(f, p, 13.94 - gap, 6.9, 2.028, 4.305);
  }
  return true;
}
