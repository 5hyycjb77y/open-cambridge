// Axes along Amherst Alley and Danforth. One plan point = 2.778 US survey feet.
// July 2026 MIT basemap control points fitted to EPSG:2249. See WEST.md.
export const unit = 2.778;
export const metres = (unit * 1200) / 3937;
export const world = (x, z) => [
  2.52793272 * x + 1.1516351 * z - 515.617503,
  1.1524653 * x - 2.52748304 * z - 6350.2141,
];
export const plan = (e, n) => [
  0.327541546 * e + 0.14924268 * n + 1116.60912,
  0.149350267 * e - 0.327599821 * n - 2003.32139,
];
export const westNear = (e, n) => {
  const [x, z] = plan(e, n);
  return x > 165 && x < 2050 && z > 355 && z < 1580;
};
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const arc = (x, z, r, a = 0, b = Math.PI * 2, n = 64, depth = r) =>
  Array.from({ length: n + 1 }, (_, i) => [
    x + r * Math.cos(a + ((b - a) * i) / n),
    z + depth * Math.sin(a + ((b - a) * i) / n),
  ]);
export const rect = (x, z, w, d) => [
  [x, z],
  [x + w, z],
  [x + w, z + d],
  [x, z + d],
];
export function strip(a, b, w) {
  const s = (w * 0.5) / Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = (b[1] - a[1]) * s,
    v = (a[0] - b[0]) * s;
  return [
    [a[0] + u, a[1] + v],
    [b[0] + u, b[1] + v],
    [b[0] - u, b[1] - v],
    [a[0] - u, a[1] - v],
  ];
}
// The architect's addition on Endicott is absent from the city shell.
// Use this outline in the three illustrations and for walking collisions only.
export const pbeTower = rect(1287.42, 1172.02, 6.68, 9.76);
export function towerBarrier() {
  const xy = pbeTower.map(([x, z]) => world(x, z));
  const xs = xy.map((p) => p[0]),
    ys = xy.map((p) => p[1]);
  const barrier = [null, null, "BLDG", [[xy.flat().map((v) => v * 10)]]];
  barrier.box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  return barrier;
}
// Key by both snapshot row and building id, never by a campus-wide parcel.
// Each entry gives the ID, display height in feet, finish, levels and name.
// Heights guide the illustrated layer only. The source records stay intact.
export const schedule = {
  3906: ["714-5", 65.85, 0xae6042, 5, "Ashdown House · NW35"],
  3861: ["699-18", 77.4, 0xa45c46, 4, "The Warehouse · NW30"],
  4052: ["705-1", 117.15, 0xb47760, 9, "Sidney-Pacific · NW86"],
  17510: ["702-2", 66.51, 0x9c614b, 5, "Edgerton House · NW10"],
  16847: ["662-9", 50.5, 0x937260, 4, "Random Hall · NW61"],
  17981: ["708-3", 57, 0xa04f39, 4, "Linde Music Building · W18"],
  4006: ["708-20", 69.2, 0x7695a1, 3, "Zesiger Center · W35"],
  3922: ["708-18", 77.3, 0xc9bca5, 5, "Stratton Student Center · W20"],
  3795: ["708-13", 52.9, 0x598788, 1, "Kresge Auditorium · W16"],
  3798: ["708-12", 36, 0xa25c43, 1, "MIT Chapel · W15"],
  16574: ["708-21", 74.1, 0xc9bea9, 2, "Johnson Athletic Center · W34"],
  16575: ["708-6", 52, 0xa0836e, 2, "Rockwell Cage · W33"],
  16947: ["708-19", 34, 0xb4967f, 2, "du Pont Athletic Center · W32"],
  16573: ["708-5", 61.9, 0xb5937b, 4, "du Pont Gymnasium · W31"],
  17819: ["708-16", 41.4, 0xdce1e0, 1, "Carr Indoor Tennis Facility · W53"],
  3659: ["703-6", 109.3, 0xb3bec0, 10, "Simmons Hall · W79"],
  17179: ["703-2", 89.3, 0x905044, 7, "New Vassar · W46"],
  17913: ["746-7", 105, 0xc9b6a3, 9, "Graduate Junction · W88"],
  17933: ["746-6", 113.3, 0xb2a294, 10, "Graduate Junction · W87"],
  3477: ["747-7", 69.3, 0xab8068, 5, "Next House · W71"],
  3505: ["747-9", 61, 0xa66b51, 5, "New House · W70"],
  16564: ["999-4975", 16, 0x95765b, 1, "Amherst Alley service building"],
  17186: ["747-1", 171.5, 0x895643, 16, "MacGregor House · W61"],
  15701: ["742-1", 74.3, 0xae654c, 5, "Burton-Conner · W51"],
  15697: ["742-2", 61.2, 0x965545, 5, "Kappa Sigma · 407 Memorial Drive"],
  15698: ["742-4", 47, 0x9d5643, 4, "Number Six Club · 428 Memorial Drive"],
  17185: ["742-7", 61.2, 0x9d5643, 5, "Pi Beta Phi · 405 Memorial Drive"],
  15700: ["742-3", 53.9, 0x985743, 5, "Delta Kappa Epsilon · 403 Memorial Drive"],
  15699: ["742-6", 61.9, 0x97543d, 5, "Phi Beta Epsilon · 400 Memorial Drive"],
  15706: ["737-2", 78.3, 0xab5a41, 6, "Baker House · W7"],
  16937: ["737-1", 61, 0x925844, 5, "Green Hall · Kappa Alpha Theta · W5"],
  3666: ["728-3", 92, 0xd1c7ad, 8, "McCormick Hall · W4"],
  16568: ["728-2", 35, 0xab7a68, 3, "McCormick Annex · W2"],
  3741: ["728-1", 98.6, 0x955942, 7, "Maseeh Hall · W1"],
  3800: ["708-1", 39, 0xa45a41, 3, "Religious Activities Center · W11"],
  3838: ["708-2", 15.7, 0xaf8865, 1, "Athletics · W36"],
  3783: ["703-3", 39.4, 0x917569, 3, "MIT · W59"],
  3723: ["703-4", 29.7, 0xb87651, 2, "Koch Childcare Center · W64"],
  3557: ["737-3", 62.5, 0x9c604d, 4, "Theta Delta Chi · 372 Memorial Drive"],
  15775: ["747-3", 32.6, 0xa86043, 3, "Westgate · W85"],
  15776: ["747-2", 32.5, 0xa86043, 3, "Westgate · W85"],
  16562: ["747-4", 33.2, 0xa86043, 3, "Westgate · W85"],
  16563: ["747-5", 33.5, 0xa86043, 3, "Westgate · W85"],
  3478: ["747-6", 170.4, 0xb09c80, 16, "Westgate · W85"],
  3474: ["747-8", 243.9, 0xc4b197, 24, "Tang Hall · W84"],
};
export function westBuilding(b) {
  const entry = schedule[b[4]];
  return b[2] === "BLDG" && entry?.[0] === b[0] ? entry : null;
}
// Positions of the three separate roof plates. City 2026 ortho, not a subdivision of the lot.
export const pavilions = [
  [
    [1441.8, 1033.1],
    [1462.8, 1032.9],
    [1463.3, 1054.5],
    [1442, 1054.3],
  ],
  [
    [1479.3, 1042.7],
    [1495.3, 1053.8],
    [1484.3, 1069.2],
    [1468.8, 1058.6],
  ],
  [
    [1465.4, 1063.4],
    [1484.9, 1088.8],
    [1460, 1108.2],
    [1440.1, 1082.8],
  ],
];
export const tennis = Array.from({ length: 12 }, (_, i) => [1222.4 + i * 17.35 + (i > 5 ? 3.6 : 0), 1128.4]);
// Fit the infield edge to the aerial. Solve the straight length for a
// 400 m lap measured 30 cm from that edge. Lane width is an estimate.
const radius = 38.4;
export const oval = {
  x: 1300.35,
  z: 961.85,
  half: (400 / metres - 2 * Math.PI * (radius + 0.3 / metres)) / 4,
  radius,
  lane: 1.234,
  lanes: 8,
};
// The municipal perimeter line for Roberts Field crosses the turf. The two
// identical runs around Jack Barry overlap the illustrated ball-stop fence.
const oldFences = new Map([
  [3761, [40158, -71250]],
  [3762, [42902, -72822]],
  [3772, [42902, -72822]],
]);
export function replacedFence(id, kind, path) {
  const p = oldFences.get(id);
  return kind === "FENCE" && !!p && path[0] === p[0] && path[1] === p[1];
}
export function trackRing(lane) {
  const { x, z, half, radius, lane: w } = oval,
    r = radius + w * lane,
    pi = Math.PI;
  return [...arc(x + half, z, r, -pi / 2, pi / 2, 56), ...arc(x - half, z, r, pi / 2, pi * 1.5, 56)];
}
export const courtInk = 0xf1efe0;
export const greens = [0x527b55, 0x59835b];
export const alleyLine = [
  [714, 1143.6],
  [1072, 1143.5],
  [1200, 1143.5],
  [1207, 1146],
  [1218, 1154],
  [1225, 1155.6],
  [1233, 1154.3],
  [1502, 1154.3],
];
// Outlined football numerals face the nearer sideline.
function yardNumbers(x, z, yd, line) {
  const corners = [
    [0, 0],
    [1, 0],
    [1, 1],
    [1, 2],
    [0, 2],
    [0, 1],
    [0, 0],
    [1, 1],
  ];
  const strokes = ["012345", "12", "01643", "01623", "5612", "05623"];
  for (const side of [-1, 1])
    for (let j = -4; j <= 4; j++) {
      const mark = (u, v) => [x + 10 * yd * j + (u - 1.29) * side * 1.04, z + side * (21.45 + v * 1.05)];
      for (const [offset, n] of [
        [0, 5 - Math.abs(j)],
        [1.58, 0],
      ]) {
        const pos = (i) => mark(corners[i][0] + offset, corners[i][1]);
        for (const c of strokes[n]) {
          const i = Number(c);
          line(pos(i === 6 ? 5 : i), pos(i + 1), 0.155, 0xeee9d6, 5);
        }
      }
    }
}
// One plan drives both the city's compact color overlay and the walk's terrain mesh.
export function paintWest(polygon, near = () => true, atlas = false) {
  const patch = (ring, c, y = 0) => polygon(ring, c, y);
  const area = (x, z, w, d, c, y) => patch(rect(x, z, w, d), c, y);
  const line = (a, b, w, c = courtInk, y = 4) => patch(strip(a, b, w), c, y);
  const chain = (p, w, c, y) => {
    for (let i = 1; i < p.length; i++) line(p[i - 1], p[i], w, c, y);
  };
  const outline = (p, w = 0.18, c = courtInk, y = 4) => chain([...p, p[0]], w, c, y);
  const grass = 0x82a469,
    pale = 0xd7cdb9,
    asphalt = 0x696b6d,
    red = 0xb55342;
  if (near(1301, 962, 130)) {
    patch(trackRing(8.3), red);
    area(1222, 900, 158, 20, red);
    area(1248, 897, 112, 6.1, red);
    line([1225, 1006], [1191, 1051], 5, red, 1);
    line([1213, 905.5], [1399, 905.5], 1.4, red, 1);
    for (let i = 0; i <= oval.lanes; i++) outline(trackRing(i), atlas ? 0.28 : 0.083, 0xffe9d8, 4);
    const { x: axis, z, half, radius, lane } = oval;
    const x = 1301.7;
    for (const side of [-1, 1]) {
      const end = z + side * radius;
      line([axis - half, end], [axis - half, end + side * 8 * lane], 0.15);
      for (let j = 0; j < 8; j++) {
        const theta = side * (Math.PI * 0.5 - (j * lane * 2 * Math.PI) / (radius + j * lane));
        const p = (r) => [axis + half + Math.cos(theta) * r, z + Math.sin(theta) * r];
        line(p(radius + j * lane), p(radius + (j + 1) * lane), 0.16);
        line([1363, end + side * j * lane], [1363, end + side * (j + 1) * lane], 0.11);
      }
    }
    for (let i = 0; i <= 8; i++) line([1222, z - radius - i * lane], [axis - half, z - radius - i * lane], 0.08);
    patch(
      [
        [x - 67.5, z - 36],
        [x - 65, z - 38.4],
        [x + 65, z - 38.4],
        [x + 67.5, z - 36],
        [x + 67.5, z + 36],
        [x + 65, z + 38.4],
        [x - 65, z + 38.4],
        [x - 67.5, z + 36],
      ],
      0x476e56,
      1,
    );
    const yd = 0.9144 / metres;
    for (let j = -10; j < 10; j++) area(x + j * yd * 5, z - 28.8, yd * 5, 57.6, j % 2 ? 0x436f53 : 0x4a785a, 2);
    outline(rect(x - 60 * yd, z - 28.8, 120 * yd, 57.6), 0.32);
    outline(rect(x - 63.5, z - 33.5, 127, 67), 0.15, 0xf1e1bb);
    for (const dir of [-1, 1]) {
      const a = x + dir * 63.5;
      outline(rect(a, z - 23.5, -dir * 18.8, 47), 0.16, 0xf1e1bb);
      outline(rect(a, z - 10.7, -dir * 6.5, 21.4), 0.16, 0xf1e1bb);
      chain(arc(a - dir * 13, z, 11, dir < 0 ? -1 : Math.PI - 1, dir < 0 ? 1 : Math.PI + 1, 22), 0.14, 0xf1e1bb);
    }
    for (let j = -50; j <= 50; j += 5)
      line([x + j * yd, z - 28.8], [x + j * yd, z + 28.8], j % 10 ? 0.135 : 0.205);
    if (!atlas)
      for (let j = -49; j < 50; j++)
        if (j % 5)
          for (const v of [-28, 28, -7.3, 7.3])
            line([x + j * yd, z + v - 0.38], [x + j * yd, z + v + 0.38], 0.105);
    patch(arc(x, z, 7.25), 0x26363a, 6);
    outline(arc(x, z, 7.25, 0, Math.PI * 2, 50).slice(0, -1), 0.52, 0xe2ddd0, 7);
    outline(arc(x, z, 6.55, 0, Math.PI * 2, 50).slice(0, -1), 0.28, 0xaf3442, 7);
    if (!atlas) yardNumbers(x, z, yd, line);
    // The throwing fan and jump runways sit outside the oval.
    patch(
      [
        [1190, 940],
        [1176, 913],
        [1193, 908],
        [1211, 911],
        [1200, 940],
      ],
      0xa47965,
    );
    chain(arc(1195, 940, 28, 4.08, 5.29, 23), 0.19);
    for (const t of [4.18, 4.58, 4.98, 5.22])
      line([1195, 940], [1195 + 28 * Math.cos(t), 940 + 28 * Math.sin(t)], 0.13);
    for (const x0 of [1223, 1296, 1368]) area(x0, 907, 12, 4.1, 0x393d40, 2);
    for (const x0 of [1274, 1312]) area(x0, 905.2, 19, 0.65, 0xf5e8da, 2);
  }
  if (near(1314, 1083, 155)) {
    area(1297, 1019, 138, 80, 0x426950);
    for (let i = 0; i < 14; i++) area(1301 + 9.3 * i, 1023, 9.3, 72, greens[i % 2], 1);
    outline(rect(1301, 1023, 130.2, 72));
    for (let k of [0, 1]) {
      const x = 1301 + 130.2 * k,
        d = 1 - 2 * k;
      line([x + d * 27, 1023], [x + d * 27, 1095], 0.13);
      chain(arc(x, 1059, 17.3, d < 0 ? Math.PI / 2 : -Math.PI / 2, d < 0 ? 1.5 * Math.PI : Math.PI / 2, 32), 0.18);
      outline(rect(x, 1054, d * 5, 10));
    }
    line([1366, 1023], [1366, 1095], 0.19);
    area(1211, 1107, 227, 39, 0x819771, 0);
    for (const [x, z] of tennis) {
      area(x - 6.5, z - 14, 13, 28, 0x526e89, 2);
      outline(rect(x - 6.5, z - 14, 13, 28), 0.13);
      for (const d of [-1, 1]) {
        line([x + 4.86 * d, z - 14], [x + 4.86 * d, z + 14], 0.108);
        line([x - 4.86, z + 7.54 * d], [x + 4.86, z + 7.54 * d], 0.108);
      }
      line([x, z - 7.54], [x, z + 7.54], 0.11);
    }
  }
  if (near(1000, 1040, 244)) {
    patch(
      [
        [794, 979],
        [1164, 920],
        [1190, 1060],
        [1190, 1137],
        [794, 1137],
      ],
      0x88a560,
    );
    for (const [x, z, w, d] of [
      [806, 1062, 123, 67],
      [953, 1063, 88, 65],
    ]) {
      for (let i = 0; i < 10; i++) area(x + (w * i) / 10, z, w / 10, d, i % 2 ? 0x6b965f : 0x719b62, 1);
      outline(rect(x, z, w, d), 0.21);
      line([x + w / 2, z], [x + w / 2, z + d], 0.18);
      outline(arc(x + w / 2, z + d / 2, 10).slice(0, -1), 0.19);
      for (const a of [0, 1]) outline(rect(x + w * a, z + 14, (1 - 2 * a) * 17, d - 28));
    }
    const pitch = [
      [805, 988],
      [934, 969],
      [944, 1027],
      [814, 1046],
    ];
    patch(pitch, 0x78975e, 1);
    outline(pitch, 0.25);
    for (let i = 1; i < 12; i++) line(mix(pitch[0], pitch[1], i / 12), mix(pitch[3], pitch[2], i / 12), 0.18);
    for (const [x, z, r, len] of [
      [1016, 958, 77, 21.55],
      [1148, 942, 123, 32.4],
    ]) {
      const ray = (a, l) => [x + l * Math.cos(a), z + l * Math.sin(a)],
        a = 1.42,
        b = a + Math.PI / 2;
      patch([[x, z], ...arc(x, z, r, a, b, 54)], 0x547d50, 2);
      patch([[x, z], ...arc(x, z, len * 1.58, a, b, 39)], 0xb58662, 3);
      const p = [ray(a, 0), ray(a, len), ray((a + b) / 2, len * Math.SQRT2), ray(b, len)];
      patch(
        p.map((q) => mix(ray((a + b) / 2, len * 0.71), q, 0.82)),
        0x678b55,
        4,
      );
      line([x, z], ray(a, r), 0.22, courtInk, 5);
      line([x, z], ray(b, r), 0.22, courtInk, 5);
      for (const q of p) area(q[0] - 0.45, q[1] - 0.45, 0.9, 0.9, courtInk, 6);
      patch(arc(...ray((a + b) / 2, len * 0.67), 3.2), 0xb68b70, 5);
      chain(arc(x, z, r, a, b, 54), 1.3, 0x354b44, 4);
    }
  }
  if (near(1570, 1056, 180)) {
    patch(arc(1551, 1047, 36.4, 0, 2 * Math.PI, 72, 36.9), 0xb6765a);
    patch(arc(1642.6, 1061.4, 13.8), 0x527f84);
    const path = (p, w = 3.9, c = pale) => chain(p, w, c, 1);
    path(
      [
        [1431, 998],
        [1500, 998],
        [1500, 1128],
      ],
      6,
      asphalt,
    );
    path(
      [
        [1414, 995],
        [1475, 995],
        [1520, 997],
        [1575, 997],
        [1716, 997],
      ],
      7.6,
    );
    path(
      [
        [1434, 995],
        [1443, 1009],
        [1467, 1021],
        [1470, 1040],
      ],
      4,
      0x958b7f,
    );
    path(
      [
        [1467, 1021],
        [1486, 1028],
        [1503, 1017],
        [1522, 994],
      ],
      3.7,
      0x958b7f,
    );
    path(
      [
        [1481, 1075],
        [1505, 1062],
        [1525, 1063],
      ],
      4,
      asphalt,
    );
    path(
      [
        [1436, 1085],
        [1439, 1101],
        [1449, 1111],
        [1465, 1113],
        [1503, 1110],
        [1513, 1109],
      ],
      4,
      asphalt,
    );
    path(
      [
        [1452, 1112],
        [1456, 1133],
        [1478, 1146],
        [1503, 1125],
      ],
      3,
    );
    path(
      [
        [1483, 1110],
        [1451, 1141],
      ],
      3.6,
    );
    // Kresge Oval and the apron below Stratton's steps.
    area(1580, 976, 85, 24.8, pale, 0.6);
    area(1565, 984, 13, 22, pale, 0.6);
    path(
      [
        [1569, 985],
        [1570, 1018],
        [1580, 1024],
        [1592, 1006],
        [1602, 997],
      ],
      5.1,
    );
    path(
      [
        [1569, 1086],
        [1581, 1070],
        [1590, 1082],
        [1634, 1026],
        [1651, 997],
      ],
      2.9,
    );
    path(
      [
        [1610, 997],
        [1624, 1008],
        [1634, 1026],
        [1628, 1014],
        [1627, 997],
      ],
      2.6,
    );
    path(
      [
        [1590, 1082],
        [1600, 1086],
        [1612, 1087],
        [1624, 1083],
        [1632, 1073],
      ],
      3.4,
    );
    path(
      [
        [1669, 990],
        [1675, 1007],
        [1691, 1027],
        [1715, 1029],
      ],
      3.8,
    );
    path(
      [
        [1673, 1017],
        [1686, 1001],
        [1717, 982],
      ],
      2.7,
    );
    area(1671, 987, 44, 14, 0xc7bbab, 0);
    path(
      [
        [1671, 1083],
        [1717, 1083],
      ],
      3.1,
    );
    path(
      [
        [1666, 1005],
        [1666, 1115],
      ],
      3.5,
    );
    path(
      [
        [1571, 1077],
        [1571, 1093],
        [1627, 1094],
        [1630, 1107],
      ],
      5,
    );
    path(
      [
        [1504, 1089],
        [1630, 1089],
        [1642, 1072],
      ],
      4.1,
    );
    path(
      [
        [1641, 1049],
        [1640, 1034],
        [1664, 1010],
      ],
      3.3,
    );
    path(
      [
        [1648, 1062],
        [1673, 1062],
        [1673, 991],
        [1673, 924],
      ],
      6.5,
    );
    path(
      [
        [1673, 1018],
        [1693, 1050],
        [1716, 1051],
      ],
      3.5,
    );
    path(
      [
        [1624, 975],
        [1624, 990],
      ],
      22,
    );
    path(
      [
        [1471, 990],
        [1480, 983],
        [1572, 983],
      ],
      3.6,
    );
    for (let k = 0; k < 3; k++) line([1481 + k * 6, 1006], [1481 + k * 6, 1001], 2.1, 0x948371, 3);
  }
  if (near(1100, 1148, 475)) {
    if (atlas) chain(alleyLine, 7, asphalt, 0);
    for (const dz of [-5.4, 5.4])
      chain(
        alleyLine.map(([x, z]) => [x, z + dz]),
        2.1,
        0xd3c9b8,
        1,
      );
    for (const x of [711, 850, 1070, 1201, 1311, 1501]) {
      const z = x < 1210 ? 1143.6 : 1154.2;
      for (let i = -3; i <= 3; i++) line([x + i * 0.8, z - 3.2], [x + i * 0.8, z + 3.2], 0.39, 0xe5e3d4, 3);
    }
    for (const [x, z, u, v] of [
      [720, 1149, 720, 1168],
      [820, 1150, 838, 1170],
      [877, 1149, 878, 1162],
      [944, 1149, 953, 1164],
      [1004, 1149, 1004, 1184],
      [1108, 1149, 1108, 1178],
      [1190, 1149, 1190, 1154],
      [1400, 1160, 1411, 1178],
      [1471, 1160, 1475, 1190],
    ])
      line([x, z], [u, v], 3.1, pale, 1);
  }
}
