// 17 Tremont Street, on the eastern edge of the Prospect courtyard.
// The 2010 surface closes the porch and both parking bays to the ground.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground, ink } from "./neighborhood-east-joinery.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { rail } from "./district-stonework.mjs";
import { light, letters } from "./shopfronts/joinery.mjs";
import { arcade } from "./shopfronts/arcade.mjs";

const blue = 0x9fbccd,
  white = 0xe8e5da,
  ivory = 0xd4d4cc,
  wood = 0x995031;
const shadow = 0x443d39,
  floor = 0x827d76,
  roof = 0x8e928e,
  zinc = 0x797d80;
const width = 43.468,
  eave = 22.739,
  ridge = 33.307,
  crest = 16.067;
const left = 3.131,
  right = 40.281,
  west = 33.314,
  east = 34.05;
const tail = 68.153,
  gable = 19.958,
  peak = 22.062;
const leftEdge = 28.299,
  rightEdge = 28.808,
  parapet = 32.982;

export const tremont = {
  5536: site("462-23", "17 Tremont Street", "wood", blue, 3, 117.927, "residential", {
    sourceParcels: "[[7439,100]]",
    sourceDate: "2010-04-14",
    sourcePeak: 33.302,
    sourceHeight: 34.3,
    frontWidth: width,
    address: "17 Tremont Street",
    requiresTerrain: true,
    keepAutomatic: true,
    displayShape: openPorch,
    brickAxis: [0.46835, 0.88354],
    roof,
    crown: [28.16, 0x47474d, "wood", true],
    streetView: [3434, -2981, 3404, -2961, 9.3],
    exteriorSource: {
      label: "17 Tremont Street, Unit 2 · 2017 listing photograph",
      url: "https://www.redfin.com/MA/Cambridge/17-Tremont-St-02139/unit-2/home/17318917",
    },
    exteriorNote:
      "A 2017 photograph shows the round posts, two wood doors and split stair. City views show a second gable above two open parking bays on the court. The laser survey and aerials guide the roof planes and four skylights. The interior depth of the bays, screened windows, colors and garden are estimates.",
  }),
};

// Keep the cross roof and the short, steep cap over the court.
// The long roof meets the two valleys several feet below the ridge.
// Reuse the City's triangle joins. Replace only the projecting porch
// with a continuous wall behind free-standing columns and steps.
function openPorch(shape, { base }) {
  if (base !== 14.908319473266602 || signature(shape) !== 3974693522) return shape;
  const a = shape.vertices,
    x = a[15],
    y = a[16],
    dx = a[30] - x,
    dy = a[31] - y;
  const u = dx / Math.hypot(dx, dy),
    v = dy / Math.hypot(dx, dy);
  const vertices = Array.from(a.slice(0, 99));
  function set(i, s, t, h) {
    vertices[3 * i] = x + u * s - v * t;
    vertices[3 * i + 1] = y + v * s + u * t;
    vertices[3 * i + 2] = base + h;
  }
  const rear = (y) => ridge - 0.664 * (y - crest);
  const cut = (h) => crest + (ridge - h) / 0.664;
  const seam = 66.42;
  set(8, 0, 0, eave);
  set(9, width, 0, eave);
  set(31, 0, crest, ridge);
  set(15, width, crest, ridge);
  set(32, peak, crest, ridge);
  set(14, width, east, rear(east));
  set(17, right, east, rear(east));
  set(27, left, west, rear(west));
  set(30, 0, west, rear(west));
  set(18, right, cut(rightEdge), rightEdge);
  set(26, left, cut(leftEdge), leftEdge);
  set(0, peak, seam, parapet);
  set(24, peak, tail, parapet);
  set(1, right, seam, rightEdge);
  set(3, left, seam, leftEdge);
  for (const [s, i, j, k, l, m] of [
    [left, 4, 23, 22, 25, 28],
    [right, 2, 21, 20, 19, 16],
  ]) {
    set(i, s, seam, gable);
    set(j, s, tail, gable);
    set(k, s, tail, 0.024);
    set(l, s, seam, 0.024);
    set(m, s, s === left ? west : east, 0.024);
  }
  const index = [];
  for (let i = 0; i < shape.index.length; i += 3) {
    // At the back, the lower gable lands midway up the last
    // vertical edge on each side. Split those two triangles so the
    // edge endpoints agree even at the corner of the recess.
    if (i === 14 * 3) {
      index.push(1, 17, 2, 2, 17, 19);
      continue;
    }
    if (i === 25 * 3) {
      index.push(27, 3, 4, 27, 4, 25);
      continue;
    }
    const tri = shape.index.slice(i, i + 3);
    if (!tri.some((j) => j >= 32 && j <= 35)) index.push(...tri.map((j) => (j === 36 ? 32 : j)));
  }
  index.push(6, 12, 11, 11, 7, 6);
  return { ...shape, vertices, index };
}

// The 2017 picture shows dark sashes inside two bands of white casing.
// Keep one pane behind the meeting rail and the bars on the upper sash.
function casing(f, p, x, y, w, h) {
  for (const dir of [-1, 1]) {
    p.box(x + dir * (w / 2 + 0.158), y - 0.076, 0.134, 0.327, h + 0.233, 0.28, white);
    if (f.fine) p.box(x + dir * (w / 2 + 0.317), y - 0.085, 0.21, 0.085, h + 0.37, 0.15, ivory);
  }
  p.box(x, y + h + 0.056, 0.141, w + 0.722, 0.265, 0.314, white);
  if (f.fine) p.box(x, y + h + 0.294, 0.19, w + 0.839, 0.099, 0.422, ivory);
}
function sash(f, p, x, y, w = 2.778, h = 6.01) {
  light(f, p, x, y, w, h, { rows: 2, frame: ink, bar: 0.129, z: 0.161, kind: 0 });
  casing(f, p, x, y, w, h);
  p.box(x, y - 0.227, 0.174, w + 0.824, 0.198, 0.54, white);
  if (!f.fine) return;
  for (const dir of [-1, 1]) p.box(x + (dir * w) / 6, y + h / 2, 0.184, 0.05, h / 2, 0.079, ink);
  p.box(x, y + h * 0.75, 0.179, w, 0.06, 0.084, ink);
  p.box(x, y - 0.388, 0.084, w + 0.437, 0.186, 0.206, ivory);
}
function door(f, p, x, hand) {
  const h = 2.88;
  casing(f, p, x, h, 3.257, 6.99);
  p.box(x, h, 0.064, 3.111, 6.824, 0.154, wood);
  p.box(x, h + 0.022, 0.249, 3.508, 0.129, 0.521, floor);
  light(f, p, x, h + 3.245, 2.373, 3.192, { kind: 3, frame: wood, cols: 3, rows: 3, bar: 0.081, z: 0.193 });
  if (!f.fine) return;
  for (const side of [-1, 1]) {
    p.box(x + side * 0.632, h + 0.339, 0.161, 1.039, 2.582, 0.084, shadow);
    p.box(x + side * 0.632, h + 0.441, 0.204, 0.912, 2.375, 0.073, 0x9c5d3e);
  }
  p.box(x + hand * 1.311, h + 2.665, 0.186, 0.191, 0.74, 0.167, ink);
  p.box(x + hand * 1.311, h + 2.926, 0.284, 0.164, 0.133, 0.194, 0xcd9a59);
  // Short hooks over the two baskets, leaving a clear view of the sill.
  p.column(x, 10.154, 1.21, 0.031, 2.597, ink);
  p.column(x, 9.265, 1.21, 0.912, 0.406, 0x674438);
  p.column(x, 9.516, 1.21, 1.197, 0.156, 0x78584a);
  for (const side of [-1, 1]) rail(p, x + 0.524 * side, 9.604, x, 10.257, 1.21, 0.029, 0.031, ink);
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6;
    const leaf = pivot(p, x, 1.21, angle);
    const s = (i * 7 + (hand > 0 ? 3 : 0)) % 5;
    const h = 9.179 + s * 0.11;
    leaf.form(
      [
        [-0.148, 9.68, 0.537],
        [0.005, h - 0.225, 0.686],
        [0.211, 9.713, 0.499],
        [0.043, 9.947, 0.279],
      ],
      0,
      [0x66833c, 0x394d2d, 0x829148, 0x6e894a, 0x466339][s],
    );
    leaf.form(
      [
        [-0.293, 9.753, 0.401],
        [-0.091, h - 0.024, 0.732],
        [0.196, 9.588, 0.582],
        [0.165, 9.817, 0.43],
      ],
      0,
      i % 2 ? 0x54773b : 0x395524,
    );
    if (f.dist < 87) {
      const y = h + 0.151;
      leaf.form(
        [
          [-0.144, y, 0.669],
          [-0.094, y + 0.118, 0.615],
          [0.045, y + 0.128, 0.619],
          [0.116, y + 0.023, 0.677],
          [0.07, y - 0.111, 0.702],
          [-0.09, y - 0.081, 0.698],
        ],
        0,
        [0xc75957, 0xffd8aa, 0x9d465c, 0xf59972, 0xa22b48][s],
      );
    }
  }
}

function rails(f, p, x, y, a, b) {
  rail(p, x, a, y, b, 0, 0.16, 0.2, white);
  if (!f.fine) return;
  rail(p, x, a - 2.684, y, b - 2.684, 0, 0.121, 0.179, ivory);
  const n = Math.ceil((y - x) / 0.416);
  for (let i = 1; i < n; i++)
    p.box(x + ((y - x) * i) / n, a + ((b - a) * i) / n - 2.701, 0, 0.104, 2.694, 0.098, white);
}
function porch(f, p) {
  const level = 2.868,
    l = 17.033,
    r = 28.605,
    mid = 23.103;
  const front = 6.701,
    toe = 10.126,
    center = (l + r) / 2,
    span = r - l + 0.483;
  const base = ground(f, center, toe + 0.158);
  const steps = (level - base) / 5,
    run = (toe - front) / 4;
  p.box(center, level - steps - 0.09, front / 2 - 0.012, span + 0.36, steps + 0.114, front + 0.064, ivory);
  p.box(center, level - 0.091, front / 2, span + 0.5, 0.12, front + 0.075, floor);
  // White lattice below the porch returns, behind the end newels.
  for (const x of [l - 0.242, r + 0.242]) {
    p.box(x, 0.054, front / 2, 0.112, level - 0.528, front, shadow);
    if (!f.fine) continue;
    const s = x + (x > mid ? 0.072 : -0.072);
    for (let i = 0; i < 21; i++) p.box(s, 0.27, ((i + 0.5) * front) / 21, 0.08, 2.204, 0.119, ivory);
    for (let i = 0; i < 8; i++) p.box(s, 0.326 + i * 0.293, front / 2, 0.12, 0.121, front, white);
  }
  for (let i = 0; i < 4; i++) {
    const d = front + run * (i + 0.5),
      h = level - (i + 1) * steps;
    p.box(center, base - 0.346, d, span, h - base + 0.303, run + 0.041, white);
    p.box(center, h - 0.088, d + 0.039, span + 0.134, 0.104, run + 0.102, floor);
  }
  for (const [x, i] of [
    [l, -1],
    [mid, 0],
    [r, 1],
  ]) {
    const along = pivot(p, x, 0, -Math.PI / 2);
    const foot = toe - 0.096;
    p.box(x, base - 0.154, foot, 0.437, 3.381, 0.439, white);
    p.box(x, base + 3.194, foot, 0.547, 0.117, 0.536, ivory);
    rails(f, along, i === 0 ? front - 0.395 : 5.948, foot, level + 3.021, base + 3.003);
    if (i === 0) {
      p.box(x, level, front - 0.395, 0.367, 3.306, 0.37, white);
      p.box(x, level + 3.303, front - 0.395, 0.493, 0.116, 0.48, ivory);
    } else {
      rails(f, along, 0.193, 6.105, level + 3.055, level + 3.055);
      // Full round shafts, square plinths and two steps to each capital.
      p.column(x, level, 5.803, 0.591, 9.924, white);
      p.box(x, level, 5.803, 0.811, 0.204, 0.811, ivory);
      p.column(x, level + 0.192, 5.803, 0.734, 0.125, white);
      p.column(x, 12.301, 5.803, 0.741, 0.194, white);
      p.box(x, 12.481, 5.803, 0.986, 0.249, 0.986, ivory);
    }
  }
  p.box(22.48, 12.703, 3.431, 16.358, 0.959, 6.884, white);
  p.box(22.48, 13.616, 3.436, 16.613, 0.262, 7.1, ivory);
  p.box(22.48, 13.865, 3.44, 16.662, 0.156, 7.179, zinc);
  p.column(mid, 12.061, 3.68, 0.724, 0.66, shadow);
  p.column(mid, 11.526, 3.68, 0.596, 0.59, 0xffdb98);
  door(f, p, 20.619, 1);
  door(f, p, 25.749, -1);
  letters(f, p, 23.16, 8.266, 0.216, 1.088, 0.534, "17", ink);
  p.apron(
    [
      [16.377, 10.123],
      [29.337, 10.123],
      [29.379, 14.128],
      [16.313, 14.332],
    ],
    0xbf8666,
    false,
    "brick",
  );
}

// Project the four roof lights onto the street pitch. The long axis
// follows the incline, including the dark glass inset inside each curb.
function roofLights(f, p) {
  const slope = (ridge - eave) / crest;
  for (const x of [7.013, 13.843, 30.165, 37.06]) {
    const q = pivot(p, x, 0, Math.PI / 2);
    for (const [a, b, h, t, w, c] of [
      [7.98, 11.434, 0.074, 0.244, 2.614, zinc],
      [8.118, 11.309, 0.23, 0.138, 2.326, ivory],
      [8.271, 11.161, 0.331, 0.086, 2.023, 0x344b58],
    ]) {
      rail(q, a, eave + a * slope + h, b, eave + b * slope + h, 0, t, w, c);
    }
  }
  for (const [x, y, h, d] of [
    [19.956, 25.477, 1.232, 1.819],
    [19.239, 40.572, 0.778, 5.482],
  ]) {
    const z = leftEdge + ((x - left) * (parapet - leftEdge)) / (peak - left);
    p.box(x, z - 0.469, -y, 1.746, h + 0.501, d, zinc);
    p.column(x, z + h, -y, 1.129, 0.267, ink);
    p.column(x, z + h + 0.239, -y, 1.274, 0.092, ivory);
  }
  for (const [x, y] of [
    [6.508, 38.39],
    [7.861, 38.214],
    [9.114, 38.22],
    [10.293, 38.52],
    [17.913, 39.019],
    [17.913, 40.581],
    [17.913, 42.073],
    [19.435, 26.738],
    [24.459, 26.871],
  ]) {
    const z =
      x < peak
        ? leftEdge + ((x - left) * (parapet - leftEdge)) / (peak - left)
        : rightEdge + ((right - x) * (parapet - rightEdge)) / (right - peak);
    p.column(x, z - 0.179, -y, 0.584, 1.931, ivory);
    p.column(x, z + 1.714, -y, 0.746, 0.111, zinc);
  }
}

function rake(p, x, y, X, Y, w = 0.288) {
  rail(p, x, y - 0.069, X, Y - 0.069, 0.319, w, 0.83, white);
  rail(p, x, y + 0.112, X, Y + 0.112, 0.369, 0.144, 0.987, zinc);
}
function corner(f, p, h) {
  for (const x of [0.233, f.w - 0.233]) p.box(x, 0.202, 0.087, 0.493, h - 0.203, 0.209, white);
}
function crossWing(f, p, north) {
  const w = f.w,
    top = north ? 34.05 : 33.314;
  const a = north ? crest : top - crest;
  corner(f, p, 21.38);
  rake(p, -0.8, (north ? eave : f.h) - 0.53, a, ridge);
  rake(p, a, ridge, w + 0.7, (north ? f.h : eave) - 0.46);
  p.box(w / 2, 21.138, 0.554, w + 1.87, 0.404, 1.193, ivory);
  p.box(w / 2, 21.439, 1.07, w + 2.087, 0.238, 0.523, white);
  for (const x of north ? [6.315, 12.142, 21.803, 27.646] : [5.618, 11.364, 22.424, 28.183]) {
    sash(f, p, x, 4.62, 3.052, 6.517);
    sash(f, p, x, 14.068, 3.051, 6.097);
  }
  for (const dx of [-2.858, 2.876]) sash(f, p, a + dx, 23.228, 3.014, 5.396);
  p.box(w / 2, 2.354, 0.156, w, 0.472, 0.341, white);
  if (f.fine) p.box(w / 2, 2.807, 0.21, w, 0.144, 0.476, ivory);
  const l = north ? 0.03 : 9.43,
    r = north ? w - 0.09 : w - 0.17;
  p.apron(
    [
      [l, 0.016],
      [r, 0.016],
      [r, 1.631],
      [l, 1.631],
    ],
    0x816249,
    false,
    "bed",
  );
}

// The two skinny return walls each meet a different length of
// mapped stair. White rails and a low hood are visible from the drive.
function sideLanding(f, p, north) {
  const c = f.w / 2,
    w = north ? 1.815 : 2.251;
  const a = north ? 2.177 : 2.675,
    b = north ? 5.245 : 5.973,
    h = 2.83;
  const base = ground(f, c, b + 0.189);
  p.box(c, 0.146, a / 2, w + 0.084, h - 0.151, a, ivory);
  p.box(c, h - 0.133, a / 2, w + 0.251, 0.139, a + 0.112, floor);
  for (let i = 0; i < 4; i++) {
    const y = h - ((i + 1) * (h - base)) / 5,
      d = (b - a) / 4,
      t = a + (i + 0.5) * d;
    p.box(c, base - 0.107, t, w, y - base + 0.097, d + 0.026, white);
    p.box(c, y - 0.065, t + 0.054, w + 0.105, 0.087, d + 0.126, floor);
  }
  for (const x of [c - w / 2, c + w / 2]) {
    const arm = pivot(p, x, 0, -Math.PI / 2);
    rails(f, arm, 0.071, a, h + 2.978, h + 2.978);
    rails(f, arm, a, b, h + 2.978, base + 3.021);
    for (const [d, y] of [
      [a, h],
      [b, base],
    ])
      p.box(x, y - 0.087, d, 0.248, 3.276, 0.237, white);
  }
  p.box(c, h, 0.061, 2.632, 6.724, 0.167, 0xbcbcb1);
  for (const d of [-1, 1]) p.box(c + d * 1.343, h, 0.11, 0.191, 6.839, 0.251, white);
  if (f.fine) {
    for (const y of [h + 0.331, h + 3.541]) {
      p.box(c, y, 0.169, 2.071, 2.843, 0.089, zinc);
      p.box(c, y + 0.104, 0.207, 1.908, 2.634, 0.093, 0xd2d1c4);
    }
    p.box(c + 0.997, h + 2.81, 0.22, 0.214, 0.411, 0.213, ink);
    p.box(c + 0.884, h + 2.941, 0.347, 0.382, 0.109, 0.148, 0xc09d69);
  }
  p.box(c, 9.581, 1.291, f.w, 0.34, 2.663, white);
  rail(pivot(p, c, 0, -Math.PI / 2), -0.017, 10.591, 2.697, 9.972, 0, 0.194, f.w + 0.065, 0x565656);
  for (const s of [0.034, f.w - 0.034]) {
    p.form(
      [
        [s, 9.86, 0],
        [s, 10.546, 0],
        [s, 9.901, 2.606],
        [s, 9.86, 2.606],
      ],
      0,
      white,
      "side",
    );
    rail(pivot(p, s, 0, -Math.PI / 2), 0.08, 8.113, 1.91, 9.667, 0, 0.136, 0.178, ivory);
  }
}

function longWing(f, p, north) {
  const h = north ? rightEdge : leftEdge;
  const cap = tail - 66.42,
    center = (f.w + (north ? cap : -cap)) / 2;
  corner(f, p, h);
  p.box(north ? f.w + cap - 0.246 : 0.246 - cap, 0.221, 0.078, 0.486, 18.734, 0.192, white);
  p.box(center, 18.863, 0.652, f.w + cap + 0.344, 0.396, 1.392, white);
  rail(pivot(p, center, 0, -Math.PI / 2), -0.01, 20.1, 1.588, 19.306, 0, 0.189, f.w + cap + 0.39, 0x636267);
  p.box(f.w / 2, h - 0.369, 0.477, f.w + 0.8, 0.375, 1.112, white);
  for (const x of north ? [9.537, 16.821, 20.48, 29.501] : [3.587, 9.815, 16.248, 19.921]) {
    sash(f, p, x, 11.627, 2.901, 6.086);
    sash(f, p, x, 21.15, 2.871, 5.912);
  }
  if (north) {
    // One shorter light above the porch where the two roofs meet.
    sash(f, p, 2.122, 23.746, 2.634, 3.651);
    p.box(11.846, 0.198, 0.349, 2.169, 5.249, 0.791, ivory);
    if (f.fine) for (let i = 0; i < 9; i++) p.box(11.846, 3.599 + i * 0.141, 0.756, 1.674, 0.054, 0.072, zinc);
  } else {
    p.apron(
      [
        [3.41, 0.05],
        [19.17, 0.05],
        [19.17, 4.372],
        [5.32, 4.466],
        [3.41, 3.2],
      ],
      0x725946,
      false,
      "bed",
    );
  }
}

// A single deep court recess divided by a narrow center pier.
// Keep the upper wall on its original plane. The surveyed footprint
// remains solid for collision and addresses.
function parking(f, p) {
  const center = right - peak,
    high = 7.62,
    depth = 17.68;
  const ends = [
    [0.953, center - 0.487],
    [center + 0.487, f.w - 0.972],
  ];
  f.recess = arcade(f, high, [
    [-Infinity, ends[0][0], 0],
    [ends[0][0], ends[0][1], depth],
    [ends[0][1], ends[1][0], 0],
    [ends[1][0], ends[1][1], depth],
    [ends[1][1], Infinity, 0],
  ]);
  for (const [l, r] of ends) {
    const x = (l + r) * 0.5,
      w = r - l;
    p.box(x, high - 0.043, -depth / 2, w + 0.144, 0.222, depth + 0.19, ivory);
    for (const [a, d] of [
      [l, -1],
      [r, 1],
    ]) {
      p.box(a + 0.109 * d, -0.02, -depth / 2, 0.245, high + 0.104, depth + 0.06, 0xc1c6c2);
      p.box(a + d * 0.155, 0.1, 0.129, 0.349, high + 0.36, 0.35, white);
    }
    // Unpainted slab and two precast wheel stops per bay.
    p.apron(
      [
        [l, -depth],
        [r, -depth],
        [r, 0],
        [l, 0],
      ],
      0xb4aca2,
    );
    p.box(x, high - 0.263, 0.194, w + 0.061, 0.541, 0.476, white);
    for (const at of [x - w * 0.25, x + w * 0.25]) {
      p.box(at, 0.496, -13.863, 4.316, 0.41, 0.655, 0x827f7d);
      if (f.fine) p.box(at, high - 0.153, -8.644, 0.74, 0.115, 2.935, 0xffecca);
    }
    if (f.fine) for (let i = 0; i < 3; i++) p.box(x, high - 0.314, -4.58 * (i + 1), w, 0.382, 0.388, ivory);
  }
  p.box(center, 0.184, 0.082, 0.694, 7.748, 0.207, ivory);
  p.box(f.w / 2, 7.856, 0.187, f.w, 0.279, 0.466, ivory);
  p.box(f.w / 2, 18.976, 0.559, f.w + 1.491, 0.582, 1.199, white);
  p.box(f.w / 2, 19.451, 1.139, f.w + 1.652, 0.339, 0.333, ivory);
  rake(p, -0.921, gable - 0.661, center, parapet, 0.379);
  rake(p, center, parapet, f.w + 0.931, gable - 0.627, 0.379);
  for (const x of [4.317, 10.063, 15.918, 21.734, 27.557, 33.368]) sash(f, p, x, 11.474, 3.073, 6.396);
  for (const d of [-2.914, 2.865]) sash(f, p, center + d, 23.01, 3.052, 5.697);
}
function front(f, p) {
  p.box(width / 2, 0.156, 0.036, width, 1.836, 0.123, 0x824132);
  p.box(width / 2, 1.963, 0.096, width, 0.888, 0.228, white);
  p.box(width / 2, 2.777, 0.183, width, 0.175, 0.376, ivory);
  p.box(width / 2, 21.846, 0.654, width + 1.39, 0.522, 1.38, white);
  p.box(width / 2, 22.317, 1.214, width + 1.533, 0.298, 0.398, ivory);
  corner(f, p, 21.99);
  for (const x of [7.864, 13.377, 32.522, 38.367]) sash(f, p, x, 5.086, 2.693, 6.008);
  for (const x of [7.876, 13.348, 20.57, 25.736, 32.58, 38.389]) sash(f, p, x, 14.894, 2.766, 5.957);
  porch(f, p);
  roofLights(f, p);
  // Follow parking 425 around the turn to the two bays. The two
  // planting pockets next to the house remain outside the paving.
  p.apron(
    [
      [-1.43, -46.52],
      [3.49, -46.64],
      [3.62, -39.35],
      [-2.33, -39.25],
      [-2.06, -27.63],
      [-1.67, -27.64],
      [-1.674, -0.017],
      [0.369, 0.02],
      [0.56, 14.327],
      [-13.35, 14.531],
      [-12.41, -51],
      [-13.41, -85.78],
      [-8.72, -86.12],
      [-8.02, -103.36],
      [-5.3, -105.7],
      [-3.71, -104.62],
      [40.94, -104.3],
      [40.58, -68.18],
      [3.126, -68.18],
      [3.28, -63.05],
      [-1.69, -63.02],
    ],
    0xc58362,
    false,
    "brick",
  );
  // Narrow drive along the northeast return, up to the separate
  // cross wall. Leave the parking and curb cuts in their mapped places.
  p.apron(
    [
      [43.86, 14.316],
      [44.15, 2.09],
      [45.76, 2.14],
      [45.874, -34.101],
      [43.219, -34.101],
      [43.219, -39.293],
      [40.521, -39.293],
      [40.521, -43.813],
      [45.915, -43.813],
      [45.93, -54.445],
      [54.7, -54.33],
      [54.96, 14.296],
    ],
    0xb97d62,
    false,
    "brick",
  );
}

export function drawTremont(f, p) {
  if (f.front) {
    if (Math.abs(f.w - width) < 0.009 && Math.abs(f.h - eave) < 0.011) front(f, p);
    return;
  }
  if (facing(f, 297.92)) {
    if (Math.abs(f.h - gable) < 0.012 && Math.abs(f.w - (right - left)) < 0.012) parking(f, p);
    else if (f.w < 3.25 && f.w > 3 && f.h < 22) sideLanding(f, p, f.w > 3.17);
    return;
  }
  const north = facing(f, 27.923);
  if (Math.abs(f.h - (north ? rightEdge : leftEdge)) < 0.012) longWing(f, p, north);
  if (Math.abs(f.h - (north ? 21.366 : 21.855)) < 0.012) crossWing(f, p, north);
}
