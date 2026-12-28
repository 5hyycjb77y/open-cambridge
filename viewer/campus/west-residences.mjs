// Roof breaks are derived from city model tile F-4 by mit_data.py. Facade
// proportions, cutouts and surface finishes are interpretive, see WEST.md.
import roofs from "./west-roofs.json" with { type: "json" };
import { rect, arc, unit } from "./west-plan.mjs";
import { V, axis, edges, glass, panes, brick, metal, glazing } from "./west-geometry.mjs";

const ash = 0xb3ada2,
  pale = 0xe6dfca,
  ivory = 0xf6f1e2,
  charcoal = 0x393e3e,
  bronze = 0x61564d,
  slate = 0x575c60,
  sand = 0xcfb582,
  buff = 0xcebda5,
  cement = 0xb1aa99;
const material = {
  3861: [18.6, 4, 0xa8513a],
  3906: [20.5, 5, 0xb96945],
  4052: [32.6, 9, 0xb0785f],
  17510: [20.9, 5, 0xa2644c],
  16847: [18.18, 4, 0x99735b],
  15701: [21.8, 5, 0x915341],
  15706: [23.8, 6, 0xa85a43],
  3477: [19.6, 5, 0x98482f],
  17186: [54.1, 16, 0x9f5034],
  17179: [25.3, 6, 0xc96847],
  3741: [28.4, 7, 0x944f32],
  3474: [79.9, 24, 0xc6b38a],
  3478: [54.4, 16, 0xb17659],
  16937: [19.2, 5, 0x874c3d],
  3666: [27.9, 8, 0xc8c5b6],
  3505: [20.58, 5, 0x9c4d37],
  17913: [37.8, 9, 0x995e52],
  17933: [40.77, 10, 0x965746],
  16568: [12.6, 3, 0x945444],
};
const lowWestgate = [15775, 15776, 16562, 16563];

function eachFace([exterior, ...holes], draw) {
  [exterior, ...holes].forEach((ring, i) => {
    const area = ring.reduce(
      (s, [x, z], j) => s + x * ring[(j + 1) % ring.length][1] - z * ring[(j + 1) % ring.length][0],
      0,
    );
    edges(ring, (a, b) => {
      const frame = area > 0 === (i === 0) ? axis(b, a) : axis(a, b);
      if (frame.len > 0.49) draw(frame);
    });
  });
}
// The three blocks share a perforated base. Split that volume at the two
// large openings, with deep reveals, a soffit and continuous grid above.
function simmons(g, detail) {
  const { len, at } = axis([857.1, 932.7], [994, 909.34]);
  const pitch = len / 105,
    dep = pitch * 14.7,
    vert = 36.4 / 30;
  const plate = (l, r) => [at(l * pitch), at(r * pitch), at(r * pitch, -dep), at(l * pitch, -dep)];
  const colors = [0xd65339, 0xe99535, 0xf2cc4b, 0x5e95a7, 0x58739a];
  function floor(l, r, j, k) {
    const f = plate(l, r),
      lo = j === 0 ? -1.5 : j * vert,
      hi = k * vert;
    g.mass(f, lo, hi, 0xd0d2cd, 0x878985);
    if (j > 0) g.flat(f, lo, 0x9a9d94);
    eachFace([f], ({ len, at }) => {
      const n = Math.round(len / pitch),
        w = len / n;
      for (let i = 0; i < n; i++)
        for (let y = j; y < k; y++) {
          const x = i * w,
            h = y * vert + 0.21,
            co = colors[(Math.floor((i + l) / 8) + Math.floor(y / 6) * 2) % 5];
          g.wall(at(x + 0.184, 0.058), at(x + w - 0.184, 0.058), h, h + 0.84, panes[(i * 17 + y * 3) % 5], glass);
          if (detail) {
            // Colored reveals on the structural piers and every third row.
            if (y % 3 === 0 || i % 7 === 0)
              g.wall(at(x + 0.124, 0.086), at(x + 0.231, 0.086), h - 0.06, h + 0.89, co);
            if (i % 7 === 0) g.wall(at(x + 0.18, 0.09), at(x + w - 0.165, 0.09), h - 0.08, h + 0.034, co);
          }
        }
    });
  }
  floor(0, 17, 0, 10);
  floor(0, 5, 10, 17);
  floor(17, 66, 0, 17);
  floor(0, 66, 17, 21);
  floor(66, 76, 10, 21);
  floor(76, 105, 0, 21);
  for (const [l, r] of [
    [0, 24],
    [39, 66],
    [77, 105],
  ]) {
    floor(l, r, 21, 30);
    g.ring(plate(l, r), 0.161, 36.4, 36.96, 0xc9cdcf);
  }
  for (const [l, r] of [
    [24, 39],
    [66, 77],
  ])
    g.ring(plate(l, r), 0.12, 25.46, 26.16, slate);
  // The opening at street level has a recessed glass lobby.
  glazing(g, at(66 * pitch, -dep * 0.63), at(76 * pitch, -dep * 0.63), 0.15, vert * 10, 9, 5, charcoal, 0.19);
  for (const [h, polys] of roofs[3659][1])
    if (h > 37) for (const [r] of polys) g.mass(r, 36.34, h, ash, 0xe4e3d9, metal);
}
// Use one vertical datum across step-backs so windows meet at the same
// level on adjacent wings. Clip details where an actual roof interrupts a bay.
function facade(g, row, frame, base, top, body, levels, fine) {
  const { len, at } = frame;
  const [u, v] = at(len / 2),
    step = body / levels;
  const mac = row === 17186,
    tower = mac && u > 1006 && v < 1176,
    bc = row === 15701,
    baker = row === 15706,
    w4 = row === 3666,
    tang = row === 3474,
    westgate = row === 3478,
    vassar = row === 17179,
    junction = row === 17913 || row === 17933,
    maseeh = row === 3741,
    next = row === 3477,
    nh = row === 3505,
    west = lowWestgate.includes(row);
  const pitch = mac
    ? 3.22
    : bc
      ? 3.41
      : w4
        ? 2.8
        : tang
          ? 2.71
          : westgate
            ? 3.35
            : baker
              ? 3.63
              : vassar
                ? 3.56
                : junction
                  ? 3.11
                  : nh
                    ? 3.5
                    : 3.68;
  const n = Math.max(1, Math.round(len / pitch)),
    w = len / n;
  const band = (l, r, low, high, d, c, m = 0) => {
    const y = Math.max(base, low),
      z = Math.min(top, high);
    if (y + 0.005 < z && l < r) g.wall(at(l, d), at(r, d), y, z, c, m);
  };
  const course = (low, h, width, c) => {
    if (low >= base && low < top) g.beam(at(0, 0.04), at(len, 0.04), width, low, low + h, c);
  };
  const entire = (y, h, d, c, m) => band(0, len, y, y + h, d, c, m);
  const random = row === 16847,
    ashdown = row === 3906,
    sidney = row === 4052,
    warehouse = row === 3861,
    edgerton = row === 17510;
  if (random) {
    entire(-0.45, 5.03, 0.045, 0x958879);
    for (let j = 1; j < 5; j++) course(step * j - 0.35, 0.223, 0.36, j === 4 ? charcoal : bronze);
    if (len < 2.3) {
      if (len > 1.53)
        for (let j = 0; j < 4; j++) {
          const y = j * step + 1.06;
          const l = (len - 1.19) * 0.5;
          band(l - 0.12, len - l + 0.12, y - 0.16, y + 2.47, 0.09, charcoal);
          band(l, len - l, y, y + 2.35, 0.13, 0x55727b, glass);
          band(l, len - l, y + 1.19, y + 1.27, 0.18, bronze);
          band(l - 0.2, len - l + 0.2, y - 0.26, y - 0.09, 0.19, pale);
        }
      return;
    }
    if (len > 6 && len < 8) {
      const x = len / 2;
      band(x - 1.06, x + 1.06, 0.43, 3.87, 0.12, buff);
      band(x - 0.83, x + 0.83, 0.48, 3.65, 0.15, charcoal);
      band(x - 0.59, x + 0.59, 1.56, 3.33, 0.19, 0x405967, glass);
      for (let j = 0; j < 4; j++)
        g.beam(at(x - 1.27, 0.25 + 0.46 * j), at(x + 1.27, 0.25 + 0.46 * j), 0.48, -0.17, 0.79 - 0.159 * j, ash);
    }
  } else if (ashdown) {
    if (u > 1092 || (u > 1017 && v > 729)) entire(base, top - base, 0.04, 0xedeee9, metal);
    if (len > 16) course(step, 0.192, 0.39, ash);
  } else if (sidney) {
    if (len > 8) {
      entire(0, 3.8, 0.052, 0x315965, glass);
      for (let i = 0; i <= n; i += 4) {
        const a = i * w;
        band(a, a + 1.12, 3.8, body, 0.084, 0x486475, glass);
        band(a, a + 0.136, 3.8, body, 0.159, pale);
      }
    }
    if (u > 1024 && v < 606 && v > 563) entire(3.8, body, 0.059, 0x4b7181, glass);
  } else if (edgerton || warehouse) {
    entire(-0.46, 1.28, 0.046, buff);
    for (let i = 1; i <= levels; i++) course(step * i - 0.27, 0.206, 0.46, warehouse ? bronze : buff);
    if (warehouse && len > 9)
      for (let i = 0; i < n; i += 3) band(w * i, w * i + 0.375, 0.84, body, 0.14, 0x82412d, brick);
  } else if (maseeh || bc || row === 16937) {
    if (len > 2.2) {
      for (let y = 0.24 + Math.max(0, Math.floor(base / 0.69)) * 0.69; y < top; y += 0.69) {
        const size = 0.37 + 0.23 * (Math.round(y / 0.69) % 2);
        band(0, size, y, y + 0.56, 0.091, buff);
        band(len - size, len, y, y + 0.56, 0.091, buff);
      }
    }
    for (const y of [0.67, step, body - step, body - 0.7]) course(y, 0.247, 0.45, pale);
  } else if (w4 || westgate || tang) {
    // Wide glazed bands meet concrete returns at the tower ends.
    if (westgate && len < 7) {
      entire(base, top - base, 0.057, cement);
      return;
    }
    if (w4 && base > 1)
      for (let i = 0; i <= n; i++) {
        const x = w * i;
        if (fine) g.beam(at(x - 0.105, 0.136), at(x + 0.105, 0.136), 0.322, base, top, pale);
        else band(x - 0.12, x + 0.12, base, top, 0.096, pale);
      }
  } else if (mac) {
    const end = len < 5.5 && !tower;
    if (end || len < 2) return;
    if (tower && len > 12) {
      band(0, len * 0.18, base, top, 0.072, 0x9b4f37, brick);
      band(len * 0.82, len, base, top, 0.072, 0x9b4f37, brick);
    }
  } else if (vassar) {
    // Alternating red and light-clad bays across the field side.
    if (v > 850 || u > 1358) entire(18.6, 7.26, 0.059, ivory, metal);
    if ((u > 1260 && u < 1303) || (u > 1345 && u < 1393)) entire(4, 22, 0.063, pale, metal);
  } else if (junction) {
    if (row === 17913 ? u > 605 : u < 773) entire(body * 0.51, body * 0.49, 0.067, 0xd5d2c9, metal);
    else entire(body * 0.52, body * 0.48, 0.067, 0xb9a996, metal);
    for (let i = 0; i <= n; i++) band(i * w - 0.125, i * w + 0.125, body * 0.51, body, 0.125, ivory);
  }
  if (len < 1.8) return;
  for (let j = 0; j < levels; j++) {
    const bottom = j * step;
    if (bottom + step <= base || bottom >= top) continue;
    const dark = [0x30444e, 0x43565b, 0x526775, 0x34474d, 0x60767e];
    if (
      (!j && len > 9 && (w4 || baker || mac || vassar || junction || tang || westgate)) ||
      (bc && v < 1168 && len > 10 && j === 1)
    ) {
      entire(bottom + 0.21, step - 0.48, 0.083, 0x46636e, glass);
      for (let i = 0; i <= n; i++) band(w * i - 0.128, w * i + 0.128, bottom, bottom + step, 0.165, cement);
      course(bottom + step - 0.38, 0.41, 0.57, ash);
      continue;
    }
    if (w4 || tang || westgate) {
      const y = bottom + 0.86,
        h = step * 0.616;
      if (!w4) entire(y - 0.15, h + 0.25, 0.062, charcoal);
      for (let i = 0; i < n; i++) {
        const x = w * i,
          l = w4 ? 0.5 : 0.037;
        band(x + l, x + w - l, y, y + h, 0.123, dark[(i + 3 * j) % 5], glass);
        if (w4) band(x + l, x + w - l, y + 0.43, y + 0.53, 0.177, pale);
        else if (fine) band(x + w * 0.49, x + w * 0.51, y, y + h, 0.153, bronze);
      }
      course(y - 0.27, 0.18, 0.38, w4 ? ash : buff);
      if (westgate) for (let i = 0; i < n; i += 2) band(i * w, i * w + 1, y - 0.35, y + 0.05, 0.217, pale);
      continue;
    }
    if (mac) {
      const left = tower && len > 12 ? len * 0.18 : 0.18,
        right = len - left;
      band(left, right, bottom, bottom + step, 0.091, bronze);
      band(left, right, bottom + 0.05, bottom + 1.38, 0.18, sand);
      const count = Math.max(1, Math.round((right - left) / 3.05)),
        width = (right - left) / count;
      for (let i = 0; i < count; i++) {
        const x = left + width * i;
        band(x + 0.09, x + width - 0.09, bottom + 1.41, bottom + step - 0.17, 0.12, dark[(i + j * 3) % 5], glass);
        band(x - 0.076, x + 0.088, bottom, bottom + step, 0.188, i % 2 ? bronze : sand);
        if (fine) band(x + width * 0.64, x + width * 0.67, bottom + 1.4, bottom + step - 0.16, 0.177, bronze);
      }
      course(bottom + 0.01, 0.115, 0.45, buff);
      continue;
    }
    if (bc && v > 1206 && j > 0 && len > 8) {
      for (const x of [w * 0.42, len - w * 1.42]) band(x, x + w, bottom - 0.04, bottom + step, 0.07, 0x63483a);
    }
    if (junction || next || west) course(bottom, 0.12, 0.23, junction ? bronze : buff);
    if (nh && len > 6) course(bottom + 0.06, 0.081, 0.213, 0x743e2d);
    for (let i = 0; i < n; i++) {
      if (random && j === 0 && len > 6 && len < 8) continue;
      const x = w * (i + 0.5),
        shade = dark[(i * 3 + j * 7 + row) % 5];
      const broad = bc && (i === 0 || i === n - 1) && len > 8;
      const width =
        w *
        (random
          ? 0.443
          : ashdown
            ? 0.398
            : warehouse
              ? 0.49
              : broad
                ? 0.66
                : baker
                  ? 0.562
                  : vassar && j > 0
                    ? 0.375
                    : nh
                      ? 0.536
                      : junction
                        ? 0.584
                        : next
                          ? 0.419
                          : west
                            ? 0.713
                            : 0.466);
      const y = bottom + (baker ? 1.09 : junction ? 0.59 : 1),
        z = bottom + step - (baker ? 0.97 : vassar ? 1.44 : junction ? 0.6 : 0.79);
      const trim = edgerton ? buff : baker || next || nh ? ivory : maseeh ? buff : bc ? bronze : charcoal;
      const l = x - width / 2,
        r = x + width / 2;
      band(l - 0.107, r + 0.107, y - 0.13, z + 0.105, 0.099, trim);
      band(l, r, y, z, 0.131, shade, glass);
      if (fine) {
        const off = baker ? l + width * 0.27 : x;
        band(off - 0.046, off + 0.046, y, z, 0.169, trim);
        if (baker || bc || maseeh || next || nh || random || edgerton || sidney)
          band(l, r, y + (z - y) * 0.49, y + (z - y) * 0.49 + 0.073, 0.17, trim);
        if (warehouse)
          for (let t = 1; t < 5; t++)
            band(l, r, y + ((z - y) * t) / 5, y + ((z - y) * t) / 5 + 0.045, 0.176, charcoal);
        if (!vassar && !junction) band(l - 0.2, r + 0.2, y - 0.215, y - 0.065, 0.19, maseeh || bc ? buff : pale);
      }
      if (bc || maseeh) band(l - 0.19, r + 0.19, z + 0.1, z + 0.26, 0.15, buff);
    }
  }
}

// Aalto's diagonal enclosed stair is a cantilever outside the north wall.
// Offset both faces from the run so the underside is visible from the alley.
function bakerStair(g) {
  const a = [1420.1, 1171.44],
    b = [1391.2, 1171.41],
    { at } = axis(a, b);
  const p = (x, y, d = 3.28) => V(at(x, d), y);
  for (let i = 0; i < 5; i++) {
    const x = 1.04 + 5.51 * i,
      y = 1.8 + 3.69 * i;
    for (const d of [3.28, 0.06]) {
      g.quad(p(x, y, d), p(x + 5.51, y + 3.69, d), p(x + 5.51, 23.85, d), p(x, 23.85, d), 0xb9a28b);
    }
    for (let k = 0; k < 3; k++) {
      const u = x + k * 1.835,
        h = y + 1.23 * k;
      for (let j = 0; h + 3 + j * 3.69 < 23.96; j++) {
        const s = h + 1.06 + j * 3.69;
        g.wall(at(u + 0.08, 3.34), at(u + 1.75, 3.34), s, s + 1.91, ivory);
        g.wall(at(u + 0.17, 3.38), at(u + 1.67, 3.38), s + 0.107, s + 1.78, 0x455965, glass);
        g.wall(at(u + 0.17, 3.42), at(u + 1.67, 3.42), s + 0.62, s + 0.71, buff);
      }
    }
    g.quad(p(x, y), p(x + 5.51, y + 3.69), p(x + 5.51, y + 3.69, 0.06), p(x, y, 0.06), bronze);
  }
  for (const [x, y] of [
    [1.04, 1.8],
    [28.59, 20.25],
  ])
    g.wall(at(x, 0.06), at(x, 3.28), y, 23.85, buff);
  g.flat([at(1.04), at(28.59), at(28.59, 3.28), at(1.04, 3.28)], 23.85, slate);
  g.box(1411.8, 1164.4, 10.32, 7.8, 3.28, 3.69, ash, slate);
  for (const x of [1412.2, 1421.77]) g.pole(x, 1164.79, 0.16, -1, 3.3, bronze);
  // Low dining hall and its round skylights.
  const dining = axis([1396.35, 1197.25], [1408.18, 1188.67]);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 4; i++) {
      const pos = dining.at(2 + i * 3.48, 2.08 + 3.46 * j);
      g.pole(...pos, 1.02, 6.32, 6.69, 0xc2beb0, 12);
      g.pole(...pos, 0.8, 6.69, 6.86, 0xb0ccca, 12);
    }
}
function maseehTowers(g) {
  for (const x of [1652.57, 1686.11]) {
    const rim = arc(x, 1208.85, 3.28, Math.PI / 8, 2.125 * Math.PI, 8).slice(0, -1);
    g.mass(rim, 28.4, 32.77, 0x985638, slate, brick);
    for (const h of [28.48, 29.13, 32.55]) g.ring(rim, 0.47, h, h + 0.28, buff);
    edges(rim, (a, b) => {
      const { at, len } = axis(b, a);
      g.wall(at(0.67, 0.14), at(len - 0.67, 0.14), 29.95, 31.88, 0x2a4249, glass);
      g.tri(V(a, 32.82), V(b, 32.82), [x, 1208.85, 35.51], 0x434444, metal);
    });
    g.pole(x, 1208.85, 0.104, 35.49, 36.91, bronze);
    g.pole(x, 1208.85, 0.214, 36.85, 37.2, sand);
  }
  for (const x of [1635.65, 1697.53]) {
    g.box(x, 1205.99, 5.5, 4.51, 28.34, 29.57, 0x9f523a, buff, brick);
    for (let j = 0; j < 4; j++) g.box(x + 1.55 * j, 1209.6, 0.847, 0.91, 29.53, 30.68, 0x9b573a, pale, brick);
  }
}
function extras(g, row) {
  if (row === 15706) bakerStair(g);
  if (row === 17510) {
    glazing(g, [1397, 701.71], [1407.8, 700.92], 4.32, 16.25, 6, 6, 0xa3b1b4, 0.164);
    g.beam([1396.96, 702.12], [1408, 701.28], 1.12, 3.86, 4.53, pale);
  }
  if (row === 3906) {
    for (let i = 0; i < 7; i++) g.pole(1093.6 + 1.93 * i, 736.8 - 0.59 * i, 0.099, -0.29, 3.9, pale);
    g.beam([1093, 737], [1106, 733], 1.5, 3.86, 4.2, ash);
  }
  if (row === 3861) {
    const f = axis([1144.55, 752.7], [1108.8, 758.6]);
    g.wall(f.at(15.5, 0.25), f.at(20.42, 0.25), 0.37, 6.53, buff);
    glazing(g, f.at(15.96, 0.32), f.at(19.97, 0.32), 0.54, 5.81, 3, 2, bronze, 0.21);
    g.beam(f.at(15.01, 0.96), f.at(20.91, 0.96), 2.04, 4.04, 4.3, 0x36594f);
  }
  if (row === 3741) maseehTowers(g);
  if (row === 15701) {
    // Separate low hall along Amherst Alley.
    g.box(1146.91, 1149.28, 55.39, 0.39, 2.7, 6.84, 0x536d70, slate, glass);
    for (let i = 0; i <= 19; i++) g.box(1146.87 + i * 2.9, 1148.89, 0.32, 0.91, 0.34, 7.11, buff);
    g.box(1170.5, 1146.77, 8, 3.45, 3.29, 3.68, ash, bronze);
  }
  if (row === 3505) {
    for (let i = 0; i < 3; i++) {
      const x = 859.6 + 34.3 * i;
      g.box(x, 1190.75, 10.8, 7.48, 20.53, 21.93, 0x7a6657, 0xb9b1a2, metal);
      if (i === 2) continue;
      // Glazed links overlooking the courts.
      glazing(g, [x + 13.49, 1186.28], [x + 32.57, 1186.28], 1.2, 19.84, 9, 5, bronze, 0.174);
      g.beam([x + 13.49, 1186.54], [x + 32.57, 1186.54], 1.24, 3.8, 4.21, ash);
    }
  }
  if (row === 17179) {
    const { at } = axis([1235, 856.4], [1255, 853.1]);
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 6; k++) {
        const l = k * 2.97,
          z = j * 3.71;
        g.quad(
          V(at(l, z + 2.67), 25.69),
          V(at(l + 2.81, z + 2.67), 25.69),
          V(at(l + 2.81, z), 26.32),
          V(at(l, z), 26.32),
          0x374d5a,
        );
      }
  }
}
export function drawResidence(g, row, rings, spec, detail) {
  if (row === 3659) {
    simmons(g, detail);
    return true;
  }
  const plan = material[row] || (lowWestgate.includes(row) ? [spec[1] / unit, 3, spec[2]] : null);
  if (!plan) return false;
  const [body, levels, color] = plan;
  const model = roofs[row];
  if (model && model[0] !== spec[0]) throw new Error("Recheck West Campus model " + row);
  const levelsByHeight = model ? model[1] : [[body, [rings]]];
  let base = -2;
  for (const [y, polys] of levelsByHeight) {
    for (const polygon of polys) {
      const [ring, ...holes] = polygon;
      const machine = base >= body;
      // Octagonal crowns at the river end use pitched caps below.
      if (row === 3741 && machine && ring[0][1] > 1204) continue;
      const concrete = row === 3474 || row === 3666;
      const roof = machine ? 0xb4b1a6 : concrete ? 0xc9c6b9 : 0x777770;
      const wall = machine ? (row === 3741 ? color : ash) : color;
      g.mass(ring, base, y, wall, roof, machine ? metal : concrete ? 0 : brick, holes);
      if (!machine) {
        eachFace(polygon, (f) => facade(g, row, f, base, y, body, levels, detail));
        if (y === body || (row === 17186 && y === 18))
          g.ring(ring, 0.23, y - 0.124, y + 0.205, concrete ? pale : row === 17186 ? sand : bronze);
      }
    }
    base = y;
  }
  extras(g, row);
  return true;
}
