// The southern elevation connects two entrance courts at the former
// factory. The street number at both entries is the Concord Avenue one.
import { signature } from "../homes/roof-levels.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { facing, letters, light } from "./joinery.mjs";
import { planting, surface, shutter, lamp, roofAt } from "./shed-parts.mjs";

const zinc = 0x96a0a7,
  white = 0xd4d5d2,
  iron = 0x364149,
  charcoal = 0x30353a,
  silver = 0xc2c6c7,
  copper = 0xc9532b,
  umber = 0x7d321f;

export const spinelli = {
  12401: {
    address: "733 Concord Ave",
    bearing: 192.48,
    frontWidth: 132.35,
    upper: true,
    seams: true,
    groundSection: true,
    minW: 2,
    minH: 5,
    kind: "stucco",
    tone: zinc,
    roof: 0x42474c,
    floors: 1,
    requiresTerrain: true,
    displayShape: factory,
    paint: exterior,
    exteriorNote:
      "Filed at 24 Spinelli Place. The property and contractor views show two entrance courts and eleven pairs of orange window surrounds. The 2021 laser scan and City aerials guide the two remaining sawtooth ridges. Side and loading bays, finishes and smaller roof fittings are estimates.",
  },
};

function factory(shape, size) {
  if (size.base !== 8.67739486694336 || signature(shape) !== 1847417953) return shape;
  const v = shape.vertices,
    vertices = [],
    index = [],
    map = [];
  // Coordinates along and inward from the low south wall.
  const X = v[483],
    Y = v[484],
    dx = v[489] - X,
    dy = v[490] - Y,
    w = Math.hypot(dx, dy),
    u = dx / w,
    t = dy / w;
  function point(x, y, h) {
    const id = vertices.length / 3;
    vertices.push(X + x * u - y * t, Y + x * t + y * u, size.base + h);
    return id;
  }
  // The low roof is continuous beneath the 2010 sawtooth shapes.
  // Two separate equipment bodies have also gone by the 2021 flight.
  // Keep the upper floor, the housings still present and the rear stair.
  for (let i = 0; i < v.length / 3; i++) {
    if ((i >= 36 && i < 48) || (i >= 56 && i < 153)) continue;
    map[i] = vertices.length / 3;
    const j = 3 * i;
    // The west end of the long metal wall is about a foot in
    // front of the laser returns at the parapet. Move the matching
    // sill, intermediate and top corners together.
    if (i === 8 || i === 9 || i === 169) point(142.54, -19.66, v[j + 2] - size.base);
    else if (i >= 163 && i <= 168) {
      // The replacement glass corner is shorter in both directions.
      const x = i <= 164 ? 132.35 : i <= 166 ? 132.48 : 142.46;
      point(x, i <= 164 ? 0 : i <= 166 ? -15.43 : -15.34, v[j + 2] - size.base);
    } else vertices.push(v[j], v[j + 1], v[j + 2]);
  }
  // The low cap is two triangles. Split the next triangle on the
  // same new edge so the higher glass enclosure has no open seam.
  for (let j = 0; j < shape.index.length; j += 3) {
    if (j === 248 * 3 || j === 253 * 3 || j === 254 * 3) continue;
    const i = map[shape.index[j]];
    if (i !== undefined) index.push(i, map[shape.index[j + 1]], map[shape.index[j + 2]]);
  }
  function quad(a, b, c, d) {
    if (a !== b) index.push(a, b, c);
    if (c !== d) index.push(a, c, d);
  }
  // The corner glazing turns onto the west side below its own cap.
  const a = point(132.35, 0, 17.09),
    b = point(132.48, -15.43, 17.09),
    c = point(142.46, -15.34, 17.09),
    d = point(142.23, 0.029, 17.09),
    foot = point(142.23, 0.029, 14.563);
  index.push(map[168], map[12], foot, map[164], foot, map[155], foot, map[12], map[155]);
  quad(map[168], foot, d, c);
  quad(map[164], map[166], b, a);
  quad(map[166], map[168], c, b);
  quad(foot, map[164], a, d);
  quad(a, b, c, d);
  // A shallow crown runs the length of the building under two steep
  // folds. The back of each fold falls in about three feet. Join the
  // two profiles along their common valleys. Stop before the four
  // surveyed housings and retain the original slab beneath their curbs.
  const section = [
    [24.34, 0],
    [42.09, 0],
    [57.65, 7.3],
    [60.55, 5.94],
    [60.9, 0],
    [63.29, 0],
    [77.86, 7.29],
    [80.12, 6.33],
    [81.16, 0],
    [119, 0],
  ];
  // End faces drop onto the same ring. Sink the underside a
  // fraction of an inch into the old slab to keep the seam covered.
  const stations = [
    [10, 14.6],
    [35.5, 15.12],
    [35.5, 15.12, true],
    [133, 17.04, true],
    [230.1, 15.17, true],
    [230.1, 15.17],
    [252, 14.6],
  ];
  let last;
  for (const [x, z, fold] of stations) {
    const end = x === last?.x;
    const row = section.map(([y, h], j) => (end && !h ? last.row[j] : point(x, y, z + (fold ? h : 0))));
    const bottom = end ? last.bottom : section.map(([y]) => point(x, y, 14.53));
    const north = row.length - 1;
    for (let j = 1; j <= north; j++) {
      if (last) {
        quad(last.row[j - 1], row[j - 1], row[j], last.row[j]);
        if (!end) quad(last.bottom[j - 1], last.bottom[j], bottom[j], bottom[j - 1]);
      }
      if (x === 10) quad(bottom[j], bottom[j - 1], row[j - 1], row[j]);
      if (x === 252) quad(bottom[j - 1], bottom[j], row[j], row[j - 1]);
    }
    if (last && !end) {
      quad(last.bottom[0], bottom[0], row[0], last.row[0]);
      quad(bottom[north], last.bottom[north], last.row[north], row[north]);
    }
    last = { x, row, bottom };
  }
  const deck = 14.56285;
  const commercialMounts = { 8325: [deck, 19.49], 8327: [deck, 20.28], 8328: [deck, 26.27], 8329: [deck, 25.93] };
  return { ...shape, vertices: new Float32Array(vertices), index: new Uint32Array(index), commercialMounts };
}

function exterior(f, p) {
  const wall = (bearing, w) => facing(f, bearing, 0.12) && Math.abs(f.w - w) < 0.09;
  if (f.front) lowWing(f, p);
  else if (!f.base) {
    if (wall(284.29, 144.25)) spinelliWall(f, p);
    else if (wall(192.38, 99.29)) fins(f, p);
    else if (wall(281.99, 15.43)) vestibule(f, p, true);
    else if (wall(191.96, 9.98)) vestibule(f, p, false);
    else if (wall(101.42, 19.81)) east(f, p);
    else if (wall(191.19, 16.19)) smallDoor(f, p);
    else if (wall(104.44, 23.46)) highEnd(f, p, false);
    else if (wall(104.44, 121.11)) wing(f, p);
    else if (wall(12.26, 145.44)) rearBay(f, p, true);
    else if (wall(12.26, 103.56)) rearBay(f, p, false);
    else if (wall(281.44, 4.32)) {
      f.tone = white;
      coping(f, p, 31.29);
    }
  } else if (wall(281.42, 21.46)) highEnd(f, p, true);
  else if (wall(191.42, 13.84) || wall(281.42, 15.87)) {
    f.tone = white;
    coping(f, p, 30.54 - f.base);
    panels(f, p, [3.64, 8.73, 12.26], [18.35 - f.base, 25.83 - f.base], 30.54 - f.base);
  }
  return true;
}

function coping(f, p, z, width = 1.34) {
  p.box(f.w / 2, f.h - 0.03, -width / 2 + 0.037, f.w - 0.02, z - f.h, width, f.tone);
  p.box(f.w / 2, z, -width / 2 + 0.037, f.w, 0.19, width + 0.17, silver);
}
function panels(f, p, positions, rows, h) {
  if (!f.fine) return;
  for (const x of positions) p.box(x, 0.2, 0.026, 0.039, h - 0.23, 0.05, 0x5a6269);
  for (const y of rows) p.box(f.w / 2, y, 0.034, f.w - 0.04, 0.055, 0.046, 0x566068);
}
function reveal(f, p, x, y, w, h, accent) {
  const edge = accent ? copper : iron,
    q = accent ? 0.81 : 0.39;
  p.glass(x, y + 0.17, 0.158, w - 0.35, h - 0.34, 1);
  if (f.fine) {
    p.box(x, y, 0.045, w, h, 0.155, charcoal);
    p.box(x - w * 0.22, y + 0.19, 0.214, 0.097, h - 0.38, 0.094, iron);
  }
  for (const side of [-1, 1]) {
    p.box(x + (side * (w - 0.15)) / 2, y, q / 2, 0.15, h, q + 0.04, edge);
    p.box(x, side > 0 ? y + h - 0.14 : y, q / 2, w - 0.27, 0.14, q + 0.043, side > 0 ? umber : edge);
    if (f.fine && accent)
      p.box(x + (side * (w - 0.21)) / 2, y + 0.08, q + 0.03, 0.21, h - 0.16, 0.065, side < 0 ? 0xe1794c : umber);
  }
}
function dome(f, p, x, y) {
  p.column(x, y - 0.19, 1.13, 1.25, 0.17, white);
  p.column(x, y - 0.03, 1.13, 1.49, 0.14, iron);
  p.column(x, y + 0.1, 1.13, 1.17, 0.18, zinc);
  p.box(x, y + 0.12, 0.66, 0.175, 0.14, 1.34, iron);
}
function fins(f, p) {
  f.tone = 0x717d85;
  coping(f, p, 31.32);
  const step = 8.91,
    left = (f.w - step * 10) / 2;
  const posts = [];
  for (let i = 0; i < 11; i++) {
    const x = left + i * step;
    posts.push(x - 2.05, x + 2.05);
    for (const y of [4.34, 18.48]) reveal(f, p, x, y, 4.1, 7.5, true);
    if (i === 2 || i === 5 || i === 9) dome(f, p, x - 3.78, 26.61);
  }
  panels(f, p, posts, [4.24, 11.92, 15.19, 18.4, 26.09], 31.28);
  surface(
    f,
    p,
    [
      [0, 0.1],
      [f.w - 13, 0.1],
      [f.w - 13, 4.18],
      [0, 4.18],
    ],
    0x796247,
  );
  for (const [a, b] of [
    [6.1, 22.35],
    [54.1, 74.6],
    [77.1, 85.7],
  ]) {
    planting(f, p, a, b, [1.94, 2.14, 2.19, 2.08, 1.9], ground(f, (a + b) / 2, 2.4) - 0.18, 2.49, 1.36);
  }
}
function highEnd(f, p, top) {
  f.tone = top ? 0xa7adb0 : 0x848b92;
  coping(f, p, 31.3 - f.base);
  const centers = top ? [8.04, 15.75] : [8.24, 16.02];
  for (const x of centers) {
    if (!top) reveal(f, p, x, 4.35, 4.13, 7.45, false);
    reveal(f, p, x, 18.51 - f.base, 4.13, 7.46, top);
  }
  panels(
    f,
    p,
    centers.flatMap((x) => [x - 2.07, x + 2.07]),
    (top ? [18.42, 26.05] : [4.2, 11.9, 15.33, 18.42, 26.05]).map((y) => y - f.base),
    31.3 - f.base,
  );
  if (!top) dome(f, p, 12.45, 28.21);
}

// The pane divisions run through both elevations of the glass box.
// Only the face looking down the low wing has doors.
function lobby(f, p, grid, y, door, transom, head) {
  const foot = ground(f, door === null ? f.w / 2 : grid[door + 1]);
  for (const x of grid) {
    if (door !== null && x === grid[door + 1]) {
      p.box(x, foot - 0.26, 0.223, 0.173, y - foot + 0.25, 0.27, white);
      p.box(x, transom, 0.223, 0.173, head - transom, 0.27, white);
    } else p.box(x, foot - 0.26, 0.223, 0.173, head - foot + 0.25, 0.27, white);
  }
  for (let j = 1; j < grid.length; j++) {
    const l = grid[j - 1],
      r = grid[j],
      x = (l + r) / 2,
      w = r - l - 0.16;
    const leaf = door !== null && (j === door + 1 || j === door + 2);
    if (leaf) {
      p.glass(x, foot + 0.22, 0.144, w - 0.22, y - foot - 0.33, 3, 0.896);
      for (const a of [l + 0.127, r - 0.127]) p.box(a, foot + 0.052, 0.211, 0.159, y - foot - 0.05, 0.198, silver);
      p.box(x, foot, 0.227, w, 0.281, 0.22, silver);
      p.box(x, y - 0.104, 0.236, w, 0.15, 0.245, white);
      p.box(x, foot + 3.34, 0.268, w, 0.207, 0.189, white);
      const a = j === door + 1 ? r - 0.39 : l + 0.39;
      p.box(a, foot + 3.12, 0.433, 0.094, 1.18, 0.111, iron);
      if (f.fine) for (const h of [3.21, 4.12]) p.box(a, foot + h, 0.34, 0.099, 0.082, 0.25, iron);
    } else {
      p.glass(x, foot + 0.36, 0.146, w, transom - foot - 0.436, 2, 0.896);
      p.box(x, foot + 0.064, 0.179, w, 0.299, 0.22, silver);
      p.box(x, foot + 2.69, 0.232, w, 0.169, 0.181, silver);
    }
    if (head - transom > 0.66) p.glass(x, transom + 0.081, 0.146, w, head - transom - 0.16, 5);
  }
  const l = grid[0],
    r = grid.at(-1);
  for (const h of [transom, head]) p.box((l + r) / 2, h - 0.088, 0.243, r - l, 0.174, 0.26, white);
  if (door !== null) {
    if (transom > y + 0.6)
      p.glass(grid[door + 1], y + 0.107, 0.148, grid[door + 2] - grid[door] - 0.18, transom - y - 0.164, 2, 0.896);
    p.box(grid[door + 1], y - 0.05, 0.263, grid[door + 2] - grid[door], 0.162, 0.226, white);
    p.box(grid[door + 1], foot - 0.058, 0.44, grid[door + 2] - grid[door] + 0.36, 0.126, 1.12, silver);
  }
}

function vestibule(f, p, entry) {
  f.tone = white;
  const grid = entry ? [0.18, 2.93, 5.94, 8.96, 11.98, f.w - 0.14] : [0.14, 3.49, 6.77, f.w - 0.14];
  lobby(f, p, grid, 9.21, entry ? 2 : null, 11.91, 16.83);
  p.box(f.w / 2, 16.88, 0.051, f.w + 0.105, 0.28, 0.78, silver);
  if (entry) {
    letters(f, p, 8.98, 9.79, 0.193, 2.84, 1.24, "733", white);
    surface(
      f,
      p,
      [
        [0, 11.73],
        [8.94, 11.73],
        [8.94, 23.04],
        [0, 23.04],
      ],
      0x6f5138,
      0.424,
    );
    for (const x of [3.16, 8.39]) post(f, p, x, 12.96);
    p.box(4.71, ground(f, 4.71, 17.51) - 0.17, 17.51, 7.11, 1.73, 2.07, 0xb2aea5);
    if (f.fine) {
      for (let i = 0; i < 9; i++) p.box(12.32 + i * 0.316, 1.85, 0.164, 0.058, 9.92, 0.084, 0xa0aba1);
    }
  } else {
    for (const x of [1.13, 3.48, 5.83, 8.18]) loop(f, p, x, 3.61);
  }
}

function post(f, p, x, d) {
  const h = ground(f, x, d);
  p.column(x, h - 0.31, d, 0.58, 3.29, iron);
  p.column(x, h + 2.93, d, 0.543, 0.351, white);
  p.column(x, h + 3.24, d, 0.59, 0.237, charcoal);
}
function loop(f, p, x, d) {
  if (!f.fine) return;
  const foot = ground(f, x, d);
  for (const t of [d - 1, d + 1]) {
    p.column(x, foot - 0.124, t, 0.13, 2.15, silver);
    p.column(x, foot - 0.12, t, 0.389, 0.21, zinc);
  }
  const point = (i, r, a) => [
    x + a,
    foot + 2 + r * Math.sin((i * Math.PI) / 8),
    d + r * Math.cos((i * Math.PI) / 8),
  ];
  for (let i = 0; i < 8; i++) {
    for (const a of [-0.062, 0.062])
      p.form(
        [point(i, 1.064, a), point(i, 0.936, a), point(i + 1, 0.936, a), point(i + 1, 1.064, a)],
        0,
        silver,
        "side",
      );
    for (const r of [0.936, 1.064])
      p.form(
        [point(i, r, 0.062), point(i, r, -0.062), point(i + 1, r, -0.062), point(i + 1, r, 0.062)],
        0,
        r > 1 ? silver : zinc,
        "plan",
      );
  }
}

function east(f, p) {
  f.tone = white;
  coping(f, p, 30.58);
  const grid = [3.04, 6.08, 9.16, 12.27, 15.68];
  lobby(f, p, grid, 8.98, 1, 9.15, 11.68);
  p.box(9.55, 11.69, 3.7, 12.57, 1.19, 7.68, zinc);
  p.box(9.55, 11.59, 3.8, 12.78, 0.15, 7.67, white);
  p.box(9.55, 12.8, 3.79, 12.68, 0.156, 7.59, silver);
  letters(f, p, 9.38, 13.08, 7.35, 4.84, 2.57, "733", 0x9ca1aa);
  if (f.fine) {
    p.box(9.36, 12.89, 7.2, 5, 0.33, 0.18, iron);
    for (const x of [5.95, 9.14, 12.34]) p.box(x, 11.51, 5.6, 0.61, 0.101, 0.61, 0xedead8);
  }
  p.apron(
    [
      [0, 0],
      [f.w, 0],
      [f.w, 13.61],
      [7.5, 13.61],
      [7.5, 16.55],
      [0, 16.55],
    ],
    0xb8b5ac,
  );
  surface(
    f,
    p,
    [
      [0.08, 8.45],
      [5.87, 8.45],
      [5.87, 16.38],
      [0.08, 16.38],
    ],
    0x72543b,
    0.431,
  );
  planting(f, p, 0.39, 5.42, [1.53, 1.94, 1.71, 1.69], ground(f, 2.5, 12.66) - 0.15, 12.66, 1.11);
  post(f, p, 6.12, 13.76);
  p.apron(
    [
      [7.5, 13.61],
      [f.w, 13.61],
      [f.w, 21],
      [14.8, 20.94],
      [9.91, 19.77],
      [7.5, 16.55],
    ],
    0xc2bdb2,
  );
  panels(f, p, [2.77, 6.14, 9.39, 12.61, 15.98], [11.91, 18.24, 25.46], 30.58);
}
function smallDoor(f, p) {
  f.tone = white;
  coping(f, p, 31.29);
  const y = ground(f, 2.94);
  p.box(2.94, y - 0.087, 0.061, 3.71, 7.36, 0.165, silver);
  p.box(2.94, y + 0.038, 0.163, 3.38, 7.09, 0.118, 0xdddcd5);
  p.box(2.94, y - 0.058, 0.41, 3.94, 0.14, 1.01, zinc);
  p.box(1.64, y + 3.24, 0.29, 0.51, 0.116, 0.21, iron);
  p.box(3.38, y + 7.91, 0.169, 0.84, 0.19, 0.4, iron);
  panels(f, p, [0.9, 4.98, 10.16, 15.6], [11.81, 18.24, 25.46], 31.28);
}

function lowCoping(f, p, length = f.w) {
  f.tone = 0xb2b3b0;
  p.box(length / 2, 11.76, 0.164, length, 0.39, 0.38, iron);
  p.box(length / 2, 12.15, 0.165, length, 1.4, 0.42, 0x7d8284);
  p.box(length / 2, 13.54, 0.681, length, 1.22, 1.42, zinc);
  p.box(length / 2, 14.7, 0.665, length + 0.06, 0.151, 1.48, silver);
  p.box(length / 2, 0.05, 0.044, length, 1.74, 0.109, 0x929391);
}
function slot(f, p, x, w = 3.5, h = 5.12) {
  const base = 4.55;
  light(f, p, x, base, w, h, { frame: charcoal, kind: 1, z: 0.22, rows: h > 6 ? 2 : 1, split: 0.763 });
  if (f.fine) p.box(x, base - 0.15, 0.184, w + 0.52, 0.132, 0.495, zinc);
}
function sconce(f, p, x) {
  p.box(x, 5.71, 0.264, 0.66, 2.81, 0.568, white);
  if (f.fine) p.box(x - 0.065, 5.84, 0.568, 0.49, 2.55, 0.1, 0xeae9df);
}
function lowWing(f, p) {
  lowCoping(f, p, 128.73);
  const joints = [];
  function opening(x, w, h) {
    slot(f, p, x, w, h);
    joints.push(x - w / 2, x + w / 2);
  }
  for (const x of [5.91, 11.86, 21.57, 27.47, 85.37, 91.32, 101.83, 107.79, 118.11, 124.04]) opening(x, 3.45, 5.09);
  for (const x of [36.25, 44.16, 52.05, 60, 67.98, 75.9]) opening(x, 5.03, 6.91);
  panels(f, p, joints, [4.37, 9.81, 11.64], 11.76);
  for (const x of [9, 32.12, 56.77, 82, 105.39]) sconce(f, p, x);
  // At the near end the paving outline was recorded before the
  // vestibule got shorter. Carry the new walk to the same parking edge.
  p.apron(
    [
      [108.86, 0.01],
      [132.52, 0.01],
      [132.5, 15.48],
      [142.39, 15.5],
      [142.34, 24.42],
      [113.95, 24.62],
      [110.56, 23.07],
      [108.72, 19.84],
    ],
    0xc0bcb4,
  );
  if (f.fine) {
    for (const x of [5.78, 9.24, 13.44, 16.52, 107.39])
      planting(f, p, x - 1.44, x + 1.42, [1.64], ground(f, x, 1.79) - 0.25, 1.79, 1.27);
  }
  ridgePlant(f, p);
}
function triplet(f, p, x) {
  light(f, p, x, 4.18, 13.57, 7.47, { frame: iron, z: 0.22, cols: 3, rows: 2, split: 0.768 });
  p.box(x, 3.75, 0.258, 14.12, 0.26, 0.65, zinc);
  for (const a of [x - 2.19, x + 2.19]) p.box(a, 4.08, 0.31, 0.23, 7.5, 0.219, iron);
}
function wing(f, p) {
  lowCoping(f, p);
  // Seen receding behind the lit east entrance. The last slots beyond
  // the end of the contractor view are a continuation of that rhythm.
  for (const x of [5.61, 11.16, 41.81, 47.49]) slot(f, p, x, 3.18, 5.12);
  triplet(f, p, 26.69);
  for (const x of [62.55, 78.71, 95.24, 110.63]) light(f, p, x, 5.84, 6.19, 3.39, { cols: 2, kind: 4 });
  for (const x of [8.39, 44.62, 77.34, 107.91]) dome(f, p, x, 10.74);
  panels(
    f,
    p,
    [
      3.89, 7.26, 9.47, 12.82, 19.67, 33.74, 40.12, 43.44, 45.79, 49.18, 59.32, 65.88, 75.47, 82.06, 92.04, 98.38,
      107.51, 113.71,
    ],
    [4.33, 9.83],
    11.75,
  );
  planting(
    f,
    p,
    16.21,
    37.08,
    [1.49, 1.72, 1.39, 1.17, 1.63, 1.64, 1.39, 1.56],
    ground(f, 25.07, 2.1) - 0.3,
    2.1,
    1.41,
  );
}
function spinelliWall(f, p) {
  lowCoping(f, p);
  for (const x of [111.55, 117.45, 129.93, 135.62]) slot(f, p, x);
  triplet(f, p, 95.77);
  for (const x of [19.32, 35.88, 52.19, 68.54]) light(f, p, x, 5.66, 6.11, 3.53, { kind: 4, cols: 2 });
  for (const x of [23.62, 58.71, 86.17, 123.23]) dome(f, p, x, 10.67);
  panels(
    f,
    p,
    [
      16.14, 22.54, 32.66, 39.1, 48.98, 55.41, 65.26, 71.77, 88.65, 102.92, 109.77, 113.36, 115.63, 119.27, 128.11,
      131.76, 133.81, 137.45,
    ],
    [4.37, 9.81],
    11.75,
  );
}

// The north runs are clear in both the 2023 and 2026 flights. The
// 2021 returns distinguish ducts from the deck and from the taller
// housings. The existing survey supplies the four independent units.
function ridgePlant(f, p) {
  if (!f.roof?.length || Math.abs(f.w - 132.35) > 0.04) return;
  const at = roofAt(f),
    alloy = 0xb1b5b5,
    curb = 0x686e70;
  const support = (x, y, w, d, level) => {
    const deck = at(x, y);
    if (Number.isFinite(deck) && deck < level) p.box(x, deck - 0.15, -y, w, level - deck + 0.16, d, curb);
  };
  for (const [x, y, w, d, z] of [
    [28.54, 116.39, 8.24, 20.83, 24.15],
    [237.18, 79.15, 10.57, 8.18, 21.28],
    [203.8, 37.38, 8.11, 5.14, 20.4],
    [221.67, 37.31, 8.48, 5.76, 19.6],
    [221.82, 28.4, 8.16, 4.12, 19.46],
    [238.93, 28.78, 5.93, 3.59, 18.78],
    [145.5, 112.31, 4.21, 5.02, 21.08],
    [223.31, 126.96, 8.5, 8.83, 19.88],
    [174.48, 126.08, 4.33, 13.29, 19.67],
  ]) {
    const bottom = at(x, y);
    if (!Number.isFinite(bottom) || bottom > z - 0.86) continue;
    support(x, y, w - 0.41, d - 0.39, bottom + 0.54);
    p.box(x, bottom + 0.51, -y, w, z - bottom - 0.68, d, alloy);
    p.box(x, z - 0.18, -y, w + 0.21, 0.19, d + 0.21, 0xd4d4cd);
    if (f.fine && z - bottom > 1.42) {
      p.box(x, bottom + 0.96, -y + d * 0.5, w - 0.96, Math.max(0.19, z - bottom - 1.81), 0.192, iron);
      for (let t = 1; t < d / 4; t++) p.box(x, z + 0.012, -y + d * 0.5 - 4 * t, w, 0.048, 0.065, curb);
    }
  }
  function duct(x, y, X, Y, width, top) {
    const L = Math.hypot(X - x, Y - y),
      turn = Math.atan2(Y - y, X - x);
    p.box((x + X) / 2, top - width * 0.61, -(y + Y) / 2, L, width * 0.61, width, 0xc9ccc9, 0, turn);
    const count = Math.max(1, Math.floor(L / 8));
    for (let k = 0; k < count; k++) {
      const t = (k + 0.5) / count,
        a = x + t * (X - x),
        b = y + t * (Y - y);
      if (k % 2 === 0) support(a, b, 0.87, 1.12, top - width * 0.61);
      if (f.fine) p.box(a, top - width * 0.61, -b, 0.124, width * 0.61 + 0.083, width + 0.075, alloy, 0, turn);
    }
  }
  duct(81.14, 127.43, 161.25, 128.01, 5.72, 20.18);
  duct(81.14, 116.62, 81.14, 130.27, 5.86, 21.48);
  duct(161.19, 125.31, 161.19, 145.1, 5.97, 20.31);
  duct(11.89, 124.54, 23.84, 124.54, 5.44, 21.87);
  duct(11.89, 98.37, 11.89, 127.28, 5.81, 20.48);
  duct(11.88, 98.78, 17.21, 93.31, 5.79, 20.45);
  duct(17.21, 93.82, 17.21, 83.18, 5.73, 20.47);
  duct(32.54, 102.87, 41.97, 102.87, 3.37, 20.39);
  for (const dy of [-1, 1]) {
    duct(41.63, 102.87, 48.03, 102.87 + dy * 5.26, 2.44, 20.07);
    duct(47.7, 102.87 + dy * 5.26, 64.02, 102.87 + dy * 5.26, 2.49, 20.05);
  }
  if (!f.fine) return;
  for (const [x, y, top, w] of [
    [28.61, 73.15, 18.27, 1.78],
    [87.88, 91.14, 19.67, 1.49],
    [144.1, 28.26, 20.1, 1.77],
    [150.96, 118.87, 20.4, 1.32],
    [187.93, 99.38, 19.65, 1.04],
    [202.47, 96.32, 19.54, 1.08],
    [207.18, 111.38, 20.21, 1.4],
  ]) {
    const b = at(x, y);
    if (!Number.isFinite(b) || b >= top - 0.39) continue;
    p.column(x, b - 0.11, -y, w, top - b - 0.086, zinc);
    p.column(x, top - 0.22, -y, w + 0.28, 0.242, silver);
  }
}
function rearBay(f, p, east) {
  f.tone = 0x99a2a6;
  p.box(f.w / 2, 13.81, 0.19, f.w, 0.66, 0.47, zinc);
  p.box(f.w / 2, 14.46, 0.18, f.w, 0.23, 0.51, silver);
  p.box(f.w / 2, 0, 0.037, f.w, 1.87, 0.112, 0x7a7773);
  const x = east ? 64.28 : 13.61;
  const sill = ground(f, x);
  shutter(f, p, x, 3.58, sill, sill + 7.66, zinc, iron);
  lamp(f, p, x, sill + 8.22);
  for (const a of east ? [12.4, 29.83, 47.18, 101.78, 121.16] : [33.72, 51.06, 81.13]) {
    p.box(a, 7.4, 0.093, 4.37, 3.6, 0.25, iron);
    for (let j = 0; j < (f.fine ? 12 : 4); j++)
      p.box(a, 7.58 + j * (f.fine ? 0.277 : 0.812), 0.249, 4.02, 0.135, 0.234, 0x788286);
  }
}
