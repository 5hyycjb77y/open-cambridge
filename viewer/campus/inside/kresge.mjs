// W16-109 · Main auditorium only. The local -Z axis points to the stage.
// The radial plan, room section and interpretation limits are in KRESGE.md.
import { builder } from "./lobbies.mjs";
import { span, outline, rectangle, complete, paintTile } from "./study-kit.mjs";
const { PI, sin, cos, abs, min, max, sqrt, atan2, hypot, exp } = Math;
const sides = [-1, 1],
  lectern = [-2.11, 4.741, 0.725, 0.572];
const amber = 0xd7a061,
  wood = 0x986031,
  brass = 0xc99154,
  walnut = 0x512b1b;
const iron = 0x242125,
  shadow = 0x151416,
  light = 0xffe9c0,
  steel = 0x8c939a;
const cloth = [0x2b767f, 0x306757, 0x437647, 0x2e6f87, 0x444463, 0x324b75, 0x438558];
const wallVeneer = [518, 8, 496, 493],
  floorBoards = [8, 527, 1008, 490];
const aisle = 1.22,
  seatWidth = 0.552,
  upper = 24.4,
  back = 30.63,
  edgeAngle = 0.685;
const apronRadius = 9.724,
  apronZ = -2.411,
  halfStage = 7.76,
  stairWidth = 1.32,
  rise = 0.886;
const stairOuter = halfStage + stairWidth;
const lip = (x) => apronZ + sqrt(max(0, apronRadius ** 2 - x * x));
const stairBottom = lip(halfStage),
  stairTop = 1.433;
const polar = (r, a) => [r * sin(a), r * cos(a)];
const clamp = (k, a = 0, b = 1) => max(a, min(b, k));
const lerp = (a, b, f) => a + (b - a) * f;
const pulse = (x) => exp(-x * x);

// A level cross aisle separates the two grades. The steps to the stage are
// smoothed for the walker while individual risers remain visible.
function rake(r) {
  return 0.127 * clamp(r - 10.1, 0, 13.29) + 0.343 * clamp(r - upper, 0, 5.19);
}
function grade(x, z) {
  const u = abs(x);
  if (u <= halfStage && z <= lip(u)) return rise;
  if (u > halfStage && u <= stairOuter && z <= stairBottom)
    return rise * clamp((stairBottom - z) / (stairBottom - stairTop));
  return rake(hypot(x, z));
}
const house = (x, z) => sqrt(max(0, 35.4 ** 2 - x * x - (z - 13.94) ** 2)) + 16.27 - 35.4;
const aisles = [-0.502, -0.172, 0.172, 0.502];

function sectors(r) {
  const limit = r < upper ? 1.05 - 0.0216 * (r - 10.36) : 0.745 - 0.0269 * (r - 24.86);
  const half = aisle / (2 * r);
  const angles = [-limit, ...aisles, limit];
  return span(5).map((i) => [angles[i] + (i ? half : 0), angles[i + 1] - (i === 4 ? 0 : half)]);
}
const arc = (r, a, A, n) => span(n + 1).map((i) => polar(r, lerp(a, A, i / n)));
export function kresgePlan() {
  const outer = [
    [-5.363, apronZ],
    [5.363, apronZ],
    [stairOuter, stairTop],
    [12.231, 2.48],
    [15.168, 7.373],
    [14.491, 9.884],
    [17.164, 15.68],
    ...arc(back, edgeAngle, -edgeAngle, 69),
    [-17.164, 15.68],
    [-14.491, 9.884],
    [-15.168, 7.373],
    [-12.231, 2.48],
    [-stairOuter, stairTop],
  ];
  const walls = [],
    seats = [],
    sections = [],
    stage = span(64).map((i) => {
      const x = halfStage * ((2 * i) / 63 - 1);
      return [x, lip(x)];
    });
  outline(walls, outer);
  outline(walls, rectangle(...lectern));
  for (let i = 1; i < stage.length; i++) walls.push([...stage[i - 1], ...stage[i]]);
  for (const s of sides)
    for (const x of [halfStage, stairOuter]) walls.push([s * x, stairTop, s * x, stairBottom]);
  // The five blocks continue across the cross aisle. Bound each block as
  // a single curved footprint, leaving four continuous radial aisles.
  for (const [r0, count, pitch] of [
    [10.36, 16, 0.84],
    [24.86, 6, 0.832],
  ]) {
    const end = r0 + (count - 1) * pitch;
    const rows = span(count).map((i) => r0 + i * pitch);
    for (let k = 0; k < 5; k++) {
      const boundary = [];
      for (const r of rows) {
        const [low, high] = sectors(r)[k];
        const n = Math.round(((high - low) * r) / seatWidth);
        for (let i = 0; i < n; i++) {
          const a = lerp(low, high, (i + 0.5) / n);
          seats.push([r, a, (r * (high - low)) / n]);
        }
        boundary.push(polar(r, low));
      }
      const [frontL, frontR] = sectors(r0)[k],
        [rearL, rearR] = sectors(end)[k];
      boundary.push(...arc(end + 0.342, rearL, rearR, 12));
      for (const r of [...rows].reverse()) boundary.push(polar(r, sectors(r)[k][1]));
      boundary.push(...arc(r0 - 0.336, frontR, frontL, 12));
      sections.push(boundary);
      outline(walls, boundary);
    }
  }
  const start = [...polar(29.942, -0.172), -PI / 2 + 0.172, -0.016];
  return { outer, stage, start, seats, sections, walls, grade, aisles };
}

function veneer({ ctx: c, random }) {
  if (!c) return;
  for (const tile of [wallVeneer, floorBoards])
    paintTile(c, tile, (w, h) => {
      c.fillStyle = "#8d5740";
      c.fillRect(-5, -5, w + 10, h + 10);
      const n = tile === wallVeneer ? 27 : 54;
      for (let i = 0; i < n; i++) {
        const x = (w * i) / n;
        for (let j = 0; j < 4; j++) {
          const y = (j * h) / 4,
            bright = 0.871 + 0.129 * random();
          c.fillStyle = "rgb(" + [255, 229, 190].map((t) => Math.round(t * bright)).join(",") + ")";
          c.fillRect(x, y, w / n - 0.71, h / 4);
          for (let k = 0; k < 27; k++) {
            c.fillStyle = random() < 0.66 ? "#61331223" : "#ffefcb52";
            c.fillRect(x + (w / n) * random(), y + h * 0.23 * random(), random() * 1.44, random() * h * 0.15);
          }
        }
      }
    });
}

function floor(b) {
  const { slab, quad } = b;
  slab(0, -0.043, 10, 48, 47, 0x3b332b);
  // The mesh and eye elevation use the same radial section.
  const angles = span(169).map((i) => -1.57 + (i * 3.14) / 168);
  const radii = [
    0,
    4,
    7.4,
    9.1,
    9.72,
    10.1,
    ...span(17).map((j) => 10.36 + 0.774 * j),
    23.39,
    24.4,
    ...span(7).map((j) => 24.86 + 0.72 * j),
    29.59,
    30.02,
    31.87,
  ];
  function vertex(r, a) {
    const [x, z] = polar(r, a);
    const isAisle = aisles.some((q) => abs(q - a) * r < 0.642);
    const underSeat = ((r > 9.934 && r < 23.338) || (r > 24.5 && r < 29.44)) && !isAisle;
    const lipShade = 0.53 * pulse((z - lip(x)) / 0.683) * clamp(halfStage + 1 - abs(x));
    const k =
      (0.821 - (0.282 * r) / back + 0.348 * pulse((r - 8.66) * 0.617)) *
      (underSeat ? 0.29 : 1) *
      (0.958 - 0.32 * abs(a)) *
      (1 - lipShade);
    return [x, rake(r), z, k];
  }
  for (let j = 1; j < radii.length; j++) {
    const r = radii[j - 1],
      R = radii[j];
    for (let i = 1; i < angles.length; i++) {
      const a = angles[i - 1],
        A = angles[i];
      quad(vertex(r, a), vertex(r, A), vertex(R, A), vertex(R, a), r < upper ? 0xc6bfb2 : 0x605952);
    }
  }
}

function stage(b, p) {
  const { box, frame, quad } = b;
  // Highlight follows the curved apron. A shallow panelled edge closes it.
  for (let i = 1; i < p.stage.length; i++) {
    const [x, z] = p.stage[i - 1],
      [u, v] = p.stage[i];
    const top = (a, y) => [a, rise, y, 0.98 + 0.166 * pulse((a + 2) * 0.31) - 0.183 * abs(a / halfStage)];
    const rear = (a) => max(apronZ, apronZ + ((abs(a) - 5.363) * (stairTop - apronZ)) / (stairOuter - 5.363));
    // Narrow maple planks, brighter at the front of the playing area.
    const V = (a, edge, j) => {
      const target = top(a, lerp(edge, rear(a), j / 30));
      target[3] *=
        (1 - 0.378 * pulse((j - 30) / 3.75)) *
        (1 - 0.651 * pulse((a - lectern[0]) / 0.642) * pulse((target[2] - lectern[1]) / 0.518));
      return target;
    };
    for (let j = 0; j < 30; j++)
      quad(V(x, z, j), V(u, v, j), V(u, v, j + 1), V(x, z, j + 1), 0xffd79e, 1, [
        8 + (i - 1) * 16,
        527 + (29 - j) * 16.33,
        16,
        16.33,
      ]);
    quad(
      [x, 0, z, 0.461],
      [u, 0, v, 0.461],
      [u, rise, v, 1.136],
      [x, rise, z, 1.136],
      i % 2 ? wood : 0xa9703d,
    );
    quad(
      [x, rise - 0.056, z + 0.006],
      [u, rise - 0.056, v + 0.006],
      [u, rise, v + 0.006],
      [x, rise, z + 0.006],
      amber,
      1.19,
    );
  }
  for (const s of sides) {
    const x = s * halfStage,
      u = s * stairOuter;
    const y0 = apronZ + ((halfStage - 5.363) * (stairTop - apronZ)) / (stairOuter - 5.363);
    quad([x, rise, stairTop], [u, rise, stairTop], [x, rise, y0], [x, rise, y0], 0xd49b63, 0.827);
    quad([x, 0, stairTop], [x, 0, stairBottom], [x, rise, stairBottom], [x, rise, stairTop], wood, 0.897);
    const depth = (stairBottom - stairTop) / 6;
    for (let j = 0; j < 6; j++) {
      const z = stairBottom - (j + 0.5) * depth;
      box((x + u) / 2, 0, z, stairWidth, ((j + 1) * rise) / 6, depth, 0xb8b0a0);
      box((x + u) / 2, ((j + 1) * rise) / 6 - 0.017, z + depth * 0.5, stairWidth, 0.018, 0.024, brass);
    }
    for (const z of [stairTop, stairBottom]) box(u, grade(u, z), z, 0.046, 0.938, 0.045, iron);
    frame(u, 0, -PI / 2, 1, () => b.beam(stairTop, 0.933 + rise, stairBottom, 0.933, 0, 0.056, iron));
  }
}

function podium(b) {
  const [x, z, w, d] = lectern;
  b.frame(x, z, 0, 1, () => {
    const { box, beam } = b;
    box(0, rise, 0, w, 0.055, d, walnut);
    box(0, rise + 0.055, 0, w - 0.051, 0.987, d - 0.035, wood, 0.84);
    for (let i = -3; i <= 3; i++)
      box(i * 0.091, rise + 0.068, 0.269, 0.063, 0.948, 0.026, amber, i % 2 ? 0.84 : 1.09);
    box(0, rise + 1.021, 0, w + 0.049, 0.063, d + 0.051, amber);
    box(0, rise + 1.084, 0.298, w, 0.038, 0.016, walnut);
    box(0.246, rise + 1.088, 0.145, 0.04, 0.165, 0.04, iron);
    beam(0.246, rise + 1.251, 0.095, rise + 1.368, 0.145, 0.022, iron);
    box(0.103, rise + 1.342, 0.145, 0.071, 0.042, 0.043, iron);
  });
}

function seat(b, r, a, w, i) {
  const { frame, quad, box, slab, panel } = b;
  const y = rake(r),
    [x, z] = polar(r, a),
    color = cloth[(37 * i + Math.floor(31 * cos(i * 1.775) + 31)) % cloth.length];
  const size = w * 0.445;
  // The folded seat, upholstered front, colored back and wood armrest
  // share the same local floor level as their corresponding row.
  frame(x, z, a, 1.136 - (0.47 * r) / back, () => {
    for (let j = 0; j < 3; j++) {
      const u = size * ((2 * j) / 3 - 1),
        v = size * ((2 * (j + 1)) / 3 - 1);
      const back = (x, t) => [
        x,
        y + 0.13 + 0.79 * t - 0.029 * (x / size) ** 2,
        0.135 + 0.142 * t - 0.06 * (x / size) ** 2,
        (0.379 + 0.803 * t) * (1 - (0.176 * x) / size),
      ];
      const front = (x, t) => [
        x,
        y + 0.274 + 0.591 * t - 0.024 * (x / size) ** 2,
        0.056 + 0.129 * t - 0.05 * (x / size) ** 2,
        (0.446 + 0.621 * t) * (1 - (0.181 * x) / size),
      ];
      quad(back(u, 0), back(v, 0), back(v, 0.981), back(u, 0.981), color);
      quad(back(u, 0.981), back(v, 0.981), back(v, 1), back(u, 1), color, 1.354);
      quad(front(u, 0), front(v, 0), front(v, 1), front(u, 1), 0x393436, 0.883);
      quad(back(u, 1), back(v, 1), front(v, 1), front(u, 1), color, 1.181);
    }
    for (const s of sides) {
      const u = size * s;
      quad(
        [u, y + 0.131, 0.075],
        [u, y + 0.29, 0.006],
        [u, y + 0.841, 0.135],
        [u, y + 0.891, 0.217],
        color,
        0.87,
      );
      const q = w * 0.472 * s;
      quad(
        [q, y - 0.068, -0.172],
        [q, y - 0.068, 0.14],
        [q, y + 0.539, 0.148],
        [q, y + 0.539, -0.224],
        0x996744,
        0.839,
      );
      panel(q, y - 0.038, -0.221, 0.039, 0.575, wood, 0.837);
      panel(q, y - 0.032, 0.151, 0.043, 0.56, wood, 0.664);
      slab(q, y + 0.548, -0.036, 0.062, 0.421, iron, 1.293);
      panel(q, y + 0.503, 0.178, 0.064, 0.046, iron);
      panel(q, y + 0.509, -0.247, 0.067, 0.046, iron);
    }
    box(0, y + 0.31, -0.143, w * 0.871, 0.121, 0.348, 0x3f3839);
    panel(0, y + 0.122, 0.114, 0.274, 0.111, 0x2b2422, 0.7);
  });
}

function rail(b, x, y, z, u, Y, v, depth, hex) {
  // A thin square-ended rail along an arbitrary incline.
  const l = hypot(u - x, v - z),
    a = (-(v - z) * depth) / (l * 2),
    c = ((u - x) * depth) / (l * 2);
  b.quad([x - a, y, z - c], [u - a, Y, v - c], [u + a, Y, v + c], [x + a, y, z + c], hex, 1.289);
  for (const s of sides)
    b.quad(
      [x + s * a, y - depth, z + s * c],
      [u + s * a, Y - depth, v + s * c],
      [u + s * a, Y, v + s * c],
      [x + s * a, y, z + s * c],
      hex,
      s > 0 ? 0.787 : 0.997,
    );
}
function upperRails(b) {
  const { box, quad } = b;
  const r = 24.517,
    y = rake(upper);
  for (const [a, A] of sectors(24.86)) {
    const n = Math.ceil(((A - a) * r) / 0.093);
    for (let j = 0; j < n; j++) {
      const [x, z] = polar(r, lerp(a, A, j / n)),
        [u, v] = polar(r, lerp(a, A, (j + 1) / n));
      quad(
        [x, y - 0.018, z, 0.541],
        [u, y - 0.018, v, 0.541],
        [u, y + 0.602, v],
        [x, y + 0.602, z],
        j % 2 ? wood : walnut,
      );
      rail(b, x, y + 0.653, z, u, y + 0.653, v, 0.069, amber);
    }
  }
  for (const a of aisles)
    for (const side of sides) {
      const path = (k) => polar(24.545 + k * 4.829, a + (side * 0.572) / (24.545 + k * 4.829));
      const [x, z] = path(0),
        [u, v] = path(1);
      // Small lights inset into each side of the rising aisle.
      for (let i = 0; i < 6; i++) {
        const [l, q] = path((i + 0.42) / 6);
        const k = rake(hypot(l, q));
        b.frame(l, q, a, 1, () => {
          b.box(0, k + 0.021, 0, 0.079, 0.137, 0.133, iron);
          b.box(0, k + 0.061, 0.006, 0.08, 0.039, 0.137, light, 1.043);
        });
      }
      rail(b, x, rake(24.545) + 0.863, z, u, rake(29.374) + 0.863, v, 0.058, amber);
      for (let j = 0; j <= 4; j++) {
        const [q, t] = path(j / 4);
        box(q, rake(hypot(q, t)), t, 0.041, 0.861, 0.043, iron);
      }
    }
}

function paneling(b, p) {
  const { quad } = b;
  const brightness = (x, y, z) =>
    0.511 +
    0.69 * pulse(x / 7) * pulse((y - 2.71) / 4) -
    0.21 * clamp(z / back, 0, 1) +
    0.169 * pulse((y - 7.443) / 2.9) +
    0.188 * pulse((y - 1.37) / 1.66) * cos(x * 0.38) -
    0.229 * pulse((house(x, z) - y) / 1.76) -
    0.186 * pulse((y - rake(hypot(x, z))) / 0.733) -
    0.163 * pulse((z - 6.6) / 3.57) * pulse((y - 3.14) / 1.611);
  for (let i = 0; i < p.outer.length; i++) {
    const [x, z] = p.outer[i],
      [u, v] = p.outer[(i + 1) % p.outer.length];
    const n = Math.ceil(hypot(u - x, v - z) / 2.795);
    const point = (j, k) => {
      const a = lerp(x, u, j / n),
        t = lerp(z, v, j / n),
        y = ((house(a, t) + 0.11) * k) / 5 - 0.067;
      return [a, y, t, brightness(a, y, t)];
    };
    for (let j = 0; j < n; j++)
      for (let k = 0; k < 5; k++) {
        const tile = [wallVeneer[0], wallVeneer[1] + k * 93, abs(z) > 21 ? 149 : 476, 91];
        quad(point(j, k), point(j + 1, k), point(j + 1, k + 1), point(j, k + 1), 0xedb374, 1, tile);
      }
  }
}

function gates(b) {
  const { frame, box, panel } = b;
  function gate(width) {
    box(0, 0, 0.009, width + 0.113, 2.452, 0.083, walnut);
    for (const s of sides) {
      const x = (s * width) / 4;
      panel(x, 0.04, 0.062, width / 2 - 0.033, 2.278, 0x864b31, 0.682, wallVeneer, 0.643);
      box(x, 0.957, 0.091, width / 2 - 0.154, 0.056, 0.066, steel);
      box(s * 0.075, 0.938, 0.121, 0.023, 0.197, 0.04, brass);
    }
    box(0, 2.478, 0.081, 0.488, 0.211, 0.082, iron);
    panel(0, 2.51, 0.127, 0.393, 0.146, 0xee664c);
  }
  for (const s of sides) {
    frame(s * 13.623, 5.088, -s * 1.032, 1, () => gate(1.564));
    frame(s * 17.426, 16.793, -s * 1.292, 1, () => {
      const y = rake(24.2);
      box(0, y, 0.053, 1.956, 2.469, 0.132, walnut, 0.831);
      for (const t of sides) {
        panel(t * 0.46, y + 0.076, 0.125, 0.867, 2.329, 0xa36b4b, 0.74, wallVeneer, 0.642);
        box(t * 0.46, y + 0.94, 0.162, 0.793, 0.054, 0.058, steel);
      }
      box(0, y + 2.498, 0.09, 0.419, 0.173, 0.093, 0xc85139);
    });
  }
  for (const a of [-0.548, -0.181, 0.181, 0.548]) {
    const [x, z] = polar(back - 0.047, a),
      y = rake(back);
    frame(x, z, PI + a, 1, () => {
      box(0, y, 0.028, 1.516, 2.293, 0.107, walnut);
      panel(0, y + 0.021, 0.087, 1.371, 2.179, 0x854a33, 0.691, wallVeneer, 0.747);
      box(0, y + 0.866, 0.136, 1.133, 0.061, 0.063, steel);
      box(0, y + 2.374, 0.082, 0.423, 0.178, 0.08, 0xcd5d42);
    });
  }
  // The centered projection booth looks down through small sloping ports.
  frame(0, back - 1.01, PI, 1, () => {
    box(0, 7.185, 0, 7.87, 4.933, 1.976, 0x877361, 0.819);
    box(0, 7.094, 0.331, 8.071, 0.089, 1.873, 0x534438);
    for (let j = -2; j <= 2; j++) {
      box(j * 1.427, 7.713, 1.007, 1.162, 0.713, 0.096, shadow);
      panel(j * 1.427, 7.775, 1.061, 1.017, 0.556, 0x1a181d);
      box(j * 1.427, 7.765, 1.094, 1.181, 0.044, 0.114, iron);
    }
  });
}

function organ(b) {
  const { box, panel, shaft, frame } = b;
  // On house right the pipes occupy a recess above the side entrance.
  // The opposite cove carries a slatted screen.
  for (const s of sides)
    frame(s * 11.673, 6.248, -s * 1.007, 1, () => {
      box(0, 3.097, -0.162, 7.557, 0.294, 1.256, wood, 0.673);
      box(0, 3.271, 0.482, 7.671, 0.188, 0.163, brass);
      box(0, 3.414, -0.621, 7.699, 4.242, 0.23, walnut, 0.68);
      for (const t of sides) {
        box(t * 3.731, 3.362, -0.103, 0.232, 4.339, 1.254, wood, 0.831);
        box(t * 3.647, 3.367, 0.522, 0.121, 4.392, 0.136, amber);
      }
      box(0, 7.572, -0.052, 7.892, 0.262, 1.387, wood, 0.861);
      for (let i = -30; i <= 30; i++)
        box(0.116 * i, 3.577, s > 0 ? -0.444 : -0.181, 0.071, 3.99, 0.104, amber, s > 0 ? 0.59 : 0.252);
      if (s < 0) {
        box(0, 3.714, -0.313, 7.132, 3.842, 0.024, 0x453327, 0.653);
        // The left gallery has a low rail and three short music stands.
        for (const a of [-1.86, 0, 1.86]) {
          box(a, 3.382, 0.124, 0.065, 1.177, 0.055, iron);
          box(a, 4.524, 0.108, 0.683, 0.398, 0.042, 0x352f31);
          box(a, 4.515, 0.173, 0.716, 0.039, 0.184, brass, 0.716);
        }
        for (let j = -3; j <= 3; j++) box(j * 0.978, 3.41, 0.231, 0.073, 1.042, 0.071, iron);
        box(0, 4.412, 0.263, 7.164, 0.097, 0.131, amber);
        panel(0, 3.43, 0.236, 7.12, 0.489, 0x46322a);
        return;
      }
      function rank(x, y, z, n, width, height, slope, size) {
        box(x, y - 0.166, z, width, 0.173, 0.478, 0x6e4230);
        for (let j = 0; j < n; j++) {
          const u = x + width * ((j + 0.5) / n - 0.5),
            H = height + slope * (j / (n - 1) - 0.5);
          const r = size * 0.5;
          shaft(
            u,
            y,
            z,
            [
              [0, r * 0.31, 0.721],
              [0.166, r * 0.95, 0.989],
              [0.226, r, 1.293],
              [H - 0.033, r, 0.84],
              [H, r * 0.869, 1.113],
            ],
            metalColor(j),
            8,
          );
          panel(u, y + 0.24, z + r + 0.005, r * 1.324, 0.076, shadow);
        }
      }
      function metalColor(i) {
        return i % 3 === 1 ? 0xd6b491 : 0xc9c4b6;
      }
      rank(1.167, 3.604, -0.119, 20, 4.095, 2.531, 2.475, 0.173);
      rank(1.733, 3.714, 0.215, 27, 3.266, 1.134, 1.339, 0.098);
      rank(-1.61, 3.668, 0.075, 21, 3.571, 1.321, -1.887, 0.131);
      box(-1.661, 4.278, 0.301, 2.002, 0.199, 0.492, wood);
      rank(-2.112, 4.476, 0.392, 9, 0.952, 1.617, -1.851, 0.079);
      rank(-1.125, 4.476, 0.392, 9, 0.949, 1.119, 0.899, 0.079);
    });
  // Hanging lighting bars face the stage from either side.
  for (const s of sides)
    frame(14.04 * s, 10.342, -s * 1.102, 1, () => {
      box(0, 4.693, 0, 0.078, 4.461, 0.07, iron);
      for (let j = 0; j < 7; j++) {
        const y = 4.801 + 0.615 * j;
        box(0, y, 0.037, 0.541, 0.047, 0.061, iron);
        for (const q of sides) {
          box(q * 0.201, y, 0.129, 0.189, 0.228, 0.349, 0x343236);
          panel(q * 0.199, y + 0.057, 0.309, 0.121, 0.109, 0xe5b47a, 0.487);
        }
      }
    });
}

function ceiling(b) {
  const { quad } = b;
  // The light over the shell is strongest near the cloud array.
  const point = (i, j) => {
    const x = i * 0.656,
      z = j * 0.687;
    const k = 0.443 + 0.243 * pulse(x / 10) * pulse((z - 6) / 13) - 0.131 * pulse((z - 14) / 5);
    return [x, house(x, z), z, k];
  };
  for (let i = -31; i < 31; i++)
    for (let j = -4; j < 46; j++)
      quad(point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1), 0x594b42);
  for (let i = -6; i <= 6; i++)
    for (let j = -3; j <= 42; j++) {
      const z = j * 0.707,
        t = z + 0.707,
        x = i * (1.869 + 0.069 * z),
        u = i * (1.869 + 0.069 * t);
      rail(b, x, house(x, z) - 0.022, z, u, house(u, t) - 0.022, t, 0.035, 0x403630);
    }
}

function clouds(b) {
  const { quad, box } = b;
  // The reflector centers bow gently. Local coordinates travel
  // around the fan (u) and outward along the radius (v).
  function bank(z0, r, y, extent, count, depth, rise, n, shade) {
    const gap = 0.064;
    for (let i = 0; i < count; i++) {
      const angle = extent * (((i + 0.5) / count) * 2 - 1),
        w = extent / count - gap / r;
      for (let j = 0; j < n; j++) {
        const distance = r + j * depth;
        const point = (u, v, t = 0) => {
          const a = angle + u * w,
            d = distance + gap + v * (depth - gap * 2);
          return [
            sin(a) * d,
            y + (j + v) * rise + 0.19 * u * u + 0.087 * v * v + t,
            z0 + cos(a) * d,
            1 - 0.127 * u * u + 0.098 * v,
          ];
        };
        for (let k = 0; k < 6; k++) {
          const u = k / 3 - 1,
            U = u + 1 / 3;
          quad(point(u, 0), point(U, 0), point(U, 1), point(u, 1), light, shade);
          for (const v of [0, 1])
            quad(point(u, v), point(U, v), point(U, v, 0.113), point(u, v, 0.113), 0x665142, 0.731);
        }
        for (const u of [-1, 1])
          quad(point(u, 0), point(u, 1), point(u, 1, 0.113), point(u, 0, 0.113), 0xc4b599, 0.89);
        const [x, Y, z] = point(0, 0.278);
        box(x, Y - 0.061, z, 0.227, 0.048, 0.227, 0x927257);
        b.slab(x, Y - 0.067, z, 0.184, 0.184, 0xfff9e3, 1.713);
        const [a, H, t] = point(0.5, 0.65);
        box(a, H + 0.061, t, 0.018, max(0.07, house(a, t) - H), 0.018, iron, 0.881);
      }
    }
  }
  bank(-5.37, 5.619, 6.881, 0.797, 7, 2.158, 0.496, 2, 0.951);
  bank(-5.37, 10.092, 7.996, 0.784, 7, 1.878, 0.598, 2, 0.994);
  bank(-1.53, 16.957, 9.981, 0.686, 15, 1.913, 0.487, 2, 0.884);
  bank(-1.53, 20.911, 11.108, 0.443, 9, 1.918, 0.29, 2, 0.912);
  bank(-1.53, 25.073, 11.758, 0.218, 5, 1.59, 0.051, 2, 0.869);
}

export function makeKresge(T) {
  const b = builder(T, "W16 · Kresge Auditorium · Main hall"),
    p = kresgePlan();
  veneer(b);
  floor(b);
  stage(b, p);
  podium(b);
  paneling(b, p);
  gates(b);
  organ(b);
  ceiling(b);
  clouds(b);
  p.seats.forEach(([r, a, w], i) => seat(b, r, a, w, i));
  upperRails(b);
  const group = complete(b, p);
  group.userData.grade = grade;
  return group;
}
