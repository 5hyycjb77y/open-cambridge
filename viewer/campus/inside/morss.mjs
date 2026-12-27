// Walker Memorial, 50-140. +X to the right when looking at the Alma Mater
// wall. Dimensions and interpretation limits in the accompanying notes.
import { builder } from "./lobbies.mjs";
import {
  span,
  circle,
  outline,
  rectangle,
  paintTile,
  table,
  drawTable,
  furnishings,
  paving,
  complete,
} from "./study-kit.mjs";

const { PI, sin, cos, exp, abs, min } = Math;
const foot = 0.3048,
  w = 82 * foot,
  d = 95 * foot,
  h = 28 * foot;
const sides = [-1, 1],
  bays = 7,
  pitch = d / bays,
  base = 0.565;
const jamb = 26 * foot + base,
  inner = 5.04,
  door = 6.61;
const stone = 0xded7b8,
  gold = 0xb79959,
  highlight = 0xf7eccd,
  line = 0x968365,
  iron = 0x554532,
  red = 0xa14931;
const north = [520, 6, 496, 366],
  face = [520, 390, 108, 108],
  portrait = [652, 385, 84, 121],
  glass = [752, 385, 264, 121];
const paintings = span(4).map((i) => [6 + 256 * i, 521, 244, 495]);

export function morssPlan() {
  const walls = [],
    columns = [],
    tables = [],
    start = [0, 8.45, -PI / 2, 0.135],
    outer = rectangle(0, 0, w, d);
  // Keep the visitor clear of the skirtings, projecting pilasters and door handles.
  outline(walls, rectangle(0, 0, w - 0.32, d - 0.42));
  for (const sign of sides) {
    for (let i = 1; i < bays; i++) {
      const x = sign * jamb,
        z = i * pitch - d / 2;
      columns.push([x, z]);
      outline(walls, circle(x, z, base, 24));
    }
    for (let j = 0; j < 6; j++)
      tables.push(table(walls, sign * 3.54, (j - 2.5) * 3.79, 0.78, 6, j * 0.27 * sign));
  }
  return { walls, columns, tables, start, outer, inner, jamb, door, w, d, h, pitch, bays, base };
}

// Five original, loosely brushed colour studies. Groups of small gestural
// figures give the paintings scale without using scans of the artwork.
function atlas({ ctx: c, random }) {
  if (!c) return;
  function oval(x, y, a, b, color, angle = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, a, b, angle, 0, 2 * PI);
    c.fill();
  }
  function slate(width, height, colors) {
    const g = c.createLinearGradient(0, 0, 0, height);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    c.fillStyle = g;
    c.fillRect(-4, -4, width + 8, height + 8);
  }
  function cloud(x, y, a, b, light, dark) {
    for (let i = 0; i < 112; i++) {
      const u = x + (random() - 0.5) * a,
        v = y + (random() - 0.5) * b;
      c.globalAlpha = 0.08 + random() * 0.11;
      oval(u, v + 4, a * (0.05 + 0.19 * random()), b * (0.1 + 0.28 * random()), dark, -0.07);
      oval(u, v, a * (0.04 + 0.17 * random()), b * (0.07 + 0.27 * random()), light, -0.15);
    }
    c.globalAlpha = 1;
  }
  function figure(x, y, height, robe, turn = 1, halo = true) {
    c.save();
    c.translate(x, y);
    c.scale((turn * height) / 80, height / 80);
    if (halo) oval(-1, -1, 12, 12, "#dcb866");
    oval(0.5, 5, 9, 12, "#442e21");
    oval(3, 4, 6, 8, "#dcab75");
    oval(1, 1, 5.4, 6, "#643825", 0.38);
    oval(5, 5, 3.9, 6.73, "#edbd8c", 0.24);
    oval(7, 4, 0.91, 0.67, "#48291d");
    oval(7, 8, 1.09, 0.59, "#a3412e");
    oval(10, 6, 0.91, 0.73, "#e0a671");
    c.beginPath();
    c.moveTo(-7, 13);
    c.bezierCurveTo(-24, 24, -8, 39, -24, 64);
    c.quadraticCurveTo(-7, 72, 14, 65);
    c.quadraticCurveTo(3, 42, 12, 26);
    c.lineTo(9, 12);
    c.closePath();
    c.fillStyle = robe;
    c.fill();
    oval(-3, 45, 5, 24, "#fff6cf37", 0.22);
    oval(-10, 53, 2, 18, "#1c17283f", 0.36);
    oval(-14, 55, 1.22, 14, "#d4aa6d95", 0.59);
    oval(-2, 46, 1.19, 17, "#34182539", 0.11);
    oval(5, 54, 1.29, 16, "#fcda93a0", -0.11);
    oval(-2, 34, 12.26, 2.41, "#8b602176", -0.024);
    const angle = -random() * 1.2;
    oval(11, 23, 19, 3.7, "#d5a26e", angle);
    oval(4, 26, 11, 6, robe, angle);
    oval(4, 25, 9, 2, "#ffeab647", angle);
    c.restore();
  }
  function patina(width, height) {
    for (let i = 0; i < (width * height) / 19; i++) {
      c.globalAlpha = 0.055 + random() * 0.19;
      oval(
        random() * width,
        random() * height,
        1.3,
        0.45 + random() * 1.7,
        random() < 0.5 ? "#30261d" : "#ffedbc",
        0.3,
      );
    }
    const g = c.createRadialGradient(
      width / 2,
      height / 2,
      height * 0.14,
      width / 2,
      height / 2,
      height * 0.75,
    );
    g.addColorStop(0, "#a4823e00");
    g.addColorStop(1, "#3726159c");
    c.globalAlpha = 1;
    c.fillStyle = g;
    c.fillRect(-3, -3, width + 6, height + 6);
  }
  paintTile(c, north, (width, height) => {
    slate(width, height, ["#767d54", "#d0c77f", "#d3c995", "#5b735c", "#304d49"]);
    cloud(151, 73, 188, 55, "#f0edc1", "#8e9b79");
    cloud(331, 63, 190, 53, "#f3ebbc", "#879982");
    cloud(244, 177, 224, 54, "#fff9ce", "#d7bc79");
    for (const sign of sides) {
      cloud(247 + sign * 187, 239, 100, 147, "#84814b", "#3d4e3d");
      for (let i = 0; i < 130; i++)
        oval(248 + sign * (200 + random() * 57), 40 * random(), 6, 4, "#45573291");
      for (let i = 0; i < 65; i++)
        oval(250 + sign * (131 + random() * 104), 312 + random() * 39, 3, 2, "#d7ac505e");
      figure(248 + sign * 42, 98, 73, sign === 1 ? "#954428" : "#414664", -sign, false);
    }
    figure(248, 80, 95, "#ede1a3", 1);
    cloud(248, 198, 152, 41, "#fcf0bd", "#d4b879");
    const robes = [
      "#304f75",
      "#e8be72",
      "#be4e29",
      "#f2eac3",
      "#894241",
      "#382d4e",
      "#c12f21",
      "#edd799",
      "#354a67",
    ];
    for (const sign of sides)
      for (let i = 0; i < 9; i++) {
        const x = 248 + sign * (144 + 46 * sin(i * 0.88)),
          y = 131 + 13 * i + 12 * cos(i * 0.46);
        figure(x, y, 51 + random() * 22, robes[(i + (sign + 1) * 2) % 9], -sign);
      }
    cloud(245, 251, 217, 65, "#fff5d2", "#dfcf97");
    for (let i = 0; i < 44; i++)
      oval(242 + 120 * (random() - 0.5), 304 + random() * 56, 55 * random(), 1.5, "#e2cc8961");
    patina(width, height);
  });
  paintings.forEach((tile, i) =>
    paintTile(c, tile, (width, height) => {
      if (i < 2) {
        slate(width, height, ["#69542d", "#e7c47b", "#f8e5ac", "#937849", "#404b27"]);
        for (const x of [-32, 9, 63, 87, 158, 192, 233]) {
          c.fillStyle = "#68502762";
          c.fillRect(x, 31, 14 + random() * 22, 426);
        }
        for (let j = 0; j < 640; j++)
          oval(random() * width, random() * 131, 11, 8, random() < 0.66 ? "#493c1f38" : "#93834067");
        for (let j = 0; j < 3; j++)
          figure(40 + 76 * j, 189 + random() * 76, 81, "#f7e3b4", i === 1 ? -1 : 1, true);
        figure(114, 337, 112, "#665338", i === 1 ? 1 : -1);
      } else {
        slate(
          width,
          height,
          i === 2
            ? ["#151d2d", "#3f4350", "#e4c88f", "#816744", "#242738"]
            : ["#0e3169", "#315897", "#fdf3c5", "#ae8156", "#54472e"],
        );
        cloud(118, 239, 175, 118, "#f8ecca", i === 2 ? "#9b7753" : "#eedeb5");
        cloud(62, 146, 103, 105, "#f3ead4", "#80889c");
        if (i === 2) figure(123, 181, 144, "#e7dab7", -1, false);
        for (let j = 0; j < 5; j++)
          figure(
            32 + j * 43,
            (i === 2 ? 345 : 244) + random() * 32,
            67 + random() * 52,
            ["#583b28", "#475565", "#dab955", "#f1e4bc", "#202d4c"][j],
            j > 1 ? -1 : 1,
            false,
          );
        if (i === 2) {
          oval(123, 442, 34, 34, "#c8ab5d");
          oval(123, 442, 27, 27, "#223e56");
        }
      }
      patina(width, height);
    }),
  );
  paintTile(c, portrait, (w, h) => {
    slate(w, h, ["#443125", "#201b17"]);
    figure(42, 22, 119, "#1b1717", 1, false);
  });
  paintTile(c, face, (w, h) => {
    c.fillStyle = "#b8af8f";
    c.fillRect(-4, -4, w + 8, h + 8);
    oval(w / 2, h / 2, w / 2, h / 2, "#fdead2");
    c.translate(w / 2, h / 2);
    for (let i = 0; i < 60; i++) {
      c.rotate(PI / 30);
      c.fillStyle = "#433527";
      c.fillRect(-0.94, -49, 1.88, i % 5 === 4 ? 8 : 2.8);
    }
    c.rotate(0.9);
    c.fillRect(-1.4, -38, 2.8, 39);
    c.rotate(-1.93);
    c.fillRect(-2, -27, 4, 28);
  });
  paintTile(c, glass, (w, h) => {
    slate(w, h, ["#b6d1d8", "#fffaeb", "#c1cbc2"]);
    for (let i = 0; i < 150; i++)
      oval(
        w * random(),
        h * (0.6 + random() * 0.43),
        5 + random() * 19,
        4 + random() * 16,
        random() < 0.57 ? "#83955e30" : "#ceac6852",
      );
  });
}

function pilaster({ box }, x, y, size, height) {
  box(x, y, 0.074, size, height, 0.148, stone);
  for (let i = -3; i <= 3; i++)
    box(x + (i * size) / 7.25, y + 0.14, 0.145, 0.06, height - 0.35, 0.034, highlight, 0.88);
  for (const [a, t, s, k] of [
    [y, 0.15, 1.12, 0.56],
    [y + 0.15, 0.06, 1.08, 0.93],
    [height - 0.24, 0.12, 1.1, 0.89],
    [height - 0.12, 0.12, 1.23, 1.02],
  ])
    box(x, a, 0.1, size * s, t, 0.2, stone, k);
}

function column({ box, shaft }, x, z) {
  shaft(
    x,
    0,
    z,
    [
      [0, base, 0.57],
      [0.08, base, 0.81],
      [0.13, 0.52, 1.09],
      [0.17, 0.49, 0.6],
      [0.19, 0.52, 1.02],
      [0.24, 0.51, 0.89],
      [0.26, 0.476, 0.61],
    ],
    stone,
    32,
  );
  shaft(
    x,
    0,
    z,
    [
      [0.26, 0.48, 0.76],
      [0.45, 0.472, 0.96],
      [2.18, 0.453, 1.14],
      [6.97, 0.408, 1.01],
      [7.24, 0.407, 0.79],
      [7.36, 0.413, 0.68],
    ],
    stone,
    44,
    true,
  );
  shaft(
    x,
    0,
    z,
    [
      [7.34, 0.409, 0.93],
      [7.39, 0.432, 1.13],
      [7.44, 0.424, 0.79],
      [7.49, 0.449, 0.89],
      [7.55, 0.53, 1.02],
      [7.58, 0.553, 0.89],
    ],
    stone,
    32,
  );
  box(x, 7.58, z, 1.12, 0.132, 1.12, stone, 0.93);
}

function redDoor({ box, panel, beam }, x, northSide) {
  const width = northSide ? 1.58 : 1.83;
  box(x, 0, 0.066, width + 0.31, 2.46, 0.132, highlight, 0.94);
  box(x, 0, 0.134, width + 0.058, 2.29, 0.04, iron);
  box(x, 2.42, 0.092, width + 0.37, 0.087, 0.184, stone, 1.05);
  for (const s of sides) {
    const u = x + s * (width / 4),
      size = width / 2 - 0.02;
    box(u, 0, 0.15, size, 2.255, 0.026, red);
    for (const y of [0.14, 0.94]) {
      box(u, y, 0.165, size - 0.14, 0.714, 0.022, red, 0.69);
      box(u, y + 0.022, 0.176, size - 0.185, 0.669, 0.018, red, 0.91);
    }
    if (northSide) {
      panel(u, 1.79, 0.171, size - 0.16, 0.328, 0xffdfb6);
      for (const t of sides)
        beam(u + (t * (size - 0.16)) / 2, 1.8, u - (t * (size - 0.16)) / 2, 2.11, 0.185, 0.016, red);
      for (let i = -1; i <= 1; i++) box(u + 0.16 * i, 1.79, 0.18, 0.014, 0.33, 0.019, red);
      box(x + s * 0.074, 1.018, 0.19, 0.033, 0.193, 0.045, gold);
    } else {
      panel(u, 0.848, 0.192, size - 0.15, 1.293, 0xf5c39a, 1, glass, 0.62);
      box(u, 0.798, 0.207, size - 0.065, 0.067, 0.036, gold);
      box(u, 0.867, 0.205, size - 0.127, 0.03, 0.047, highlight);
    }
  }
}

function grille({ box, beam }, x, y, z, width, n) {
  box(x, y - 0.13, z, width, 0.13, 0.23, stone, 0.82);
  box(x, y + 0.71, z, width, 0.068, 0.184, highlight);
  const step = width / n;
  for (let j = 0; j <= n; j++) box(x + (j - n / 2) * step, y, z, 0.059, 0.71, 0.128, stone);
  for (let j = 0; j < n; j++)
    for (const k of [0, 1]) {
      const a = x + (j - n / 2) * step,
        yy = y + k * 0.355;
      beam(a, yy, a + step, yy + 0.355, z + 0.04, 0.048, stone, 0.84);
      beam(a, yy + 0.355, a + step, yy, z + 0.047, 0.043, highlight, 0.91);
    }
  box(x, y + 0.334, z, width, 0.043, 0.16, stone);
}

function endWall(b, isNorth) {
  const { box, panel, beam } = b;
  panel(0, 0, 0, w, 7.78, stone, 0.706, undefined, 0.88);
  box(0, 0, 0.057, w, 0.132, 0.114, line, 0.9);
  for (const s of sides) {
    for (const x of [jamb, inner]) pilaster(b, s * x, 0, 0.815, 7.7);
    const start = isNorth ? 0.76 : 0.51;
    panel(
      s * door,
      start,
      0.026,
      2.75,
      7.7 - start,
      0xffffff,
      0.98,
      paintings[(isNorth ? 0 : 2) + (s + 1) / 2],
      0.93,
    );
    box(s * door, start - 0.081, 0.035, 2.76, 0.076, 0.066, gold);
    if (!isNorth) {
      const u = s * 2.62;
      box(u, 2.51, 0.07, 2.31, 1.54, 0.128, stone, 0.86);
      for (const t of sides) box(u + t * 1.178, 2.43, 0.087, 0.093, 1.684, 0.168, stone);
      box(u, 4.09, 0.081, 2.48, 0.135, 0.16, highlight, 0.94);
    }
    redDoor(b, s * (isNorth ? door : 2.62), isNorth);
  }
  if (isNorth) {
    panel(0, 0.77, 0.023, 9.28, 6.93, 0xffffff, 0.99, north, 0.87);
    box(0, 0.664, 0.043, 9.28, 0.11, 0.086, gold);
    box(0, 0.5, 0.085, 9.28, 0.164, 0.171, highlight);
    return;
  }
  // Music balcony, two flush grilles, half-length portrait and clock.
  for (const x of [-3.23, 0, 3.23]) {
    const width = x === 0 ? 2.61 : 1.95;
    box(x, 4.78, 0.041, width, 2.91, 0.084, line, 0.52);
    for (let j = -6; j <= 6; j++)
      box(x + (j * width) / 13, 5.65, 0.11, width / 14.1, 2.04, 0.084, stone, j % 2 ? 0.87 : 0.73);
    grille(b, x, 4.951, x === 0 ? 1.236 : 0.201, width, x === 0 ? 8 : 6);
  }
  for (const s of sides) box(s * 1.44, 4.775, 0.657, 0.197, 0.94, 1.3, stone);
  for (const s of sides) box(s * 1.23, 4.311, 0.624, 0.24, 0.319, 1.07, stone, 0.85);
  box(0, 4.55, 0.112, 9.59, 0.188, 0.236, stone, 0.8);
  box(0, 4.55, 0.693, 3.21, 0.318, 1.391, stone, 0.89);
  box(0, 4.757, 0.712, 3.33, 0.125, 1.457, highlight);
  box(0, 1.524, 0.084, 1.047, 1.562, 0.12, gold);
  box(0, 1.571, 0.144, 0.953, 1.469, 0.033, iron);
  panel(0, 1.61, 0.17, 0.875, 1.39, 0xffffff, 1, portrait);
  box(0, 0.82, 0.036, 0.493, 0.307, 0.072, iron);
  panel(0, 6.11, 0.211, 0.61, 0.61, 0xffffff, 1, face);
  for (let j = 0; j < 42; j++) {
    const a = (j * 2 * PI) / 42,
      b = ((j + 1) * 2 * PI) / 42;
    beam(0.319 * cos(a), 6.415 + 0.319 * sin(a), 0.319 * cos(b), 6.415 + 0.319 * sin(b), 0.223, 0.053, iron);
  }
}

function arcade(b) {
  const { box, panel, slab, frame } = b;
  const depth = w / 2 - jamb;
  // The upper gallery projects a little short of the colonnade.
  panel(0, 0, 0, d, h, 0xcdbb9f, 0.47, undefined, 0.72);
  for (let i = 0; i < bays; i++)
    for (const s of sides) {
      const mid = -d / 2 + pitch * (i + 0.5),
        outer = mid + (s * pitch) / 2;
      for (const [y, Y, a, k] of [
        [0, 0.66, 0.4, 0.86],
        [0.66, 3.47, 0.86, 0.94],
        [3.47, 4.66, 0.94, 0.31],
      ]) {
        b.quad(
          [mid, y, 0.001, a],
          [outer, y, 0.001, 0.66 * a],
          [outer, Y, 0.001, 0.66 * k],
          [mid, Y, 0.001, k],
          0xffe5c6,
        );
      }
    }
  box(0, 0, 0.044, d, 0.129, 0.103, line);
  box(0, 0.842, 0.043, d, 0.124, 0.08, stone);
  box(0, 4.646, (depth - 0.42) / 2, d, 0.24, depth - 0.42, stone, 0.68);
  box(0, 4.57, depth - 0.52, d, 0.145, 0.293, line);
  box(0, 4.68, depth - 0.518, d, 0.137, 0.365, highlight);
  for (let i = 0; i < bays; i++)
    frame(-d / 2 + pitch * (i + 0.5), 0, 0, 1, () => {
      for (const s of sides) {
        box((s * pitch) / 2, 0, 0.063, 0.27, 4.71, 0.124, highlight, 0.83);
        box((s * pitch) / 2, 4.455, depth / 2, 0.206, 0.189, depth, stone);
        box(s * 0.94, 0, 0.054, 0.135, 3.87, 0.102, highlight);
        box(s * 0.83, 0, 0.064, 0.07, 3.75, 0.121, stone);
      }
      box(0, 3.774, 0.054, 2.03, 0.136, 0.11, highlight);
      // Tall divided lights, transom and clerestory.
      for (const [y, height, k, rows] of [
        [0.066, 2.57, 1.17, 6],
        [2.72, 0.995, 1.19, 2],
        [5.08, 2.34, 1.4, 4],
      ]) {
        panel(0, y, 0.091, 1.632, height, 0xfffffa, k, glass, 0.83);
        for (let j = -2; j <= 2; j++) box(j * 0.406, y, 0.109, j === 0 ? 0.071 : 0.034, height, 0.033, stone);
        for (let j = 0; j <= rows; j++) box(0, y + (height * j) / rows, 0.117, 1.667, 0.04, 0.036, stone);
      }
      box(0, 2.624, 0.117, 1.736, 0.106, 0.064, highlight);
      slab(0, 4.636, 1.91, 0.227, 0.23, 0xfff8d1, 1.39);
      grille(b, 0, 4.9, depth - 0.54, pitch, 12);
      if (i) box(-pitch / 2, 0, depth - 0.515, 0.31, 4.67, 0.315, stone, 0.84);
    });
}

function entablature({ box }, width) {
  for (const [y, height, depth, k] of [
    [7.69, 0.07, 0.99, 0.83],
    [7.76, 0.063, 1.06, 0.96],
    [7.823, 0.45, 0.96, 0.86],
    [8.27, 0.063, 1.037, 1.03],
    [8.333, 0.092, 0.986, 0.57],
    [8.419, 0.12, 1.13, 0.91],
  ])
    box(0, y, 0, width, height, depth, stone, k * 0.79);
  const n = Math.round(width / 1.12);
  for (let i = 0; i < n; i++)
    for (let j = -1; j <= 1; j++)
      box(((i + 0.5) / n - 0.5) * width + j * 0.091, 7.847, 0.492, 0.052, 0.376, 0.058, stone);
  for (let i = 0; i < 10 * n; i++)
    box(((i + 0.5) / (10 * n) - 0.5) * width, 8.326, 0.508, 0.064, 0.092, 0.064, stone);
}

function ceiling(b) {
  const { box, frame, slab, shaft } = b;
  slab(0, h, 0, w, d, stone, 0.36);
  const width = (2 * jamb - 0.93) / 5,
    length = (d - 0.96) / bays;
  for (let i = -2; i <= 2; i++)
    for (let j = -3; j <= 3; j++)
      frame(i * width, j * length, 0, 1, () => {
        for (const sign of sides) {
          box((sign * width) / 2, 8.16, 0, 0.21, h - 8.16, length, stone, 0.91);
          box((sign * width) / 2, 8.267, 0, 0.345, 0.075, length, stone, 0.78);
          box((sign * width) / 2, 8.354, 0, 0.413, 0.047, length, highlight, 0.89);
          box(0, 8.16, (sign * length) / 2, width, 0.36, 0.209, stone, 0.94);
          box(0, 8.267, (sign * length) / 2, width, 0.075, 0.345, stone, 0.78);
          box(0, 8.354, (sign * length) / 2, width, 0.047, 0.413, highlight, 0.89);
        }
        // Edge darkening in each coffer, rising to the downlight in its centre.
        const center = [0, h - 0.003, 0, 1.25];
        for (let k = 0; k < 4; k++) {
          const corner = (j) => [
            (j % 4 < 2 ? 0.5 : -0.5) * width,
            h - 0.003,
            (j % 4 === 1 || j % 4 === 2 ? 0.5 : -0.5) * length,
            0.52,
          ];
          b.quad(center, center, corner(k), corner(k + 1), 0xfff6e9);
        }
        shaft(
          0,
          h - 0.056,
          0,
          [
            [0.046, 0.219, 1.08],
            [0.016, 0.195, 0.91],
            [0, 0.177, 0.63],
            [0, 0.145, 0.68],
          ],
          highlight,
          20,
        );
        shaft(
          0,
          h - 0.057,
          0,
          [
            [0, 0.145, 1.78],
            [0, 0, 1.8],
          ],
          0xfffbe6,
          20,
        );
      });
}

export function makeMorss(T) {
  const b = builder(T, "50 · Walker Memorial · Morss Hall");
  const p = morssPlan();
  atlas(b);
  const occluded = furnishings(
    p.tables,
    p.columns.flatMap(([x, z]) => [
      [x, z, 0.93, 0.76],
      [x - Math.sign(x) * 0.69, z + 0.39, 1.019, 0.27],
    ]),
  );
  paving(
    b,
    w,
    d,
    (x, z) => {
      const edge = min(w / 2 - abs(x), d / 2 - abs(z));
      const reflection = (0.53 + 0.47 * cos((2 * PI * z) / pitch)) * exp(-(((abs(x) - 10.53) / 4.82) ** 2));
      return (
        (0.884 -
          0.635 * exp(-edge / 0.72) +
          0.625 * reflection +
          0.082 * cos(2.03 * x) * cos(1.517 * z) -
          0.18 * exp(-(((abs(x) - jamb) / 1.76) ** 2))) *
        occluded(x, z)
      );
    },
    { color: 0xe4d8c7 },
  );
  // Inlaid floor lines by the columns and across each end.
  for (const s of sides)
    for (const offset of [-0.055, 0.055]) {
      b.slab(s * (jamb - 0.862 + offset), 0.002, 0, 0.019, d - 3.13, line, 0.89);
      b.slab(0, 0.002, s * (d / 2 - 1.6 + offset), 2 * jamb - 1.62, 0.019, line, 0.89);
    }
  for (let i = 0; i < 4; i++)
    b.frame(0, 0, (-PI * i) / 2, 1, () => {
      if (i % 2 === 0)
        b.frame(0, -d / 2, 0, i === 0 ? 1.03 : 0.96, () => {
          endWall(b, i === 0);
          entablature(b, w);
        });
      else {
        b.frame(0, -w / 2, 0, i === 1 ? 1.06 : 1, () => arcade(b));
        b.frame(0, -jamb, 0, 1, () => entablature(b, d));
      }
    });
  for (const [x, z] of p.columns) column(b, x, z);
  ceiling(b);
  for (const t of p.tables) drawTable(b, t);
  return complete(b, p);
}
