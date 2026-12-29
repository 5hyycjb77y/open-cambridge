// The address record spans both streets. The long wall on Spring fixes
// the roof axes. The glass entrance faces the court off Hurley instead.
import { signature } from "../homes/roof-levels.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { facing, letters, light } from "./joinery.mjs";
import { roofAt, planting, surface, shutter, lamp } from "./shed-parts.mjs";
import { arcade } from "./arcade.mjs";

const white = 0xe4e0d9,
  rib = 0x596169,
  black = 0x292b30,
  iron = 0x434649,
  grey = 0x808384,
  joint = 0x97938c,
  flashing = 0xc5c7c6,
  silver = 0xd7dad7;

export const hurleyLab = {
  15020: {
    address: "11 Hurley St",
    bearing: 9.57,
    frontWidth: 106.92,
    groundSection: true,
    kind: "stucco",
    tone: white,
    roof: 0x646869,
    floors: 2,
    upper: true,
    seams: true,
    requiresTerrain: true,
    displayShape: laboratory,
    paint: exterior,
    exteriorNote:
      "The City files the building at 14–24 Spring. The 11 Hurley address point and three property views locate the glass corner, two canopies, revolving door and screened roof plant. The 2021 laser scan guides the roof and both surveyed housings. Hidden service openings, finishes and equipment details are estimates.",
  },
};

const east = 27.24,
  north = 21.39,
  link = 17.39,
  corner = 23.75,
  west = 28.55,
  middle = 30.72,
  coping = 32.14,
  enclosure = 43.16;
const levels = {
  2880: east,
  2330: north,
  1890: link,
  2550: corner,
  3030: west,
  3360: middle,
  4365: enclosure,
};
const commercialMounts = { 2076: [north, 25.76], 2077: [corner, 24.74] };

function laboratory(shape, size) {
  if (size.base !== 8.059272766113281 || signature(shape) !== 1149236499) return shape;
  // In this particular 2010 mesh the 36 separate, open-bottomed
  // equipment boxes have no shared corners with the building. Follow
  // the later roof image for those. Keep the continuous shell, the
  // open mechanical court and the narrow parapet on Second Street.
  const v = shape.vertices,
    vertices = [],
    index = [],
    map = [];
  for (let i = 0; i < v.length / 3; i++) {
    if (i >= 32 && i < 320) continue;
    map[i] = vertices.length / 3;
    const j = i * 3,
      key = Math.round((v[j + 2] - size.base) * 100);
    const level = i < 32 && key === 3360 ? coping : levels[key];
    vertices.push(v[j], v[j + 1], level === undefined ? v[j + 2] : size.base + level);
  }
  for (const vertex of shape.index) if (map[vertex] !== undefined) index.push(map[vertex]);
  return { ...shape, vertices: new Float32Array(vertices), index: new Uint32Array(index), commercialMounts };
}

function exterior(f, p) {
  if (f.front) {
    spring(f, p);
    plant(f, p);
  } else if (f.base) {
    if (Math.abs(f.base - middle) < 0.04) {
      f.tone = flashing;
      f.kind = "metal";
    }
  } else {
    const wall = (bearing, width) => facing(f, bearing, 0.12) && Math.abs(f.w - width) < 0.09;
    if (wall(189.57, 107.8)) entrance(f, p);
    else if (wall(99.57, 34.72)) returnWall(f, p);
    else if (wall(99.57, 118.26)) narrowLights(f, p);
    else if (wall(189.57, 59.69)) ribbon(f, p, 0, 53.6, middle);
    else if (wall(189.56, 54.77)) ribbon(f, p, 11.8, f.w, west);
    else if (wall(189.56, 45.62)) ribbon(f, p, 0, 0, coping);
    else service(f, p);
  }
  return true;
}

// The Spring and Second address points constrain the service
// entrances. Their small lights and the repeated bays are estimates.
function sideDoor(f, p, x) {
  const foot = ground(f, x);
  p.box(x, foot - 0.086, 0.165, 4.25, 8.17, 0.342, iron);
  p.glass(x, foot + 0.476, 0.376, 3.08, 6.97, 3, 0.896);
  p.box(x + 1.17, foot + 2.84, 0.479, 0.14, 1.53, 0.18, flashing);
  p.box(x, foot + 8.04, 1.35, 5.9, 0.349, 2.81, black);
  p.box(x, foot + 8.055, 2.78, 5.886, 0.134, 0.092, silver);
  lamp(f, p, x - 2.94, 6.74);
}

function spring(f, p) {
  cladding(f, p, 0, 0, east);
  const options = { kind: 5, frame: iron, bar: 0.162 };
  for (const [a, b, n] of [
    [6.22, 21.47, 3],
    [27.49, 53.89, 5],
    [60.7, 97.66, 7],
  ]) {
    const w = (b - a) / n;
    for (let i = 0; i < n; i++) {
      const x = a + (i + 0.5) * w;
      light(f, p, x, 16.47, w - 0.23, 6.97, options);
      light(f, p, x, 3.33, w - 0.23, 6.69, options);
    }
  }
  sideDoor(f, p, 24.47);
  p.apron?.(
    [
      [0.08, 0.08],
      [3.36, 0.08],
      [3.92, 29.67],
      [0.08, 29.67],
    ],
    0x776356,
  );
  p.apron?.(
    [
      [104.64, 0.08],
      [f.w - 0.05, 0.08],
      [f.w - 0.05, 31.44],
      [104.06, 31.44],
    ],
    stoneTint,
  );
}
// In the Spring frame x runs towards Second, y into the building.
// Guard all additions on the roofs which carry the two main banks.
// Keep both City housings in the survey layer with their original IDs.
function plant(f, p) {
  const at = roofAt(f);
  if (
    Math.abs(at(46, 92) - east) > 0.005 ||
    Math.abs(at(144, 103) - middle) > 0.005 ||
    Math.abs(at(174, 10) - link) > 0.005
  )
    return;
  const casing = 0xd9d8ce,
    vent = 0x757872;
  function cabinet(x, y, w, d, z, top, tone = casing) {
    p.box(x, z - 0.025, -y, w, top - z + 0.025, d, tone);
    if (f.fine) {
      p.box(x, top - 0.161, -y, w + 0.19, 0.17, d + 0.19, silver);
      if (top > z + 2.8) p.box(x, z, -y, w + 0.24, 0.387, d + 0.24, vent);
    }
  }

  // The long enclosure is hollow, with two sixteen-fan banks on
  // separate risers. There is open floor between the risers and door.
  const deck = 33.74;
  p.box(138.34, middle - 0.036, -114.86, 43.71, deck - middle + 0.036, 29.13, grey);
  for (const [y, z] of [
    [107.29, 41.35],
    [123.27, 41.48],
  ]) {
    cabinet(138.19, y, 37.88, 8.23, deck, z - 0.58, silver);
    for (let i = 0; i < 8; i++) {
      const x = 122.04 + 4.427 * i;
      if (f.fine) p.box(x - 2.17, deck + 0.13, -y, 0.119, z - deck - 0.62, 8.3, flashing);
      for (const offset of [-1.86, 1.86]) {
        p.column(x, z - 0.591, -y - offset, 3.49, 0.612, 0x88432c);
        if (f.fine) {
          p.column(x, z + 0.012, -y - offset, 2.86, 0.058, 0x3b3735);
          p.column(x, z + 0.067, -y - offset, 0.736, 0.129, 0x7c4d38);
        }
      }
    }
  }
  for (const x of [116.94, 123.06, 131.44, 139.83, 147.74, 156.59]) {
    const top = x === 147.74 ? 35.7 : 33.28;
    cabinet(x, 93.14, 4.03, 3.78, middle, top);
    p.column(x, top - 0.02, -93.14, 1.06, 1.62, flashing);
  }

  // Higher air handlers along the east edge. The access bridge sits
  // above the change of level. The two flights meet the low membrane.
  const bridge = 34.56;
  p.box(136.17, middle - 0.063, -70.02, 53.66, bridge - middle + 0.063, 31.33, grey);
  p.box(108.17, bridge - 0.39, -70.18, 5.69, 0.377, 31.28, flashing);
  p.box(133.93, bridge - 0.394, -54.53, 55.04, 0.382, 3.56, flashing);
  cabinet(118.45, 75.26, 18.53, 20.88, bridge, 43.96);
  cabinet(131.45, 74.12, 7.28, 15.97, bridge, 41.76, flashing);
  cabinet(153.68, 72.79, 11.42, 26, bridge, 45.97);
  cabinet(143.21, 73.66, 3.85, 18.33, bridge, 38.84, flashing);
  for (const y of [70.49, 77.02, 83.37]) {
    p.column(111.84, 43.9, -y, 4.21, 5.73, casing);
    p.column(111.84, 49.56, -y, 4.31, 0.23, flashing);
    p.column(111.84, 49.75, -y, 3.41, 0.069, vent);
    p.box(109.09, bridge + 0.87, -y, 0.16, 7.71, 4.22, grey);
    p.box(108.96, bridge + 0.996, -y, 0.171, 7.46, 3.96, silver);
    p.box(108.83, bridge + 6.54, -y - 0.79, 0.136, 1.49, 1.42, iron);
  }
  cabinet(121.82, 77.08, 4.46, 3.89, 43.96, 48.22, silver);
  p.box(109.938, 32.08, -98.75, 0.31, 7.67, 5.28, iron);
  p.box(109.77, 32.18, -98.75, 0.172, 7.27, 4.99, flashing);
  p.box(109.42, 39.65, -98.75, 1.6, 0.3, 5.55, rib);
  p.box(108.5, 31.81, -98.75, 3.37, 0.43, 5.25, flashing);
  stairs(98.75, 32.24, 8);
  stairs(59.53, bridge, 11);
  function stairs(y, top, n) {
    const left = 101.07,
      right = 106.93,
      rise = (top - east) / n,
      run = (right - left) / n;
    for (let i = 0; i < n; i++)
      p.box(left + (i + 0.5) * run, east + rise * (i + 1) - 0.133, -y, run + 0.06, 0.133, 4.73, flashing);
    for (const d of [-2.29, 2.29]) {
      const railAt = (h, t) => rail(p, left, east + h, right, top + h, -y + d, t, t, silver);
      railAt(0.036, 0.251);
      railAt(3.49, 0.166);
      for (const x of [left, right])
        p.box(x, x === left ? east : top - 0.17, -y + d, 0.149, 3.62, 0.149, silver);
    }
  }
  if (f.fine) {
    for (const [y, d] of [
      [71.98, 19.79],
      [56.37, 1.76],
    ]) {
      for (const h of [1.53, 3.37]) p.box(105.421, bridge + h, -y, 0.147, 0.147, d, silver);
      for (let i = 0, n = Math.ceil(d / 5); i <= n; i++)
        p.box(105.421, bridge - 0.06, -y - d / 2 + (i * d) / n, 0.16, 3.55, 0.16, silver);
    }
  }

  // Paired high cases and lower runs on the roof behind Spring.
  for (const x of [119.54, 148.23]) {
    cabinet(x, 17.19, 10.74, 35.65, north, 35.54);
    if (f.fine) for (let j = 0; j < 7; j++) p.box(x, 35.54, -2.41 - 4.91 * j, 10.78, 0.094, 0.115, flashing);
  }
  cabinet(134.06, 17.43, 17.83, 31.77, north, 26.25, grey);
  for (const x of [127.39, 140.74]) {
    for (const y of [6.76, 11.61, 16.88]) {
      p.column(x, 26.19, -y, 1.46, 7.26, silver);
      p.column(x, 33.39, -y, 1.82, 0.29, vent);
    }
  }
  // Narrow duct crossing the step at y=52.
  cabinet(114.37, 50.46, 11.26, 11.89, north, 34.44, flashing);
  for (const x of [109.13, 116.01, 119.03]) p.box(x, 34.45, -48.96, 0.22, 0.15, 8.95, grey);
  for (const y of [1.24, 11.23, 19.34, 26.58, 35.68]) cabinet(162.84, y, 4.55, 3.12, north, 23.28);
  cabinet(130.26, -38.46, 3.1, 4.23, north, 25.53);

  // Large east curb and the three translucent panels left alongside
  // the original stair. The five lights near Spring are on a lower wing.
  cabinet(45.8, 89.67, 10.4, 7.95, east, 32.97, rib);
  for (const x of [78.58, 86.08, 93.83]) {
    cabinet(x, 67.29, 6.21, 3.96, east, 28.19);
    p.box(x, 28.19, -67.29, 5.37, 0.083, 3.12, 0xa6b8b2);
  }
  cabinet(100.45, 67.44, 4.26, 3.58, east, 29.71, grey);
  // The oblique view resolves five cases on short legs, with two
  // taller units behind. The eastern pair of marks first shows in
  // the 2023 aerial. Its heights come from the photograph.
  for (const [x, y, top] of [
    [46.41, 16.11, 33.67],
    [52.02, 16.11, 33.67],
    [41.56, 22.94, 32.26],
    [46.93, 22.94, 32.26],
    [30.58, 20.28, 32.08],
  ]) {
    cabinet(x, y, 4.08, 1.87, east + 1.39, top);
    for (const dx of [-1.58, 1.58]) {
      p.box(x + dx, east - 0.03, -y, 0.226, 1.47, 1.64, flashing);
      p.box(x + dx, east - 0.04, -y, 0.44, 0.28, 2.68, iron);
    }
    if (f.fine) {
      p.box(x, east + 1.82, -y - 0.975, 3.17, top - east - 2.18, 0.159, joint);
      if (top > 33) p.box(x, 31.17, -y - 1.06, 4.1, 0.106, 0.153, iron);
    }
  }
  cabinet(30.4, 25.7, 2.37, 2.16, east, 28.71, iron);
  p.box(30.4, 28.67, -25.7, 2.69, 0.48, 2.42, casing);
  cabinet(35.9, 42.69, 3.19, 2.88, east, 27.86);
  p.column(35.9, 27.83, -42.69, 0.174, 3.94, silver);
  // Long laps visible across the dark roof in the overhead views.
  for (let y = 9.61; y < 116; y += 9.83) p.box(53.63, east - 0.018, -y, 105.72, 0.053, 0.137, 0x707577);
  for (let i = 0; i < 5; i++) {
    const x = 176.84 + 11.76 * i;
    cabinet(x, -16.86, 6.43, 3.95, link, 18.13);
    p.box(x, 18.119, 16.86, 5.13, 0.092, 2.56, 0x8a9a9f);
  }
  cabinet(232.47, -35.05, 4.64, 5.06, link, 21.21);
  p.column(232.47, 21.18, 35.05, 3.38, 5.31, flashing);
  cabinet(189.67, 81.94, 7.95, 8.96, west, 32.32, flashing);
  for (const x of [187.63, 191.71]) for (const y of [79.65, 84.12]) p.column(x, 32.26, -y, 2.72, 1.04, grey);
}

// On the courtyard face the return at 88.6 ft runs up to the
// soffit. The glass is set back a little over a foot into the lab.
const end = 88.6,
  head = 24.47,
  plane = -1.05;
function entrance(f, p) {
  f.recess = arcade(f, head, [
    [0, end, 1.24],
    [end, f.w, 0],
  ]);
  p.box(end + 0.025, 0, -0.59, 0.106, head, 1.31, black);
  p.box(end / 2, head - 0.04, -0.57, end, 0.17, 1.31, iron);
  p.box(end / 2, 0.08, -0.62, end, 0.65, 1.34, iron);
  cladding(f, p, end, head, east);
  const sill = ground(f, 56, 0) + 0.17;
  // The three bays in the middle are a pair of swing doors and a
  // circular entrance. Keep the upper mullions on the five-foot grid.
  for (let i = 0; i < 18; i++) {
    const left = i === 0 ? 0.15 : 3.6 + (i - 1) * 5,
      right = 3.6 + i * 5,
      x = (left + right) / 2,
      w = right - left;
    if (i < 10 || i > 12) p.glass(x, sill, plane, w - 0.17, 10.71 - sill, 2, 0.896);
    if (i === 10) doors(p, sill);
    p.glass(x, 10.91, plane, w - 0.17, 5.35, 1, 0.17);
    p.glass(x, 16.44, plane, w - 0.17, 3.75, 5, 0.42);
    p.glass(x, 20.34, plane, w - 0.17, 4.06, 4, 0.11);
    if (f.fine || i % 2 === 0)
      p.box(
        left,
        sill - 0.25,
        plane + 0.07,
        i === 5 || i === 10 || i === 13 ? 0.295 : 0.168,
        head - sill + 0.25,
        0.32,
        black,
      );
  }
  for (const y of [10.71, 16.26, 20.19, 24.37]) p.box(end / 2, y, plane + 0.08, end, 0.185, 0.25, black);
  p.box(end - 0.041, sill - 0.17, plane + 0.06, 0.196, head - sill + 0.17, 0.28, black);
  p.box(end / 2, sill - 0.19, plane + 0.04, end, 0.198, 0.224, iron);

  // Seen through the lower panes in both street photographs. Stop the
  // sloping stringers at the intermediate landing by the entrance.
  if (f.fine) {
    rail(p, 12.9, 14.88, 23.5, 8.52, plane + 0.037, 1.36, 0.045, 0x727c7b);
    p.box(27.34, 7.84, plane + 0.037, 7.7, 1.36, 0.045, 0x727c7b);
    rail(p, 31.12, 8.52, 43.38, 1.45, plane + 0.037, 1.36, 0.045, 0x727c7b);
    rail(p, 31.12, 11.7, 43.38, 4.63, plane + 0.058, 0.147, 0.057, iron);
    for (const x of [32.2, 35.65, 39.2, 42.65])
      p.box(x, 9.15 - (x - 31.12) * 0.576, plane + 0.058, 0.11, 2.56, 0.057, iron);
  }
  shade(f, p, 1.05, 88.56, 25.06);
  shade(f, p, 28.46, 98.55, 13.09);
  letters(f, p, 56.08, 12.715, 7.993, 5.79, 0.682, "11 HURLEY", white);
  court(f, p);
}

function doors(p, sill) {
  // Glass along chords, with a sill and cap on each chord. The
  // outside jambs meet the two flat leaves in the same wall plane.
  for (const sign of [-1, 1]) {
    const x = 56.1 + sign * 5.8;
    p.glass(x, sill + 0.18, plane + 0.03, 3.05, 8.53, 3, 0.896);
    for (const dx of [-1.59, 1.59]) p.box(x + dx, sill - 0.13, plane + 0.13, 0.17, 9, 0.28, black);
    p.box(x, sill - 0.07, plane + 0.13, 3.23, 0.259, 0.28, iron);
    p.box(x, sill + 8.68, plane + 0.13, 3.28, 0.24, 0.28, black);
    p.box(x - sign * 1.2, sill + 2.73, plane + 0.31, 0.085, 1.57, 0.124, silver);
    p.box(x, sill + 3.27, plane + 0.138, 3.11, 0.119, 0.15, iron);
  }
  p.box(56.1, sill + 8.87, plane + 0.081, 14.92, 10.78 - sill - 8.87, 0.25, black);
  const r = 4.14,
    step = Math.PI / 10;
  for (let i = 0; i < 10; i++) {
    const a = (i - 4.5) * step;
    const x = 56.1 + r * Math.cos(step / 2) * Math.sin(a),
      d = plane + r * Math.cos(step / 2) * Math.cos(a),
      w = 2 * r * Math.sin(step / 2);
    p.glass(x, sill + 0.14, d, w - 0.028, 8.24, 3, 0.896, a);
    p.box(x, sill - 0.115, d, w + 0.055, 0.26, 0.265, black, 0, a);
    p.box(x, sill + 8.36, d, w + 0.122, 0.529, 0.39, black, 0, a);
    if (i === 2 || i === 5 || i === 8)
      p.box(
        56.1 + r * Math.sin(a - step / 2),
        sill,
        plane + r * Math.cos(a - step / 2),
        0.127,
        8.59,
        0.19,
        iron,
        0,
        a,
      );
  }
  p.column(56.1, sill + 8.51, plane, 8.27, 0.375, black);
}

function shade(f, p, left, right, top) {
  const mid = (left + right) / 2,
    w = right - left;
  // The outer edge is common to both shades. The lower one passes
  // the glazing and reaches over the adjoining sign panel.
  p.box(mid, top - 0.38, 3.88, w, 0.19, 7.58, iron);
  p.box(mid, top - 0.73, 7.756, w, 0.748, 0.275, black);
  p.box(mid, top - 0.608, 7.905, w, 0.259, 0.039, flashing);
  p.box(mid, top - 0.63, -0.47, w, 0.635, 1.195, iron);
  for (const x of [left, right]) p.box(x, top - 0.75, 3.84, 0.18, 0.76, 7.96, black);
  if (!f.fine) return;
  for (let x = 38.53; x < right - 3; x += 10) p.box(x, top - 0.69, 3.85, 0.272, 0.717, 7.74, black);
  if (top > 20) for (const x of [8.53, 18.53, 28.53]) p.box(x, top - 0.69, 3.85, 0.272, 0.717, 7.74, black);
  for (let i = 0; i < 9; i++) p.box(mid, top - 0.408, 0.58 + 0.823 * i, w, 0.056, 0.081, grey);
  for (let x = left + 3.8; x < right - 3; x += 7.38) p.box(x, top - 0.71, 0.48, 6.91, 0.046, 0.124, 0xe8e5d7);
}

function cladding(f, p, left, above, z) {
  // The high edge is a parapet. Keep the lower membrane visible behind it.
  if (z < coping - 0.1) p.box(f.w / 2, z - 0.076, -0.646, f.w, coping - z + 0.076, 1.3, white);
  p.box(f.w / 2, coping - 0.13, -0.66, f.w + 0.04, 0.228, 1.59, flashing);
  if (!f.fine) return;
  for (let y = 1.23; y < coping - 0.16; y += 1.17) {
    const a = y > above ? 0 : left;
    if (a < f.w) p.box((a + f.w) / 2, y, 0.013, f.w - a, 0.039, 0.044, joint);
  }
  for (let x = left === 0 ? 4.36 : left - 84; x < f.w - 0.4; x += 5.25) {
    const y = x < left ? above : 1.23;
    if (y < coping) p.box(x, y, 0.019, 0.051, coping - y, 0.048, joint);
  }
}

function court(f, p) {
  // The parking outline leaves a narrow bed beside the glass and
  // a separate island at the curb. Use the actual notch in the lot,
  // leaving the remaining court open to the lobby.
  const mulch = 0x65513f,
    stone = 0xb8ad9c;
  p.apron?.(
    [
      [0.04, 0.01],
      [5.69, 0.01],
      [5.4, 34.25],
      [0.04, 34.25],
    ],
    stone,
  );
  p.apron?.(
    [
      [5.69, 0.01],
      [93.02, 0.01],
      [93.02, 2.31],
      [5.69, 2.92],
    ],
    stone,
  );
  // Between the two parking pockets the pavers wrap the central
  // island. Share the inner edges with its surveyed footprint.
  p.apron?.(
    [
      [25.83, 2.82],
      [88.55, 2.39],
      [88.55, 24.72],
      [70.96, 25.06],
      [44.62, 24.73],
      [25.83, 24.65],
    ],
    stone,
  );
  p.apron?.(
    [
      [25.83, 24.65],
      [44.62, 24.73],
      [42.52, 26.1],
      [42.26, 34.19],
      [25.83, 34.24],
    ],
    stone,
  );
  p.apron?.(
    [
      [70.96, 25.06],
      [88.55, 24.72],
      [88.55, 34.22],
      [72.49, 34.15],
      [72.68, 26.87],
    ],
    stone,
  );
  p.apron?.(
    [
      [42.26, 34.19],
      [42.52, 26.1],
      [44.62, 24.73],
      [70.96, 25.06],
      [72.68, 26.87],
      [72.49, 34.15],
    ],
    mulch,
  );
  const bed = (x1, x2, far) => {
    p.apron?.(
      [
        [x1, 0.12],
        [x2, 0.12],
        [x2, far],
        [x1, far],
      ],
      mulch,
      true,
    );
    const n = Math.max(1, Math.round((x2 - x1) / 2.58));
    const crowns = Array.from({ length: n }, (_, i) => 1.92 + Math.sin((i + 1) * 4.05) * 0.56);
    planting(f, p, x1, x2, crowns, ground(f, (x1 + x2) / 2, far / 2) - 0.09, far / 2, far * 0.394);
  };
  bed(1.01, 33.48, 2.95);
  bed(40.82, 44.43, 2.71);
  bed(65.19, 68.56, 2.54);
  planting(f, p, 43.52, 54.71, [2.94, 3.8, 3.52, 3.07], ground(f, 48.7, 29.66) - 0.14, 29.66, 3.28);
  planting(f, p, 62.92, 71.51, [2.46, 3.32, 2.97], ground(f, 67.5, 29.66) - 0.12, 29.66, 3.14);
  // A line of low steel guards protects the right lights. Keep both
  // doorways, including the swing past the round centre, clear.
  for (const x of [64.78, 72.54, 78.24, 83.89, 98.97, 103.71]) {
    const foot = ground(f, x, 3.42);
    p.column(x, foot - 0.12, 3.42, 0.458, 3.47, iron);
    if (f.fine) p.column(x, foot + 3.32, 3.42, 0.48, 0.084, silver);
  }
  letters(f, p, 94.95, 10.08, 0.124, 10.81, 3.22, "editas", iron);
  letters(f, p, 96.79, 8.37, 0.131, 7.91, 0.868, "MEDICINE", 0x9f5226);
  if (!f.fine) return;
  // Slatted bench left of the entrance, between the planting beds.
  const x = 37.11,
    y = ground(f, x, 2.78),
    oak = 0xa67848;
  for (const dx of [-2.63, 2.63]) {
    p.box(x + dx, y - 0.12, 2.74, 0.28, 2.25, 1.7, oak);
    p.box(x + dx, y + 1.95, 2.76, 0.42, 0.245, 1.95, 0xb98d55);
  }
  for (let i = 0; i < 4; i++) {
    p.box(x, y + 1.31, 2.09 + 0.42 * i, 5.4, 0.126, 0.37, oak);
    p.box(x, y + 1.52 + i * 0.39, 1.95, 5.41, 0.288, 0.14, i % 2 ? 0xb9905f : oak);
  }
  // Pale stone margin around the inside of the island.
  for (const [x1, d1, x2, d2] of [
    [42.5, 26.25, 42.3, 34.14],
    [44.68, 25.04, 70.9, 25.34],
    [72.37, 27.02, 72.21, 34.13],
  ]) {
    const run = Math.hypot(x2 - x1, d2 - d1),
      dx = (0.27 * (d2 - d1)) / run,
      dz = (0.27 * (x1 - x2)) / run;
    surface(
      f,
      p,
      [
        [x1 - dx, d1 - dz],
        [x1 + dx, d1 + dz],
        [x2 + dx, d2 + dz],
        [x2 - dx, d2 - dz],
      ],
      0xc6bda9,
      0.444,
    );
  }
}
function ribbed(f, p, z) {
  f.kind = "metal";
  f.tone = rib;
  p.box(f.w / 2, 0.03, 0.042, f.w, 2.53, 0.139, 0xbfbcb5);
  p.box(f.w / 2, z - 0.15, -0.162, f.w + 0.07, 0.263, 0.822, flashing);
  for (const x of [0.21, f.w - 0.21]) p.box(x, 2.55, 0.085, 0.417, z - 2.68, 0.233, iron);
}

function returnWall(f, p) {
  // The glass continues around the corner for the depth of the
  // canopy. Close the gap between the return and the recessed bank.
  ribbed(f, p, middle);
  p.box(f.w / 2, middle - 0.15, -0.4, f.w, 0.85, 0.82, rib);
  p.box(f.w / 2, middle + 0.68, -0.4, f.w + 0.05, 0.174, 1.17, silver);
  p.box(f.w + 0.575, 0.09, -0.034, 1.23, head, 0.284, black);
  const left = f.w - 7.81;
  p.box((left + f.w) / 2, 0.05, 0.133, 7.81, head, 0.208, black);
  for (let i = 0; i < 2; i++) {
    const x = left + 1.95 + 3.9 * i;
    p.glass(x, 0.92, 0.274, 3.734, 9.79, 2, 0.896);
    p.glass(x, 10.91, 0.274, 3.734, 5.35, 1, 0.17);
    p.glass(x, 16.44, 0.274, 3.734, 3.75, 5, 0.42);
    p.glass(x, 20.34, 0.274, 3.734, 4.06, 4, 0.11);
    p.box(left + 3.9 * i, 0.75, 0.32, 0.18, head - 0.75, 0.23, black);
  }
  p.box(f.w - 0.046, 0.75, 0.32, 0.185, head - 0.75, 0.23, black);
  lamp(f, p, left - 1.74, 13.09);
}

function trim(f, p, bottom, top) {
  for (const x of [0.14, f.w - 0.14]) p.box(x, bottom, 0.072, 0.225, top - bottom, 0.212, silver);
}
function narrowLights(f, p) {
  ribbed(f, p, 27.63);
  p.box(f.w / 2, east - 0.052, -0.379, f.w, 0.401, 0.77, rib);
  for (const [x, y] of [
    [75.22, 2.16],
    [87.41, 2.26],
    [99.47, 9.93],
  ]) {
    light(f, p, x, y, 3.6, 23.39 - y, {
      frame: black,
      rows: y > 5 ? 2 : 3,
      kind: 4,
      bar: 0.179,
      sill: flashing,
      z: 0.296,
    });
  }
  lamp(f, p, 56.26, 14.6);
  lamp(f, p, 37.92, 14.6);
}
// The second-floor ribbon runs across a small jog in the City
// footprint. Finish each pane on its own wall, beside the jog.
function ribbon(f, p, left, right, z) {
  cladding(f, p, 0, 0, z);
  if (!right) return;
  const n = Math.round((right - left) / 4.91),
    pitch = (right - left) / n;
  p.box((left + right) / 2, 18.16, 0.068, right - left, 7.24, 0.149, black);
  for (let i = 0; i < n; i++) {
    const x = left + (i + 0.5) * pitch;
    p.glass(x, 18.34, 0.19, pitch - 0.19, 6.88, 4, 0.21);
    if (f.fine) p.box(x - pitch / 2, 18.19, 0.227, 0.172, 7.15, 0.149, iron);
  }
  p.box((left + right) / 2, 18.04, 0.19, right - left, 0.169, 0.546, flashing);
}
const stoneTint = 0xb5aea0;
function service(f, p) {
  if (facing(f, 9.57, 0.19)) {
    if (Math.abs(f.w - 59.89) < 0.11) sideDoor(f, p, 56.26);
    else if (Math.abs(f.w - 71.96) < 0.11) {
      for (const x of [14.65, 42, 61.88]) {
        p.box(x, 7.52, 0.124, 7.96, 4.68, 0.269, iron);
        if (f.fine) for (let i = 0; i < 11; i++) p.box(x, 7.66 + i * 0.407, 0.318, 7.71, 0.12, 0.229, grey);
      }
    } else if (Math.abs(f.w - 27.03) > 0.1) return;
    trim(f, p, 0.1, f.h);
    p.box(f.w / 2, f.h - 0.11, -0.151, f.w, 0.319, 0.69, flashing);
    p.box(f.w / 2, 0, 0.074, f.w, 2.14, 0.171, 0xb3ada5);
    if (f.h > 20)
      for (const x of [9.6, 20.5, 31.4, 42.3]) {
        if (x + 3.85 > f.w) continue;
        light(f, p, x, 10.88, 7.22, 5.08, { cols: 2, frame: black, kind: 4 });
      }
  } else if (facing(f, 279.5, 0.19)) {
    if (Math.abs(f.w - 38.6) < 0.1) {
      cladding(f, p, 0, 0, coping);
      for (const x of [7.63, 17.7, 27.74]) light(f, p, x, 18.37, 4.67, 6.89, { kind: 4 });
    } else if (Math.abs(f.w - 64.19) < 0.1) {
      ribbed(f, p, corner);
      sideDoor(f, p, 28.33);
      for (const x of [8.14, 17.43, 38.72, 47.96]) light(f, p, x, 12.79, 3.45, 6.08, { kind: 1 });
    } else if (Math.abs(f.w - 50.5) < 0.1) {
      ribbed(f, p, west);
      for (const x of [16.78, 32.11]) shutter(f, p, x, 11.26, ground(f, x), 13.09, grey, iron, 0.37);
    }
  }
}
