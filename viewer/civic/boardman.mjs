// Boardman School. The 25 ft projection is shallow enough that merging
// the three front walls would hide the downspouts and the pediment returns.
import { archTrim, arched, disk, rail } from "../district-stonework.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { approaches } from "./boardman-approach.mjs";
import { seamedPlane } from "./standing-seams.mjs";

const brick = 0x914e40,
  burnt = 0x824238,
  dark = 0x462e2c,
  fire = 0x9b5848,
  slate = 0x686765,
  lead = 0x4c4942,
  granite = 0xbbaea0,
  frame = 0x473b33,
  iron = 0x433d39,
  coal = 0x2b2d2b,
  cream = 0xdcd5c4;
export const boardman = {
  name: "Boardman School · 105 Windsor Street",
  kind: "brick",
  tone: 0x914e40,
  roof: slate,
  bearing: 105.52,
  frontWidth: 28.809,
  frontX: 4152.89,
  frontY: -5078.22,
  minH: 4,
  minW: 2,
  floors: 2,
  seams: true,
  shapeNote:
    "The arched brickwork, attic window and entrance follow the existing school. Wall repairs, rear openings and ramps are illustrated estimates.",
  draw,
};

function star(p, x, y) {
  const shape = Array.from({ length: 10 }, (_, i) => {
    const theta = (i * Math.PI) / 5,
      r = i % 2 ? 0.181 : 0.431;
    return [x + Math.sin(theta) * r, y + Math.cos(theta) * r];
  });
  p.form(shape, 0.193, 0x61382e);
  disk(p, x, y, 0.221, 0.092, iron, 9);
}

// Almost flat, segmental arches with vertical brick ends. A shadow
// falls across the upper sash. The granite projects beyond both jambs.
function header(f, p, x, y, w, wide) {
  const r = w / 2 + 0.112,
    lift = wide ? 0.408 : 0.282,
    thick = wide ? 0.67 : 0.414;
  arched(p, x, y, 0.262, r, lift, y - 0.245, dark);
  archTrim(p, x, y, 0.325, r, lift, thick, burnt);
  for (const s of [-1, 1]) {
    p.box(x + s * (r + thick / 2), y - 1.296, 0.16, thick, 1.312, 0.29, brick);
    p.box(x + s * (r + thick / 2), y - 1.32, 0.175, thick + 0.107, 0.161, 0.367, burnt);
  }
  if (!f.fine) return;
  const count = wide ? 17 : 11;
  // Arch bricks have parallel radial joints at the crown and fan
  // slightly toward the ends. Offset each exposed edge from its bed.
  function point(i, d) {
    const t = (2 * i) / count - 1;
    return [x + t * (r + d), y + d + lift * Math.sqrt(Math.max(0, 1 - t * t))];
  }
  for (let j = 0; j < count; j++)
    p.form(
      [point(j + 0.037, 0), point(j + 1 - 0.037, 0), point(j + 1 - 0.037, thick), point(j + 0.037, thick)],
      0.352,
      [burnt, brick, fire, brick][j % 4],
    );
}

function sash(f, p, x, upper, thin = false, blind = false) {
  const w = thin ? 1.914 : 3.48,
    y = upper ? 21.96 : 8.002,
    h = upper ? 7.516 : 7.788;
  p.box(x, y - 0.116, 0.085, w + 0.273, h + 0.185, 0.302, frame);
  p.glass(x, y, 0.258, w, h, upper ? 5 : 4);
  p.box(x, y - 0.402, 0.148, w + 0.795, 0.396, 0.865, granite);
  if (f.dist > 281) return;
  header(f, p, x, y + h, w, !thin);
  if (f.dist > 159) return;
  const join = upper ? 2.32 : 1.737;
  if (blind) {
    p.box(x, y + join, 0.289, w - 0.138, h - join - 0.097, 0.071, upper ? 0x677785 : 0x918678);
    p.box(x, y + join, 0.314, w - 0.143, 0.06, 0.122, 0x766556);
  }
  p.box(x, y + join - 0.041, 0.325, w, 0.128, 0.122, frame);
  for (const s of [-1, 1]) p.box(x + s * (w / 2 + 0.043), y - 0.042, 0.299, 0.135, h + 0.043, 0.142, dark);
}
function basement(f, p, x) {
  if (f.dist > 246) return;
  p.box(x, 0.169, 0.114, 3.866, 3.983, 0.243, burnt);
  p.box(x, 0.191, 0.225, 3.65, 3.687, 0.158, coal);
  p.glass(x, 0.211, 0.326, 3.474, 3.411, 4);
  p.box(x, 1.998, 0.423, 3.626, 0.167, 0.169, iron);
  if (f.dist < 127) {
    for (let i = -5; i <= 5; i++) p.box(x + i * 0.301, 0.21, 0.469, 0.067, 3.614, 0.085, iron);
    for (const y of [0.83, 3.25]) p.box(x, y, 0.468, 3.56, 0.095, 0.132, iron);
  }
}
function pair(f, p, x) {
  sash(f, p, x, true, false, x < 10);
  sash(f, p, x, false, false, true);
  basement(f, p, x);
}

function cornice(f, p, d = 1.371) {
  const x = f.w / 2,
    w = f.w + 1.98;
  p.box(x, 32.198, 0.385, w - 0.42, 0.261, 0.949, dark);
  p.box(x, 32.398, d * 0.5, w, 0.648, d + 0.302, 0x786653);
  p.box(x, 32.851, d + 0.107, w + 0.067, 0.336, 0.269, lead);
  p.box(x, 33.101, d - 0.053, w + 0.217, 0.68, 0.51, 0x655447);
  p.box(x, 33.704, d + 0.042, w + 0.35, 0.417, 0.682, lead);
  p.box(x, 34.012, d + 0.162, w + 0.427, 0.149, 0.751, 0x466460);
  if (f.dist > 151) return;
  for (let j = 0; j < Math.round(f.w / 1.511); j++) {
    const t = (j + 0.5) / Math.round(f.w / 1.511);
    p.box(t * f.w, 32.335, d * 0.6, 0.431, 0.542, d * 0.983, 0x62483c);
    if (j % 3 === 0) p.box(t * f.w + 0.221, 32.301, d * 0.839, 0.579, 0.068, 0.387, 0xb9a58c);
  }
}

function door(f, p, x, y, front) {
  const w = front ? 6.328 : 5.45,
    h = 7.96,
    depth = front ? 0.824 : 0.443;
  f.recess = arcade(f, y + h + 3.241, [
    [-Infinity, x - w / 2, 0],
    [x - w / 2, x + w / 2, depth],
    [x + w / 2, Infinity, 0],
  ]);
  const z = 0.17 - depth;
  p.box(x, y - 0.243, z - 0.128, w + 0.064, h + 3.5, 0.215, frame);
  p.glass(x, y + h + 0.291, z + 0.049, w - 0.25, 2.643, 4);
  p.box(x, y + h - 0.164, z + 0.083, w - 0.129, 0.602, 0.168, 0xbabcb5);
  if (front) p.sign(x, y + h - 0.147, z + 0.286, 1.01, 0.583, "105", null, coal);
  for (const s of [-1, 1]) {
    const a = x + s * w * 0.245;
    p.box(a, y, z + 0.061, w * 0.48, h - 0.209, 0.159, 0x788589);
    p.box(a - s * 0.878, y + 1.086, z + 0.207, 0.403, 5.706, 0.153, coal);
    p.glass(a - s * 0.878, y + 1.177, z + 0.296, 0.259, 5.51, 4);
    p.box(a - s * 1.202, y + 3.049, z + 0.293, 0.104, 1.327, 0.249, lead);
    p.box(a, y + 0.017, z + 0.186, w * 0.479, 0.561, 0.116, 0x817868);
    p.box(x + (s * w) / 2, y - 0.159, -depth / 2, 0.235, h + 3.4, depth + 0.285, burnt);
    p.box(x + s * (w / 2 + 0.237), y - 0.098, 0.173, 0.515, h + 3.049, 0.352, brick);
    p.box(x + s * (w / 2 + 0.222), y + h + 2.61, 0.209, 0.735, 0.329, 0.641, burnt);
  }
  p.box(x, y - 0.195, -depth * 0.47, w, 0.224, depth + 0.692, granite);
  p.box(x, y + h + 3.068, -depth * 0.36, w, 0.368, depth + 0.714, burnt);
  arched(p, x, y + h + 3.215, 0.21, w / 2 + 0.77, 0.924, y + h + 3.064, brick);
  archTrim(p, x, y + h + 3.126, 0.375, w / 2 + 0.746, 0.953, 0.373, fire);
  if (front) {
    p.box(x - 3.914, y + 9.191, 0.394, 0.336, 1.62, 0.437, cream);
    p.box(x + 4.063, y + 3.884, 0.35, 0.893, 1.41, 0.469, lead);
  }
}

function pediment(f, p) {
  const x = 12.32;
  // The round opening is recessed between two vertical members.
  p.form(
    [
      [-0.304, 34.03],
      [x, 40.134],
      [f.w + 0.164, 34.03],
    ],
    0.117,
    0x593e35,
  );
  for (const s of [-1, 1]) {
    const end = s < 0 ? -0.72 : f.w + 0.493;
    rail(p, end, 33.885, x, 40.195, 0.439, 1.107, 1.146, frame);
    rail(p, end, 34.416, x, 40.72, 0.749, 0.285, 1.42, lead);
    rail(p, end, 33.476, x, 39.858, 0.831, 0.143, 0.295, 0x88725e);
    p.box(x + s * 2.6, 34.129, 0.331, 0.338, 3.967, 0.451, frame);
  }
  p.box(x, 34.058, 0.439, 23.764, 0.336, 0.775, frame);
  disk(p, x, 36.36, 0.392, 1.262, iron);
  disk(p, x, 36.36, 0.443, 1.102, 0x2b3c4a);
  for (const [w, h] of [
    [0.116, 2.141],
    [2.24, 0.101],
  ])
    p.box(x, 36.36 - h / 2, 0.484, w, h, 0.134, 0x987e6b);
}

function cap(f, p) {
  if (f.roof?.length !== 25) return;
  const { X, Y, u, v } = f;
  for (const face of f.roof) {
    const tri = face.map(([a, b, y]) => [(a - X) * u + (b - Y) * v, (a - X) * v - (b - Y) * u, y]);
    seamedPlane(f, p, tri, ({ dx, dz }) => ({
      tone: dz < -0.4 ? 0x827e73 : dx > 0.4 ? 0x696861 : 0x747471,
      seam: 0x514f4d,
      courses: true,
      spacing: 0.822,
    }));
  }
  // The flat area carries two distinct pieces of plant in the City mesh.
  p.box(41.08, 44.451, -28.921, 40.77, 0.195, 16.83, 0x605a54);
  for (const [x, w] of [
    [31.24, 3.44],
    [43.97, 18.16],
  ]) {
    p.box(x, 50.521, -29.043, w + 0.216, 0.246, 7.31, 0x777775);
    for (const s of [-1, 1]) p.box(x + s * (w / 2 - 0.126), 50.63, -29.043, 0.242, 0.258, 6.99, 0x9a8378);
    if (f.fine)
      for (let j = 0; j < Math.floor(w / 1.5); j++)
        p.box(x - w / 2 + 0.7 + j * 1.49, 50.786, -29.1, 0.127, 0.132, 6.85, 0x845847);
  }
}
function upper(f, p) {
  if (f.base > 40) {
    f.kind = "metal";
    f.tone = 0x8a8680;
    p.box(f.w / 2, f.h - 0.444, 0.214, f.w + 0.166, 0.19, 0.371, lead);
    if (f.w > 14) {
      for (let i = 0; i < 3; i++) louvre(f, p, 3.02 + i * 6.01);
    }
  } else {
    p.box(f.w / 2, f.h - 0.342, 0.178, f.w + 0.204, 0.223, 0.451, burnt);
    p.box(f.w / 2, f.h - 0.144, 0.129, f.w + 0.431, 0.365, 0.675, granite);
  }
}
function louvre(f, p, x) {
  p.box(x, 0.694, 0.163, 4.909, 4.376, 0.368, 0x6b7171);
  if (f.dist < 176) for (let j = 0; j < 11; j++) p.box(x, 0.824 + j * 0.38, 0.343, 4.63, 0.155, 0.202, 0x969b9a);
}

function draw(f, p) {
  const { w, bearing } = f;
  if (f.base > 20) {
    upper(f, p);
    return;
  }
  cornice(f, p);
  p.box(w / 2, 4.69, 0.106, w, 0.234, 0.305, burnt);
  if (bearing > 104 && bearing < 107) {
    if (w < 26) {
      for (const a of [4.683, 10.751, 14.373, 20.512]) sash(f, p, a, true, true);
      for (const a of [4.683, 20.512]) sash(f, p, a, false, true);
      door(f, p, 12.611, 1.562, true);
      pediment(f, p);
      for (const a of [0.24, w - 0.24]) {
        p.column(a, 0.116, 0.466, 0.427, 32.73, iron);
        for (let j = 0; j < 5; j++) p.column(a, 1.584 + 6.33 * j, 0.466, 0.519, 0.146, 0x675342);
      }
      return;
    }
    for (const x of [w * 0.258, w * 0.752]) pair(f, p, x);
    if (f.fine) for (const x of [3.09, 12.21, 16.456, w - 3.18]) star(p, x, 18.841);
    if (f.front) {
      // The earlier white sign is absent from the later photograph.
      // Keep the discolored mounting patch and a few lighter repairs.
      p.box(14.57, 9.828, 0.106, 5.437, 3.112, 0.118, 0xb29580);
      if (f.fine)
        for (let i = 0; i < 22; i++) {
          p.box(
            12.212 + ((i * 7) % 11) * 0.455,
            10.088 + ((i * 5) % 13) * 0.191,
            0.176,
            0.573,
            0.312,
            0.044,
            i % 3 ? 0x996556 : 0xc0ac9c,
          );
        }
      p.box(26.8, 8.088, 0.274, 1.388, 1.938, 0.123, 0x355478);
      cap(f, p);
      approaches(f, p);
    }
  } else if (bearing > 284 && bearing < 288) {
    for (const a of [6.966, 21.031, 33.31, 49.321, 61.67, 75.31]) pair(f, p, a);
    sash(f, p, 41.26, true);
    door(f, p, 41.14, 5.777, false);
    if (f.fine) for (const x of [4, 12.172, 27.56, 54.819, 70.68, 78.1]) star(p, x, 18.841);
  } else {
    for (const frac of [0.119, 0.376, 0.624, 0.881]) pair(f, p, w * frac);
    p.column(w * 0.503, 0.271, 0.476, 0.366, 32.46, frame);
  }
}
