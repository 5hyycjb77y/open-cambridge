// Three shops between the Walden and Concord sidewalks. Preserve the
// original roof planes, including the narrow elevated parapet and the
// lower support for the survey fan. On the walk the site rises two feet.
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { disk, rail, stroke } from "../district-stonework.mjs";
import { arcade } from "./arcade.mjs";
import { facing, letters, light } from "./joinery.mjs";
import { roofAt } from "./shed-parts.mjs";

export const waldenShops = {
  10795: {
    bearing: 31.565,
    frontWidth: 47.328,
    minH: 5,
    minW: 2.2,
    upper: false,
    kind: "brick",
    tone: 0xc39b69,
    roof: 0xd0cbbf,
    floors: 1,
    seams: true,
    requiresTerrain: true,
    surveyBase: 34.062,
    // The existing feature remains on its surveyed footprint. At this
    // datum 2021 roof returns put its top 2.2 ft above the main roof.
    fanTops: { 7235: 18.86 },
    paint: exterior,
    exteriorNote:
      "Three entrances and the two curved parapets follow exterior photographs and the 2021 scan. The illustration uses the mesh elevation and a laser height for fan 7235. Hidden walls, colors, lamp positions and recess depths are estimates. The bakery sign has changed since the 2025 view.",
  },
};

const frame = 0xebe4d3,
  pale = 0xfff7e3,
  stone = 0xa99783,
  shadow = 0x83746c;
const wood = 0x412634,
  inset = 0x553042,
  ink = 0x262329,
  brass = 0xb69b66;
const head = 11.423;

// A shallow segment over the broad Concord front, another nearly as
// tall over just the corner. Give each one a back and a lid in the
// roof view. The straight parapet across Walden stays on its own mesh.
function crest(f, p, cx, rise, radius, centers) {
  const n = radius > 10 ? 24 : 12;
  const point = (i) => {
    const t = (2 * i) / n - 1;
    return [cx + t * radius, f.h + rise * (1 - t * t)];
  };
  const sill = f.h - 0.126;
  const back = radius > 10 ? -1.219 : -0.876;
  const curve = Array.from({ length: n + 1 }, (_, i) => point(i));
  const path = [[cx - radius, sill], ...curve, [cx + radius, sill]];
  p.form(path, 0.112, frame);
  p.form(path, back, stone);
  for (let i = 1; i <= n; i++) {
    const [a, y] = curve[i - 1],
      [b, v] = curve[i];
    p.form(
      [
        [a, y, 0.112],
        [b, v, 0.112],
        [b, v, back],
        [a, y, back],
      ],
      0,
      shadow,
      "plan",
    );
    rail(p, a, y, b, v, -0.419, 0.177, 1.754, 0x807970);
    rail(p, a, y - 0.193, b, v - 0.193, 0.187, 0.241, 0.412, pale);
    if (f.fine) stroke(p, a, y - 0.388, b, v - 0.388, 0.223, 0.091, shadow);
  }
  if (!f.fine) return;
  for (const x of centers) {
    const y = f.h + 0.761;
    disk(p, x, y, 0.216, 0.639, shadow, 16);
    disk(p, x, y, 0.233, 0.578, stone, 16);
    for (let j = 0; j < 9; j++) {
      const angle = (j * 2 * Math.PI) / 9;
      disk(p, x + 0.312 * Math.cos(angle), y + 0.312 * Math.sin(angle), 0.251, 0.168, frame, 8);
    }
    disk(p, x, y, 0.268, 0.183, pale, 9);
  }
}

function entablature(f, p, end, piers) {
  const c = end / 2;
  p.box(c, head - 0.138, 0.093, end, f.h - head + 0.151, 0.289, frame);
  for (const [y, h, d, color] of [
    [head - 0.151, 0.292, 0.47, frame],
    [13.934, 0.133, 0.374, stone],
    [14.118, 0.282, 0.491, pale],
    [17.923, 0.171, 0.451, stone],
    [18.169, 0.133, 0.636, shadow],
    [18.657, 0.265, 0.728, pale],
    [18.883, 0.145, 0.876, stone],
    [18.997, 0.271, 1.194, frame],
    [20.083, 0.208, 0.719, 0x7b7271],
  ])
    p.box(c, y, d * 0.417, end + 0.021, h, d, color);
  for (let j = 1; j < piers.length; j++) {
    const l = piers[j - 1] + 0.402,
      r = piers[j] - 0.402;
    const x = (l + r) / 2;
    p.box(x, 14.637, 0.276, r - l, 3.11, 0.12, 0xb6a895);
    p.box(x, 14.717, 0.352, r - l - 0.212, 2.929, 0.077, frame);
    if (f.fine) for (const y of [14.838, 17.465]) p.box(x, y, 0.399, r - l - 0.338, 0.092, 0.069, pale);
  }
  if (f.fine) {
    const n = Math.round(end / 0.491);
    for (let j = 0; j < n; j++) p.box(((j + 0.5) * end) / n, 18.264, 0.555, 0.226, 0.405, 0.287, pale);
  }
}

// The edge of each plum panel steps down around a wall-mounted lamp.
function lamps(f, p, stiles) {
  for (let i = 1; i < stiles.length; i++) {
    const a = stiles[i - 1] + 0.164,
      b = stiles[i] - 0.164;
    const x = (a + b) / 2 - 0.09;
    p.box((a + b) / 2, 11.818, 0.272, b - a, 1.912, 0.157, wood);
    p.box(x, 13.047, 0.365, 0.864, 0.776, 0.061, frame);
    p.box(x, 13.128, 0.418, 0.726, 0.741, 0.066, shadow);
    p.box(x, 13.432, 0.476, 0.451, 0.422, 0.157, ink);
    if (!f.fine) continue;
    p.box(x, 13.649, 0.677, 0.121, 0.146, 0.47, ink);
    p.column(x, 13.457, 0.919, 0.422, 0.185, ink);
    p.column(x, 13.134, 0.919, 0.298, 0.339, 0xffefc6);
    p.column(x, 13.068, 0.919, 0.233, 0.081, stone);
    for (const side of [-1, 1]) {
      p.box(x + side * 0.469, 13.027, 0.394, 0.041, 0.659, 0.109, stone);
      p.box(side < 0 ? a : b, 11.815, 0.356, 0.089, 1.956, 0.119, stone);
    }
  }
}

function windowBay(f, p, a, b, y, bottom, seed) {
  const x = (a + b) / 2,
    w = b - a;
  p.box(x, bottom - 0.489, 0.109, w, y - bottom + 0.711, 0.273, frame);
  p.box(x, bottom + 0.569, 0.25, w - 0.469, Math.max(0.366, y - bottom - 0.942), 0.176, wood);
  const base = y + 0.044;
  light(f, p, x, base, w - 0.399, head - base - 0.187, { kind: 6, frame: ink, z: 0.246, seed });
  p.box(x, y - 0.156, 0.274, w + 0.05, 0.208, 0.337, pale);
  if (f.fine) {
    p.box(x, bottom + 0.664, 0.354, w - 0.659, Math.max(0.173, y - bottom - 1.138), 0.038, inset);
    p.box(x, bottom - 0.294, 0.233, w, 0.484, 0.281, stone);
  }
}

function post(f, p, x, width, color = frame) {
  const y = ground(f, x);
  p.box(x, y - 0.624, 0.166, width, head - y + 0.793, 0.486, color);
  if (f.fine) {
    p.box(x, y - 0.471, 0.236, width + 0.112, 1.851, 0.538, stone);
    p.box(x, y + 1.337, 0.241, width + 0.151, 0.135, 0.593, shadow);
    p.box(x, y + 1.503, 0.396, width * 0.716, head - y - 1.501, 0.111, color);
  }
}

// One pane turns into each side of the entry. Keep the display cases
// out of the clear space at the back, especially by the angled corner.
function lobby(f, p, a, b, depth, leaf, number, sill, seed) {
  const x = (a + b) / 2,
    w = b - a;
  const y = ground(f, leaf, -depth + 0.397);
  const back = pivot(p, 0, -depth, 0);
  p.box(x, y - 0.419, -depth * 0.451, w + 0.087, 0.498, depth + 0.547, 0xc3b4a0);
  p.box(x, head - 0.191, -depth * 0.429, w + 0.16, 0.256, depth + 0.486, frame);
  for (const s of [-1, 1]) {
    const edge = s < 0 ? a : b;
    const q = s < 0 ? pivot(p, a, 0, Math.PI / 2) : pivot(p, b, -depth, -Math.PI / 2);
    q.box(depth / 2, y - 0.332, 0.018, depth + 0.172, head - y + 0.358, 0.192, frame);
    windowBay(f, q, 0.197, depth - 0.154, sill, y, seed + 0.012);
    p.box(edge, y - 0.257, 0.155, 0.245, head - y + 0.241, 0.373, frame);
  }
  back.box(x, y - 0.331, 0.061, w, head - y + 0.396, 0.089, frame);
  door(f, back, leaf, 3.118, 6.823, ink, 0.167, y, 3);
  const lintel = y + 7.114;
  light(f, back, leaf, lintel, 2.932, head - lintel - 0.204, { kind: 1, frame: ink, z: 0.231 });
  const left = leaf - a - 1.98;
  if (left > 0.59)
    light(f, back, a + 0.192 + left / 2, sill, left, head - sill - 0.301, {
      kind: 6,
      frame: ink,
      z: 0.225,
      seed,
    });
  letters(f, back, leaf, y + 6.033, 0.337, 1.419, 0.591, number, pale);
  if (f.fine) p.column(x, head - 0.279, -depth * 0.522, 0.503, 0.132, 0xf8edce);
}

function concord(f, p) {
  // Finish the narrow strip up to the inner edge of the sidewalk. It
  // tapers by a foot across the frontage. Keep the tree well open.
  if (f.dist < 157) {
    p.apron(
      [
        [-0.115, -0.143],
        [-0.115, 1.535],
        [46.422, 0.483],
        [47.06, -0.143],
      ],
      0xd0c7bb,
    );
    cabinet(f, p);
  }
  f.recess = arcade(f, head, [
    [-Infinity, 14.902, 0],
    [14.902, 19.577, 3.179],
    [19.577, 30.76, 0],
    [30.76, 35.042, 2.438],
    [35.042, Infinity, 0],
  ]);
  entablature(f, p, f.w, [0.618, 24.738, 37.196, f.w - 0.419]);
  crest(f, p, 22.518, 2.287, 19.312, [18.45, 24.408, 30.362]);
  lamps(f, p, [0.764, 5.171, 9.608, 14.902, 19.577, 24.178, 30.566, 36.809, 42.034, 46.682]);
  const bays = [
    [0.923, 5.171, 5.87, 0.136],
    [5.171, 9.608, 5.87, 0.136],
    [9.608, 14.902, 5.664, 0.136],
    [19.577, 24.073, 5.314, 0.136],
    [25.769, 30.756, 4.814, 0.732],
    [35.045, 36.875, 4.484, 0.732],
    [37.746, 42.034, 4.329, 0.581],
    [42.034, 46.689, 4.329, 0.581],
  ];
  for (const [a, b, y, seed] of bays) windowBay(f, p, a, b, y, ground(f, (a + b) / 2, 0.237), seed);
  for (const x of [0.547, 24.738, 37.196, f.w - 0.368])
    post(f, p, x, x === 24.738 ? 1.451 : 0.873, x === 24.738 ? 0xb4a492 : frame);
  for (const x of [5.171, 9.608, 42.034]) post(f, p, x, 0.352);
  lobby(f, p, 14.902, 19.577, 3.179, 17.387, "290", 5.402, 0.136);
  lobby(f, p, 30.76, 35.042, 2.438, 33.219, "292", 4.913, 0.732);
  for (const [x, y, w, h, s] of [
    [21.77, 7.413, 3.184, 0.847, "REVERIE"],
    [30.927, 15.151, 4.037, 1.806, "292"],
  ]) {
    letters(f, p, x, y, 0.471, w, h, s, pale, s === "292" ? 0x59645b : null);
  }
  if (f.fine)
    for (const [i, c] of [..."292"].entries())
      letters(f, p, 35.112, 7.619 - i * 0.45, 0.382, 0.397, 0.439, c, ink);
  projecting(f, p, 42.033, 13.334);
  roof(f, p);
}

// The 2025 view shows a dark two-door cabinet in the separate small
// opening in the City's walk. Leave the passage by 292 unobstructed.
function cabinet(f, p) {
  const x = 35.52,
    d = 5.779;
  const y = ground(f, x, d);
  p.apron(
    [
      [34.22, 4.53],
      [33.92, 6.71],
      [36.82, 7.04],
      [37.07, 4.77],
    ],
    stone,
  );
  const q = pivot(p, x, d, -0.092);
  q.box(0, y - 0.213, 0, 2.629, 0.574, 1.953, shadow);
  q.box(0, y + 0.317, 0, 2.509, 4.479, 1.803, 0x313339);
  q.box(0, y + 4.768, 0, 2.641, 0.144, 1.914, ink);
  if (!f.fine) return;
  for (const side of [-1, 1]) {
    q.box(0.616 * side, y + 0.442, 0.913, 1.194, 4.266, 0.082, 0x41424a);
    q.box(0.15 * side, y + 2.537, 0.997, 0.081, 0.344, 0.104, stone);
    for (let i = 0; i < 5; i++) q.box(0.628 * side, y + 0.686 + 0.104 * i, 0.957, 0.919, 0.054, 0.068, ink);
  }
}

function projecting(f, p, x, y) {
  p.box(x, y, 0.684, 0.162, 0.292, 1.487, ink);
  p.box(x, y - 0.058, 2.168, 0.125, 0.14, 2.986, ink);
  if (f.fine) for (const z of [1.79, 3.142]) p.box(x, y - 0.602, z, 0.069, 0.637, 0.089, brass);
  const q = pivot(p, x, 2.51, Math.PI / 2);
  for (const s of [-1, 1]) {
    const side = s === 1 ? q : pivot(p, x, 2.51, -Math.PI / 2);
    disk(side, 0, y - 1.441, 0.102, 1.171, ink, 24);
    disk(side, 0, y - 1.441, 0.124, 1.061, 0x823a2e, 24);
    disk(side, 0, y - 1.441, 0.152, 0.917, 0xd59859, 24);
    letters(f, side, 0, y - 1.621, 0.189, 1.576, 0.529, "CAFE", wood);
  }
}

function corner(f, p) {
  f.recess = arcade(f, head, [
    [-Infinity, 0.946, 0],
    [0.946, 7.081, 3.331],
    [7.081, Infinity, 0],
  ]);
  entablature(f, p, f.w, [0.417, f.w - 0.447]);
  crest(f, p, 4.985, 2.181, 4.292, [4.985]);
  lamps(f, p, [0.902, 7.081, 9.924]);
  post(f, p, 0.421, 0.864, stone);
  post(f, p, f.w - 0.419, 0.884, stone);
  lobby(f, p, 0.946, 7.081, 3.331, 5.068, "294", 3.978, 0.581);
  windowBay(f, p, 7.081, 9.984, 3.932, ground(f, 8.537), 0.581);
}

function walden(f, p) {
  entablature(f, p, 11.155, [0.416, 10.816]);
  post(f, p, 0.371, 0.729, stone);
  post(f, p, 10.82, 0.697);
  lamps(f, p, [0.723, 5.68, 10.433]);
  windowBay(f, p, 0.732, 10.462, 3.574, ground(f, 5.588), 0.581);
  p.box(f.w * 0.5, 19.9, 0.042, f.w, 0.357, 0.649, 0x9e8774);
  p.box(f.w * 0.5, 20.19, 0.055, f.w, 0.171, 0.721, shadow);
}

function roof(f, p) {
  if (f.dist > 252 || !f.roof?.length) return;
  const at = roofAt(f);
  for (const [x, d, w, l, h] of [
    [22.514, 59.528, 1.944, 2.25, 4.805],
    [39.878, 43.18, 2.028, 2.177, 3.936],
    [2.76, 61.04, 2.454, 2.499, 1.787],
  ]) {
    const y = at(x, d);
    if (
      !Number.isFinite(y) ||
      ![x - w / 2, x + w / 2].every((u) => [d - l / 2, d + l / 2].every((v) => Math.abs(at(u, v) - y) < 0.01))
    )
      continue;
    p.box(x, y - 0.116, -d, w - 0.242, h + 0.116, l - 0.23, 0x9d6c50);
    p.box(x, y + h - 0.191, -d, w, 0.247, l, 0xb2a498);
    p.box(x, y + h + 0.034, -d, w - 0.62, 0.087, l - 0.537, ink);
  }
}

function exterior(f, p) {
  if (f.front) concord(f, p);
  else if (facing(f, 346.614, 0.081)) corner(f, p);
  else if (facing(f, 309.343, 0.081) && f.w > 38) walden(f, p);
  return true;
}
