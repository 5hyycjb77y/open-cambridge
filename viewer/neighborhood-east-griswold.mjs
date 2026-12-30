// Two houses on one Griswold Street lot. The June 2025 assessor views
// put both hoods in the same exposure. Only the rear house has three
// dormer lights above the entrance side and a balcony over its bay.
import { site, ground, facing } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { rail } from "./district-stonework.mjs";

const shingle = 0x565457, street = 0xd0cbbf, garden = 0xcac3ad;
const shared = {
  sourceParcels: "[[10177,100]]", sourceDate: null, sourceHeight: null, sourcePeak: null,
  requiresTerrain: true, keepSummerRoof: true, fittedFallback: shell, roof: shingle,
  upper: true, section: true, groundSection: "piers", minH: 3.6, minW: 1,
};
const W1 = 37.83, D1 = 21.72, W2 = 38.29, D2 = 21.92;
const eave = 24.16, top1 = 33.21, top2 = 33.29;
const drip1 = 30.46, drip2 = 30.7, shed = 0.055;
export const griswold = {
  18001: site("55-14", "85 Griswold Street · street house", "wood", street, 2, 111.89, "residential", {
    ...shared,
    ring: "[[[-118931,55273,-119072,54922,-119274,55003,-119132,55354]]]",
    height: top1, frontWidth: W1,
    courtView: [-11869.236, 5528.49, -11898.319, 5514.309], courtHeight: 13.3,
    exteriorSource: { label: "City assessor · June 2025 street view", url: "https://www.cambridgema.gov/propertydatabase/207574" },
    exteriorNote:
      "The City address point is on this house. The assessor photograph shows the skylight, short awning windows and “85 Unit 1” beside the porch. The numbers reproduce the lettering. Roof heights and details facing the rear court are estimates. The laser survey predates construction.",
  }),
  18000: site("55-15", "85 Griswold Street · rear house", "wood", garden, 2, 111.61, "residential", {
    ...shared,
    ring: "[[[-119219,55484,-119360,55128,-119565,55210,-119422,55563]]]",
    height: top2, frontWidth: W2,
    courtView: [-11902.355, 5545.607, -11923.741, 5543.751], courtHeight: 12.12,
    exteriorSource: { label: "City assessor · June 2025 rear entrance", url: "https://www.cambridgema.gov/propertydatabase/207575" },
    exteriorNote:
      "Three high windows face the shared drive. A second balcony sits below the roof terrace on the garden side. “85 Unit 2” follows the photographed lettering. This house has no separate mapped address point. Heights and obscured details are estimates. The laser survey predates construction.",
  }),
};

// Across the front eave from its driveway end, then back into the lot.
// The two roof terraces cut through the western slope at different depths.
function shell(b) {
  const item = griswold[b[4]];
  if (!item || b[0] !== item.id || b[2] !== "BLDG" || b[1] !== null || b[6] ||
      JSON.stringify(b[3]) !== item.ring || JSON.stringify(b[5]) !== item.sourceParcels) return;
  const [x, y, X, Y] = b[3][0][0];
  const axis = { vertices: [x/10, y/10, 0, X/10, Y/10, 0], floor: 0 };
  const patches = [];
  function rect(left, right, near, far, roof, base = 0) {
    const points = [[left, -far], [right, -far], [right, -near], [left, -near]];
    patches.push([points, (_, t) => roof(-t), base]);
  }
  if (item === griswold[18001]) {
    const ridge = D1 / 2;
    const pitch = d => top1 - Math.abs(d - ridge) * (top1 - eave) / ridge;
    rect(0, W1, 0, ridge, pitch);
    rect(0, 10.26, ridge, D1, pitch);
    // Both slopes must end on the same line at the head of the dormer.
    const meet = D1 - (drip1 - eave) / ((top1 - eave) / ridge - shed);
    rect(10.26, 27.82, ridge, meet, pitch);
    rect(10.26, 27.82, meet, D1, d => drip1 + (D1 - d) * shed);
    rect(27.82, W1, ridge, 15.15, pitch);
    rect(27.82, W1, 15.15, D1, () => 24.04);
    rect(27.82, W1, D1, 25.12, () => 24.04, 13.02);
    rect(W1, W1 + 3.22, 0.81, 13.73, () => 13.22, 2.76);
  } else {
    const ridge = D2 / 2;
    const pitch = d => top2 - Math.abs(d - ridge) * (top2 - eave) / ridge;
    rect(0, 10.76, 0, ridge, pitch);
    const meet = (drip2 - eave) / ((top2 - eave) / ridge - shed);
    rect(10.76, 23.95, 0, meet, d => drip2 + d * shed);
    rect(10.76, 23.95, meet, ridge, pitch);
    rect(23.95, W2, 0, ridge, pitch);
    rect(0, 12.1, ridge, D2, pitch);
    rect(12.1, 22.87, ridge, 12.05, pitch);
    rect(12.1, 22.87, 12.05, D2, () => 24.04);
    rect(22.87, W2, ridge, D2, pitch);
    rect(11.1, 23.58, D2, D2 + 3.15, () => 14.26, 2.99);
    rect(W2, W2 + 3.61, 11, 21.11, () => 23.21, 12.88);
  }
  return courtShell(axis, 0, 0, 1, patches);
}

const black = 0x28292b, steel = 0x47494b, zinc = 0xa6a6a1;
const cream = 0xe0dacd, base = 0xb7afa1, cedar = 0xb19276, nosing = 0x96755d;
const turn = Math.PI / 2;

// The measurements run to the outside of the dark sash. A number of
// pairs have only one narrow operable leaf. Preserve the unequal split.
function window(f, p, x, sill, width, head, split = 0, open = false) {
  const h = head - sill;
  p.box(x, sill - 0.19, 0.069, width + 0.38, h + 0.38, 0.15, cream);
  p.box(x, sill, 0.15, width, h, 0.122, black);
  if (f.fine) p.box(x, sill - 0.18, 0.14, width + 0.46, 0.08, 0.31, street);
  if (open) {
    // The lower edges of two top-hung windows in the street view
    // stand out from the wall. The glass and side stiles lean together.
    const gap = 0.49;
    p.glass(x, sill + 0.11, 0.234 + gap, width - 0.22, h - 0.22, 0, null, 0, -gap);
    p.box(x, sill, 0.234 + gap, width, 0.12, 0.13, black);
    for (const side of [-1, 1])
      rail(pivot(p, x + side * (width / 2 - 0.059), 0, turn),
        -gap - 0.234, sill + 0.063, -0.234, head - 0.067, 0, 0.125, 0.118, black);
    return;
  }
  const ends = split ? [0, width * split, width] : [0, width];
  for (let i = 1; i < ends.length; i++)
    p.glass(x + (ends[i-1] + ends[i] - width) / 2, sill + 0.11, 0.23, ends[i] - ends[i-1] - 0.22, h - 0.22, 0);
  if (f.fine && split) p.box(x + width * (split - 0.5), sill, 0.221, 0.103, h, 0.073, steel);
}

function lantern(p, x, y) {
  p.box(x, y + 0.29, 0.092, 0.34, 0.94, 0.18, black);
  p.box(x, y + 0.85, 0.285, 0.127, 0.093, 0.49, black);
  p.column(x, y + 0.29, 0.55, 0.131, 0.747, 0xffedc0);
  for (const h of [y, y + 1.26]) p.box(x, h, 0.55, 0.526, 0.062, 0.461, black);
  for (const dx of [-0.236, 0.236]) for (const z of [0.35, 0.75])
    p.box(x + dx, y, z, 0.043, 1.295, 0.052, black);
}

function door(f, p, x, floor) {
  p.box(x, floor, 0.081, 3.44, 7.09, 0.194, cream);
  p.box(x, floor, 0.172, 3.11, 6.82, 0.115, black);
  p.glass(x + 0.1, floor + 0.37, 0.247, 2.22, 5.96, 0);
  p.box(x, floor, 0.171, 3.38, 0.097, 0.46, zinc);
  if (!f.fine) return;
  p.box(x - 1.29, floor + 2.61, 0.258, 0.16, 0.718, 0.097, steel);
  p.box(x - 1.29, floor + 2.78, 0.391, 0.088, 0.08, 0.28, zinc);
  p.box(x - 1.116, floor + 2.78, 0.504, 0.376, 0.08, 0.091, zinc);
}

// Vertical pickets close the landing ends and follow each stair pitch.
function guard(f, p, a, b, z, y, top = y, height = 3.22) {
  const run = b - a, rise = top - y;
  const posts = Math.ceil(run / 5.1);
  for (let i = 0; i <= posts; i++) {
    const x = a + run * i / posts, foot = y + rise * i / posts;
    p.box(x, foot - 0.08, z, 0.1, height + 0.12, 0.1, black);
    if (f.fine) p.box(x, foot, z, 0.19, 0.074, 0.19, steel);
  }
  for (const h of [0.18, height])
    rail(p, a, y + h, b, top + h, z, 0.085, 0.104, black);
  const n = Math.ceil(run / (f.fine ? 0.395 : 0.91) / posts) * posts;
  for (let i = 1; i < n; i++) if (i % (n / posts))
    p.box(a + run * i / n, y + rise * i / n + 0.158, z, 0.043, height - 0.15, 0.046, steel);
}

function flight(f, p, x, floor, width, depth, count, run) {
  const end = depth + run, step = run / (count - 1);
  const foot = ground(f, x, end), rise = (floor - foot) / count;
  p.box(x, -0.28, depth / 2, width, floor + 0.16, depth, base);
  p.box(x, floor - 0.148, depth / 2, width + 0.116, 0.148, depth + 0.111, nosing);
  for (let i = 1; i < count; i++) {
    const z = end - step * (i - 0.5), h = foot + rise * i;
    p.box(x, foot - 0.33, z, width, rise * i + 0.258, step + 0.009, base);
    p.box(x, h - 0.104, z + 0.051, width + 0.1, 0.104, step + 0.13, nosing);
  }
  const side = pivot(p, x, end, turn);
  for (const s of [-1, 1]) {
    const edge = s * (width / 2 - 0.095);
    guard(f, side, 0.061, run, edge, foot + rise, floor);
    guard(f, side, run, end - 0.27, edge, floor);
    rail(side, 0, foot + rise - 0.483, run, floor - 0.483, s * width / 2, 0.48, 0.06, cream);
    if (f.fine) {
      const boards = Math.round(depth / 0.44);
      for (let i = 0; i < boards; i++)
        side.box(run + depth * (i + 0.5) / boards, 0, s * width / 2,
          depth / boards - 0.028, floor - 0.14, 0.061, 0xbdb39e);
    }
  }
}

function porch(f, p, x, rear) {
  const floor = rear ? 2.47 : 4.17;
  door(f, p, x, floor);
  flight(f, p, x, floor, 4.54, rear ? 3.14 : 3.62, rear ? 4 : 7, rear ? 3.1 : 5.86);
  p.box(x, 13.23, 1.795, 5.59, 1.21, 3.59, rear ? garden : street);
  p.box(x, 14.4, 1.819, 5.75, 0.129, 3.68, zinc);
  if (!f.fine) return;
  for (const z of [13.53, 13.95]) p.box(x, z, 1.834, 5.68, 0.052, 3.62, cream);
  for (const s of [-1, 1]) {
    lantern(p, x + 2.485 * s, floor + 4.68);
    p.column(x + s * 1.32, 13.205, 2.3, 0.35, 0.048, 0xfff4dc);
  }
  p.sign(x + 4.24, floor + 4.46, 0.095, 2.38, 2.33, "85", null, black);
  p.sign(x + 4.23, floor + 4.12, 0.095, 1.8, 0.89, rear ? "Unit 2" : "Unit 1", null, black);
  if (rear) {
    p.box(x - 2.26, floor + 2.17, 2.89, 1.227, 0.682, 0.459, steel);
    p.box(x - 2.26, floor + 2.835, 2.937, 1.28, 0.074, 0.573, black);
  } else {
    p.box(x + 2.54, floor + 2.94, 0.31, 1.45, 1.122, 0.6, black);
    p.box(x + 2.54, floor + 4.032, 0.345, 1.53, 0.074, 0.7, steel);
  }
}

function gutter(p, a, b, y, flat = false) {
  const w = b - a, x = (a + b) / 2;
  const edge = y - (flat ? 0.05 : 0.83);
  p.box(x, edge - 0.52, 0.47, w, 0.14, 1, cream);
  p.box(x, edge - 0.54, 0.96, w, 0.54, 0.15, cream);
  p.box(x, edge - 0.052, 0.94, w, 0.114, 0.37, shingle);
  p.box(x, edge - 0.43, 1.155, w, 0.338, 0.295, street);
  if (flat) p.box(x, edge - 0.083, 0.46, w, 0.088, 0.971, zinc);
  else rail(pivot(p, x, 0, turn), -1, edge, 0.04, y + 0.033, 0, 0.117, w, shingle);
}

function pipe(p, x, y) {
  p.column(x, 0.56, 0.19, 0.237, y - 1.76, cream);
  const side = pivot(p, x, 0, turn);
  rail(side, -1.164, y - 0.29, -0.19, y - 1.24, 0, 0.23, 0.238, cream);
  rail(side, -0.546, 0.419, -0.19, 0.63, 0, 0.224, 0.238, cream);
  for (let h = 3; h + 1.6 < y; h += 8) p.box(x, h, 0.177, 0.283, 0.117, 0.315, zinc);
}

function rake(p, depth, top, cut = 0) {
  const mid = depth / 2, slope = (top - eave) / mid;
  for (const [a, b] of [[cut || -1, mid], [mid, depth + 1]]) {
    const y = top - slope * Math.abs(mid - a), h = top - slope * Math.abs(mid - b);
    rail(p, a, y - 0.21, b, h - 0.21, 0.41, 0.445, 0.89, cream);
    rail(p, a, y + 0.021, b, h + 0.021, 0.43, 0.089, 1.036, shingle);
  }
}

function hoodVent(p, x, y) {
  p.box(x, y, 0.143, 0.564, 0.42, 0.282, steel);
  rail(pivot(p, x, 0, turn), -0.59, y - 0.066, -0.01, y + 0.44, 0, 0.053, 0.76, black);
}

// A single raised roof light over the right-hand pair. Its frame
// follows the pitch. The light reflects the sky without a room behind it.
function skylight(p) {
  const s = pivot(p, W1 - 5.58, 0, turn);
  const y = x => eave + x * (top1 - eave) * 2 / D1;
  for (const [a, b, lift, depth, width, color] of [
    [3.03, 6.2, 0.079, 0.22, 2.13, black],
    [3.07, 6.16, 0.208, 0.108, 2.09, steel],
    [3.18, 6.05, 0.271, 0.061, 1.92, 0x96acb7],
    [5.92, 6.05, 0.32, 0.043, 1.9, 0xb6cad3],
  ]) rail(s, a, y(a) + lift, b, y(b) + lift, 0, depth, width, color);
}

function terrace(f, p, width, depth) {
  const y = 24.11;
  p.box(width / 2, y - 0.078, depth / 2, width, 0.078, depth, nosing);
  if (f.fine) {
    const n = Math.round(depth / 0.445);
    for (let i = 0; i < n; i++) p.box(width / 2, y - 0.014, depth * (i + 0.5) / n,
      width, 0.028, depth / n - 0.022, i % 3 ? cedar : 0xb59b7c);
  }
  guard(f, p, 0.089, width - 0.089, depth - 0.122, y, y, 3.56);
  for (const s of [-1, 1])
    guard(f, pivot(p, width / 2, 0, -turn), 0.18, depth - 0.12, s * (width / 2 - 0.088), y, y, 3.56);
  p.box(width / 2, y - 0.61, depth, width + 0.245, 0.52, 0.21, cream);
  p.box(width / 2, y - 0.104, depth, width + 0.295, 0.108, 0.238, zinc);
}

function drivewayEnd(f, p, rear) {
  rake(p, f.w, rear ? top2 : top1);
  if (rear) {
    window(f, p, 3.47, 17.31, 4.47, 21.06, 0.56);
    window(f, p, 10.86, 17.31, 1.77, 21.06);
    window(f, p, 16.44, 19.02, 2.97, 21.06);
    for (const x of [4.07, 5.2, 13.82, 15.15, 16.48]) hoodVent(p, x, 23.32);
    hoodVent(p, 17.82, 9.38);
  } else {
    for (const [sill, head] of [[6.26, 11.13], [17.48, 21.24]])
      window(f, p, 3.24, sill, 4.15, head, 0.32);
    window(f, p, 9.87, 17.45, 1.48, 21.22);
    window(f, p, 17.96, 17.38, 1.39, 21.17);
    window(f, p, 16.08, 9.16, 4.65, 11.07, 0, true);
    for (const x of [12.21, 19.03]) hoodVent(p, x, 25.18 - (x > 17 ? 2 : 0));
  }
  if (f.fine) {
    // Service conduit, meter cabinet and short pale return at the base.
    const x = rear ? 0.69 : 1.14;
    p.box(x, 2.66, 0.26, 0.841, 2.24, 0.323, zinc);
    p.box(x, 3.95, 0.462, 0.595, 0.55, 0.355, steel);
    p.column(x, 4.81, 0.187, 0.128, rear ? 16.88 : 0.69, zinc);
    p.column(x + 3.22, 0.53, 0.28, 0.176, 4.41, cream);
    p.box(x + 3.22, 4.88, 0.203, 0.17, 0.149, 0.41, cream);
  }
}

// Short screens on the two entry walks, both visible in the City views.
function boards(f, p, a, b, z, foot, rows) {
  const w = b - a, posts = Math.ceil(w / 5.61), pitch = 0.51;
  for (let i = 0; i <= posts; i++)
    p.box(a + i * w / posts, foot - 0.62, z, 0.171, rows * pitch + 0.68, 0.194, zinc);
  if (!f.fine) {
    p.box((a + b) / 2, foot, z, w, rows * pitch, 0.117, cedar);
    return;
  }
  for (let i = 0; i < rows; i++)
    p.box((a + b) / 2, foot + pitch * i, z, w, pitch - 0.071, 0.131, [0xb9a089,0xb79b83,0xbea891][i % 3]);
}

function frontWalk(f, p) {
  const path = 18.95, line = 16.56;
  // Follow the inside edge and the little dogleg in public walk 1182.
  p.apron([[path-2.24,9.41],[path+2.24,9.41],[path+2.24,17.56],[path-2.24,17.67]], 0xd5cec2);
  boards(f, p, -1.47, path - 3.28, line, ground(f, 9, line), 8);
  boards(f, p, path + 3.28, W1 + 7.18, line, ground(f, 33, line), 8);
  // The drive in both exposures has no City polygon on this parcel.
  // End the asphalt on the same transverse line as the rear court.
  p.apron([[W1+7.37,16.99],[W1+17.07,16.76],[W1+18.99,19.03],[W1+18.99,-22.16],
    [W1+0.27,-22.16],[W1+0.27,1.2],[W1+7.37,5.36]], 0x827d7a, false, "asphalt");
  for (const [a, b] of [[0.36,16.42],[21.51,W1-0.3]])
    p.apron([[a,0],[b,0],[b,5.81],[a,5.81]], 0xa18671, false, "bed");
}

function courtWalk(f, p) {
  const edge = 2.6;
  boards(f, pivot(p, edge, 0, -turn), 0.14, 11.96, 0, ground(f, edge, 6), 11);
  p.apron([[10.97,1.86],[10.97,-21.48],[20.84,-21.48],[20.846,12.479],
    [10.97,12.43],[10.97,8.95],[8.13,8.95],[8.13,1.86]], 0x827d7a, false, "asphalt");
  p.apron([[edge,6.15],[8.13,6.15],[8.13,10.45],[edge,10.45]], 0xaaa08f);
  for (const x of [3.57,5.36,7.15]) for (const z of [7.16,9.22])
    p.apron([[x-0.8,z-0.89],[x+0.8,z-0.89],[x+0.8,z+0.89],[x-0.8,z+0.89]], 0xd6d3ca, true);
  p.apron([[8.07,0],[10.55,0],[10.55,1.83],[8.07,1.83]], 0xdad3c6);
}

function streetFace(f, p) {
  // Looking from the sidewalk, the operable leaves of the two big
  // downstairs windows are at the right ends of the pairs.
  window(f, p, 3.32, 6.43, 4.58, 11.18, 0.68);
  window(f, p, 9.24, 6.43, 3.1, 11.18);
  window(f, p, 34.54, 6.29, 4.31, 11.22, 0.67);
  window(f, p, 9.36, 19.3, 3.11, 21.36);
  window(f, p, 18.78, 17.48, 4.44, 21.37, 0.33);
  window(f, p, 24.51, 19.37, 3.06, 21.32, 0, true);
  window(f, p, 34.56, 17.46, 4.31, 21.36, 0.67);
  gutter(p, -0.79, W1 + 0.79, eave);
  for (const x of [0.27, W1 - 0.22]) pipe(p, x, eave - 0.83);
  skylight(p);
  porch(f, p, 18.95, false);
  frontWalk(f, p);
}

function streetBack(f, p) {
  const w = f.w;
  if (f.base > 20) {
    // Edge of the cut in the gable. The dormer opens onto this
    // terrace from the side, rather than below the sloping head.
    terrace(f, p, w, 9.97);
  } else if (f.base > 12) {
    for (const x of [2.66, 7.24]) window(f, p, x, 19.18, 3.22, 21.26);
    p.box(w / 2, 13, 0.113, w + 0.18, 0.23, 0.289, cream);
  } else if (!f.base && w > 16) {
    // The court side is visible in fragments between the two houses.
    for (const x of [2.81, 12.82]) window(f, p, x, 6.22, 1.77, 10.96);
    window(f, p, 3.57, 17.36, 2.2, 21.2);
    window(f, p, 13.2, 17.36, 2.2, 21.2);
    for (const x of [3.58, 8.76, 13.94]) window(f, p, x, 25.41, 2.43, 29.14);
    gutter(p, -0.41, w + 0.41, drip1, true);
    pipe(p, 0.343, drip1);
  } else if (!f.base && w > 10.2) {
    gutter(p, -0.79, w, eave);
    window(f, p, 4.66, 8.92, 4.26, 11.1);
    window(f, p, 4.62, 17.23, 1.62, 21.17);
    hoodVent(p, 8.58, 10.67);
  } else if (!f.base) {
    door(f, p, 7.21, 3.86);
    flight(f, p, 7.21, 3.86, 4.16, 3.39, 7, 5.42);
    p.apron([[4.84,8.8],[9.64,8.8],[9.64,12.28],[4.84,12.28]], 0xc9c2b5);
    window(f, p, 2.48, 8.95, 3.34, 11.03);
    if (f.fine) lantern(p, 5.1, 8.86);
  }
}

function streetEnd(f, p) {
  const w = f.w;
  if (f.base > 23) {
    // The opening here is inferred. Keep the trim under the low lip.
    p.box(w / 2, 24.13, 0.07, 3.41, 6.14, 0.177, black);
    p.glass(w / 2, 24.41, 0.197, 2.59, 5.56, 0);
  } else if (f.base > 13.15) {
    rake(pivot(p, 13.73 - D1, 0, 0), D1, top1, 6.57);
    window(f, p, 3.71, 17.41, 4.31, 21.25, 0.66);
    window(f, p, 10.93, 19.29, 2.89, 21.25);
  } else if (f.base > 2 && w > 10) {
    for (const x of [3.32, 10.55]) window(f, p, x, 6.34, 1.87, 11.12);
    p.box(w/2, 13.11, 0.169, w + 0.64, 0.2, 0.396, zinc);
  } else if (!f.base && w > 5) {
    window(f, p, 3.03, 6.31, 1.74, 11.12);
    window(f, p, 3.03, 17.4, 2.42, 21.19);
    p.box(1.57, 23.65, 0.098, 10.21, 0.42, 0.218, cream);
  }
}

function gardenFace(f, p) {
  if (f.base) return;
  if (f.w < 11) {
    gutter(p, 0, f.w + 0.8, eave);
    pipe(p, f.w - 0.29, eave - 0.83);
    porch(f, p, 5.18, true);
    courtWalk(f, p);
    window(f, p, 5.07, 19.19, 7.63, 21.11);
  } else if (f.h > 28) {
    // The pair flanking the stair landings have staggered heads.
    gutter(p, -0.54, f.w + 0.54, drip2, true);
    for (const x of [2.57, 6.68, 10.83]) window(f, p, x, 25.28, 2.34, 29.18);
    window(f, p, 2.93, 7.57, 2.31, 11.5);
    window(f, p, 2.93, 17.22, 2.31, 21.15);
    window(f, p, 11.05, 6.39, 2.04, 10.14);
    window(f, p, 11.05, 15.85, 2.04, 19.62);
  } else {
    gutter(p, -0.8, f.w, eave);
    window(f, p, 4.56, 8.78, 6.68, 10.87);
    // The garden screen hides the sill in June. The unobstructed
    // winter view puts this narrow sash closer to the stair pair.
    window(f, p, 12.86, 7.29, 2.14, 10.88);
    window(f, p, 10.04, 18.98, 3.26, 21.04);
  }
}

function patio(f, p) {
  // Rectangular gray pavers, with a narrower return along the shrubs.
  p.apron([[0,0],[f.w,0],[f.w,12.21],[-16.82,12.21],[-16.82,8.18],[0,8.18]], 0xa6a092);
  p.apron([[-22.85,0],[0,0],[0,8.05],[-22.85,8.05]], 0xa68c78, false, "bed");
  if (!f.fine) return;
  for (let j = 0; j < 9; j++) {
    const a = j < 6 ? 0 : -16.82, low = j < 6 ? j * 8.18 / 6 : 8.18 + (j - 6) * 4.03 / 3;
    const high = low + (j < 6 ? 8.18 / 6 : 4.03 / 3) - 0.034;
    for (let i = 0, x = a; x < f.w; i++) {
      const right = Math.min(f.w, x + (i === 0 && j % 2 ? 0.917 : 1.834));
      if (right - x > 0.12 && !(right < 4.4 && j < 6)) {
        const tone = [0xbab6ad, 0xc6c1b8, 0xb3afa5, 0xbab5af][(i * 3 + j * (j+1)) % 4];
        p.apron([[x,low],[right-0.035,low],[right-0.035,high],[x,high]], tone, true);
      }
      x = right;
    }
  }
}

function gardenBack(f, p) {
  const w = f.w;
  if (f.base > 24) {
    terrace(f, p, w, D2 - 12.05);
    door(f, p, 6.14, 24.13);
    if (f.fine) lantern(p, 3.73, 28.68);
  } else if (f.base > 14) {
    door(f, p, 2.96, 14.41);
    window(f, p, 9.02, 17.39, 4.55, 21.34, 0.66);
    if (f.fine) lantern(p, 5.19, 19.26);
    p.box(w / 2, 14.12, 1.702, w + 0.63, 0.26, 3.44, cream);
    p.box(w / 2, 14.367, 1.705, w + 0.72, 0.066, 3.51, steel);
    guard(f, p, 0.14, w - 0.14, 3.09, 14.43, 14.43, 3.67);
    for (const x of [0.14, w - 0.14]) guard(f, pivot(p, x, 0, -turn), 0.153, 3.09, 0, 14.43, 14.43, 3.67);
  } else if (f.base && w > 11) {
    for (const x of [2.08, 10.46]) window(f, p, x, 6.41, 1.34, 11.13);
    hoodVent(p, 6.19, 3.73);
  } else if (f.base) {
    p.box(w / 2, 23.04, 0.12, w + 0.21, 0.218, 0.32, cream);
  } else if (w > 13) {
    gutter(p, 0, w + 0.87, eave);
    pipe(p, w - 0.24, eave - 0.83);
    for (const [sill, head] of [[6.46, 11.29], [17.21, 21.43]])
      window(f, p, 11.15, sill, 4.56, head, 0.66);
    hoodVent(p, 11.82, 13.87);
    door(f, p, 2.34, 4.19);
    if (f.fine) lantern(p, 5.11, 8.94);
    flight(f, p, 2.34, 4.19, 4.18, 3.37, 7, 5.71);
    patio(f, p);
  } else {
    gutter(p, -0.79, 12.1, eave);
    window(f, p, 6.13, 8.27, 4.07, 11.17, 0.66);
    window(f, p, 8.29, 19.04, 2.74, 21.08);
    window(f, p, 8.95, 0.63, 3.92, 2.34, 0.5);
    p.box(8.93, 0.02, 2.81, 4.77, 1.13, 0.24, base);
    for (const x of [6.67, 11.19]) p.box(x, 0.02, 1.41, 0.24, 1.13, 2.82, base);
  }
}

function gardenEnd(f, p) {
  if (f.base > 12) {
    window(f, p, 5.14, 19.21, 7.35, 21.07);
    p.box(f.w / 2, 23.04, 0.14, f.w + 0.46, 0.228, 0.397, cream);
  } else if (!f.base && f.w > 10.5) {
    rake(pivot(p, 11 - D2, 0, 0), D2, top2);
    window(f, p, 1.91, 6.49, 1.61, 11.21);
    window(f, p, 7.53, 6.49, 1.61, 11.21);
  } else if (!f.base) {
    window(f, p, 2.35, 6.49, 1.78, 11.21);
    // The two low cabinets under the projecting box in the garden view.
    p.apron([[-0.89,0],[3.86,0],[3.86,4.71],[-0.89,4.71]], 0xa68c78, false, "bed");
    for (const x of [4.71, 8.13]) {
      const y = ground(f, x, 1.62) + 0.65;
      p.box(x, y, 1.62, 2.97, 2.31, 1.19, cream);
      p.box(x, y + 0.11, 2.221, 2.08, 2.05, 0.073, steel);
      for (const dx of [-1.12, 1.12]) {
        p.box(x + dx, y - 0.184, 1.64, 0.149, 0.19, 1.94, zinc);
        for (const d of [0.77, 2.47]) p.box(x + dx, y - 1.05, d, 0.131, 0.89, 0.138, zinc);
      }
      if (f.fine) for (let i = 0; i < 12; i++)
        p.box(x, y + 0.21 + i * 0.169, 2.262, 2.12, 0.051, 0.055, zinc);
    }
  }
}

export function drawGriswold(f, pen) {
  const rear = f.row === 18000;
  const p = f.base ? pivot(pen, 0, 0, 0, -f.base) : pen;
  if (!f.base) {
    const height = rear ? (facing(f, 112) ? 1.23 : 3.04) : 2.74;
    p.box(f.w / 2, -0.31, 0.045, f.w, height + 0.31, 0.104, base);
    p.box(f.w / 2, height - 0.035, 0.069, f.w, 0.081, 0.155, cream);
  }
  if (facing(f, 22)) {
    if (!f.base) drivewayEnd(f, p, rear);
  } else if (facing(f, 292)) {
    if (rear) gardenBack(f, p);
    else streetBack(f, p);
  } else if (facing(f, 202)) {
    if (rear) gardenEnd(f, p);
    else streetEnd(f, p);
  } else if (rear) gardenFace(f, p);
  else if (!f.base) streetFace(f, p);
  return true;
}
