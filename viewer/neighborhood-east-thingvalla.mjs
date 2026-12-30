// 8 and 10 Thingvalla Avenue. Moskow Linn A1.0–A2.2, with the roof
// extents and openings checked against the later flight and photographs.
// No present-day roof can be read from the 2021 survey on this lot.
import { site, ground, facing } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { rail } from "./district-stonework.mjs";

const plans = {
  label: "Moskow Linn Architects · Thingvalla elevations",
  url: "https://www.cambridgema.gov/-/media/Files/CDD/ZoningDevel/specialpermitsadvisory/sp404/sp404_applnvol2_20240827.pdf#page=10",
};
const sage = 0x9d9d8e, white = 0xece9e0, slate = 0x534f4c;
const source = {
  sourceParcels: "[[7743,100]]", sourceDate: null, sourceHeight: null, sourcePeak: null,
  requiresTerrain: true, keepSummerRoof: true, fittedFallback: shell, roof: slate,
  upper: true, section: true, groundSection: "piers", minH: 4, minW: 1.1,
  exteriorSource: plans,
};
export const thingvalla = {
  18018: site("311-12", "8 Thingvalla Avenue", "wood", sage, 2, 349.61, "residential", {
    ...source,
    ring: "[[[-109537,-7185,-109308,-7143,-109237,-7535,-109464,-7567]]]",
    height: 33.1875, frontWidth: 11.33, address: "8 Thingvalla Avenue",
    courtView: [-10968.35, -691.1, -10942.96, -721.61], courtHeight: 14.55,
    exteriorNote:
      "The permit places 8 at the street. Its covered entry and paired windows follow the approved elevations. Later views show a longer ridge, gray-green boards and four windows above a low well on the driveway. The drawing omits the proposed upper deck where the later gable closes it. The City label falls outside the wall. The older laser survey predates both houses.",
  }),
  18019: site("311-16", "10 Thingvalla Avenue", "wood", white, 2, 350.77, "residential", {
    ...source,
    ring: "[[[-109533,-7747,-109373,-7721,-109351,-7848,-109314,-7845,-109275,-8067,-109485,-8100,-109530,-7874,-109509,-7871]]]",
    height: 32.6425, frontWidth: 6, address: "10 Thingvalla Avenue",
    courtView: [-10964.98, -738.37, -10946.90, -776.70], courtHeight: 14.57,
    exteriorNote:
      "The permit and the number above the steps identify 10 behind 8. The 2026 aerial and photographs support a wider east wing than the City outline shows under the tree. The open stair, windows and sliding doors follow the photographs. Heights and details out of view are estimates. The address point falls outside the wall. The laser survey predates construction.",
  }),
};

// Feet across the lot and toward the back garden. For 10 the west end
// of the long gable is 1.36 ft west of the first point of the short one.
function shell(b) {
  const item = thingvalla[b[4]];
  if (!item || b[0] !== item.id || b[2] !== "BLDG" || b[1] !== null || b[6] ||
      JSON.stringify(b[3]) !== item.ring || JSON.stringify(b[5]) !== item.sourceParcels) return;
  const [x, y, X, Y] = b[3][0][0], offset = b[4] === 18019 ? -1.36 : 0;
  const axis = { vertices: [x/10, y/10, 0, X/10, Y/10, 0], floor: 0 };
  const patches = [];
  function patch(points, slope, bottom = 0) {
    patches.push([points.map(([s, d]) => [s + offset, -d]).reverse(), (s, t) => slope(s - offset, -t), bottom]);
  }
  const rect = (l, r, n, s, top, base) => patch([[l,n],[r,n],[r,s],[l,s]], top, base);
  if (b[4] === 18018) streetRoof(rect);
  else gardenRoof(rect, patch);
  return courtShell(axis, 0, 0, 1, patches);
}

const ridge = 11.45, landing = 4.167;
function streetRoof(rect) {
  const top = x => 33.1875 - 0.75 * Math.abs(x - ridge);
  // Flat caps over the two projections. The north one shelters the
  // entrance. The east one starts at the ground and encloses the stair.
  rect(0.08, ridge, -1.25, 0, () => 24.03, 13.16);
  rect(0.08, 1.29, 0, 14.71, () => 24.03, 13.16);
  rect(1.29, 10.29, 0, 4, top, 13.16);
  rect(10.29, ridge, 0, 4, top);
  rect(1.29, ridge, 4, 37.05, top);
  rect(ridge, 21.61, 0, 37.05, top);
  rect(21.61, 23.61, 13.69, 21.96, () => 24.18);
  // The enclosed gable reaches the back of the house above a short
  // projecting bank of windows. Leave the underside of the bay open.
  rect(1.29, ridge, 37.05, 39.3, top, 13.16);
  rect(ridge, 13.99, 37.05, 39.3, top, 13.16);
  rect(13.99, 21.61, 37.05, 39.3, top);
}

const wide = 29 + 10/12, rear = 35.56, start = 13.1, peak = (rear + start) / 2;
const ledge = 24.22, left = 1.13, right = 15.31, fork = left + (right - left) * 2/3;
const back = 34.6, corner = wide - 1.3, head = 14.01, floor = 4.48;
function gardenRoof(rect, patch) {
  // The ridge above the little entrance is off center. Its two valleys
  // meet the rising main roof where the 4½ and 9 in 12 slopes run out.
  const cross = (x, d) => ledge + 0.75 * (peak - start - Math.abs(d - peak));
  const front = x => ledge + Math.min((x - left) * 0.375, (right - x) * 0.75);
  const turn = [fork, start + right - fork];
  rect(left, 9.32, 0, 2.64, front, head);
  rect(9.32, fork, 0, 2.64, front);
  rect(left, fork, 2.64, start, front);
  rect(fork, right, 0, start, front);
  patch([[left, start], [fork, start], turn], front);
  patch([[fork, start], [right, start], turn], front);
  patch([[0,start], [left,start], turn, [fork,peak], [0,peak]], cross);
  patch([[right,start], [wide,start], [wide,peak], [fork,peak], turn], cross);
  // The rear wall sits behind the upper story. Its southeast return
  // stops short of the white gable, leaving room for the two condensers.
  rect(0, wide, peak, 29.77, cross);
  rect(0, corner, 29.77, back, cross);
  rect(corner, wide, 29.77, back, cross, 13.34);
  rect(0, wide, back, rear, cross, 13.34);
}

const iron = 0x2c3032, ash = 0x55564f, olive = 0x68685e, dark = 0x434644;
const pale = 0xd7d4c8, cement = 0xbcb4a9, tread = 0xb1a698, nickel = 0xaaa9a4;
const turn = Math.PI / 2;

// Coordinates below are local to each wall, with sill heights from the
// common house seat. Carry short bands around the returns of the windows.
function panel(f, p, x, y, w, h, color = olive, pitch = 0.93) {
  p.box(x, y, 0.035, w, h, 0.09, color);
  if (!f.fine) return;
  const count = Math.round(w / pitch);
  for (let k = 1; k < count; k++)
    p.box(x + w * (k / count - 0.5), y, 0.089, pitch > 1 ? 0.107 : 0.035, h, 0.057, color);
}

function light(f, p, x, y, width, top, split = 0, trim = iron) {
  const h = top - y;
  const border = trim === iron ? 0.095 : 0.175;
  p.box(x, y - border, 0.096, width + 2 * border, h + 2 * border, 0.114, trim);
  p.box(x, y, 0.164, width, h, 0.046, iron);
  p.glass(x, y + 0.1, 0.2, width - 0.2, h - 0.2, 0);
  if (split) p.box(x, split - 0.068, 0.222, width, 0.136, 0.085, iron);
  if (f.fine) {
    p.box(x, y - border, 0.165, width + 2 * border + 0.06, 0.085, 0.294, trim);
    p.box(x, top + border, 0.141, width + 2 * border + 0.09, 0.046, 0.253, trim);
  }
}

function slider(f, p, x, width, trim) {
  const sill = landing + 0.17;
  for (const side of [-1, 1])
    light(f, p, x + side * width / 4, sill, width / 2 - 0.14, 12.43, 0, trim);
  p.box(x, sill - 0.168, 0.198, width + 0.28, 0.111, 0.42, nickel);
  if (f.fine) {
    p.box(x - 0.112, 7.17, 0.328, 0.095, 0.84, 0.062, iron);
    for (const y of [7.2, 7.93]) p.box(x - 0.112, y, 0.246, 0.09, 0.07, 0.21, iron);
  }
}

function lamp(p, x, y) {
  p.box(x, y, 0.205, 0.295, 1.12, 0.242, iron);
  p.box(x, y + 0.147, 0.335, 0.148, 0.822, 0.042, 0xffedd3);
}

// Posts stay over the stringer. Mirror the short runs with a pivot so
// the rail and each cable have the same local pitch as the tread noses.
function cables(f, p, a, b, z, low, high = low, h = 3.15) {
  const bays = Math.ceil((b - a) / 4.63);
  for (let i = 0; i <= bays; i++) {
    const x = a + (b - a) * i / bays, y = low + (high - low) * i / bays;
    p.box(x, y - 0.109, z, 0.107, h + 0.108, 0.107, iron);
    if (f.fine) p.box(x, y, z, 0.196, 0.07, 0.196, dark);
  }
  rail(p, a, low + h, b, high + h, z, 0.115, 0.142, iron);
  const wires = f.fine ? 7 : 3;
  for (let i = 1; i <= wires; i++) {
    const lift = i * h / (wires + 1);
    rail(p, a, low + lift, b, high + lift, z, 0.037, 0.041, dark);
  }
}

function stair(f, p, run, width, steps, foot, top) {
  const rise = (top - foot) / steps, depth = run / (steps - 1);
  for (let i = 1; i < steps; i++) {
    const x = (i - 0.5) * depth, y = foot + i * rise;
    p.box(x, foot - 0.51, 0, depth + 0.008, i * rise + 0.433, width, cement);
    p.box(x - 0.043, y - 0.099, 0, depth + 0.088, 0.099, width + 0.1, tread);
  }
  for (const side of [-1, 1]) {
    const z = side * (width / 2 - 0.1);
    cables(f, p, 0.07, run, z, foot + rise, top);
    rail(p, 0, foot + rise - 0.437, run, top - 0.437, side * width / 2, 0.42, 0.042, pale);
  }
}

function platform(f, p, x, z, width, depth, top) {
  p.box(x, -0.33, z, width, top - 0.07, depth, ash);
  p.box(x, top - 0.42, z, width + 0.11, 0.414, depth + 0.11, tread);
  if (!f.fine) return;
  const count = Math.ceil(width / 0.43);
  for (let i = 0; i < count; i++)
    p.box(x + width * ((i + 0.5) / count - 0.5), -0.18, z + depth / 2,
      width / count - 0.055, top - 0.24, 0.07, olive);
  const boards = Math.ceil(depth / 0.5);
  for (let i = 0; i < boards; i++)
    p.box(x, top - 0.015, z + depth * ((i + 0.5) / boards - 0.5), width + 0.106, 0.022,
      depth / boards - 0.025, i % 3 === 1 ? 0xb8ae9f : 0xc0b5a9);
}

function gable(p, x, peakX, endX, eave, peakY, color) {
  for (const [a, y, b, top] of [[x, eave, peakX, peakY], [peakX, peakY, endX, eave]]) {
    rail(p, a, y - 0.229, b, top - 0.229, 0.142, 0.472, 0.34, color);
    rail(p, a, y, b, top, 0.132, 0.108, 0.399, slate);
  }
}

function downpipe(p, x, base, top, foot = 0.167) {
  p.column(x, base, foot, 0.261, top - base, dark);
  for (let y = base + 0.43; y < top; y += 8.3)
    p.box(x, y, foot, 0.335, 0.116, 0.354, iron);
}

function curb(f, p, span, a, b, c) {
  const end = pivot(p, a, 0, -turn);
  const y = ground(f, (a + b) / 2, span) + 0.124;
  p.box((a + b) / 2, y - 0.69, span, b - a, 0.69, 0.34, pale);
  cables(f, p, a, b, span, y, y, c);
  for (const x of [a, b]) {
    p.box(x, y - 0.69, span / 2, 0.34, 0.69, span, pale);
    cables(f, end, 0.078, span - 0.069, a - x, y, y, c);
  }
}

function entrance(f, p) {
  // Number 10 and the little light beside the door are in the recess,
  // below the two tall sashes in the projecting north wall.
  panel(f, p, f.w / 2, 0, f.w, head, ash, 0.48);
  light(f, p, 2.12, floor + 0.282, 3.1, 12.53);
  light(f, p, 6.06, 10.85, 2.69, 12.54);
  p.box(2.12, floor, 0.201, 3.35, 0.27, 0.44, iron);
  lamp(p, 0.303, 10.92);
  if (f.fine) {
    p.box(3.49, 7.55, 0.294, 0.089, 0.688, 0.152, iron);
    p.box(3.36, 7.999, 0.368, 0.361, 0.059, 0.075, iron);
    p.sign(7.843, 11.41, 0.185, 0.627, 0.53, "10", ash, white);
    for (const x of [2.17, 5.95]) p.box(x, head - 0.085, 1.39, 0.38, 0.092, 0.38, 0xfff1dc);
  }
  const pad = 4.42, depth = 3.33, run = 5.5;
  platform(f, p, pad / 2, depth / 2, pad, depth, floor);
  cables(f, p, 0.087, pad, depth - 0.1, floor);
  stair(f, pivot(p, pad + run, depth / 2, Math.PI), run, depth, 7,
    ground(f, pad + run, depth / 2), floor);
  p.apron([[pad + run, 0], [11.66, 0], [11.66, depth], [pad + run, depth]], cement);
}

function terrace(f, p) {
  panel(f, p, corner / 2, landing, corner, 13.34 - landing, olive, 0.82);
  slider(f, p, 8.2, 7.98, iron);
  slider(f, p, 23.12, 7.98, iron);
  lamp(p, 15.68, 10.15);
  // Return the fascia around the stair cutout rather than running a
  // slab or a long guard through its five descending treads.
  const run = 4.45, depth = 10.26, inner = 5.51, width = depth - inner;
  platform(f, p, (corner + run) / 2, depth / 2, corner - run, depth, landing);
  platform(f, p, run / 2, inner / 2, run, inner, landing);
  stair(f, pivot(p, 0, inner + width / 2, 0), run, width, 6,
    ground(f, 0, inner + width / 2), landing);
  cables(f, p, run, corner - 0.12, depth - 0.1, landing);
  cables(f, p, 0.12, run, inner - 0.1, landing);
  cables(f, pivot(p, 0.12, 0, -turn), 0.14, inner - 0.1, 0, landing);
  cables(f, pivot(p, corner - 0.12, 0, -turn), 0.14, depth - 0.1, 0, landing);
  p.box(corner, -0.08, depth / 2, 0.089, landing - 0.34, depth, olive);
  if (f.fine) {
    for (let i = 0; i < 23; i++) p.box(corner + 0.052, 0, (i + 0.5) * depth / 23,
      0.027, landing - 0.42, 0.039, ash);
    p.box(15.68, landing + 1.24, 0.155, 0.367, 0.357, 0.123, pale);
  }
  for (const x of [0.24, corner - 0.27]) downpipe(p, x, landing, 13.32);
  p.apron([[-3.92, inner], [0, inner], [0, depth], [-3.92, depth]], cement);
}

function condenser(f, p, x) {
  const y = ground(f, x, 1.571) + 0.632;
  p.box(x, y, 1.561, 2.97, 2.28, 1.155, pale);
  p.box(x, y + 0.132, 2.161, 1.978, 2.016, 0.072, dark);
  for (const a of [-1.04, 1.04]) {
    p.box(x + a, y - 0.156, 1.554, 0.135, 0.16, 1.761, nickel);
    for (const d of [0.83, 2.289]) p.box(x + a, y - 1.12, d, 0.147, 1.118, 0.165, nickel);
  }
  if (f.fine) {
    for (let i = 0; i < 11; i++) p.box(x, y + 0.231 + i * 0.178, 2.223, 2.08, 0.039, 0.064, nickel);
    for (const a of [-0.51, 0, 0.51]) p.box(x + a, y + 0.158, 2.234, 0.041, 1.961, 0.055, nickel);
    p.box(x + 1.246, y + 1.764, 2.154, 0.323, 0.151, 0.049, 0x5f849a);
  }
}

function gardenHouse(f, p) {
  const front = facing(f, 351), west = facing(f, 261), south = facing(f, 171);
  const w = f.w;
  if (front) {
    if (f.base) {
      panel(f, p, 3.201, 16.62, 6.402, 6.24, dark);
      for (const x of [1.494, 4.731]) light(f, p, x, 16.712, 2.875, 22.774, 18.47);
    } else if (w < 2) {
      p.box(w / 2, ledge - 0.262, 0.162, w, 0.295, 0.396, dark);
    } else if (w < 7) {
      gable(p, 0, right - fork, right - left, ledge, ledge + 0.75 * (right - fork), iron);
      downpipe(p, 0.15, 0.12, ledge);
    } else if (w < 9) entrance(f, p);
    else {
      p.box(w / 2, ledge - 0.262, 0.162, w, 0.295, 0.396, dark);
      light(f, p, 7.846, 16.71, 2.94, 22.77, 18.47);
      light(f, p, 1.99, 20.79, 2.815, 22.708);
      for (const x of [5.885, 8.963]) light(f, p, x, 10.87, 2.814, 12.586);
    }
  } else if (south) {
    if (f.base) {
      p.box(w / 2, ledge - 0.236, 0.179, w, 0.271, 0.404, dark);
      p.box(w / 2, 13.34, 0.109, w, 0.364, 0.232, pale);
      for (const [a, b] of [[0.55,14.25], [19.73,29.35]]) {
        panel(f, p, (a + b) / 2, 16.642, b - a + 0.15, 6.263);
        for (const x of [a + 1.506, b - 1.506]) light(f, p, x, 16.731, 3.012, 22.794, 18.55);
      }
      for (const x of [0.214, w - 0.223]) downpipe(p, x, 13.34, ledge);
    } else if (w > 20) terrace(f, p);
  } else if (west) {
    if (f.base) {
      panel(f, p, w / 2, 16.7, w, 6.121, olive);
      light(f, p, 1.244, 16.816, 1.962, 22.692, 18.47);
    } else if (w < 3) panel(f, p, w / 2, 0, w, head, ash, 0.48);
    else if (w < 11) {
      p.box(w / 2, ledge - 0.265, 0.161, w, 0.286, 0.352, iron);
      panel(f, p, 2.481, floor, 4.962, 9.412, olive, 0.48);
      for (const x of [1.314, 3.665]) light(f, p, x, 10.85, 2.118, 12.526);
    } else {
      gable(p, 0, peak - start, rear - start, ledge, 32.6425, iron);
      light(f, p, 6.9, 20.491, 3.107, 22.756);
      light(f, p, 17.97, 16.804, 2.927, 22.87, 18.537);
      panel(f, p, 15.042, 3.982, 11.981, 9.27);
      for (const x of [11.838, 15.042, 18.246]) {
        light(f, p, x, 8.363, 2.923, 12.663);
        light(f, p, x, 2.11, 2.514, 3.65);
      }
      curb(f, p, 3.34, 8.969, 21.096, 2.49);
      p.apron([[0, 3.7], [27.1, 3.7], [27.1, 6.2], [0, 6.2]], 0xad9f85, false, "bed");
      if (f.fine) for (let i = 0; i < 12; i++) {
        const x = 0.187 + 2.234 * i;
        p.apron([[x,3.73],[x+1.73,3.73],[x+1.73,6.17],[x,6.17]], pale, true);
      }
    }
  } else if (f.base) {
    light(f, p, 4.133, 16.762, 2.953, 22.822, 18.59);
    p.box(w / 2, 13.34, 0.154, w, 0.314, 0.354, dark);
  } else if (w < 5) {
    panel(f, p, 1.702, landing, 3.404, 13.34 - landing);
    light(f, p, 1.649, 4.703, 2.37, 12.45, 6.364);
    condenser(f, p, 3.031);
  } else if (w < 14) {
    p.box(w / 2, ledge - 0.22, 0.136, w, 0.268, 0.317, iron);
    light(f, p, 1.66, 10.819, 2.637, 12.59);
  } else {
    gable(p, w - (rear - start), w - (peak - start), w, ledge, 32.6425, iron);
    light(f, p, w - 1.866, 20.794, 2.853, 22.762);
    for (const x of [1.876, 4.483]) light(f, p, x, 2.44, 2.329, 3.755);
    p.box(3.193, 1.621, 3.275, 6.334, 0.798, 0.28, pale);
    for (const x of [0.095, 6.269]) p.box(x, 1.59, 1.626, 0.25, 0.882, 3.28, pale);
    condenser(f, p, 8.456);
  }
}

// Number 8 faces the street. The light over the door is on the outer
// wall of the bay and the landing continues back underneath it.
function streetEntry(f, p) {
  panel(f, p, 4.5, 0, 9, 13.16, 0x7c7b6e, 0.52);
  light(f, p, 3.17, landing + 0.222, 1.129, 11.998, 0, pale);
  light(f, p, 5.494, landing + 0.222, 2.961, 11.998, 0, pale);
  p.box(4.795, landing, 0.193, 4.93, 0.23, 0.371, pale);
  if (f.fine) {
    p.box(4.224, landing + 2.871, 0.321, 0.138, 0.28, 0.168, dark);
    p.box(4.336, landing + 3.01, 0.401, 0.414, 0.065, 0.074, dark);
  }
  const depth = 3.918, width = 8.58, run = 5.728;
  platform(f, p, 4.5, depth / 2, width, depth, landing);
  const axis = pivot(p, 4.5, depth + run, turn);
  stair(f, axis, run, width, 7, ground(f, 4.5, depth + run), landing);
  cables(f, axis, run, run + depth - 0.142, width / 2 - 0.1, landing);
  p.apron([[0.16,9.541], [8.84,9.541], [8.84,11.03], [0.16,11.03]], pale);
}

function streetDeck(f, p) {
  panel(f, p, f.w / 2, landing, f.w, 13.16 - landing, 0x707166, 1.43);
  slider(f, p, 6.42, 7.848, pale);
  const end = 8.861, depth = 4.663, width = 3.754, run = 4.197;
  platform(f, p, 6.35, depth / 2, 12.38, depth, landing);
  cables(f, pivot(p, 0.28, 0, -turn), 0.1, depth - 0.106, 0, landing);
  cables(f, p, 0.28, end, depth - 0.106, landing);
  const mid = end + width / 2 - 0.1;
  stair(f, pivot(p, mid, depth + run, turn), run, width, 5, ground(f, mid, depth + run), landing);
  cables(f, pivot(p, end + width - 0.2, 0, -turn), 0.176, depth, 0, landing);
  p.apron([[end,8.78], [12.49,8.78], [12.49,11.393], [end,11.393]], cement);
}

function streetHouse(f, p) {
  const w = f.w;
  if (facing(f, 350)) {
    if (f.base && w > 10) {
      panel(f, p, w / 2, 13.16, w, 10.87, 0x919184, 1.04);
      for (const x of [4.362, 7.269]) light(f, p, x, 16.372, 2.52, 21.49, 18.93, white);
      p.box(w / 2, 23.84, 0.139, w + 0.289, 0.304, 0.428, pale);
      p.box(w / 2, 13.147, 0.099, w, 0.267, 0.294, pale);
    } else if (w > 10) {
      gable(p, 0, 10.16, 20.32, 25.5675, 33.1875, pale);
      for (const x of [3.531, 6.541]) {
        light(f, p, x, 6.334, 2.607, 12.111, 9.089, white);
        light(f, p, x, 16.362, 2.607, 21.533, 18.931, white);
      }
      downpipe(p, 0.096, 0.17, 25.46);
    } else if (w > 8) streetEntry(f, p);
  } else if (facing(f, 260)) {
    if (f.base && w > 15) {
      panel(f, p, w / 2, 13.16, w, 10.866, 0x919184, 1.03);
      for (const x of [2.634, 8.544]) light(f, p, x, 16.391, 2.499, 21.54, 18.905, white);
      p.box(w / 2, 23.841, 0.139, w, 0.304, 0.431, pale);
      p.box(w / 2, 13.144, 0.094, w, 0.272, 0.302, pale);
      p.box(20.9, 25.194, -1.059, 39.546, 0.42, 0.346, slate);
    } else if (w > 22) {
      // Driveway photograph. Four separate casements and the low
      // areaway below the battens, screened with fine steel cables.
      panel(f, p, 14.739, 3.938, 13.561, 9.105, 0x7b7d70, 1.367);
      for (const x of [9.984, 13.122, 16.26, 19.398])
        light(f, p, x, 7.645, 2.603, 12.459, 10.168, white);
      for (const x of [12.235, 15.14, 18.045]) light(f, p, x, 1.234, 2.558, 3.672);
      curb(f, p, 2.662, 8.088, 21.484, 2.461);
      for (const x of [3.698, 10.782, 18.665]) light(f, p, x, 19.321, 2.344, 21.607, 0, white);
      downpipe(p, w - 0.191, 0.723, 25.242);
      if (f.fine) {
        p.box(6.264, 12.292, 0.256, 0.279, 0.319, 0.443, dark);
        p.box(6.101, 12.456, 0.52, 0.463, 0.275, 0.266, pale, -0.32);
      }
    } else if (!f.base && w < 8) panel(f, p, w / 2, 3.91, w, 9.25, 0x7c7b6e, 0.683);
  } else if (facing(f, 170)) {
    if (f.base && w > 10) {
      gable(p, 0, 10.16, 20.32, 25.5675, 33.1875, pale);
      light(f, p, 4.237, 19.117, 2.598, 21.607, 0, white);
    } else if (w > 12) streetDeck(f, p);
    else if (w > 7) {
      panel(f, p, w / 2, 3.939, w, 9.221, 0x73746b, 1.393);
      for (const x of [2.082, 5.209]) {
        light(f, p, x, 7.815, 2.646, 12.388, 10.117, white);
        light(f, p, x, 16.683, 2.686, 21.585, 0, white);
      }
      downpipe(p, w - 0.156, 0.873, 25.513);
    }
  } else if (w > 17) {
    p.box(19.65, 25.179, 0.123, 39.537, 0.423, 0.374, slate);
    panel(f, p, 5.534, 3.919, 11.068, 9.222, 0x7e7f74, 1.46);
    for (const x of [4.322, 7.342]) {
      light(f, p, x, 7.748, 2.598, 12.191, 10.034, white);
      light(f, p, x + 0.577, 19.487, 2.429, 21.607, 0, white);
    }
    for (const x of [2.681, 5.671, 8.661]) light(f, p, x, 2.103, 2.587, 3.694, 0, pale);
  } else if (w > 13) {
    for (const x of [5.326, 8.313]) {
      light(f, p, x, 6.352, 2.592, 12.116, 9.115, white);
      light(f, p, x, 19.431, 2.492, 21.559, 0, white);
    }
    for (const x of [4.018, 7.027, 10.036]) light(f, p, x, 1.719, 2.491, 3.692, 0, pale);
  } else if (w > 8) {
    panel(f, p, w / 2, 3.899, w, 20.248, 0x8c8d81, 0.974);
    light(f, p, 4.141, 9.732, 2.575, 12.156, 0, white);
    light(f, p, 4.141, 16.34, 2.575, 21.572, 18.95, white);
    light(f, p, 4.141, 1.664, 2.575, 3.639, 0, pale);
    p.box(w / 2, 23.978, 0.131, w + 0.224, 0.284, 0.393, pale);
  }
}

export function drawThingvalla(f, pen) {
  const p = f.base ? pivot(pen, 0, 0, 0, -f.base) : pen;
  if (!f.base) {
    p.box(f.w / 2, -0.115, 0.046, f.w, 3.982, 0.115, cement);
    p.box(f.w / 2, 3.853, 0.072, f.w, 0.186, 0.18, f.row === 18019 ? white : sage);
  }
  if (f.row === 18019) gardenHouse(f, p);
  else streetHouse(f, p);
  return true;
}
