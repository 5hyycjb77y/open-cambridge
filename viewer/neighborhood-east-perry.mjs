// The separate former barn across the yard at 11 Perry. The street
// address point is on the front house, not this building. All dimensions
// in feet along the measured ridge and across the two pitches.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, brass } from "./neighborhood-east-joinery.mjs";
import { rail } from "./district-stonework.mjs";
import { light } from "./shopfronts/joinery.mjs";

const white = 0xeeeade, zinc = 0x8a9092, slate = 0x40464a, teal = 0x344c51;
const length = 47 + 11 / 12, width = 20 + 5.5 / 12;
const ridge = width / 2, pitch = 0.6;
const peak = t => 23.477 - 0.013 * t;
const eave = t => peak(t) - pitch * ridge;
const overhang = 1.22, fascia = 0.384;
const soffit = t => eave(t) - pitch * overhang - fascia;
const roof = (s, t) => peak(t) - pitch * Math.abs(s - ridge);

export const carriage = {
  4405: site("660-24", "11 Perry Street · rear dwelling", "wood", 0xc9c8c2, 2, 218.74, "residential", {
    sourceParcels: "[[1379,98.7094],[2885,1.2906]]", sourceDate: "2010-04-14", sourcePeak: 24.706, sourceHeight: 22.8,
    requiresTerrain: true, frontWidth: 47.92, minW: 4.5, minH: 2.2, upper: true, section: true,
    displayShape: barn, roof: 0x5b5a59, courtView: [1562, -5779, 1581, -5742],
    exteriorSource: {
      label: "11 Perry Street · proposed courtyard elevation",
      url: "https://www.cambridgema.gov/-/media/files/inspectionalservicesdepartment/bzadocuments/11perrystbza223906documents1.pdf#page=15",
    },
    exteriorNote: "The rear dwelling shares an address with the front house. The survey, hearing records and 2026 aerial show the former barn, two shed dormers and three openings in the solar array. The 2021 scan guides the slopes. Windows, doors and panel divisions follow the proposed elevations and later window revision. Finishes and paving are estimates.",
  }),
};

// The original roof outline extends beyond the clapboard. Fit a local
// frame to the two 2021 slopes and use the wall lengths on A-101.
// The earlier scan predates both sheds. Each has a separate cheek and
// sill at the cut in the long slope, sharing the same vertices.
function barn(shape, { base }) {
  if (base !== 15.084688186645508 || signature(shape) !== 2484943644) return shape;
  const v = shape.vertices, vertices = [], index = [];
  const angle = Math.atan2(v[22] - v[16], v[21] - v[15]);
  const X = v[15] + 2.96 * Math.cos(angle) + 0.31 * Math.sin(angle);
  const Y = v[16] + 2.96 * Math.sin(angle) - 0.31 * Math.cos(angle);
  const u = Math.cos(angle + 0.0106), w = Math.sin(angle + 0.0106);
  function point(s, t, h) {
    vertices.push(X + u * s - w * t, Y + w * s + u * t, base + h);
    return vertices.length / 3 - 1;
  }
  const bottom = v[17] - base;
  const head = ridge + 1.02, face = ridge + 6.91;
  function section(t) {
    const h = soffit(t);
    return [point(0, t, bottom), point(width, t, bottom),
      point(width, t, h), point(width + overhang, t, h),
      ...[width + overhang, width, face, head, ridge, 0, -overhang].map(s => point(s, t, roof(s, t))),
      point(-overhang, t, h), point(0, t, h)];
  }
  function quad(a, b, c, d) {
    index.push(a,b,c, a,c,d);
  }
  function shed(t) {
    return point(face, t, roof(head, t) - (face - head) * 1.5 / 12);
  }
  const cuts = [0, 9.34, 16.6, 31.06, 38.19, length];
  const rings = cuts.map(section);
  for (let i = 1; i < cuts.length; i++) {
    const a = rings[i - 1], b = rings[i];
    for (let j = 0; j < a.length; j++) {
      const k = (j + 1) % a.length;
      if (j === 6 && (i === 2 || i === 4)) {
        const l = shed(cuts[i - 1]), r = shed(cuts[i]);
        index.push(a[6],l,a[7], b[6],b[7],r);
        quad(a[6], b[6], r, l);
        quad(l, r, b[7], a[7]);
      } else quad(a[j], b[j], b[k], a[k]);
    }
  }
  const a = rings[0], b = rings.at(-1);
  // Close the gables and their two overhangs separately. A simple fan
  // around the entire end would put a false wall under each soffit.
  for (const [i, j, k, l] of [[0,1,2,12], [2,3,4,5], [9,10,11,12]]) {
    quad(a[i], a[j], a[k], a[l]);
    quad(b[i], b[l], b[k], b[j]);
  }
  index.push(a[12],a[2],a[5], b[12],b[5],b[2]);
  for (let i = 5; i < 9; i++)
    index.push(a[12], a[i], a[i+1], b[12], b[i+1], b[i]);
  return { ...shape, vertices: new Float32Array(vertices), index: new Uint32Array(index) };
}

// The elevation measures the glazing inside the casing. The two end
// windows on the courtyard side are casements with an applied crossbar.
function sash(f, p, x, y, w, h, rows = 2, z = 0.21) {
  light(f, p, x, y, w, h, { frame: white, rows, kind: 0, z, bar: 0.121 });
  if (!f.fine && f.dist > 246) return;
  p.box(x, y - 0.224, z + 0.032, w + 0.762, 0.213, 0.518, white);
  p.box(x, y + h + 0.089, z - 0.075, w + 0.724, 0.238, 0.371, white);
  for (const s of [-1, 1])
    p.box(x + s * (w / 2 + 0.233), y - 0.036, z - 0.074, 0.259, h + 0.181, 0.353, white);
}

function trim(f, p) {
  const w = f.w;
  p.box(w / 2, -0.45, 0.05, w, 1.26, 0.143, 0x938f84);
  p.box(w / 2, 0.76, 0.115, w + 0.103, 0.342, 0.277, white);
  for (const x of [0.2, w - 0.2]) p.box(x, 0.69, 0.062, 0.42, f.h - 0.713, 0.185, white);
}

function leaf(f, p, x, paneled) {
  const y = Math.max(0.83, (f.rise?.(x, 0.69) ?? 0) + 0.52);
  p.box(x, y - 0.8, 0.312, 3.72, 0.8, 0.92, zinc);
  p.box(x, y, 0.206, 3.14, 6.82, 0.186, paneled ? teal : white);
  p.box(x, y + 6.79, 0.139, 3.81, 0.337, 0.446, white);
  for (const s of [-1, 1]) {
    p.box(x + s * 1.712, y, 0.155, 0.337, 6.82, 0.417, white);
    if (!paneled) continue;
    const u = x + s * 0.639;
    light(f, p, u, y + 5.59, 0.84, 0.786, { frame: teal, z: 0.373, kind: 0 });
    if (f.fine) for (const z of [y + 0.73, y + 3.16]) {
      p.box(u, z, 0.311, 0.994, 2.039, 0.07, 0x596c70);
      p.box(u, z + 0.1, 0.336, 0.816, 1.84, 0.071, 0x293f46);
    }
  }
  if (f.fine) {
    p.box(x - 1.27, y + 2.82, 0.373, 0.14, 0.771, 0.146, brass);
    p.box(x - 1.14, y + 3.02, 0.479, 0.387, 0.108, 0.112, brass);
  }
}

// A solid three-course base and four small lights in the head of the
// garage door. On the old photograph both garage bays were full height.
function garage(f, p, x) {
  const w = 9.14, y = (f.rise?.(x, 0.34) ?? 0) + 0.354;
  const course = (7.78 - y) / 4;
  p.box(x, y - 0.51, 0.198, w, 8.29 - y, 0.199, zinc);
  for (const side of [-1, 1]) p.box(x + side * 4.68, y - 0.35, 0.247, 0.329, 8.26 - y, 0.355, white);
  p.box(x, 7.76, 0.268, 9.635, 0.263, 0.408, white);
  for (let i = 0; i < 4; i++) {
    const b = y + i * course;
    p.box(x, b + 0.031, 0.3, 9.02, course - 0.078, 0.111, white);
    for (const offset of [-3.34, -1.11, 1.11, 3.34]) {
      const u = x + offset;
      if (i === 3) light(f, p, u, b + 0.424, 1.446, 0.809, { frame: white, z: 0.447, kind: 4 });
      else if (f.fine) {
        p.box(u, b + 0.283, 0.352, 1.812, course - 0.54, 0.086, 0xaaa9a1);
        p.box(u, b + 0.379, 0.384, 1.631, course - 0.732, 0.068, 0xd4d1c7);
      }
    }
  }
}

function gutter(f, p) {
  const front = f.front;
  const l = soffit(front ? length : 0), r = soffit(front ? 0 : length);
  rail(p, 0, l + 0.18, length, r + 0.18, overhang, 0.429, 0.29, white);
  rail(p, 0, l + 0.356, length, r + 0.356, overhang + 0.149, 0.139, 0.322, zinc);
  for (const x of [0.286, length - 0.286]) {
    const height = l + (r - l) * x / length;
    p.box(x, 0.23, 0.29, 0.186, height - 0.761, 0.208, zinc);
    p.box(x, height - 0.659, 0.817, 1.205, 0.198, 0.189, zinc, 0.493, -Math.PI / 2);
    p.box(x, height - 0.389, 1.373, 0.19, 0.766, 0.19, zinc);
  }
}

function court(f, p) {
  // Ten lights on the upper floor in groups of four, three and three.
  const centers = [3.22, 6.74, 10.24, 13.76, 19.78, 24.43, 29.08, 35.24, 38.75, 42.28];
  for (const x of centers) sash(f, p, x, 11.54, 1.97, 3.06);
  if (f.fine) for (const x of [centers[0], centers.at(-1)])
    p.box(x, 13.078, 0.319, 1.977, 0.089, 0.08, white);
  for (const x of [19.78, 24.43]) sash(f, p, x, 3.42, 1.972, 3.42);
  for (const x of [4.91, 11.98]) {
    const bottom = x < 10 ? 3.02 : 1.023;
    const h = 6.78 - bottom;
    for (const s of [-1, 1])
      light(f, p, x + s * 1.427, bottom, 2.559, h, { frame: white, kind: 0, z: 0.264 });
    for (const u of [x - 2.88, x, x + 2.88]) p.box(u, bottom - 0.28, 0.155, 0.292, h + 0.544, 0.427, white);
    p.box(x, 6.82, 0.156, 6.123, 0.397, 0.415, white);
    p.box(x, bottom - 0.304, 0.267, 6.123, 0.29, 0.66, zinc);
  }
  leaf(f, p, 28.77, true);
  garage(f, p, 38.67);
  // The small continuous shingled roof is 18 inches deep. Its rake
  // finishes before the downspout at each end of the building.
  p.box(22.52, 8.33, 0.744, 1.713, 0.185, 42.9, slate, -Math.atan(0.53), -Math.PI / 2);
  p.box(22.52, 7.81, 1.509, 42.99, 0.304, 0.179, white);
  p.box(22.52, 8.786, 0.065, 42.918, 0.149, 0.197, zinc);
  gutter(f, p);
}

// A-201 shows a complete upper run and three gaps below. The last
// opening is one pitch from the end panel, directly above the garage.
function array(p, fine) {
  const wide = 3.443, run = 4.559;
  const tilt = Math.atan(pitch);
  function tile(x, s, w, d, h, frame, color) {
    const z = -s, y = roof(s, length - x);
    // Box heights start at the foot. Drop the frame far enough to
    // keep even the high end of its level edge behind the sloped sheet.
    p.box(x, y + h - 0.236, z, (d + 0.11) / Math.cos(tilt), 0.164, w + 0.12, frame, -tilt, -Math.PI / 2);
    function at(a, b) { return [a, roof(b, length - a) + h, -b]; }
    const l = x - w / 2, r = x + w / 2, a = s - d / 2, b = s + d / 2;
    p.form([at(l,b), at(l,a), at(r,a), at(r,b)], 0, color, "plan");
    if (fine && frame === white)
      p.box(x, y + h - 0.07, z, d / Math.cos(tilt), 0.187, 0.063, zinc, -tilt, -Math.PI / 2);
  }
  for (let col = 0; col < 13; col++) {
    const x = 1.42 + (col + 0.5) * wide;
    const sheet = col % 3 ? 0x192539 : 0x202d42;
    tile(x, 0.625 + 1.5 * run, wide - 0.174, run - 0.177, 0.362, zinc, sheet);
    const low = 0.625 + 0.5 * run;
    if (col === 2 || col === 7 || col === 11) {
      tile(x, low, 2.301, 3.859, 0.223, white, 0x52687b);
      continue;
    }
    tile(x, low, wide - 0.174, run - 0.177, 0.362, zinc, sheet);
  }
  // Two battens under each run, stopping at the skylight wells.
  for (const s of [1.74, 4.08, 6.28, 8.69]) {
    const spans = s < 5 ? [[0,2],[3,7],[8,11],[12,13]] : [[0,13]];
    for (const [first, end] of spans) {
      const a = first * wide + 1.59, b = end * wide + 1.25;
      rail(p, a, roof(s,length-a) + 0.114, b, roof(s,length-b) + 0.114, -s, 0.301, 0.122, slate);
    }
  }
}

function rear(f, p) {
  // Use the lower drawing of SK-05. One upper light moved down
  // to the far end at the utility unit. Its old opening is blank.
  leaf(f, p, 5.32, false);
  sash(f, p, 19.24, 11.68, 2.08, 3.109);
  sash(f, p, 42.71, 4.06, 2.074, 3.058);
  for (const x of [18.61, 24.57]) sash(f, p, x, 5.69, 0.573, 1.08, 1);
  const center = 36.2;
  p.box(center, -0.1, 0.971, 3.031, 1.158, 2.069, zinc);
  for (const x of [center - 0.946, center + 0.946]) p.box(x, 1.056, 0.97, 0.19, 0.461, 1.722, slate);
  p.box(center, 1.513, 0.963, 2.544, 3.08, 1.489, white);
  if (f.fine) {
    p.box(center, 1.846, 1.717, 2.158, 2.337, 0.129, slate);
    for (let i = 0; i < 13; i++) p.box(center, 1.92 + 0.176 * i, 1.791, 2.163, 0.08, 0.096, zinc);
    for (const x of [5.29, 24.48, 38.53]) p.box(x, 8.17, 0.181, 0.456, 0.402, 0.56, slate);
  }
  gutter(f, p);
}

function end(f, p) {
  const east = facing(f, 129), t = east ? 0 : length;
  for (const x of east ? [6.06] : [5.96,16.62]) sash(f, p, x, 5.54, 1.91, 1.45, 1);
  // The attic windows are above the rectangular part of these gables.
  sash(f, p, ridge, 16.57, 2.038, 2.389);
  for (const x of [-overhang, width + overhang]) {
    rail(p, x, roof(x,t) - 0.16, ridge, peak(t) - 0.16, 0.105, 0.413, 0.418, white);
    rail(p, x, roof(x,t) + 0.057, ridge, peak(t) + 0.057, 0.122, 0.13, 0.524, slate);
  }
  p.box(ridge, peak(t) - 0.503, 0.113, 0.476, 0.47, 0.47, white, Math.PI / 4);
}

function northLight(f, p) {
  const w = f.w, x = w / 2;
  p.box(x, 0.234, 0.08, w - 0.32, 2.131, 0.183, slate);
  for (const [s, width] of [[-2.039,1.406], [0,1.938], [2.039,1.406]])
    light(f, p, x + s, 0.601, width, 1.286, { frame: white, z: 0.264, kind: 0 });
  for (const a of [0.137, w - 0.137]) p.box(a, 0, 0.093, 0.291, 2.605, 0.253, white);
  p.box(x, 0.223, 0.18, w - 0.13, 0.286, 0.561, white);
  rail(p, -0.36, 2.604, w + 0.36, 2.504, 0.246, 0.263, 0.746, white);
  rail(p, -0.42, 2.768, w + 0.42, 2.669, 0.24, 0.123, 0.839, slate);
}

export function drawCarriage(f, p) {
  if (f.base > 18) northLight(f, p);
  else {
    trim(f, p);
    if (f.front) {
      court(f, p);
      array(p, f.fine);
      // Surveyed patio, shallow door slab and taper at the garage.
      // The approach joins the last two points of drive 444. Leave
      // the mapped drive, the front house's walk and fence 4116 alone.
      p.apron([[7.36,1.66], [19.19,1.66], [19.19,10.46], [7.36,10.46]], 0xccc2ac);
      p.apron([[8.62,0], [19.19,0], [19.19,1.66], [8.62,1.66]], 0xdad3c5);
      p.apron([[27.06,0], [31.03,0], [30.713,2.03], [27.06,2.03]], 0xdad3c5);
      p.apron([[31.03,0], [46.25,0], [46.25,3.69], [30.39,4.1]], 0xcac7c1);
      p.apron([[30.39,4.1], [46.25,3.69], [44.34,21.7], [41.91,43.304],
        [31.9,43.771], [29.49,20.4]], 0xaaa9a3);
    } else if (f.w > 40) rear(f, p);
    else end(f, p);
  }
  return true;
}
