// The cottage is the northern building at 85 Brattle. Its gable,
// door and address point face Mason Street. Lengths in Walk feet.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, brass, ink } from "./neighborhood-east-joinery.mjs";
import { finishes } from "./district-wall.mjs";
import { wallSections } from "./shopfronts/arcade.mjs";
import { rail } from "./district-stonework.mjs";
import { light, letters } from "./shopfronts/joinery.mjs";

const ivory = 0xd9d2bf, white = 0xf1ecdf, shadow = 0xafa897, stone = 0x897f72;
const shutter = 0x573339, slat = 0x703f3f, cherry = 0x924636, dark = 0x693528;
const shingle = 0x72766d, cap = 0x88807b, lead = 0x686967, clay = 0x975f48;

export const mason = {
  1169: site("307-1", "4 Mason Street", "wood", ivory, 2, 1.445, "residential", {
    sourceParcels: "[[6004,98.7184],[4033,0.8173]]", sourceDate: "2010-04-14", sourcePeak: 22.911, sourceHeight: 27.9,
    displayShape: cottage, requiresTerrain: true, frontWidth: 18.157, roof: shingle,
    upper: true, section: true, minH: 2.1, groundSection: "piers",
    address: "4 Mason Street", streetView: [-3209, -676, -3207, -708, 10.1],
    exteriorSource: {
      label: "Cambridge Historical Commission · 4 Mason Street",
      url: "https://cdash.cambridgema.gov/s/cdash/item/192065",
    },
    exteriorNote: "This small house shares a lot with 85 Brattle Street. The Commission’s photographs and later City views show a door on the left and a shuttered window on each floor. The 2021 laser scan gives the ridge and the long, low dormer over the drive. The partly hidden openings, stair, planting, colors and trim are estimates.",
  }),
};

// West and east planes meet along a ridge that runs a little out of
// square. Along the drive the shallower plane ends short of that ridge.
// Keep a strip of the original pitch below the inset dormer windows.
const width = 18.157, length = 32.233, start = 3.22, end = 23.69, inset = 2.58;
const eave = 0.87;
const west = (x, y) => 13.711 + 0.72552 * x + 0.01899 * y;
const east = (x, y) => 28.161 - 0.70498 * x - 0.02066 * y;
const shed = (x, y) => 19.871 + 0.10148 * x + 0.0012 * y;
const ridge = y => (east(0, y) - west(0, y)) / (0.72552 + 0.70498);
const join = y => (shed(0, y) - west(0, y)) / (0.72552 - 0.10148);

function cottage(shape, { base }) {
  if (base !== 22.087356567382812 || signature(shape) !== 1317034256) return shape;
  const v = shape.vertices, vertices = [], index = [];
  // Bilinear positions reproduce all four survey corners, including
  // the slight difference in width between the two gables.
  function point(x, y, z) {
    for (const k of [0, 1]) {
      const onEnd = (a, b) => v[3 * a + k] + (v[3 * b + k] - v[3 * a + k]) * x / width;
      const rear = onEnd(8, 6), front = onEnd(13, 11);
      vertices.push(rear + (front - rear) * y / length);
    }
    vertices.push(base + z);
    return vertices.length / 3 - 1;
  }
  function quad(a, b, c, d) {
    index.push(a, b, c, a, c, d);
  }
  function section(y) {
    const row = {
      w: point(0, y, west(0, y)),
      r: point(ridge(y), y, west(ridge(y), y)),
      e: point(width, y, east(width, y)),
    };
    if (y === start || y === end) {
      row.sill = point(inset, y, west(inset, y));
      // The scan sees both the shingle strip and the lip of the
      // upper roof above it. Close the soffit back to the dormer.
      const top = shed(eave, y);
      row.head = point(inset, y, top - 0.32);
      row.soffit = point(eave, y, top - 0.32);
      row.edge = point(eave, y, top);
      row.lap = point(join(y), y, shed(join(y), y));
    }
    return row;
  }
  const [a, b, c, d] = [0, start, end, length].map(section);
  const sw = point(0, 0, 0), se = point(width, 0, 0);
  const nw = point(0, length, 0), ne = point(width, length, 0);
  quad(se, sw, nw, ne);
  quad(sw, se, a.e, a.w);
  index.push(a.w, a.e, a.r);
  quad(ne, nw, d.w, d.e);
  index.push(d.e, d.w, d.r);
  // Fan each long wall from one foot so that every roof edge has a
  // matching wall edge, even at the ends of the dormer.
  index.push(nw, sw, a.w, nw, a.w, b.w, nw, b.w, c.w, nw, c.w, d.w);
  index.push(se, ne, d.e, se, d.e, c.e, se, c.e, b.e, se, b.e, a.e);
  for (const [l, r] of [[a, b], [b, c], [c, d]]) quad(l.r, l.e, r.e, r.r);
  index.push(a.w, a.r, b.w, a.r, b.sill, b.w, a.r, b.lap, b.sill, a.r, b.r, b.lap);
  quad(b.w, b.sill, c.sill, c.w);
  quad(b.sill, b.head, c.head, c.sill);
  quad(b.head, b.soffit, c.soffit, c.head);
  quad(b.soffit, b.edge, c.edge, c.soffit);
  quad(b.edge, b.lap, c.lap, c.edge);
  quad(b.lap, b.r, c.r, c.lap);
  index.push(b.sill, b.lap, b.head, b.head, b.lap, b.edge, b.head, b.edge, b.soffit);
  index.push(c.sill, c.head, c.lap, c.head, c.edge, c.lap, c.head, c.soffit, c.edge);
  index.push(d.w, c.w, d.r, d.r, c.w, c.sill, d.r, c.sill, c.lap, d.r, c.lap, c.r);
  return { vertices, index, floor: shape.floor };
}

// The bottom row of boards in the street photographs lines up with the
// doorway. Cut at that height on the existing triangles, including the
// two walls that sit too close to neighbours for a projecting skirt.
const course = 2.12;
function baseCourse(f) {
  f.recess = (face) => {
    const wall = face[2].district;
    if (!wall) return [face];
    const lower = {
      ...wall, color: wall.color.clone().setHex(stone),
      uv: wall.uv.map(([, offset]) => [finishes.indexOf("stone"), offset]),
    };
    return wallSections(f, [
      [-Infinity, Infinity, -Infinity, course, 0, lower],
      [-Infinity, Infinity, course, Infinity, 0],
    ])(face);
  };
}

function blind(f, p, x, y, w, h) {
  p.box(x, y - 0.092, 0.138, w, h + 0.184, 0.221, shutter);
  if (!f.fine) return;
  // Two separate fields of overlapping louvers with a solid meeting rail.
  for (let part = 0; part < 2; part++) {
    const bottom = y + part * h / 2 + 0.138, count = Math.floor((h / 2 - 0.24) / 0.16);
    p.box(x, bottom, 0.25, w - 0.275, h / 2 - 0.266, 0.032, 0x39252b);
    const step = (h / 2 - 0.27) / count;
    for (let i = 0; i < count; i++)
      p.box(x, bottom + i * step + 0.03, 0.28, w - 0.268, step * 0.63, 0.075, slat);
  }
  for (const at of [y + 0.064, y + h - 0.163])
    p.box(x, at, 0.278, w + 0.021, 0.091, 0.048, ink);
}

function sash(f, p, x, y, w, h, shutters = false) {
  light(f, p, x, y, w, h, { frame: white, kind: 0, z: 0.185, rows: 2, bar: 0.117 });
  if (shutters) {
    const wing = w * 0.473;
    for (const side of [-1, 1]) blind(f, p, x + side * ((w + wing) / 2 + 0.327), y, wing, h);
  }
  if (!f.fine && f.dist > 266) return;
  for (const side of [-1, 1]) {
    p.box(x + side * (w / 2 + 0.207), y - 0.185, 0.09, 0.196, h + 0.372, 0.229, white);
    if (f.fine) {
      p.box(x + side * 0.009, y + h * (side > 0 ? 0.75 : 0.25), 0.232, w, 0.041, 0.065, white);
      p.box(x + side * w / 6, y, 0.237, 0.043, h, 0.071, white);
    }
  }
  p.box(x, y + h + 0.165, 0.138, w + 0.614, 0.213, 0.307, white);
  p.box(x, y - 0.196, 0.128, w + 0.734, 0.15, 0.435, white);
  if (f.fine) {
    p.box(x, y - 0.339, 0.082, w + 0.569, 0.143, 0.18, ivory);
    p.box(x, y + h + 0.376, 0.12, w + 0.756, 0.047, 0.354, shadow);
  }
}

// The low steps start between the angled edge of walk 3851 and the
// front wall. Follow that bend at the far end of the stone approach.
function entry(f, p) {
  const x = 3.419, width = 3.61, floor = 2.496, run = 4.27, tread = 0.794;
  const foot = (f.rise?.(x, run) ?? 0) + 0.357;
  const rise = (floor - foot) / 5;
  p.apron([[1.43, 3.68], [5.41, 3.68], [5.41, 7.11], [2.43, 8.46], [1.43, 8.8]], 0xa29b8e);
  for (let i = 0; i < 5; i++) {
    const d = run - i * tread, h = foot + (i + 1) * rise;
    const size = i === 4 ? d : tread;
    p.box(x, foot - 0.41, d - size / 2, width, h - foot + 0.306, size, 0xd1c6ae);
    p.box(x, h - 0.108, d - size / 2 + 0.041, width + 0.14, 0.108, size + 0.089, 0x8c8378);
  }
  p.box(x, floor, 0.181, 3.184, 0.156, 0.425, stone);
  p.box(x, floor + 0.15, 0.085, 2.883, 6.99, 0.199, cherry);
  for (const s of [-1, 1]) {
    p.box(x + s * 1.626, floor, 0.122, 0.35, 7.151, 0.265, white);
    if (!f.fine) continue;
    for (const [y, height] of [[0.553, 1.648], [2.747, 2.498], [5.72, 0.965]]) {
      p.box(x + s * 0.652, floor + y, 0.194, 1.056, height, 0.045, dark);
      p.box(x + s * 0.652, floor + y + 0.096, 0.246, 0.881, height - 0.185, 0.088, cherry);
    }
  }
  p.box(x, floor + 7.14, 0.124, 3.61, 0.342, 0.278, white);
  p.box(x, floor + 7.476, 0.184, 3.872, 0.102, 0.449, white);
  if (f.fine) {
    p.box(x + 1.281, floor + 2.546, 0.198, 0.179, 0.571, 0.094, dark);
    p.box(x + 1.281, floor + 2.827, 0.298, 0.151, 0.15, 0.175, brass);
    p.box(x, floor + 2.355, 0.26, 0.834, 0.166, 0.068, brass);
    p.box(x, floor + 2.422, 0.299, 0.692, 0.048, 0.014, ink);
  }
  letters(f, p, 5.739, 6.426, 0.164, 0.574, 0.738, "4", ink, white);
  // Slender line from the eave to the box beside the right jamb.
  p.column(6.29, course, 0.17, 0.108, 14.479, shadow);
  p.box(6.29, 5.447, 0.18, 0.488, 0.59, 0.286, lead);
  if (f.fine) {
    p.box(6.29, 5.525, 0.331, 0.36, 0.339, 0.104, stone);
    for (const y of [3.1, 9.2, 13.57]) p.box(6.29, y, 0.142, 0.236, 0.102, 0.226, lead);
  }
}

function gable(f, p, y) {
  const peak = ridge(y), h = west(peak, y);
  const along = x => f.front ? width - x : x;
  for (const [x, low] of [[0, west(0, y)], [width, east(width, y)]]) {
    const a = along(x), b = along(peak);
    rail(p, a, low - 0.306, b, h - 0.306, 0.109, 0.551, 0.281, white);
    rail(p, a, low - 0.012, b, h - 0.012, 0.165, 0.134, 0.405, shadow);
    if (f.fine) rail(p, a, low - 0.579, b, h - 0.579, 0.17, 0.075, 0.214, ivory);
    p.box(a < 1 ? 0.206 : width - 0.206, course, 0.065, 0.411, low - course - 0.31, 0.168, white);
  }
  p.box(width / 2, course - 0.089, 0.085, width, 0.164, 0.203, white);
}

// The stack straddles the ridge. Keep the foot of the masonry below
// both slopes and turn the cap the long way across the house.
function stack(f, p) {
  const x = 9.414, z = -16.221;
  p.box(x, 19.41, z, 2.301, 7.572, 1.397, clay);
  p.box(x, 26.976, z, 2.519, 0.281, 1.613, 0x704639);
  p.box(x, 27.253, z, 2.587, 0.183, 1.674, lead);
  p.box(x, 27.428, z, 2.106, 0.321, 1.16, ink);
  p.box(x, 27.741, z, 2.316, 0.129, 1.447, 0x9ba2a3);
  if (f.fine) {
    for (let at = 21.203; at < 26.94; at += 0.25)
      p.box(x, at, z, 2.318, 0.021, 1.408, 0xb68b6f);
    for (const sign of [-1, 1]) p.box(x + sign * 0.857, 27.41, z, 0.157, 0.349, 1.22, lead);
  }
}

function dormer(f, p) {
  // The 2024 view down the drive shows a narrow pair near the street
  // and a longer band at the other end. The wall is set behind the lip.
  for (const [x, w] of [[2.12, 0.741], [3.21, 0.741], [11.694, 0.842], [13.579, 1.921],
    [15.866, 1.921], [18.153, 1.921]]) {
    light(f, p, x, 0.971, w, 1.952, { frame: white, kind: 0, z: 0.152, bar: 0.103 });
    if (f.fine && w > 1) p.box(x, 0.971, 0.218, 0.071, 1.952, 0.13, white);
  }
  const run = end - start;
  for (const [x, w] of [[2.665, 2.311], [14.983, 8.749]]) {
    p.box(x, 0.738, 0.095, w, 0.184, 0.348, white);
    p.box(x, 3.001, 0.098, w, 0.175, 0.237, white);
  }
  const offset = inset - eave;
  rail(p, 0, shed(eave, end) - 0.14 - f.base, run, shed(eave, start) - 0.14 - f.base, offset,
    0.326, 0.195, cap);
  for (const x of [0.143, run - 0.143]) p.box(x, 0, 0.052, 0.281, f.h, 0.138, white);
  for (let i = 0; i < 6; i++) {
    const y = end - (i + 0.5) * run / 6;
    const a = eave, b = join(y);
    const line = (x, s) => [end - s, shed(x, s) + 0.037 - f.base, inset - x];
    p.form([line(a, y + 0.048), line(a, y - 0.048), line(b, y - 0.048), line(b, y + 0.048)], 0, cap, "plan");
  }
}

export function drawMason(f, p) {
  if (f.base) {
    if (facing(f, 271.445) && Math.abs(f.w - (end - start)) < 0.02) dormer(f, p);
    return;
  }
  baseCourse(f);
  if (f.front) {
    gable(f, p, length);
    entry(f, p);
    sash(f, p, 12.059, 4.806, 2.907, 5.021, true);
    sash(f, p, 9.01, 13.294, 2.731, 4.193, true);
  } else if (facing(f, 181.445)) {
    gable(f, p, 0);
    stack(f, p);
    // The tree hides the lower end from above. Use a plain pair here
    // and keep the distinctive shutters on the street face only.
    for (const x of [4.281, 13.451]) sash(f, p, x, 4.839, 2.65, 4.944);
    sash(f, p, 9.798, 13.274, 2.602, 3.988);
  } else if (facing(f, 271.445)) {
    rail(p, 0, west(0, length) - 0.236, length, west(0, 0) - 0.236, 0.144, 0.438, 0.432, white);
    rail(p, 0, west(0, length), length, west(0, 0), 0.21, 0.154, 0.473, lead);
    p.box(length / 2, course - 0.088, 0.072, length, 0.18, 0.19, white);
    for (const x of [0.209, length - 0.209])
      p.box(x, course, 0.066, 0.416, west(0, length - x) - course - 0.373, 0.158, white);
    for (const x of [8.417, 19.76, 26.49]) sash(f, p, x, 4.795, 2.563, 4.975);
  }
  // The east eave approaches the trim on 12 Mason within half a foot.
  // Keep this entire wall and its roof edge free of projections.
}
