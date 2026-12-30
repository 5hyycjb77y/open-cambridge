// Rear of the 107–109 Amory site. The parcel's only address point
// and the usual photograph both belong to the other building, 6588.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import { rail } from "./district-stonework.mjs";
import { light } from "./shopfronts/joinery.mjs";

const cedar = 0x764735, ivory = 0xeee3c8, zinc = 0xaaa8a1;
export const amoryCourt = {
  6609: site("374-25", "Amory Street rear court", "shingle", cedar, 2, 115.98, "residential", {
    sourceParcels: "[[1518,100]]",
    sourceDate: "2010-04-14",
    sourcePeak: 24.588,
    sourceHeight: 26.8,
    requiresTerrain: true,
    keepAutomatic: true,
    displayShape: gables,
    roof: 0x919694,
    upper: true,
    section: true,
    groundSection: "piers",
    minH: 2.4,
    minW: 1.6,
    frontWidth: 12.18,
    courtView: [3069, -2157, 3057, -2153],
    courtHeight: 13.54,
    exteriorSource: {
      label: "Cambridge Historical Commission · Amory Street courtyard",
      url: "https://cdash.cambridgema.gov/s/cdash/item/5618",
    },
    exteriorNote:
      "The two buildings share a court. On the rear one, two pairs of windows run along the steps in the roof. A white-framed pair and a short lower light face the court. Roof slopes follow the 2021 scan. The 2023 and 2024 City views guide the windows, shingles and chimney. Hidden walls, finishes and trim are estimates. No separate address, unit or doorway is assigned here.",
  }),
};

// Feet along the two axes of the City shell, starting at vertex 38.
// The two slopes facing away from the court continue over the ridges.
// Their ends form vertical cheeks and tall enough risers for lights.
const long = (x, y) => 0.01148 * x + 0.41123 * y + 19.21477;
const court = (x, y) => -0.01012 * x - 0.41962 * y + 28.73715;
const cross = (x, y) => 0.41587 * x - 0.0102 * y + 16.90806;
const stack = (x, y) => -0.38294 * x + 0.00456 * y + 29.15941;
// Each difference below is linear in the single coordinate being solved.
const zero = (fn) => fn(0) / (fn(0) - fn(1));
const ridgeY = (x) => zero(y => court(x, y) - long(x, y));
const ridgeX = (y) => zero(x => stack(x, y) - cross(x, y));
const valleyX = (y) => zero(x => court(x, y) - cross(x, y));
const end = -20.61579, wing = 7.65047, east = 25.2869, side = 21.07035, tip = 30.17665;
const cheek = -8.73, brow = 15.58, rise = 14.42, crest = 20.47;

function gables(shape, { base }) {
  if (base !== 11.645203590393066 || signature(shape) !== 686723033) return shape;
  // Join the short, shallower pitch between the two ridges to the
  // point where the valley meets the cross gable. Keep both lower
  // slopes continuous along the dark flashing visible from above.
  const top = zero(y => valleyX(y) - ridgeX(y));
  const joint = [ridgeX(top), top];
  const level = cross(...joint);
  const saddle = (x, y) => level + 0.25 * (y - top);
  const changeY = (x) => zero(y => saddle(x, y) - long(x, y));
  const lowX = (y) => zero(x => long(x, y) - cross(x, y));
  const bend = zero(y => y - changeY(lowX(y)));
  const knee = [lowX(bend), bend];
  const start = [lowX(0), 0];
  const foot = [wing, zero(y => lowX(y) - wing)];
  const lip = [wing, changeY(wing)];
  const fork = [wing, zero(y => valleyX(y) - wing)];
  const back = [ridgeX(knee[1]), knee[1]], split = [ridgeX(rise), rise];
  const outer = [end, ridgeY(end)], inner = [cheek, ridgeY(cheek)];
  return courtShell(shape, base, 38, 40, [
    // Long gable and the two small returns below its eaves.
    [[[end, 0], [cheek, 0], inner, outer], long],
    [[outer, inner, [cheek, side], [end, side]], court],
    [[[-10.59774, -2.668], [0, -2.668], [0, 0], [-10.59774, 0]], long],
    [[[-8.4365, side], [0, side], [0, 23.4422], [-8.4365, 23.4422]], court],
    [[[cheek, 0], start, foot, [wing, brow], [cheek, brow]], long],
    [[[cheek, brow], [wing, brow], fork, [valleyX(side), side], [cheek, side]], court],
    [[foot, knee, lip], long],
    [[lip, knee, joint, [wing, top]], saddle],
    [[[wing, top], joint, fork], court],
    // Gable across the end of the court and its second raised strip.
    [[start, [ridgeX(0), 0], back, knee], cross],
    [[knee, back, joint], cross],
    [[joint, split, [valleyX(rise), rise]], cross],
    [[[valleyX(rise), rise], [crest, rise], [crest, side], [valleyX(side), side]], cross],
    [[[wing, side], [crest, side], [crest, tip], [wing, tip]], cross],
    [[[ridgeX(0), 0], [east, 0], [east, rise], split], stack],
    [[[crest, rise], [east, rise], [east, tip], [crest, tip]], stack],
  ]);
}

const board = 0x58382c, charcoal = 0x454242, bead = 0xc5bdae;

// These frames have a narrow inner stop and a separate pale surround.
// A single fixed light below the pair is less than half as high.
function framed(f, p, x, bottom, w, h) {
  light(f, p, x, bottom, w, h, { frame: bead, kind: 0, z: 0.143 });
  for (const edge of [-1, 1]) {
    p.box(x + edge * (w / 2 + 0.137), bottom - 0.18, 0.102, 0.162, h + 0.36, 0.231, ivory);
    p.box(x, bottom + (edge < 0 ? -0.19 : h + 0.042), 0.103, w + 0.134, 0.149, 0.237, ivory);
  }
  if (f.fine) p.box(x, bottom - 0.215, 0.216, w + 0.511, 0.084, 0.247, ivory);
}

// The steps in the roof have different head heights. Use each vertical
// face's own base so neither pair of sills sinks below the lower slope.
function highLights(f, p) {
  const main = facing(f, 115.98);
  if (main) {
    for (const x of [2.36, -5.55]) framed(f, p, wing - x, 23.615 - f.base, 3.365, 1.018);
  } else {
    for (const y of [18.123, 26.264]) framed(f, p, y - rise, 22.819 - f.base, 3.493, 1.47);
  }
  const z = x => (main ? long(wing - x, brow) : cross(crest, rise + x)) - f.base;
  const a = z(0), b = z(f.w);
  rail(p, -0.062, a - 0.197, f.w + 0.061, b - 0.197, 0.086, 0.423, 0.272, ivory);
  rail(p, -0.093, a + 0.017, f.w + 0.096, b + 0.017, 0.142, 0.084, 0.33, zinc);
  for (const x of [0.098, f.w - 0.098]) {
    const edge = main ? court(wing - x, brow) : stack(crest, rise + x);
    p.box(x, edge - f.base - 0.041, 0.068, 0.195, z(x) - edge + f.base - 0.34, 0.163, board);
  }
}

// Leave the narrow end toward 6693 bare. On the other end the isolated
// brick stack survives in both City views above a cluster of high returns.
function chimney(f, p) {
  const x = 7.94, d = -0.449;
  p.box(x, -0.42, d, 2.792, 27.343, 2.32, 0x995438);
  p.box(x, 26.812, d, 2.916, 0.169, 2.46, 0x80432f);
  p.box(x, 26.981, d, 3.011, 0.199, 2.533, 0xb1927c);
  if (!f.fine) return;
  for (const i of [-1, 1]) {
    p.box(x + 0.691 * i, 27.169, d, 0.759, 0.103, 0.868, 0xbb714f);
    p.box(x + 0.691 * i, 27.272, d, 0.551, 0.012, 0.644, 0x3b2724);
  }
  for (let j = 0; j < 17; j++) {
    const h = 19.092 + j * 0.451;
    p.box(x, h, d, 2.819, 0.026, 2.343, 0xb78163);
  }
}

function vents(p) {
  for (const [x, y, height, h, w] of [
    [-10.23, 1.05, long(-10.23, 1.05), 0.886, 0.25],
    [-3.133, -0.15, long(-3.133, -0.15), 1.187, 0.259],
    [9.321, 9.91, 22.51, 0.715, 0.357],
  ]) {
    p.column(x, height - 0.321, -y, w, h + 0.321, charcoal);
    p.column(x, height + h - 0.067, -y, w + 0.076, 0.088, zinc);
    p.column(x, height + h + 0.021, -y, w - 0.109, 0.012, board);
  }
}

// Retain the automatic window centers on the concealed walls, with
// simpler casements. Omit the two openings occupied by the stack.
function returns(f, p, centers, width, sill = 12.627, h = 4.388) {
  for (const x of centers) {
    for (const bottom of [4.5, sill]) {
      light(f, p, x, bottom, width, h, { frame: ivory, kind: 0, z: 0.131, cols: width > 5 ? 2 : 1 });
      if (f.fine) p.box(x, bottom - 0.168, 0.16, width + 0.325, 0.118, 0.283, bead);
    }
  }
}

function edge(p, x, y, endX, endY) {
  rail(p, x, y - 0.216, endX, endY - 0.216, 0.057, 0.401, 0.172, board);
  rail(p, x, y - 0.023, endX, endY - 0.023, 0.106, 0.093, 0.275, zinc);
}

export function drawAmoryCourt(f, p) {
  if (f.base > 0) {
    highLights(f, p);
    return true;
  }
  if (facing(f, 25.98) && f.w > 20) return true;
  if (f.w > 3) {
    p.box(f.w / 2, -0.994, 0.034, f.w, 2.298, 0.115, 0x918980);
    p.box(f.w / 2, 1.295, 0.091, f.w, 0.149, 0.15, board);
  }
  if (f.front) {
    const x = 13.254 - 8.4365;
    for (const s of [-1, 1]) framed(f, p, x + s * 1.195, 15.368, 1.921, 3.01);
    framed(f, p, 15.412 - 8.4365, 8.825, 2.518, 1.122);
    p.box(x, 15.168, 0.141, 0.155, 3.399, 0.238, ivory);
    edge(p, 0, court(-8.4365, side), f.w, court(end, side));
    for (const u of [0.136, f.w - 0.145])
      p.box(u, 1.401, 0.081, 0.246, 18.157, 0.189, bead);
  } else if (facing(f, 115.98)) {
    if (f.w < 6) {
      // The step bisects this gable. Take both halves from the outer corner.
      const whole = { ...f, w: east - wing };
      returns(whole, p, [east - 20.878, east - 12.059], 6.12);
      edge(p, 0, stack(east, tip), f.w, stack(crest, tip));
      edge(p, f.w, cross(crest, tip), whole.w, cross(wing, tip));
      p.box(f.w, stack(crest, tip) - 0.062, 0.092, 0.191, cross(crest, tip) - stack(crest, tip), 0.228, board);
    } else if (f.w < 9) {
      const bay = f.w > 8, y = bay ? 23.4422 : side;
      returns(f, p, [f.w / 2], bay ? 6.12 : 2.96, bay ? 12.648 : 13.074, bay ? 4.41 : 4.833);
      edge(p, 0, court(bay ? 0 : wing, y), f.w, court(bay ? -8.4365 : 0, y));
    }
  } else if (facing(f, 205.98) && f.w > 20) {
    chimney(f, p);
    edge(p, 0, stack(east, 0), 6.49, stack(east, 6.49));
    edge(p, 9.38, stack(east, 9.38), f.w, stack(east, tip));
    for (const y of [4, 12.327]) {
      for (const x of [15.088, 22.732, 25.672])
        light(f, p, x, y, x < 20 ? 2.86 : 2.52, 4.607, { frame: ivory, kind: 0, z: 0.161 });
    }
  } else if (facing(f, 25.98) && f.w > 8) {
    returns(f, p, [f.w / 2], 6.12, 13.074, 4.833);
    edge(p, 0, cross(wing, tip), f.w, cross(wing, side));
  } else if (facing(f, 295.98)) {
    if (f.w > 20) {
      returns(f, p, [4.215, 12.644, 21.073], 6.12);
      const a = zero(x => long(x, 0) - cross(x, 0)), high = ridgeX(0);
      edge(p, 0, long(0, 0), a, long(a, 0));
      edge(p, a, cross(a, 0), high, cross(high, 0));
      edge(p, high, stack(high, 0), east, stack(east, 0));
      if (f.fine) vents(p);
    } else {
      const bay = f.w > 10.4;
      const a = bay ? -10.59774 : end, y = bay ? -2.668 : 0;
      returns(f, p, [f.w / 2], 6.12, bay ? 12.63 : 13.074, bay ? 4.39 : 4.833);
      edge(p, 0, long(a, y), f.w, long(a + f.w, y));
    }
  }
  return true;
}
