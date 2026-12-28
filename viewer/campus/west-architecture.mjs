import { unit, mix, arc, rect, pavilions } from "./west-plan.mjs";
import { V, axis, edges, dist, glazing, glass, metal, brick, panes } from "./west-geometry.mjs";
import { drawResidence } from "./west-residences.mjs";
import { drawHouse } from "./west-houses.mjs";
const stone = 0xd3c8b1,
  concrete = 0xb4ae9d,
  cap = 0xdddcd3,
  iron = 0x404949,
  bronze = 0x615c51,
  slate = 0x54595b;
const pi = Math.PI;
function linde(g) {
  // Three independent acoustic boxes and a three-way, tapering vaulted roof.
  const heart = [1463.5, 1059.25];
  for (const [i, r] of pavilions.entries()) {
    const h = [20.4, 15.6, 19.1][i],
      mat = [0xa94c35, 0xae533b, 0xa04933][i];
    g.mass(r, -2, h, mat, 0x65624e, brick);
    g.ring(r, 0.51, h - 0.16, h + 0.2, cap);
    const centre = mix(r[0], r[2], 0.5);
    for (const frac of [0.24, 0.76]) {
      const a = mix(r[0], r[1], frac),
        b = mix(r[3], r[2], frac);
      g.beam(a, b, 0.82, h + 0.01, h + 0.13, 0xbcbcb0);
      for (const t of [0.12, 0.46, 0.87]) {
        const p = mix(a, b, t);
        g.box(p[0] - 0.66, p[1] - 0.66, 1.32, 1.32, h, h + 0.46, 0xbab6ae, cap);
      }
    }
    const hvac = mix(centre, r[3], 0.45);
    g.box(hvac[0] - 1.55, hvac[1] - 1.13, 3.1, 2.26, h, h + 1, 0xc8c4b7);
    // The larger performance shell is mostly blank. The smaller wings
    // have deep punched openings, not curtain walls on all four sides.
    edges(r, (a, b, j) => {
      const { at, len } = axis(a, b);
      if (i === 0 && j !== 2) {
        for (let k = 0; k < 4; k++)
          for (let m = 0; m < 5; m++) {
            const u = (len * (m + 0.5)) / 5,
              y = 1.35 + 4.82 * k;
            g.wall(at(u - 1.22, -0.053), at(u + 1.22, -0.053), y, y + 2.47, 0x422d28);
            g.wall(at(u - 1.05, -0.071), at(u + 1.05, -0.071), y + 0.1, y + 2.21, panes[(m + 2 * k) % 5], glass);
            g.beam(at(u - 1.19, -0.1), at(u + 1.19, -0.1), 0.24, y - 0.08, y + 0.03, 0x915442);
          }
      }
      if ((i === 1 && j === 0) || (i === 2 && j === 1)) {
        for (const t of [0.24, 0.76])
          glazing(g, at(len * t - 1.35, -0.057), at(len * t + 1.35, -0.057), 0.2, 3.44, 2, 1, bronze);
      }
    });
  }
  for (const [x, z, r, h] of [
    [1453, 1100.6, 7.8, 5.5],
    [1445.8, 1092.2, 5.8, 5.45],
    [1488.1, 1060.8, 4.7, 4.8],
  ]) {
    const ring = arc(x, z, r).slice(0, -1);
    g.mass(ring, -1, h, 0xaa5138, cap, brick);
    g.ring(ring, 0.22, h, h + 0.15, cap);
  }
  const sides = [
    [[1463.6, 1029.6], [1486.5, 1040.6], [1461.8, 1053.2], [1470, 1057.3], 12.2],
    [[1485.6, 1069.6], [1478.2, 1080.3], [1469.8, 1056.5], [1464.8, 1065.5], 8.15],
    [[1444.3, 1079.2], [1439.2, 1054.8], [1465.5, 1065], [1461.8, 1053.2], 11.6],
  ];
  for (const [a, b, c, d, top] of sides) {
    const point = (t, s, off = 0) =>
      V(
        mix(mix(a, b, t), mix(c, d, t), s),
        -0.24 +
          6.69 * s +
          (top + 0.24 - (top + 0.24 - 3.1) * s) * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) +
          off,
      );
    for (let i = 0; i < 48; i++) {
      const t = i / 48,
        u = (i + 1) / 48;
      const face = (s, v) => [point(t, s), point(u, s), point(u, v), point(t, v)];
      g.quad(...face(0, 1), i % 3 === 0 ? 0xadb1ae : 0xc5c6bd, metal);
      g.quad(point(t, 0), point(u, 0), point(u, 0, -0.3), point(t, 0, -0.3), cap);
      const s = 0.54;
      g.quad(V(point(t, s), -0.8), V(point(u, s), -0.8), point(u, s), point(t, s), 0x60818a, glass);
      if (i % 4 === 0) {
        const p = point(t, s);
        g.pole(p[0], p[1], 0.076, 0.09, p[2], 0xcccac4, 5);
      }
      if (i % 2 === 0) g.quad(point(t, 0), point(t, 1), point(t, 1, 0.065), point(t, 0, 0.105), 0x807e74);
      g.tri(point(t, 1), point(u, 1), V(heart, 9.6), 0xb6bcb7);
    }
    // Fold the two edges down to the brickwork under the overhang.
    for (const t of [0, 1]) {
      const p = point(t, 0),
        q = point(t, 1);
      g.quad(p, q, V(q, -0.41), V(p, -0.41), 0xa54c36, brick);
      g.beam(p, q, 0.18, -0.35, 0.18, cap);
    }
    const pa = mix(a, c, 0.52),
      pb = mix(b, d, 0.52);
    g.beam(pa, pb, 0.12, 3.64, 3.76, cap);
    glazing(g, mix(pa, pb, 0.36), mix(pa, pb, 0.64), 0.1, 3.64, 4, 1, 0xbdbfba, 0.17);
    g.flat([a, b, d, c], 0.22, 0xbebbb3);
    for (const t of [0.43, 0.46, 0.54, 0.57]) {
      const [x, z] = mix(mix(a, c, 0.51), mix(b, d, 0.51), t);
      g.pole(x, z, 0.046, 1.12, 1.93, 0xe3ddd0, 5);
    }
  }
}
function zesiger(g) {
  // A shallow south bow continues into a much tighter curve around the
  // fitness wing on the east. The low limestone recesses open to the west.
  const front = (t) => [1477.2 + 93.5 * t, 990.1 - 0.8 * t - 9.6 * t * t];
  const flank = (t) => [1565.5 + 4.05 * Math.sin(t * pi), 926.1 + 30.4 * t];
  const curve = Array.from({ length: 37 }, (_, i) => front(i / 36));
  const ring = [
    ...curve,
    ...Array.from({ length: 17 }, (_, i) => flank(1 - i / 16)),
    [1565.5, 908.4],
    [1496.3, 920.9],
    [1495.9, 911.8],
    [1477.2, 911.8],
  ];
  g.mass(ring, -2, 22.15, 0x7d8885, 0xd4d3c7);
  const screen = (path, n, south) => {
    for (let i = 0; i < n; i++) {
      const t = i / n,
        u = (i + 1) / n,
        a = path(t),
        b = path(u);
      const { len, at } = axis(a, b);
      const depth = south ? 1.25 : 1.1;
      glazing(g, at(0, depth), at(len, depth), 7.25, 22.25, 2, 6, 0x415352, 0.095);
      g.beam(at(0, depth), at(len, depth), 0.27, 21.95, 22.54, 0x718387);
      if (i % 2 === 0) g.beam(at(0, depth - 0.08), at(0.14, depth - 0.08), 0.35, 7.15, 22.45, 0x809194);
      const door = south && i < 10;
      const face = door ? 0.17 : depth - 0.5;
      if (door) glazing(g, at(0, face), at(len, face), 0.22, 6.6, 2, 2, 0xb4bfb9);
      else {
        g.wall(at(0, 0.085), at(len, 0.085), -0.35, 6.65, i % 5 === 0 ? 0x59636a : 0x928b78);
        g.beam(at(0, 0.53), at(len, 0.53), 1.08, -1, 1.33 + 2.9 * t, stone);
      }
      g.beam(at(0, 0.75), at(0.4 + 0.47 * t, 0.75), 1.45, -1, 7.25, stone);
      g.beam(at(-0.05, 0.93), at(len + 0.05, 0.93), 1.88, 6.4, 7.61, 0xc1b59a, cap);
      g.beam(at(0, 1.5), at(len, 1.5), 0.24, 7.59, 7.82, cap);
    }
  };
  screen(front, 35, true);
  screen((t) => flank(1 - t), 14, false);
  for (let i = 0; i < 6; i++) {
    const a = mix([1480, 925], [1493, 976], i / 5),
      b = mix([1557, 911], [1560, 966], i / 5);
    g.beam(a, b, 0.23, 22.15, 22.36, 0xb7b9b0);
  }
  g.beam([1478, 992], [1505, 991.1], 4, 5.25, 5.55, 0x787f7c);
  for (const x of [1479, 1487, 1495, 1503]) g.pole(x, 992.4, 0.18, 0.12, 5.35, bronze);
  g.mass([...curve, [1568.5, 964], [1480, 973]], 22.16, 23.6, 0xb5bab2, 0xddddd2);
}
function stratton(g) {
  const body = rect(1579, 923, 95, 53.4);
  // Upper volume, notched frieze, photovoltaic arrays and penthouse
  g.mass(body, 16, 22.2, 0xbcb39f, 0x505455);
  g.flat(body, 15.98, 0xb2a792);
  g.box(1607, 940, 39.1, 16, 22.2, 27.7, 0x666866, 0x777b79);
  for (let k = 0; k < 7; k++) g.box(1611 + 4.6 * k, 943, 3, 7.5, 27.7, 28.3, 0x91968d, 0xb8b8b0);
  for (let j = 0; j < 11; j++)
    for (let k = 0; k < 24; k++) {
      if (j >= 3 && j < 8 && k >= 6 && k < 18) continue;
      g.box(1583.8 + k * 3.56, 927 + j * 4.12, 3.44, 3.72, 22.27, 22.56, 0x696a66, 0x39434d);
    }
  g.ring(body, 0.27, 22, 22.64, 0xbdb39e);
  g.mass(rect(1582, 926, 89, 47.4), -2, 16, 0x435154, slate);
  edges(body, (a, b, j) => {
    const { at, len } = axis(a, b),
      n = j % 2 === 0 ? 36 : 20;
    const seg = (dep, lo, hi, w, c) => g.beam(at(0, -dep), at(len, -dep), w, lo, hi, c);
    glazing(g, at(2.92, 2.92), at(len - 2.92, 2.92), 0.28, 4.73, n, 2, bronze, 0.14);
    glazing(g, at(1.25, 1.63), at(len - 1.25, 1.63), 5.08, 12.27, n, 3, iron, 0.17);
    glazing(g, at(0, -0.07), at(len, -0.07), 15.97, 18.21, n, 1, bronze, 0.12);
    for (const [y, h, w, d] of [
      [3.1, 1.72, 4.5, -0.68],
      [11.8, 3.83, 4.85, -0.58],
      [18.35, 3.62, 1.9, 0.16],
    ]) {
      seg(d, y, y + h, w, 0xc9bda6);
      seg(d + w / 2, y + h - 0.19, y + h, 0.24, 0xe7dcc9);
      for (let i = 0; i < n; i++) {
        const t = ((i + 0.5) * len) / n;
        g.wall(at(t - 0.04, -d - w / 2 - 0.04), at(t + 0.04, -d - w / 2 - 0.04), y, y + h, 0x968d7b);
        if (y > 18)
          g.wall(at(t - 0.16, -d - w / 2 - 0.065), at(t + 0.16, -d - w / 2 - 0.065), 19.61, 20.64, 0x5b5a51);
      }
    }
    for (let i = 0; i < n; i += 3)
      g.beam(at((i * len) / n, 0.75), at((i * len) / n + 0.88, 0.75), 1.36, -1, 12, 0xc2b59f);
  });
  // The terraces project toward Kresge; the lower shopfront is set back.
  g.box(1596, 976, 48, 4.2, 7.94, 9.16, stone);
  g.box(1610, 975, 17, 7.2, 3.42, 4.62, stone);
  glazing(g, [1612, 978], [1625, 978], 4.6, 11.79, 6, 2, bronze, 0.2);
  for (let i = 0; i < 22; i++) {
    const z = 981.85 + 0.45 * i;
    g.box(1615, z, 9.6, 0.46, 0.12, 4.6 - 0.197 * i, 0xaa9f90, 0xd8cebf);
    for (const x of [1615, 1619.8, 1624.6]) g.box(x, z, 0.097, 0.46, 5.64 - 0.197 * i, 5.75 - 0.197 * i, iron);
  }
  for (const x of [1615, 1619.8, 1624.6])
    for (let i = 0; i < 6; i++) g.pole(x, 982 + 1.8 * i, 0.057, 4.51 - 0.79 * i, 5.7 - 0.79 * i, iron);
}
function kresge(g) {
  // Spherical octant. Normalize barycentric coordinates in the three
  // orthogonal radii before projecting the shell onto its three footings.
  const tips = [
      [1518.9, 1047.1],
      [1569.6, 1017.9],
      [1569.5, 1076.4],
    ],
    o = [1552.67, 1047.13];
  function node(i, j, k) {
    const len = Math.hypot(i, j, k),
      weights = [i / len, j / len, k / len];
    const a = [...o];
    let h = 0;
    for (let t = 0; t < 3; t++) {
      h += weights[t];
      a[0] += (tips[t][0] - o[0]) * weights[t];
      a[1] += (tips[t][1] - o[1]) * weights[t];
    }
    return V(a, 0.6 + (h - 1) * 25.16);
  }
  const n = 42,
    p = (i, j) => node(i, j, n - i - j);
  for (let i = 0; i < n; i++)
    for (let j = 0; i + j < n; j++) {
      const c = [0x568385, 0x598887, 0x5b8b8b][i % 3];
      g.tri(p(i, j), p(i + 1, j), p(i, j + 1), c, metal);
      if (i + j + 1 < n) g.tri(p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), c, metal);
    }
  for (let f = 0; f < 3; f++) {
    const rim = (t) => [node(n - t, t, 0), node(0, n - t, t), node(t, 0, n - t)][f];
    for (let i = 0; i < n; i++) {
      const a = rim(i),
        b = rim(i + 1),
        u = mix(a, o, 0.047),
        v = mix(b, o, 0.047);
      g.quad(a, b, V(b, b[2] - 0.41), V(a, a[2] - 0.41), 0x335458);
      g.quad(V(u, -1), V(v, -1), V(v, b[2] - 0.23), V(u, a[2] - 0.23), panes[i % 5], glass);
      g.pole(...u.slice(0, 2), 0.09, 0.18, a[2] - 0.19, iron, 5);
      for (const h of [3.8, 7.2]) if (Math.min(a[2], b[2]) > h + 0.1) g.beam(u, v, 0.13, h, h + 0.13, 0xb9bcaf);
    }
  }
  g.pole(...o, 6.9, 18.45, 19.15, 0x466064, 36);
  for (let i = 0; i < 4; i++) g.box(1574.3 + i * 0.6, 1041, 1.5, 12, 0.1, 1.14 - i * 0.235, 0xa06953);
}
function chapel(g) {
  const x = 1642.7,
    z = 1061.3;
  g.mass(arc(x, z, 9.7, 0, 2 * pi, 72).slice(0, -1), 1.85, 11.9, 0xa25139, cap);
  const r = arc(x, z, 9.73, 0, 2 * pi, 120);
  for (let i = 0; i < 120; i++) {
    const bottom = (t) => 0.1 + 2.25 * Math.abs(Math.sin((t * pi) / 10));
    g.quad(V(r[i], bottom(i)), V(r[i + 1], bottom(i + 1)), V(r[i + 1], 11.93), V(r[i], 11.93), 0x9e4f39, brick);
  }
  g.pole(x, z, 8, -0.1, 2.3, 0x4a3630, 48);
  g.pole(x, z, 2, 11.91, 12.45, 0x878788, 28);
  for (let i = 0; i < 5; i++) {
    const a = (2 * pi * i) / 5;
    g.tri(
      [x + 1.32 * Math.cos(a), z + 1.32 * Math.sin(a), 12.25],
      [x, z, 17.15],
      [x + 1.07 * Math.cos(a + 0.83), z + 1.07 * Math.sin(a + 0.83), 12.75],
      0x574b3a,
    );
  }
  g.box(1651, 1059.4, 17.1, 4.1, -0.22, 3.72, 0x805b47, 0xc5beb1);
  glazing(g, [1652.6, 1063.56], [1667.85, 1063.56], 0.5, 3.42, 9, 1, bronze);
}
function carr(g) {
  for (let i = 0; i < 16; i++) {
    const x = 1205.4 + i * 4.75;
    for (let j = 0; j < 24; j++) {
      const h = (t) => [1082.1 - 21.5 * Math.cos((t * pi) / 24), 0.15 + 14.55 * Math.sin((t * pi) / 24)];
      const [z, y] = h(j),
        [Z, Y] = h(j + 1);
      g.quad([x, z, y], [x + 4.75, z, y], [x + 4.75, Z, Y], [x, Z, Y], i % 2 ? 0xe2e8e9 : 0xf7f7f1);
      if (!i || i === 15) {
        const u = i ? x + 4.75 : x;
        g.tri([u, z, y], [u, Z, Y], [u, 1082, 0.1], 0xd3dede);
      }
    }
  }
  g.box(1281, 1085, 9, 16, -0.3, 4.3, stone);
}
function johnson(g) {
  g.box(1414.5, 880, 62.6, 109.7, -2, 22.7, 0xbdbcad, 0xeeeae2);
  for (const x of [1414.3, 1477.1])
    for (let j = 0; j < 26; j++) {
      g.box(x - 0.18, 880 + j * 4.2, 0.56, 0.16, -1, 22.8, 0xa19e92);
      g.wall([x, 880 + j * 4.2], [x, 884 + j * 4.2], 10.2, 12.3, 0x617575, glass);
    }
  for (const z of [879.9, 990]) {
    for (let i = 0; i < 18; i++) g.beam([1414.6 + i * 3.62, z], [1414.8 + i * 3.62, z], 0.68, -1, 22.53, 0xcfc7b9);
    glazing(g, [1414.5, z], [1477, z], 0.13, 6.5, 26, 2, bronze, 0.23);
    g.beam([1414.4, z], [1477, z], 1.65, 6.4, 7.72, 0xe1d6c3);
  }
  g.box(1436, 881, 22, 108.6, 22.7, 26.55, 0xded9ca, 0xedeade);
  for (let i = 0; i < 12; i++) g.box(1416 + i * 5, 881, 0.17, 107, 26.59, 26.65, 0xd4d4ce);
  g.pole(1467, 866, 6, 0, 12, 0xe7dfd2, 24);
  g.box(1464, 865, 6, 16, 0, 9, stone);
}
const specific = {
  17981: linde,
  4006: zesiger,
  3922: stratton,
  3795: kresge,
  3798: chapel,
  17819: carr,
  16574: johnson,
};
export function architecture(g, row, rings, spec, detail = true) {
  if (specific[row]) return specific[row](g);
  if (drawHouse(g, row, rings, detail)) return;
  if (drawResidence(g, row, rings, spec, detail)) return;
  const [, feet, color, floors] = spec;
  const [ring, ...holes] = rings;
  const h = feet / unit,
    step = h / floors;
  const modern = row === 16573;
  g.mass(ring, -2, h, color, modern ? 0xc9c8bc : 0x696c69, modern ? 0 : brick, holes);
  g.ring(ring, 0.18, h - 0.05, h + 0.28, modern ? cap : bronze);
  if (row === 3800) {
    g.box(1691.4, 1079.4, 7.3, 25.3, h, h + 0.86, 0x535758, 0x7e8a8c);
    g.box(1693, 1079.8, 3, 24.6, h + 0.86, h + 1.26, 0xe1ded4);
  }
  if ([16575, 16947].includes(row)) {
    const [a, b] =
      row === 16575
        ? [
            [1485.8, 860],
            [1559, 848.1],
          ]
        : [
            [1577.4, 910.5],
            [1644.5, 910.5],
          ];
    glazing(g, a, b, 3, h - 1.44, 22, 3, iron, 0.2);
  }
  const area = ring.reduce(
    (s, [x, z], i) => s + x * ring[(i + 1) % ring.length][1] - z * ring[(i + 1) % ring.length][0],
    0,
  );
  edges(ring, (a, b) => {
    if (dist(a, b) < 2.1) return;
    const { len, at } = area > 0 ? axis(b, a) : axis(a, b);
    if (row === 3800) {
      for (let p = 0; p < len - 0.3; p += 3.64)
        g.beam(at(p, 0.05), at(p + 0.29, 0.05), 0.34, -0.65, h + 0.33, stone);
    }
    const n = Math.max(1, Math.round(len / (modern ? 3.24 : 3.69))),
      w = len / n;
    for (let j = 0; j < floors; j++) {
      const y = step * j + 1.11,
        top = Math.max(y + 0.62, step * (j + 1) - 0.83);
      if (modern) g.wall(at(0, 0.061), at(len, 0.061), top + 0.14, top + 0.34, modern ? 0xe1d7c2 : 0x714034);
      for (let i = 0; i < n; i++) {
        const x = (i + 0.5) * w,
          ww = w * (modern ? 0.34 : 0.267);
        g.wall(at(x - ww, 0.077), at(x + ww, 0.077), y, top, panes[(j * 3 + i * 7 + row) % 5], glass);
        if (detail) {
          g.wall(at(x - ww - 0.08, 0.111), at(x + ww + 0.08, 0.111), y - 0.106, y + 0.037, stone);
          g.wall(at(x - 0.047, 0.11), at(x + 0.047, 0.11), y, top, modern ? cap : bronze);
        }
      }
    }
    if (len > 13 && detail) {
      const u = len * 0.5;
      glazing(g, at(u - 1.44, 0.17), at(u + 1.44, 0.17), 0.12, 3.15, 2, 1, bronze);
      g.beam(at(u - 2, 1.05), at(u + 2, 1.05), 2.2, 3.21, 3.58, concrete);
    }
  });
}
