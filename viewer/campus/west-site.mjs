import { Group } from "three";
import { stageReuse } from "../dispose.js";
import { finishNow } from "../slices.mjs";
import { Draw, finish, glazing, dist, turf } from "./west-geometry.mjs";
import { paintWest, world, plan, rect, arc, tennis, mix, westBuilding } from "./west-plan.mjs";
import { architecture } from "./west-architecture.mjs";
import { drapeGeometrySteps } from "../terrain.js";

const fence = 0x354644,
  white = 0xf5f4eb,
  light = 0xb8bcb8;
function* fixtures(g, near) {
  function barrier(a, b, height, spacing, open = false) {
    const n = Math.ceil(dist(a, b) / spacing);
    g.beam(a, b, 0.078, height, height + 0.086, fence);
    if (!open) g.beam(a, b, 0.07, 0.43, 0.5, fence);
    for (let i = 0; i <= n; i++) {
      const [x, z] = mix(a, b, i / n);
      g.pole(x, z, 0.076, -0.3, height + 0.09, fence, 5);
    }
    if (!open) {
      for (let i = 1; i < n * 4; i++)
        g.wall(mix(a, b, i / (n * 4)), mix(a, b, (i + 0.032) / (n * 4)), 0.44, height, 0x66736c);
      for (let i = 1; i < 5; i++) g.wall(a, b, (height * i) / 5, (height * i) / 5 + 0.023, 0x58665e);
    }
  }
  function lights(x, z, h) {
    g.pole(x, z, 0.21, -0.3, h, 0x7b8487);
    g.box(x - 2, z - 0.24, 4, 0.56, h - 1.45, h, 0x3c4448);
    for (let i = 0; i < 5; i++)
      for (const side of [-1, 1]) g.pole(x - 1.6 + i * 0.8, z + side * 0.33, 0.28, h - 1.32, h - 0.25, 0xe9e7d7);
  }
  yield;
  if (near(1301, 962, 130)) {
    // The Vassar grandstand faces the field. Keep an open channel at each stair.
    for (let j = 0; j < 15; j++) {
      const z = 900.95 - j * 0.91,
        y = 0.53 + j * 0.465;
      g.box(1272.5, z, 58.4, 0.94, -0.34, y, 0x7e8283, 0xb5b9b6);
      for (let i = 0; i < 4; i++) g.box(1274 + i * 14.4, z + 0.16, 12.28, 0.46, y, y + 0.29, light, 0xe7e8e3);
    }
    for (let i = 0; i <= 4; i++)
      for (let j = 0; j < 8; j++)
        g.pole(1273.6 + i * 14.16, 901 - j * 1.83, 0.062, 0.53 + j * 0.93, 1.68 + j * 0.93, fence);
    g.box(1291, 886.4, 21.2, 5.3, 7, 10.9, 0xb9b7ad);
    glazing(g, [1291.1, 891.8], [1312, 891.8], 8.03, 10.46, 9);
    g.box(1290.6, 885.9, 22.1, 6.7, 10.9, 11.27, white);
    barrier([1272, 888.2], [1331, 888.2], 8.4, 2.5, true);
    for (const x of [1236.9, 1366.5]) {
      g.pole(x, 961.85, 0.117, 0.16, 4.27, 0xffce38);
      g.box(x - 0.105, 958.25, 0.21, 7.2, 4.22, 4.4, 0xffce38);
      for (const z of [958.25, 965.45]) g.pole(x, z, 0.089, 4.21, 12.54, 0xffce38);
    }
    for (const x of [1223, 1379]) for (const z of [906, 1015]) lights(x, z, 23);
    for (const x of [1247, 1334, 1349, 1370, 1386])
      for (let i = 0; i < 4; i++) g.box(x, 1013.1 + i * 0.67, 14, 0.69, -0.25, 0.69 + 0.4 * i, light, 0xd3d6d2);
    // Simple block lettering in the central field medallion.
    for (const [cx, cz, dir] of [
      [1301.7, 961.85, 1],
      [1257, 996.7, 1],
      [1346, 927.2, -1],
    ]) {
      const s = dir * (cx === 1301.7 ? 1 : 0.83);
      for (const [x, z, w, d] of [
        [-4.6, -2.5, 1, 5],
        [-2.9, -1.3, 1, 3.8],
        [-1.2, -2.5, 1, 5],
        [0.5, -2.5, 1, 5],
        [2.1, -2.5, 3, 1],
        [3.1, -1.5, 1, 4],
      ])
        g.flat(rect(cx + x * s, cz + z * s, w * s, d * s), 0.267, cx === 1301.7 ? white : 0xc55356);
    }
    for (const x of [1228, 1380]) g.box(x, 906.2, 12.5, 0.64, -0.18, 1.36, 0x722430);
    for (const z of [950, 957, 964, 971]) g.pole(1404, z, 0.096, 0, 4.8, 0xaaaeb1);
  }
  yield;
  if (near(1320, 1095, 140)) {
    for (const [x, z] of tennis) {
      for (const p of [-1, 1]) g.pole(x + p * 7.2, z, 0.079, 0.1, 1.48, fence);
      g.wall([x - 7.2, z], [x + 7.2, z], 0.23, 1.32, 0x445350);
      g.beam([x - 7.3, z], [x + 7.3, z], 0.08, 1.29, 1.39, white);
    }
    for (const x of [1212, 1320.5]) for (const z of [1109, 1147]) barrier([x, z], [x + 106, z], 3.9, 3.9);
    for (const x of [1212, 1318, 1320.5, 1426.5]) barrier([x, 1109], [x, 1147], 3.9, 4);
    for (const z of [1019, 1100]) barrier([1297, z], [1434, z], 3.5, 4.1);
    for (const x of [1297, 1434]) barrier([x, 1019], [x, 1100], 3.6, 4.1);
    for (const x of [1301, 1431]) {
      g.box(x - 0.12, 1056.8, 0.24, 4.5, 2.6, 2.8, white);
      for (const z of [1056.9, 1061.1]) g.pole(x, z, 0.1, 0.17, 2.61, white);
    }
    for (const x of [1308, 1361, 1419]) for (const z of [1019, 1100]) lights(x, z, 18.8);
  }
  yield;
  if (near(1010, 1041, 225)) {
    barrier([796, 1137], [1186, 1137], 2.21, 5.6);
    for (const [x, z, r] of [
      [1016, 958, 77],
      [1148, 942, 123],
    ]) {
      const ring = arc(x, z, r, 1.42, 1.42 + Math.PI / 2, 24);
      for (let i = 1; i < ring.length; i++) barrier(ring[i - 1], ring[i], 2.74, 5.4, true);
      barrier([x - 17, z - 10], [x + 9, z - 10], 7, 4);
      barrier([x + 9, z - 10], [x + 15, z + 21], 7, 4);
      g.box(x - 36, z - 9, 17, 4, 0.13, 3.5, 0x873d36, 0x555451);
    }
    for (const x of [806, 929, 953, 1041]) {
      g.box(x - 0.08, 1091, 0.16, 8.7, 3.07, 3.24, white);
      for (const z of [1091, 1099.7]) g.pole(x, z, 0.093, 0, 3.1, white);
    }
  }
  const bench = (x, z) => {
    for (let i = 0; i < 4; i++) g.box(x - 1.29, z + i * 0.145, 2.58, 0.107, 0.57, 0.69, 0xac7347);
    for (const u of [-0.9, 0.9]) g.box(x + u, z, 0.094, 0.58, 0.085, 0.6, fence);
  };
  const lamp = (x, z) => {
    g.pole(x, z, 0.082, -0.12, 4.36, 0x414445, 6);
    g.pole(x, z, 0.2, 0.12, 0.54, 0x464d49);
    g.pole(x, z, 0.22, 4.3, 4.73, 0xf3f0d2);
    g.pole(x, z, 0.31, 4.74, 4.83, 0x425055);
  };
  yield;
  if (near(1110, 1146, 490)) {
    for (let x = 728; x < 1496; x += 27) {
      const z = x < 1209 ? 1143.6 : 1154.4;
      if (near(x, z, 5)) lamp(x, z + 6.93);
    }
    for (const x of [745, 787, 885, 918, 1104, 1159, 1405, 1443]) {
      const z = x < 1209 ? 1150.4 : 1161.2;
      if (near(x, z, 5)) bench(x, z + 1.33);
    }
  }
  yield;
  if (near(1556, 1023, 172)) {
    for (let i = 0; i < 9; i++) {
      const x = 1466 + i * 11;
      if (i !== 3) bench(x, 1000.6);
      if (i % 2 === 0) lamp(x, 998.74);
    }
    for (let i = 0; i < 10; i++) {
      const x = 1591 + i * 9.8;
      if (i !== 3 && i !== 4) bench(x, 994.7);
      if (i % 2 === 1) lamp(x, 995.1);
    }
    for (const x0 of [1486, 1525, 1590, 1646])
      for (let i = 0; i < 10; i++) {
        const x = x0 + i * 0.96,
          z = x0 < 1550 ? 995.9 : 983.1;
        g.pole(x, z, 0.043, 0.14, 1.26, bronze, 5);
        g.pole(x, z + 1.1, 0.043, 0.14, 1.26, bronze, 5);
        g.beam([x, z], [x, z + 1.12], 0.088, 1.2, 1.28, bronze);
      }
    for (let j = 0; j < 4; j++) for (const x of [1499, 1670]) lamp(x, 1010 + 25 * j);
  }
}
const bronze = 0x605851;
// Approximate plantings inside the private grounds, separate from the street tree inventory.
export function groves(put) {
  for (let i = 0; i < 32; i++) {
    const x = 719 + i * 24.34;
    if (Math.abs(x - 1072) > 10 && Math.abs(x - 1310) > 10 && Math.abs(x - 1210) > 10) {
      put(x, x < 1210 ? 1134 : 1148.3, 10 + ((i * 7) % 12));
      if (i % 3 !== 1 && (x < 934 || x > 1065)) put(x + 3.8, x < 1210 ? 1152.6 : 1163, 9 + ((i * 5) % 10));
    }
  }
  for (let j = 0; j < 10; j++) put(1410 + (j % 2) * 0.9, 903 + j * 9.34, 11 + (j % 7));
  for (const [x, z, r] of [
    [1440, 1005, 7],
    [1453, 1009, 7],
    [1468, 1017, 6],
    [1479, 1007, 8],
    [1491, 1013, 7],
    [1489, 1035, 7],
    [1494, 1043, 6],
    [1491, 1087, 7],
    [1489, 1098, 5],
    [1463, 1117, 7],
    [1448, 1115, 8],
    [1509, 1090, 8],
    [1519, 1010, 14],
    [1571, 1008, 13],
    [1610, 1023, 18],
    [1633, 1018, 21],
    [1616, 1083, 15],
    [1626, 1047, 20],
    [1655, 1041, 17],
    [1658, 1075, 19],
    [1679, 1018, 17],
    [1698, 1043, 18],
    [1660, 1002, 16],
    [1602, 1003, 18],
    [1667, 980, 10],
    [1442, 1123, 17],
    [1476, 1122, 22],
    [1483, 1136, 14],
    [1448, 1134, 7],
    [1570, 1096, 12],
    [1679, 1059, 13],
    [1705, 1030, 17],
    [1521, 1095, 8],
    [1533, 1097, 8],
  ])
    put(x, z, r);
  for (const [x, z] of [
    [1686, 932],
    [1681, 954],
    [1692, 966],
    [1703, 975],
    [1682, 1019],
    [1690, 1025],
    [1687, 1057],
    [1695, 1065],
    [1704, 1073],
    [1635, 1075],
    [1622, 1051],
    [1632, 1034],
    [1626, 1041],
    [1644, 1080],
    [1572, 1084],
    [1576, 1108],
    [1593, 1117],
    [1555, 1139],
    [1589, 1147],
    [1541, 1154],
    [1610, 1138],
    [1491, 1117],
    [1513, 1135],
    [1345, 1167],
    [1530, 1213],
    [1642, 1215],
    [1661, 1215],
    [1686, 1215],
  ])
    put(x, z, 11 + ((x + z) % 9));
  for (let i = 0; i < 38; i++) {
    const x = 712 + 25.2 * i;
    if ((x < 1228 || x > 1308) && Math.abs(x - 1090) > 8 && Math.abs(x - 1483) > 12)
      put(x, 1217 - (i % 3), 10 + ((i * 5) % 13));
  }
}
function* details(ground, mat, terrain, center) {
  const near = (x, z, r) => !center || Math.hypot(x - center[0], z - center[1]) < r + 263;
  const g = new Draw(ground, mat, terrain);
  paintWest((ring, col, level) => {
    g.flat(ring, 0.174 + 0.009 * level, col, level < 4 ? turf : 0);
  }, near);
  yield;
  const pitch = g.build("MIT · athletic surfaces and walks", 0, false);
  if (terrain && pitch) pitch.geometry = yield* drapeGeometrySteps(pitch.geometry, terrain, world(...center));
  yield* fixtures(g, near);
  yield;
  const props = g.build("MIT · sports equipment, seating and lighting");
  yield* seatFixtures(props, terrain);
}

export function* seatFixtures(props, terrain) {
  if (!terrain?.enabled || !props) return;
  const p = props.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    if (i && i % 4096 === 0) yield;
    p.setY(i, p.getY(i) + terrain.elevationAt(p.getX(i), -p.getZ(i)));
  }
}

// Details in the previous block stay visible until Walk publishes its
// replacement. Cancelling a build can only dispose the staged group.
const buildings = new WeakMap();
let material;

function sameRings(a, b) {
  return a.length === b.length && a.every((ring, i) => ring.length === b[i].length &&
    ring.every(([x, z], j) => x === b[i][j][0] && z === b[i][j][1]));
}

export function* westWalkSteps(ground, solids, rows, terrain, e, n, previous, district = null) {
  // Retained buildings, fresh buildings and ground fixtures share a finish.
  if (!material) {
    material = finish();
    material.userData.shared = true;
  }
  const prior = buildings.get(previous);
  let current = buildings.get(solids);
  if (!current) buildings.set(solids, current = new Map());
  yield* (district?.details ?? details)(ground, material, terrain, plan(e, n));
  yield;
  const lookup = district?.building ?? westBuilding;
  const draw = district?.draw ?? architecture;
  const local = !terrain;
  const g = new Draw(solids, material, terrain);
  for (const b of rows) {
    const spec = lookup(b);
    if (!spec) continue;
    for (const poly of b[3]) {
      const rings = poly.map((ring) =>
        Array.from({ length: ring.length / 2 }, (_, i) => plan(ring[2 * i] / 10, ring[2 * i + 1] / 10)),
      );
      const [x, z] = rings[0].reduce(([x, z], [u, v]) => [x + u / rings[0].length, z + v / rings[0].length], [0, 0]);
      const base = terrain ? terrain.elevationAt(...world(x, z)) : 0;
      const old = prior?.get(poly);
      if (old && old.mesh.parent === previous && old.mesh.userData.landmarkRow === b[4] &&
          old.draw === draw && old.spec === spec && old.local === local && old.base === base && sameRings(old.rings, rings)) {
        const staged = new Group();
        stageReuse(staged, old.mesh);
        solids.add(staged);
        current.set(poly, old);
      } else {
        g.base = base;
        // The first corner of a long wing may be far from the wall in
        // front of the camera. Keep its sills and mullions on every block.
        draw(g, b[4], rings, spec, true);
        const mesh = g.build(spec[4], b[4]);
        if (mesh) current.set(poly, { mesh, spec, rings, draw, local, base });
      }
      yield;
    }
  }
}

export function drawWestWalk(ground, solids, rows, terrain, e, n, district = null) {
  finishNow(westWalkSteps(ground, solids, rows, terrain, e, n, null, district));
}
