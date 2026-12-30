// 212 and 214 sit beyond the building in the parcel photograph.
// The right turn in the drive reveals a second front and the canted bay.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground, ink } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { light, letters } from "./shopfronts/joinery.mjs";
import { rail } from "./district-stonework.mjs";

const sand = 0xbeb29a,
  cream = 0xeae6dc,
  chalk = 0xf5f2e7,
  granite = 0xbab5ab;
const tar = 0x4a4a4a,
  metal = 0x5f6061,
  brick = 0x8b5143,
  umber = 0x553834;

export const bayHouse = {
  4078: site("697-7", "212–214 Erie Street", "wood", sand, 3, 38.4, "residential", {
    sourceParcels: "[[9050,100]]",
    sourceDate: "2010-04-14",
    sourcePeak: 39.891,
    sourceHeight: 46.2,
    requiresTerrain: true,
    keepAutomatic: true,
    section: true,
    groundSection: true,
    minW: 1.83,
    minH: 5,
    displayShape: basin,
    roof: 0x65656a,
    frontWidth: 14.165,
    courtView: [937, -6391, 925, -6402],
    courtHeight: 7.696,
    address: "212–214 Erie Street",
    exteriorSource: {
      label: "Cambridge Historical Commission · 214 Erie Street",
      url: "https://cdash.cambridgema.gov/s/cdash/item/92423",
    },
    exteriorNote:
      "Two City addresses and a shared stair belong to this rear house. The Historical Commission photograph shows the bay and two doors beneath a low hood. Three open side porches follow the measured deck and rail heights. The roof slopes to a shallow hollow between two stacks in the 2021 laser survey. The finish follows later City views. Door panels, openings behind foliage and on the balconies, and the side stair details are estimates.",
  }),
};

// The City footprint locates the little return beside the entrance,
// both cheeks of the bay and the inside corner by the side stair.
// The third coordinate gives a fitted roof height above Walk's base.
const rim = [
  [-13.3904, -22.8834, 37.337],
  [0.7729, -23.1073, 37.387],
  [0.7398, -20.1075, 37.4],
  [-0.2601, -20.1185, 37.437],
  [0.3109, -1.151, 37.237],
  [18.5533, -1.27, 37.171],
  [19.2202, 16.2584, 37.234],
  [-27.5555, 17.423, 37.307],
  [-27.5833, -21.7997, 37.403],
  [-24.4231, -25.4251, 37.469],
  [-15.6432, -25.3683, 37.439],
];
const low = [-13.403, 4.751, 36.232];

function basin(shape, { base }) {
  if (base !== 8.603013038635254 || signature(shape) !== 941657445) return shape;
  function patch(a, b, c) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      sx = c[0] - a[0],
      sy = c[1] - a[1];
    const area = dx * sy - dy * sx;
    return [
      [a, b, c],
      (x, y) =>
        a[2] +
        ((b[2] - a[2]) * ((x - a[0]) * sy - (y - a[1]) * sx) +
          (c[2] - a[2]) * (dx * (y - a[1]) - dy * (x - a[0]))) /
          area,
    ];
  }
  // The one-foot jog at the entry is hidden from the low point.
  const patches = [patch(rim[0], rim[1], rim[3]), patch(rim[1], rim[2], rim[3]), patch(low, rim[0], rim[3])];
  // The outer rail and the back wall are 6.44 ft apart. Split the three
  // existing roof triangles along that wall, retaining their gradients.
  const [a, b, c, d] = rim.slice(4, 8);
  const side = (p) => p[0] - b[0] - ((p[1] - b[1]) * (c[0] - b[0])) / (c[1] - b[1]) + 6.44;
  function split(p, q) {
    const k = side(p) / (side(p) - side(q));
    return p.map((v, j) => v + k * (q[j] - v));
  }
  const f = split(a, b),
    g = split(low, b),
    l = split(low, c),
    m = split(d, c);
  const soffit = 34.26;
  patches.push(
    patch(low, rim[3], a),
    [[low, a, f, g], patch(low, a, b)[1]],
    [...patch(g, f, b), soffit],
    patch(low, g, l),
    [[g, b, c, l], patch(low, b, c)[1], soffit],
    [[low, l, m, d], patch(low, c, d)[1]],
    [...patch(l, c, m), soffit],
  );
  for (let i = 7; i < rim.length; i++) patches.push(patch(low, rim[i], rim[(i + 1) % rim.length]));
  return courtShell(shape, base, 25, 27, patches);
}

// A wide central sash in the three-sided bay. The two returns have
// narrower casings and keep their own, angled reflection normals.
function sash(f, p, x, h, w = 1.91, height = 4.886, wide = false) {
  const casing = f.w < 4.9 ? 0.213 : 0.268;
  light(f, p, x, h, w, height, {
    kind: 0,
    rows: 2,
    bar: wide ? 0.184 : 0.141,
    z: 0.165,
    frame: cream,
    split: 0.489,
  });
  for (const d of [-1, 1])
    p.box(x + (d * (w + casing)) / 2, h - 0.041, 0.114, casing + 0.045, height + 0.132, 0.326, cream);
  p.box(x, h + height + 0.113, 0.159, w + casing * 2, 0.314, 0.352, cream);
  p.box(x, h - 0.332, 0.102, w + casing * 2, 0.36, 0.249, cream);
  p.box(x, h - 0.121, 0.188, w + casing * 2 + 0.129, 0.126, 0.492, chalk);
  if (!f.fine) return;
  p.box(x, h + height + 0.29, 0.179, w + casing * 2 + 0.16, 0.081, 0.399, chalk);
  for (const d of [-1, 1]) p.box(x + (d * (w - 0.026)) / 2, h, 0.228, 0.071, height, 0.182, chalk);
}

// The roof slopes inward. The bright metal rim and the two projecting
// bands below it return around the bay, including its angled faces.
function courses(f, p, front) {
  const z = Math.max(f.left, f.right);
  const lip = f.w < 3.1 ? 0.085 : 0.237;
  p.box(f.w / 2, z - 0.241, 0.059, f.w + lip, 0.312, 0.333, cream);
  p.box(f.w / 2, z + 0.022, 0.078, f.w + lip, 0.094, 0.377, chalk);
  if (front) {
    p.box(f.w / 2, z - 0.781, 0.07, f.w + lip, 0.579, 0.279, cream);
    p.box(f.w / 2, z - 0.423, 0.259, f.w + lip * 2, 0.212, 0.621, chalk);
    if (f.fine) {
      p.box(f.w / 2, z - 0.925, 0.123, f.w + lip, 0.146, 0.353, granite);
      p.box(f.w / 2, z - 0.151, 0.316, f.w + lip * 2, 0.106, 0.695, cream);
    }
  }
  p.box(f.w / 2, -0.539, 0.052, f.w, 3.587, 0.134, granite);
  p.box(f.w / 2, 2.891, 0.079, f.w + 0.031, 0.184, 0.221, cream);
}

// These two shafts are visible over several flights. The forward one
// has two dark flue openings, the rear one a taller metal extension.
function stacks(p) {
  const x = -1.752,
    t = -14.708;
  p.box(x, 36.877, t, 2.061, 6.603, 2.746, brick);
  p.box(x, 37.11, t, 2.536, 0.39, 3.144, metal);
  p.box(x, 42.899, t, 2.255, 0.354, 2.931, 0x955a4f);
  p.box(x, 43.258, t, 2.355, 0.309, 3.034, granite);
  for (const d of [-1, 1]) {
    p.box(x, 43.561, t + d * 0.689, 1.116, 0.193, 1.029, 0xbc8866);
    p.box(x, 43.745, t + d * 0.689, 0.888, 0.021, 0.81, ink);
  }
  const a = 6.367,
    b = -27.448;
  p.box(a, 36.115, b, 1.479, 7.243, 1.563, brick);
  p.box(a, 36.527, b, 2.05, 0.256, 2.181, metal);
  p.box(a, 43.23, b, 1.813, 0.383, 1.91, granite);
  p.column(a, 43.55, b, 1.011, 3.284, metal);
  p.column(a, 46.726, b, 1.205, 0.245, ink);
  p.column(a, 46.967, b, 1.333, 0.187, cream);
}

function threshold(f, p, x, h, width, paint, number) {
  p.box(x, h - 0.111, 0.19, width + 0.355, 0.167, 0.569, granite);
  for (const d of [-1, 1]) {
    p.box(x + d * (width / 2 + 0.106), h, 0.1, 0.225, 7.476, 0.364, cream);
    p.box(x + d * (width / 2 - 0.193), h, 0.121, 0.417, 7.184, 0.249, paint);
  }
  p.box(x, h, 0.135, width, 2.527, 0.254, paint);
  p.box(x, h + 6.694, 0.135, width, 0.49, 0.254, paint);
  p.box(x, h + 7.182, 0.163, width + 0.477, 0.353, 0.39, cream);
  p.glass(x, h + 2.52, 0.182, width - 0.824, 4.176, 0);
  if (number) letters(f, p, x, h + 7.226, 0.39, 1.095, 0.302, number, ink);
  if (f.fine) {
    const edge = number === "212" ? 1 : -1;
    p.box(x + edge * (width / 2 - 0.226), h + 2.986, 0.322, 0.125, 0.33, 0.195, 0xb18b56);
    p.box(x, h + 0.261, 0.274, width - 0.748, 1.943, 0.079, paint);
    p.box(x, h + 2.446, 0.257, width - 0.66, 0.11, 0.17, paint);
    p.box(x, h + 6.626, 0.257, width - 0.678, 0.11, 0.17, paint);
  }
}

// The 2010 mesh has a solid block in front of the doors. Use the
// mapped landing and steps separately, with the shallow roof above.
// Step locations are relative to the long face behind the bay cheek.
function porch(f, p) {
  const x = 3.635,
    depth = 2.493,
    run = 0.99;
  const groundAtFoot = ground(f, x, depth + 3 * run),
    h = Math.max(2.81, groundAtFoot + 1.845);
  const rise = (h - groundAtFoot) / 4;
  p.box(x, groundAtFoot - 0.813, depth / 2, 8.109, h - groundAtFoot + 0.686, depth, granite);
  p.box(x, h - 0.213, depth / 2, 8.238, 0.211, depth + 0.093, cream);
  for (let j = 1; j <= 3; j++) {
    const t = depth + (j - 0.5) * run;
    p.box(x, groundAtFoot - 0.796, t, 8.013 - 0.078 * j, (4 - j) * rise + 0.749, run + 0.033, granite);
    p.box(x, h - rise * j - 0.135, t + 0.067, 8.158 - 0.079 * j, 0.138, run + 0.143, cream);
  }
  // The City points put 212 to the left as one faces the bay.
  threshold(f, p, 1.924, h, 2.907, umber, "212");
  threshold(f, p, 5.309, h, 2.918, umber, "214");
  p.box(x, h + 0.03, 0.129, 0.239, 7.477, 0.341, cream);
  for (const d of [-1, 1]) {
    const end = x + d * 3.889;
    p.box(end, h - 0.046, 2.241, 0.365, 9.536, 0.383, cream);
    p.box(end, h, 2.241, 0.565, 1.169, 0.591, granite);
    p.box(end, 11.739, 2.241, 0.551, 0.472, 0.553, chalk);
    const q = pivot(p, end, 0, -Math.PI / 2);
    rail(q, 0.271, h + 2.945, 2.409, h + 2.945, 0, 0.134, 0.147, metal);
    rail(q, 2.409, h + 2.945, 5.338, groundAtFoot + rise + 2.945, 0, 0.13, 0.155, metal);
    q.box(5.329, groundAtFoot + 0.117, 0, 0.109, 2.979 + rise, 0.102, metal);
    if (f.fine)
      for (let i = 0; i < 12; i++) {
        const t = 0.514 + 0.41 * i;
        q.box(
          t,
          h - 0.164 - (Math.max(0, t - 2.409) * (h - groundAtFoot - rise)) / (5.338 - 2.409),
          0,
          0.054,
          3.112,
          0.061,
          metal,
        );
      }
  }
  p.box(x, 12.135, 1.458, 8.917, 0.627, 3.038, cream);
  p.box(x, 12.69, 1.572, 9.08, 0.232, 3.303, chalk);
  // The hips meet the wall short of the upper window casings.
  const a = [x - 4.551, 12.935, -0.048],
    b = [x - 4.551, 12.935, 3.235];
  const c = [x + 4.551, 12.935, 3.235],
    e = [x + 4.551, 12.935, -0.048];
  const l = [x - 1.59, 13.931, -0.05],
    r = [x + 1.59, 13.931, -0.05];
  for (const face of [
    [a, b, l],
    [l, b, c, r],
    [r, c, e],
  ])
    p.form(face, 0, tar, "plan");
  p.box(x, 12.865, 3.245, 9.17, 0.174, 0.187, metal);
  p.box(x, 11.951, 2.71, 0.344, 0.254, 0.391, 0xdacba9);
}

// A wide window faces the drive. Its two cheek windows face different
// ways. The landing loses the right corner to the turn in the wall.
function street(f, p) {
  const face = facing(f, 37.13) && f.w > 7 && f.w < 10;
  const cheek = !face && !f.front;
  const leftCheek = f.w > 4.4;
  courses(f, p, true);
  if (f.front) {
    for (const [x, w] of [
      [2.196, 1.61],
      [6.58, 1.564],
    ])
      for (const h of [17.585, 27.56]) sash(f, p, x, h, w, 4.811);
    porch(f, p);
    stacks(p);
    // A short path bends out from the steps to the drive. The front
    // dwelling at 216 and the mapped drive keep their own limits.
    p.apron(
      [
        [-0.59, 5.327],
        [7.771, 5.327],
        [7.771, 6.225],
        [4.328, 7.514],
        [2.603, 8.727],
        [-2.694, 10.254],
        [-2.702, 9.443],
        [-0.865, 6.968],
      ],
      0xc7bfb1,
    );
  } else {
    const x = face ? 4.77 : leftCheek ? 2.384 : 1.712;
    const w = face ? 3.591 : leftCheek ? 2.108 : 1.79;
    for (const h of [7.061, 17.667, 27.672]) sash(f, p, x, h, w, 4.887, face);
    p.box(f.w / 2, 12.692, 0.142, f.w + 0.184, 0.61, 0.404, cream);
    p.box(f.w / 2, 13.24, 0.22, f.w + 0.325, 0.194, 0.57, chalk);
    if (cheek) p.box(leftCheek ? 0.128 : f.w - 0.122, 3.054, 0.065, 0.184, 9.661, 0.222, granite);
  }
}

// Two different covers meet at the inside turn. The low one sits over
// the long, narrow mapped stair. Beside it the exposed flight rises to
// a much taller brown door. Landing, treads and door panels are estimates.
function service(f, p) {
  const x = 5.992,
    wood = 0x775644;
  const z = ground(f, x, 7.682),
    h = 4.236,
    depth = 2.63;
  const rise = (h - z) / 7;
  p.box(x, z - 0.581, depth / 2, 3.738, h - z + 0.496, depth, wood);
  p.box(x, h - 0.131, depth / 2, 3.842, 0.147, depth + 0.078, 0x946e53);
  for (let i = 1; i <= 6; i++) {
    const t = depth + (i - 0.5) * 0.846;
    p.box(x, z - 0.505, t, 3.661, (7 - i) * rise + 0.438, 0.872, umber);
    p.box(x, h - i * rise - 0.109, t + 0.07, 3.723, 0.125, 0.957, 0x97775b);
  }
  const side = pivot(p, x + 1.781, 0, -Math.PI / 2);
  rail(side, 0.256, h + 2.89, depth, h + 2.89, 0, 0.145, 0.167, wood);
  rail(side, depth, h + 2.89, depth + 5.088, z + rise + 2.89, 0, 0.145, 0.167, wood);
  for (const a of [depth, depth + 5.088])
    side.box(a, a === depth ? h - 0.27 : z + 0.024, 0, 0.195, 3.424, 0.195, wood);
  if (f.fine)
    for (let j = 0; j < 19; j++) {
      const a = 0.422 + j * 0.393;
      side.box(a, h - 0.136 - (Math.max(0, a - depth) * rise) / 0.846, 0, 0.073, 2.979, 0.076, wood);
    }
  p.box(x, h, 0.111, 3.41, 7.644, 0.326, cream);
  p.box(x, h + 0.021, 0.243, 2.974, 7.198, 0.149, umber);
  p.box(x - 1.214, h + 2.947, 0.393, 0.201, 0.302, 0.192, metal);
  if (f.fine)
    for (const k of [-1, 1])
      for (const b of [0.394, 3.421])
        p.box(x + k * 0.65, h + b, 0.333, 1.091, b < 1 ? 2.548 : 3.346, 0.066, wood);
  p.box(x, 11.796, 1.137, 3.716, 0.301, 2.366, cream);
  for (const k of [-1, 1]) {
    rail(p, x, 12.985, x + k * 1.984, 12.103, 1.243, 0.194, 2.784, tar);
    rail(p, x, 12.906, x + k * 1.958, 12.021, 2.605, 0.153, 0.212, cream);
    rail(pivot(p, x + k * 1.64, 0, -Math.PI / 2), 0.157, 10.69, 1.914, 11.781, 0, 0.183, 0.225, cream);
  }
  p.form(
    [
      [x - 1.892, 12.017],
      [x, 12.923],
      [x + 1.892, 12.017],
    ],
    2.334,
    wood,
  );
  const a = 2.006;
  p.box(a, -0.55, 2.061, 3.808, 7.649, 4.233, 0x978b79);
  p.box(a, -0.31, 4.231, 3.158, 6.909, 0.185, umber);
  p.box(a, 6.969, 2.117, 4.053, 0.302, 4.537, tar);
  if (f.fine)
    for (const k of [-1, 1]) {
      p.box(a + k * 1.639, -0.437, 4.242, 0.196, 7.24, 0.27, cream);
      p.box(a + k * 0.697, 0.074, 4.334, 1.193, 6.099, 0.057, wood);
    }
  p.apron(
    [
      [0.104, 0.109],
      [10.305, 0.109],
      [10.305, 9.488],
      [0.088, 9.488],
    ],
    0x8c8883,
  );
}

// Narrow rails wrap three sides. The 2021 scan resolves three floor
// edges and three higher lines along the outer wall. The infill and
// shadowed door positions below the overhang are illustrative.
function verandas(f, p) {
  const brown = 0x67493b,
    oak = 0x937258,
    rim = 0xb49776;
  const a = 0.29,
    b = f.w - 0.29,
    length = b - a,
    end = 6.115;
  for (const x of [a, 4.482, 8.799, 13.149, b]) {
    p.box(x, -0.4, end, 0.296, 34.753, 0.306, brown);
    p.box(x, -0.602, end, 0.621, 4.213, 0.643, granite);
    if (f.fine) p.box(x, 33.68, end, 0.463, 0.505, 0.461, oak);
  }
  p.box(f.w / 2, 34.119, 3.204, f.w, 0.21, 6.421, brown);
  p.box(f.w / 2, 34.143, end, f.w, 0.554, 0.393, oak);
  for (const [h, z] of [
    [4.128, 7.458],
    [14.153, 17.434],
    [23.928, 27.385],
  ]) {
    p.box(f.w / 2, h - 0.562, 3.187, f.w - 0.171, 0.464, 6.282, brown);
    p.box(f.w / 2, h - 0.148, 3.187, f.w - 0.076, 0.148, 6.377, oak);
    p.box(f.w / 2, h - 0.457, 6.341, f.w - 0.111, 0.226, 0.125, rim);
    const hand = (q, l, r, d) => {
      const x = (l + r) / 2,
        w = r - l;
      q.box(x, z - 0.142, d, w, 0.162, 0.236, rim);
      q.box(x, h + 0.329, d, w, 0.142, 0.159, oak);
      const n = Math.ceil(w / (f.fine ? 0.493 : 1.193));
      for (let j = 1; j < n; j++) q.box(l + (w * j) / n, h + 0.354, d, 0.086, z - h - 0.441, 0.089, brown);
    };
    hand(p, a, b, end);
    for (const x of [a, b]) hand(pivot(p, x, 0, -Math.PI / 2), 0.115, end, 0);
    p.box(7.084, h, 0.146, 3.377, 7.484, 0.326, oak);
    p.box(7.084, h + 0.035, 0.274, 2.911, 7.022, 0.169, umber);
    if (f.fine) {
      p.box(6.026, h + 2.903, 0.402, 0.181, 0.304, 0.214, metal);
      for (let j = 0; j < 17; j++) p.box(0.798 + j, h - 0.717, 3.071, 0.16, 0.232, 6.128, brown);
    }
  }
}

function returns(f, p) {
  if (facing(f, 309.68) && f.w < 18 && f.w > 15) {
    verandas(f, p);
    return;
  }
  courses(f, p, false);
  if (facing(f, 37.88)) {
    for (const h of [9.463, 19.467, 29.285]) {
      sash(f, p, 1.947, h, 1.266, 3.261);
      if (h > 10) sash(f, p, 8.472, h - 0.071, 1.395, 3.376);
    }
    service(f, p);
  } else if (facing(f, 309.23) && f.w > 18) {
    for (const h of [9.623, 19.624, 29.436]) {
      sash(f, p, 8.101, h, 1.355, 3.114);
      sash(f, p, 12.049, h + 0.087, 2.053, 2.893);
      sash(f, p, 15.421, h + 0.072, 1.981, 2.971);
    }
  } else if (facing(f, 218.93)) {
    for (const h of [9.624, 19.821, 29.428]) {
      sash(f, p, 4.311, h, 1.217, 3.131);
      sash(f, p, 8.677, h, 1.264, 3.076);
    }
    for (const h of [7.531, 17.692, 27.492]) {
      sash(f, p, 15.369, h, 2.094, 4.702);
      sash(f, p, 21.884, h, 2.117, 4.707);
      sash(f, p, 34.064, h, 2.046, 4.784);
    }
  } else if (facing(f, 127.54)) {
    for (const h of [7.431, 17.658, 27.573]) {
      sash(f, p, 7.429, h, 2.264, 4.649);
      sash(f, p, 19.411, h, 2.534, 4.706);
      sash(f, p, 24.943, h, 1.222, 4.716);
      sash(f, p, 32.479, h, 2.134, 4.718);
    }
    p.column(22.378, 0.284, 0.285, 0.189, 36.952, metal);
  }
}

export function drawBayHouse(f, p) {
  if (f.front || (facing(f, 37.13) && f.w < 10) || facing(f, 86.42) || facing(f, 349.7)) street(f, p);
  else returns(f, p);
}
