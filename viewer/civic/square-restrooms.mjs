// Two Portland Loos on City road points. Use the survey's flat service
// end as the frame. The public entrance wraps the opposite, rounded end.
// Neither footprint has a parcel link.
import snapshot from "./snapshot.json" with { type: "json" };
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";

const bright = 0xc2c5c3,
  brushed = 0x999fa1,
  dark = 0x31363b,
  joint = 0x4a5056;
const graphite = 0x20252a,
  sun = 0x303b47,
  porcelain = 0xe3e7e2;
const harvard = {
  row: 1037,
  height: 8.825,
  bearing: 177.2298,
  frontWidth: 6.2073,
  surveyBase: 28.412,
  skin: 0x969da3,
  posts: 0xb7bbbf,
  edge: 0x93999d,
  decal: 0x225a9c,
  rim: "THE PORTLAND LOO",
  door: 3.68,
  top: 6.653,
  shoulder: 6.134,
  panels: [
    [1.584, -2.61, 1.943, 4.213],
    [4.437, -2.61, 1.948, 4.213],
    [2.957, -8.245, 4.318, 1.997],
  ],
};
const central = {
  row: 18011,
  height: 8.76,
  bearing: 216.6743,
  frontWidth: 5.86,
  surveyBase: 16.306,
  skin: 0x686d73,
  posts: 0x838a8e,
  edge: 0x7a8085,
  decal: 0x254d7a,
  rim: "PUBLIC RESTROOM",
  door: 3.527,
  top: 6.591,
  shoulder: 6.062,
  panels: [
    [1.65, -2.72, 1.881, 4.374],
    [4.216, -2.717, 1.889, 4.374],
    [3.02, -8.26, 4.223, 1.898],
  ],
};
function study(site, name, source) {
  const { height, bearing, frontWidth, surveyBase, skin } = site;
  const ring = snapshot[site.row][6][0][0];
  // Only lower the tops of the side quads, leaving the roof triangles
  // overhead. Daylight passes through the horizontal upper blades.
  function displayShape(shape, size) {
    const count = ring.length / 2;
    const { vertices, index } = shape;
    if (Math.abs(size.h - height) > 0.001 || vertices.length !== count * 15 || index.length !== count * 9 - 6)
      return shape;
    const copy = Array.from(vertices);
    for (let i = 0; i < count; i++) {
      const k = 12 * i;
      if (
        Math.abs(copy[k] - ring[2 * i] / 10) > 0.001 ||
        Math.abs(copy[k + 1] - ring[2 * i + 1] / 10) > 0.001 ||
        copy[k + 2] !== 0 ||
        Math.abs(copy[k + 8] - height) > 0.001 ||
        Math.abs(copy[k + 11] - height) > 0.001
      )
        return shape;
      copy[k + 8] = copy[k + 11] = site.shoulder;
    }
    return { ...shape, vertices: copy };
  }
  return {
    name,
    kind: "metal",
    tone: skin,
    roof: site.edge,
    floors: 1,
    minW: 2.3,
    minH: 3.3,
    height,
    bearing,
    frontWidth,
    surveyBase,
    keepSummerRoof: true,
    sourceDate: null,
    sourcePeak: null,
    shapeNote:
      source +
      " The address marks a road point with no linked parcel. The illustrated height uses 2021 laser returns above the surrounding walk. The rear panels and fittings are approximate.",
    displayShape,
    draw(f, p) {
      if (f.front) drawRestroom(f, p, site, ring);
      return true;
    },
  };
}
export const harvardLoo = study(
  harvard,
  "Harvard Square · Public restroom",
  "The silver finish and door follow February 2016 photographs in MacArthur Park.",
);
export const centralLoo = study(
  central,
  "Central Square · Public restroom",
  "The dark finish and entrance lettering follow the 2018 City view at Western Avenue.",
);

// Advance along the actual faceted perimeter. The side walls taper at
// different rates, and the two noses have different numbers of facets.
function edge(p, [x, z], [a, d]) {
  const w = Math.hypot(a - x, d - z),
    angle = Math.atan2(z - d, a - x);
  return {
    q: pivot(p, x, z, angle),
    w,
    tx: (a - x) / w,
    tz: (d - z) / w,
    at: (t) => pivot(p, x + ((a - x) * t) / w, z + ((d - z) * t) / w, angle),
  };
}
function nose(p, points) {
  const spans = [];
  let width = 0;
  for (let i = 1; i < points.length; i++) {
    const face = edge(p, points[i - 1], points[i]);
    spans.push({ ...face, s: width });
    width += face.w;
  }
  const half = width / 2;
  // A layer a few inches in front of two abutting planes opens a
  // crack at the fold. Intersect their offset lines at both ends of
  // each facet. Carry the same crease through the plaque and ink.
  for (const [i, face] of spans.entries()) {
    const { tx, tz, w } = face;
    const miter = (other) =>
      other ? (tz * other.tx - tx * other.tz) / (1 + tx * other.tx + tz * other.tz) : 0;
    const l = miter(spans[i - 1]),
      r = miter(spans[i + 1]);
    face.offset = (x, depth) => x + depth * (l + (x / w) * (r - l));
  }
  function each(l, r, fn) {
    for (const { q, s, w, offset } of spans) {
      const a = Math.max(0, l + half - s),
        b = Math.min(w, r + half - s);
      if (b - a > 0.002) fn(q, a, b, offset, s - half);
    }
  }
  return {
    half,
    each,
    // Positions measured in feet from the middle of the curved door.
    at(x, depth = 0) {
      const side = spans.find(({ s, w }) => x + half <= s + w) ?? spans.at(-1);
      return side.at(side.offset(x + half - side.s, depth));
    },
    strip(l, r, y, h, depth, color, end = y) {
      each(l, r, (q, a, b, offset, start) => {
        const left = offset(a, depth),
          right = offset(b, depth);
        const at = (x) => y + (end - y) * ((x + start - l) / (r - l));
        q.form(
          [
            [left, at(a)],
            [right, at(b)],
            [right, at(b) + h],
            [left, at(a) + h],
          ],
          depth,
          color,
        );
      });
    },
  };
}

// The blades have a folded lip along the outside. Finer spacing at the
// bottom of the upper grille follows the two City views.
const sidePitch = [0.039, 0.096, 0.154, 0.217, 0.301, 0.395, 0.496, 0.612, 0.746, 0.887];
function blades(f, q, l, r, y, h, count, upper, face) {
  const w = r - l,
    m = (l + r) / 2;
  if (!upper) q.box(m, y, face - 0.046, w + 0.003, h, 0.094, graphite);
  const steps = f.fine || upper ? count : Math.ceil(count * 0.62);
  for (let j = 0; j < steps; j++) {
    const fraction = (j + 0.4) / steps;
    const v = y + h * (upper && count === 10 ? sidePitch[j] : upper ? Math.pow(fraction, 1.21) : fraction);
    const rise = upper ? 0.067 : 0.052;
    q.box(m, v, face + 0.025, w + 0.014, f.fine ? 0.033 : 0.049, 0.083, upper ? joint : 0x82878a);
    if (f.fine) {
      q.form(
        [
          [l, v, face + 0.04],
          [r, v, face + 0.04],
          [r, v + rise, face - 0.129],
          [l, v + rise, face - 0.129],
        ],
        0,
        upper ? 0x656b6c : 0x42464a,
        "plan",
      );
    }
  }
}
function eave(q, l, r, site) {
  const m = (l + r) / 2,
    w = r - l;
  q.box(m, site.height - 0.453, 0.082, w + 0.098, 0.455, 0.262, site.edge);
  q.box(m, site.height - 0.493, 0.061, w + 0.067, 0.057, 0.219, joint);
  q.box(m, site.height - 0.027, 0.077, w + 0.101, 0.049, 0.268, brushed);
}
function upright(q, x, site, face = 0.084) {
  q.box(x, -0.063, face, 0.166, site.height - 0.307, 0.199, site.posts);
  q.box(x, 0.145, face + 0.103, 0.179, 0.08, 0.033, site.edge);
}
function lettering(arc, text, y, spacing, h, z, ink) {
  for (const [i, letter] of [...text].entries()) {
    if (letter === " ") continue;
    const pos = (i - (text.length - 1) / 2) * spacing;
    arc.at(pos).sign(0, y, z, spacing * 1.17, h, letter, null, ink);
  }
}

function drawRestroom(f, p, site, ring) {
  const points = [];
  for (let k = ring.length - 2; k >= 0; k -= 2) {
    const x = ring[k] / 10 - f.X,
      y = ring[k + 1] / 10 - f.Y;
    points.push([x * f.u + y * f.v, x * f.v - y * f.u]);
  }
  const origin = points.findIndex(([x, z]) => Math.hypot(x, z) < 0.01);
  if (origin < 0) return;
  const outline = points.slice(origin).concat(points.slice(0, origin));
  const [a, b, c] = outline,
    d = outline.at(-1);
  const curve = nose(p, outline.slice(2));
  const { height: H, shoulder, top, door, skin } = site;
  const radius = door / 2;
  // A dark soffit is visible through the daylight band, together with
  // the ties and the continuation of the grille on the opposite side.
  p.form(
    outline.map(([x, z]) => [x, H - 0.429, z]),
    0,
    joint,
    "plan",
  );
  p.form(
    outline.map(([x, z]) => [x, shoulder - 0.02, z]),
    0,
    dark,
    "plan",
  );
  // The straight ties sit behind the vent blades, over the ceiling.
  for (const z of [-3.68, -5.87, -8.09]) {
    p.box(f.w / 2, H - 0.583, z, f.w - 0.59, 0.166, 0.099, brushed);
    p.box(f.w / 2, H - 0.601, z, f.w - 0.56, 0.039, 0.186, joint);
  }
  const curb = outline.map(([x, z]) => [x + (x - f.w / 2) * 0.129, z + (z + 5.31) * 0.087]);
  p.apron(curb, site === harvard ? 0xadafae : 0xaeaead, true, "inlay");
  const side = edge(p, d, a);
  flank(f, side, true, site);
  flank(f, edge(p, b, c), false, site);
  service(f, edge(p, a, b), site);
  curve.each(-curve.half, curve.half, (q, l, r) => {
    eave(q, l, r, site);
    q.box((l + r) / 2, 0.13, 0.021, r - l + 0.007, shoulder - 0.13, 0.068, skin);
  });
  for (const [l, r] of [
    [-curve.half, -radius],
    [-radius, radius],
    [radius, curve.half],
  ]) {
    const center = l === -radius,
      y = center ? top : shoulder;
    curve.each(l, r, (q, a, b) => {
      if (center) {
        q.box((a + b) / 2, 0.091, 0.096, b - a + 0.034, top - 0.091, 0.088, skin);
        q.box((a + b) / 2, top - 0.058, 0.154, b - a + 0.033, 0.067, 0.063, site.posts);
        // Recessed backing behind the five lips across the folded door.
        q.box((a + b) / 2, 1.273, 0.173, b - a, 0.538, 0.068, graphite);
      } else {
        blades(f, q, a, b, 0.362, 1.568, 10, false, 0.102);
      }
      blades(f, q, a, b, y, H - 0.514 - y, center ? 7 : 10, true, 0.046);
    });
  }
  curve.strip(-radius, radius, 0.091, top - 0.091, 0.151, skin);
  curve.strip(-radius, radius, top - 0.058, 0.067, 0.19, site.posts);
  curve.strip(-radius, radius, 1.273, 0.538, 0.218, graphite);
  for (let i = 0; i < 5; i++) {
    const y = 1.307 + i * 0.108;
    curve.strip(-radius, radius, y, 0.033, 0.262, brushed);
    if (f.fine) curve.strip(-radius, radius, y + 0.026, 0.012, 0.272, bright);
  }
  for (const pos of [-radius, radius]) upright(curve.at(pos, 0.145), 0, site, 0.145);
  if (f.dist < 199)
    lettering(curve, site.rim, H - 0.476, site === harvard ? 0.343 : 0.378, 0.461, 0.246, 0x1e262c);
  doorDetail(f, curve, site);
  roof(f, p, site);
  if (f.dist < 136) {
    const drain = side.q.point(side.w - 0.856, 0.511);
    const rise = f.rise?.(...drain) ?? -0.265;
    side.q.box(side.w - 0.856, rise + 0.332, 0.514, 1.093, 0.059, 1.349, joint);
    if (f.fine)
      for (let j = 0; j < 9; j++)
        side.q.box(side.w - 1.302 + j * 0.112, rise + 0.386, 0.512, 0.057, 0.033, 1.264, brushed);
  }
}

// The blank service compartment takes up the straight end of each
// side. Only the vented part of the enclosure has foot-level slats.
function flank(f, edge, wash, site) {
  const { q, w } = edge,
    { height: H, shoulder, skin } = site;
  const shut = site === harvard ? 3.696 : 3.959;
  const split = wash ? w - shut : shut;
  const l = wash ? 0 : split,
    r = wash ? split : w;
  const skinCenter = wash ? w - shut / 2 : shut / 2;
  eave(q, 0, w, site);
  q.box(w / 2, 0.099, 0.02, w, shoulder - 0.095, 0.062, skin);
  q.box(skinCenter, 0.095, 0.039, shut, shoulder - 0.087, 0.076, site.edge);
  blades(f, q, l, r, 0.362, 1.568, 10, false, 0.088);
  blades(f, q, 0, w, shoulder, H - 0.514 - shoulder, 10, true, 0.046);
  for (const x of [0, split, w]) upright(q, x, site);
  const latch = wash ? w - 0.859 : 0.859;
  upright(q, wash ? w - 1.776 : 1.776, site);
  for (const a of [(l + r) / 2, skinCenter])
    q.box(a, shoulder, -0.037, 0.042, H - 0.48 - shoulder, 0.053, dark);
  if (!wash) return;
  const blue = site.decal;
  q.box(latch, 3.738, 0.134, 0.991, 0.235, 0.084, blue);
  if (f.fine) q.sign(latch, 3.765, 0.197, 0.968, 0.193, "HAND WASH", null, porcelain);
  q.box(latch, 3.079, 0.154, 0.233, 0.244, 0.151, bright);
  q.box(latch, 3.157, 0.328, 0.097, 0.116, 0.369, brushed);
  q.box(latch, 3.036, 0.497, 0.112, 0.129, 0.119, bright);
  q.box(latch - 0.266, 3.179, 0.133, 0.125, 0.131, 0.142, brushed);
  if (f.fine) q.box(latch, 3.006, 0.504, 0.075, 0.04, 0.082, dark);
}
function service(f, { q, w }, site) {
  const m = w / 2,
    H = site.height;
  eave(q, 0, w, site);
  q.box(m, 0.107, 0.032, w - 0.074, H - 0.538, 0.062, site.skin);
  // The back of the utility bay is not well seen in the public views.
  // Keep the panel divisions plain, without another public entrance.
  q.box(m, 0.137, 0.078, w - 0.395, 0.151, 0.079, joint);
  q.box(m, site.shoulder, 0.064, w, 0.062, 0.099, site.edge);
  q.box(m, site.shoulder + 0.058, 0.079, w - 0.284, H - 0.546 - site.shoulder, 0.063, site.edge);
  for (const s of [-1, 1]) {
    q.box(m + s * (m - 0.074), 0.131, 0.076, 0.141, H - 0.507, 0.188, site.posts);
    q.box(m + s * (m - 0.202), 0.297, 0.071, 0.044, site.shoulder - 0.309, 0.085, joint);
  }
  q.box(m, 0.289, 0.077, 0.051, site.shoulder - 0.289, 0.073, joint);
  if (f.fine)
    for (const x of [m - 0.07, m + 0.07])
      q.box(x, 0.299, 0.11, 0.039, site.shoulder - 0.312, 0.032, site.posts);
}

function accessible(f, q, site) {
  const blue = site.decal,
    white = 0xf0f1ed;
  q.box(0, 4.498, 0.121, 0.638, 0.824, 0.071, blue);
  if (!f.fine) return;
  q.sign(0, 4.541, 0.179, 0.614, 0.114, site === harvard ? "RESTROOM" : "ALL USER RESTROOM", null, white);
  const line = (x, y, a, b, t = 0.022) => rail(q, x, y, a, b, 0.178, t, 0.018, white);
  // The Central plaque has a fixture next to the wheel. The earlier
  // Harvard view shows a pair of figures.
  if (site === central) {
    q.box(-0.138, 5.014, 0.171, 0.154, 0.148, 0.019, white);
    q.box(-0.138, 4.971, 0.171, 0.174, 0.027, 0.019, white);
    q.form(
      [
        [-0.219, 4.954],
        [-0.057, 4.954],
        [-0.104, 4.884],
        [-0.172, 4.884],
      ],
      0.181,
      white,
    );
    q.box(-0.138, 4.821, 0.171, 0.072, 0.071, 0.019, white);
  } else
    for (const x of [-0.216, -0.081]) {
      q.box(x, 5.143, 0.171, 0.057, 0.056, 0.019, white);
      q.box(x, 4.952, 0.173, 0.063, 0.17, 0.019, white);
      for (const side of [-1, 1]) {
        line(x + side * 0.017, 4.98, x + side * 0.024, 4.824, 0.027);
        line(x + side * 0.039, 5.101, x + side * 0.055, 4.97);
      }
    }
  q.box(0.086, 5.143, 0.171, 0.061, 0.062, 0.019, white);
  line(0.087, 5.117, 0.121, 4.977, 0.033);
  line(0.105, 4.977, 0.212, 4.977, 0.031);
  line(0.212, 4.977, 0.249, 4.889, 0.031);
  for (let k = 2; k < 11; k++) {
    const a = (k * Math.PI) / 6,
      b = a + Math.PI / 6;
    line(
      0.114 + 0.096 * Math.cos(a),
      4.928 + 0.096 * Math.sin(a),
      0.114 + 0.096 * Math.cos(b),
      4.928 + 0.096 * Math.sin(b),
    );
  }
}
function doorDetail(f, arc, site) {
  const side = site.door / 2;
  for (const a of [-side, side]) {
    const q = arc.at(a, 0.229);
    q.box(0, 0.146, 0.229, 0.07, site.top - 0.159, 0.073, dark);
    if (f.fine && a < 0)
      for (const y of [0.518, 3.047, 5.849]) {
        q.box(0.081, y, 0.268, 0.105, 0.238, 0.038, site.posts);
        q.box(0, y, 0.292, 0.071, 0.264, 0.073, brushed);
        q.box(0.087, y + 0.091, 0.292, 0.028, 0.034, 0.022, bright);
      }
  }
  // The hinge is on the left as one approaches the rounded end.
  const handle = arc.at(side - 0.345, 0.178);
  handle.box(0, 3.04, 0.178, 0.218, 0.204, 0.107, site.edge);
  handle.box(0, 3.059, 0.27, 0.164, 0.165, 0.167, bright);
  handle.box(-0.137, 3.114, 0.381, 0.374, 0.063, 0.089, porcelain);
  if (f.fine) handle.box(-0.3, 3.109, 0.334, 0.048, 0.067, 0.144, bright);
  if (f.dist < 170) {
    accessible(f, arc.at(side + 0.606), site);
    if (site === harvard) accessible(f, arc.at(-side - 0.59), site);
  }
  const silver = site === harvard ? 0x979da1 : 0x838a90;
  arc.strip(-1.037, 0.808, 2.126, 4.158, 0.205, graphite);
  arc.strip(-0.962, 0.73, 2.201, 4.008, 0.226, silver);
  if (f.dist > 114) return;
  // The black line drawing follows each door facet.
  function stroke(a, y, b, h, w = 0.037) {
    if (Math.abs(a - b) < 0.02) {
      arc.strip(a - w / 2, a + w / 2, Math.min(y, h), Math.abs(y - h), 0.25, graphite);
      return;
    }
    if (a > b) {
      [a, b] = [b, a];
      [y, h] = [h, y];
    }
    arc.strip(a, b, y - w / 2, w, 0.25, graphite, h - w / 2);
  }
  const outline = [
    [-0.813, 5.447],
    [0.094, 5.57],
    [0.559, 5.319],
    [0.423, 5.131],
    [-0.329, 5.093],
    [-0.813, 5.447],
    [-0.813, 4.629],
    [-0.326, 4.185],
    [0.434, 4.394],
    [0.423, 5.131],
  ];
  for (let i = 1; i < outline.length; i++) stroke(...outline[i - 1], ...outline[i]);
  stroke(-0.326, 4.194, -0.329, 5.093);
  stroke(0.246, 4.396, 0.246, 5.076, 0.049);
  for (let j = 0; j < 4; j++)
    stroke(-0.62 + j * 0.175, 5.417 + j * 0.023, -0.284 + j * 0.175, 5.183 + j * 0.011, 0.021);
  if (f.fine)
    for (let j = 0; j < 4; j++) {
      const y = 4.886 + j * 0.049;
      stroke(-0.812, y + 0.349, -0.324, y, 0.022);
      stroke(-0.324, y, 0.42, y + 0.043, 0.022);
    }
  arc.strip(-0.103, 0.141, 4.563, 0.251, 0.247, graphite);
  arc.strip(-0.813, -0.744, 4.597, 0.859, 0.237, graphite, 4.545);
  for (let j = 0; j < 3; j++) stroke(-0.326, 4.25 + j * 0.066, 0.216, 4.398 + j * 0.066, 0.023);
  stroke(-0.839, 4.619, -0.24, 4.034);
  stroke(-0.24, 4.034, 0.573, 4.267);
  if (f.fine) {
    // The light skyline runs across a dark header, above the sketch.
    arc.strip(-0.843, 0.594, 5.798, 0.236, 0.247, graphite);
    for (let j = 0; j < 10; j++) {
      const a = -0.843 + j * 0.1437;
      const h = [0.053, 0.108, 0.065, 0.091, 0.136, 0.186, 0.153, 0.124, 0.093, 0.051][j];
      arc.strip(a, a + 0.1437, 5.794, h, 0.256, silver);
    }
  }
  for (const [text, x, y, w] of [
    ["The", -0.534, 3.569, 0.667],
    ["Port", -0.504, 3.108, 0.747],
    ["land", 0.104, 3.108, 0.698],
    ["Loo", -0.545, 2.634, 0.627],
  ])
    arc.at(x, 0.259).sign(0, y, 0.259, w, 0.552, text, null, graphite);
  stroke(-0.861, 2.482, 0.48, 2.482, 0.024);
  stroke(-0.861, 2.396, 0.227, 2.396, 0.024);
}

function roof(f, p, site) {
  const y = site.height;
  for (const [x, z, w, d] of site.panels) {
    p.box(x, y - 0.021, z, w, 0.079, d, bright);
    p.box(x, y + 0.048, z, w - 0.128, 0.033, d - 0.13, sun);
    if (f.fine) {
      const across = w > d;
      for (let j = -2; j <= 2; j++)
        p.box(
          x + (across ? (j * w) / 6 : 0),
          y + 0.08,
          z + (across ? 0 : (j * d) / 6),
          across ? 0.022 : w - 0.159,
          0.014,
          across ? d - 0.169 : 0.022,
          0x52606a,
        );
      p.box(x, y + 0.079, z, across ? w - 0.152 : 0.027, 0.013, across ? 0.024 : d - 0.145, 0x707881);
    }
  }
  p.box(site.frontWidth / 2, y - 0.016, -5.841, site.frontWidth - 0.248, 0.102, 0.153, site.posts);
}
