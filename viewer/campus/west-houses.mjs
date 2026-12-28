// Memorial Drive, viewed from the public streets. Facades run left to right
// as seen from outside. A positive offset projects out from the face.
import { rect, arc, pbeTower as tower } from "./west-plan.mjs";
import { V, axis, edges, glass, panes, brick, metal } from "./west-geometry.mjs";

const ivory = 0xf6efd9,
  limestone = 0xcdbea3,
  white = 0xfff9e9,
  iron = 0x343938,
  copper = 0x78bdaa,
  slate = 0x495559,
  bronze = 0x7c6650,
  granite = 0xa19a8b;
function face(g, a, b) {
  const { len, at } = axis(a, b);
  function panel(x, w, y, h, d, c, m = 0) {
    g.wall(at(x - w / 2, d), at(x + w / 2, d), y, y + h, c, m);
  }
  function block(x, w, y, h, d, depth, c, cap = c, m = 0) {
    const l = x - w / 2,
      r = x + w / 2;
    g.mass([at(l, d), at(r, d), at(r, d + depth), at(l, d + depth)], y, y + h, c, cap, m);
  }
  function stroke(points, width, d, c) {
    for (let i = 1; i < points.length; i++) {
      const { len, at: offset } = axis(points[i - 1], points[i]);
      if (!len) continue;
      const p = (x, y) => {
        const [u, h] = offset(x, y);
        return V(at(u, d), h);
      };
      const r = width * 0.5;
      g.quad(p(-0.01, -r), p(len + 0.01, -r), p(len + 0.01, r), p(-0.01, r), c);
    }
  }
  function arch(x, w, base, spring, d, col, trim) {
    const top = arc(x, spring, w / 2, 0, Math.PI, 16);
    panel(x, w, base, spring - base, d, col, glass);
    for (let i = 1; i < top.length; i++) {
      const p = ([u, v]) => V(at(u, d), v);
      g.tri(p([x, spring]), p(top[i - 1]), p(top[i]), col, glass);
    }
    stroke([[x + w / 2, base], ...top, [x - w / 2, base]], 0.14, d + 0.055, trim);
    panel(x, w, 0.01 + spring, 0.08, d + 0.06, trim);
    for (const u of [-0.22, 0, 0.22]) panel(x + w * u, 0.045, base, spring - base, d + 0.062, trim);
  }
  function sash(x, y, w, h, d = 0.04, trim = ivory, fine = true) {
    const color = panes[Math.abs(Math.round(x * 13 + y * 5)) % panes.length];
    panel(x, w + 0.28, y - 0.14, h + 0.28, d, trim);
    panel(x, w + 0.065, y - 0.025, h + 0.1, d + 0.025, 0x584f44);
    panel(x, w, y, h, d + 0.047, color, glass);
    panel(x, w, y + h * 0.49, 0.087, d + 0.106, trim);
    if (fine) {
      for (const u of [-1, 1]) panel(x + (u * w) / 6, 0.037, y, h, d + 0.095, trim);
      for (const v of [0.24, 0.76]) panel(x, w, y + h * v, 0.037, d + 0.096, trim);
      block(x, w + 0.43, y - 0.2, 0.135, d - 0.01, 0.24, limestone, white);
    }
  }
  function door(x, y, w, h, d = 0, c = 0x674634) {
    panel(x, w + 0.52, y, h + 0.24, d + 0.044, ivory);
    panel(x, w + 0.2, y, h + 0.08, d + 0.066, iron);
    panel(x, w, y, h, d + 0.08, c);
    panel(x, w - 0.2, y + h * 0.62, h * 0.31, d + 0.11, 0x27404a, glass);
    for (const j of [-1, 1]) {
      panel(x + j * w * 0.235, w * 0.37, y + h * 0.085, 0.43 * h, d + 0.1, 0x4b2c21);
      panel(x + j * w * 0.235, w * 0.31, y + h * 0.115, 0.37 * h, d + 0.12, c);
      panel(x + j * 0.1, 0.057, y + 1, 0.21, d + 0.15, 0xf1be5d);
    }
    panel(x, 0.055, y, h, d + 0.135, iron);
  }
  function stairs(x, w, h, depth, n, d = 0) {
    for (let i = 0; i < n; i++)
      block(x, w, -0.42, 0.42 + (h * (n - i)) / n, d + (i * depth) / n, depth / n, granite, 0xccc6b8);
  }
  return { at, len, panel, block, stroke, arch, sash, door, stairs };
}

// Flat-cut letters applied to the bay. Kept as actual strokes so the mark
// reads on both renderers and has the same scale as the surrounding glass.
function pbeLetters(f, x, d) {
  const color = 0xffedbd;
  function line(y, points, w = 0.097) {
    f.stroke(
      points.map(([u, v]) => [x + u, y + v]),
      w,
      d,
      color,
    );
  }
  function serif(y, u, v) {
    line(
      y,
      [
        [u - 0.2, v],
        [u + 0.2, v],
      ],
      0.06,
    );
  }
  const phi = 13.47,
    beta = 10.04,
    epsilon = 6.53;
  line(phi, arc(0, 0, 0.54, 0, Math.PI * 2, 26, 0.411));
  line(
    phi,
    [
      [0, -0.63],
      [0, 0.63],
    ],
    0.126,
  );
  for (const y of [-0.62, 0.62]) serif(phi, 0, y);
  for (const y of [beta, epsilon]) {
    line(
      y,
      [
        [-0.34, -0.59],
        [-0.34, 0.59],
      ],
      0.14,
    );
    for (const s of [-1, 1])
      line(
        y,
        [
          [-0.53, s * 0.57],
          [0, s * 0.57],
        ],
        0.077,
      );
  }
  for (const v of [-0.28, 0.28])
    line(beta, arc(-0.015, v, v < 0 ? 0.422 : 0.365, -Math.PI / 2, Math.PI / 2, 14, 0.286), 0.12);
  for (const y of [-0.56, 0, 0.56])
    line(
      epsilon,
      [
        [-0.33, y],
        [y === 0 ? 0.21 : 0.467, y],
        [y === 0 ? 0.21 : 0.467, y - Math.sign(y) * 0.19],
      ],
      0.085,
    );
  line(
    epsilon,
    [
      [0.21, -0.126],
      [0.21, 0.126],
    ],
    0.058,
  );
}
function pbeTower(g, detail) {
  const skin = 0x8dcbb0;
  g.mass(tower, -1.7, 1.02, granite);
  g.mass(tower, 1.02, 22.1, skin, 0xe5e3d9);
  g.ring(tower, 0.13, 22.04, 22.22, 0xb2cfc1);
  g.box(1287.8, 1172.35, 5.83, 5.9, 22.09, 22.28, 0xdbdfd3, 0xf4efe2);
  edges(tower, (a, b, i) => {
    const f = face(g, b, a),
      count = Math.ceil(f.len / 0.68),
      w = f.len / count;
    for (let j = 0; j < count; j++) {
      const u = (j + 0.5) * w,
        ribs = i === 1 ? j < 7 : j >= count - 4;
      f.panel(u, w - 0.02, 1.02, 20.97, 0.024, [0x8fceae, 0x9ad1b5, 0x85c6aa, 0x8cc9ac][j % 4]);
      if (ribs) f.block(j * w, 0.079, 1.07, 20.95, 0.03, 0.088, 0xbaddc4);
      else if (detail)
        for (let y = 1.15 + (j % 2) * 0.91; y < 22; y += 1.82) f.panel(u, w, y, 0.024, 0.055, 0x609582);
    }
    if (i < 2)
      for (let y = 4.69; y < 22; y += 3.48)
        f.panel(i === 1 ? 2.34 : f.len - 1.32, i === 1 ? 4.7 : 2.65, y, 0.115, 0.135, 0xc5dac9);
  });
  const bay = rect(1294, 1176.38, 2.71, 5.33);
  g.mass(bay, 4.25, 17.48, 0x374b4d, 0x9fafa5);
  edges(bay, (a, b, i) => {
    if (i === 3) return;
    const f = face(g, b, a);
    const spans = i === 1 ? [0, 0.74, 1.5, 2.26, 3.05, 3.83, 5.33] : [0, 0.905, 1.81, 2.71];
    for (let j = 1; j < spans.length; j++) {
      const x = spans[j - 1],
        w = spans[j] - x;
      for (let k = 0; k < 4; k++) {
        const y = 4.41 + 3.43 * k;
        f.panel(x + w / 2, w, y, k === 3 ? 2.72 : 3.43, 0.045, [0x284349, 0x395660, 0x5b7981, 0x75969f][k], glass);
        if (detail) {
          const colors = [0x4b656a, 0x456777, 0x69919c, 0x82a8b3];
          f.panel(x + w / 2, w, y + 0.08, k === 3 ? 2.5 : 3.2, 0.055, colors[k], glass);
          f.panel(x + 0.09, 0.045, y + 0.18, k === 3 ? 2.34 : 3.01, 0.068, 0x9ebcbe);
          if (k !== 3)
            f.stroke(
              [
                [x, y + 1.98 + 0.18 * j],
                [x + w, y + 2.16 + 0.18 * j],
              ],
              0.04,
              0.069,
              0xacc3bd,
            );
          f.panel(x + w / 2, w, y + 0.16, 0.46, 0.07, 0xa1b8aa);
        }
      }
      f.block(x, 0.079, 4.28, 13.39, 0.067, 0.125, 0x435357, 0x7c9796);
      f.panel(x, 0.034, 4.33, 13.1, 0.2, 0xabc1b8);
    }
    for (const y of [4.33, 7.84, 11.27, 14.69, 17.41]) f.panel(f.len / 2, f.len, y, 0.109, 0.102, 0x344749);
    if (i === 1) {
      f.panel(4.58, 1.42, 4.97, 9.75, 0.107, 0x293c40, glass);
      for (const y of [7.9, 11.35, 14.7]) f.panel(4.58, 1.42, y, 0.07, 0.119, 0x6a807b);
      pbeLetters(f, 4.58, 0.16);
    }
  });
  g.ring(bay, 0.25, 4.22, 4.59, 0x96b8aa);
  const door = face(g, [1294.1, 1181.68], [1294.1, 1172.02]);
  door.door(2.57, 0.72, 2.34, 3.38, 0.11, 0x523526);
  door.block(2.64, 4.91, 4.01, 0.23, 0, 2.51, iron);
  door.block(2.91, 6.3, -0.45, 1.18, 0, 2.99, granite, limestone);
  door.stairs(2.12, 3.42, 0.72, 1.92, 4, 2.97);
  // Descending landing and parallel handrails along the tower.
  for (const u of [0, 2.85]) {
    const p = door.at(5.93, u),
      q = door.at(11.45, u);
    g.quad(V(p, -0.48), V(q, -0.48), V(q, 0.11), V(p, 0.72), granite);
    for (let i = 0; i <= 4; i++) {
      const y = 0.72 - (0.61 * i) / 4;
      g.pole(...door.at(5.93 + i * 1.38, u), 0.039, y, y + 1.05, iron, 6);
    }
    for (const h of [0.15, 0.91]) g.quad(V(p, 0.72 + h), V(q, 0.11 + h), V(q, 0.17 + h), V(p, 0.78 + h), iron);
  }
  g.quad(
    V(door.at(5.93), 0.72),
    V(door.at(11.45), 0.11),
    V(door.at(11.45, 2.85), 0.11),
    V(door.at(5.93, 2.85), 0.72),
    limestone,
  );
}

function mansard(g, base, top, lo, hi, color) {
  edges(base, (a, b, i) =>
    g.quad(V(a, lo), V(b, lo), V(top[(i + 1) % base.length], hi), V(top[i], hi), color, metal),
  );
  g.flat(top, hi, 0x797b73);
}
function portico(g, f, x) {
  f.stairs(x, 4.79, 1.04, 2.25, 6, 1.4);
  f.block(x, 4.79, -0.47, 1.523, 0, 1.56, limestone);
  f.door(x, 1.05, 2.03, 3.02, 0.04);
  f.arch(x, 1.96, 3.75, 4.04, 0.19, 0x334f51, white);
  for (const s of [-1, 1]) {
    for (const [u, d] of [
      [1.89, 0.24],
      [1.65, 1.4],
    ]) {
      const p = f.at(x + s * u, d);
      g.pole(...p, 0.178, 1, 5.24, ivory, 12);
      for (const y of [1.07, 4.97]) g.pole(...p, 0.26, y, y + 0.245, white, 12);
    }
    const p = f.at(x + s * 1.35, 0.26);
    g.pole(...p, 0.14, 2.61, 3.3, iron, 4);
    g.pole(...p, 0.167, 2.69, 3.16, 0xffdc80, 4);
    for (let i = 0; i <= 3; i++)
      g.pole(...f.at(x + s * 2.19, 1.53 + 0.65 * i), 0.044, 1 - 0.28 * i, 1.96 - 0.28 * i, iron);
    f.stroke(
      [
        [x + s * 2.19, 1.05],
        [x + s * 2.19, 1.97],
      ],
      0.074,
      1.54,
      iron,
    );
    const p1 = f.at(x + s * 2.19, 1.53),
      p2 = f.at(x + s * 2.19, 3.48);
    g.quad(V(p1, 1.88), V(p2, 1.04), V(p2, 1.13), V(p1, 1.97), iron);
  }
  const bow = arc(0, 0, 2.36, 0, Math.PI, 22, 2.09).map(([u, d]) => f.at(x + u, d));
  g.mass(bow, 5.17, 5.55, ivory, slate);
  g.ring(bow, 0.116, 5.42, 5.62, white);
  for (const p of bow) g.pole(...p, 0.038, 5.61, 6.43, iron, 5);
  g.ring(bow, 0.07, 6.4, 6.48, iron);
}
function phiBetaEpsilon(g, detail) {
  const wall = rect(1285.31, 1181.72, 14.04, 28.78);
  g.mass(wall, -2, 15.51, 0xa0573e, limestone, brick);
  g.box(1285.31, 1178.4, 5.21, 3.32, -2, 7.84, 0x96583f, slate, brick);
  for (const [y, h, w, c] of [
    [0.01, 0.5, 0.13, granite],
    [4.49, 0.11, 0.21, limestone],
    [14.57, 0.135, 0.24, ivory],
    [14.8, 0.28, 0.36, ivory],
    [15.21, 0.27, 0.65, white],
    [15.5, 0.13, 0.81, ivory],
  ])
    g.ring(wall, w, y, y + h, c);
  const top = rect(1286.22, 1182.63, 12.22, 26.96);
  mansard(g, wall, top, 15.59, 19.14, copper);
  g.ring(top, 0.15, 19.06, 19.27, 0x99c8ae);
  // Forecourt, Endicott, river and the exposed section of the party wall.
  const faces = [
    [
      [1285.31, 1210.5],
      [1299.35, 1210.5],
      [2.33, 7.02, 11.71],
    ],
    [
      [1299.35, 1210.5],
      [1299.35, 1181.72],
      [2.12, 6, 9.87, 14.34, 18.79, 22.75, 26.67],
    ],
    [[1299.35, 1181.72], [1285.31, 1181.72], [1.55]],
    [
      [1285.31, 1181.72],
      [1285.31, 1194.62],
      [2.42, 6.65, 10.53],
    ],
  ];
  faces.forEach(([a, b, bays], i) => {
    const f = face(g, a, b);
    if (detail) for (let u = 0.15; u < f.len; u += 0.41) f.block(u, 0.158, 14.92, 0.22, 0.1, 0.176, white);
    for (const x of bays) {
      const entry = i === 1 && x === 14.34;
      if (entry) portico(g, f, x);
      else {
        f.sash(x, 1.53, 1.53, 2.3, 0.05, white, detail);
        if (i < 2)
          for (const sign of [-1, 1]) {
            const u = x + sign * 1.29;
            f.block(u, 0.75, 1.29, 2.68, 0.056, 0.106, 0x2988ad);
            for (const y of [1.43, 2.67]) f.panel(u, 0.555, y, 1.13, 0.18, 0x367b9d);
            if (detail) for (let k = 0; k < 19; k++) f.panel(u, 0.552, 1.47 + k * 0.126, 0.029, 0.19, 0x5aafc7);
          }
      }
      f.sash(x, entry ? 5.6 : 5.44, entry ? 1.97 : 1.56, entry ? 3.28 : 2.85, 0.05, ivory, detail);
      f.sash(x, 9.76, 1.5, 2.14, 0.05, ivory, detail);
      f.sash(x, 12.73, 1.47, 1.42, 0.05, ivory, detail);
      f.block(x, 2.02, 15.66, 2.63, -0.8, 0.88, 0x9fd6b8);
      f.sash(x, 15.85, 1.36, 2.16, 0.115, ivory, detail);
      f.block(x, 2.28, 18.23, 0.172, -0.83, 1.18, white, 0x81b8a8);
    }
  });
  // Metal and translucent screens along the edge of the roof deck.
  const deck = rect(1286.57, 1183, 11.47, 26.19);
  g.mass(deck, 19.14, 19.28, 0x766754, 0xae8c67);
  edges(deck, (a, b) => {
    const { len, at } = axis(a, b);
    g.wall(a, b, 19.29, 20.37, 0xc8d9d1, glass);
    g.beam(a, b, 0.079, 20.36, 20.45, bronze);
    const n = Math.ceil(len / 2.78);
    for (let i = 0; i < n; i++) g.pole(...at((i * len) / n), 0.06, 19.25, 20.47, bronze, 5);
  });
  g.box(1287.23, 1183.1, 5.83, 5.67, 19.2, 21.53, 0xa8b6aa, 0xd8dcd5, metal);
  g.box(1286.68, 1206.44, 0.95, 1.37, 19.1, 20.88, 0x975b49, limestone, brick);
  pbeTower(g, detail);
  if (detail) {
    // Low granite borders and small shrubs along the south foundation.
    for (const [x, w] of [
      [1285.56, 5.42],
      [1293.6, 5.37],
    ]) {
      g.box(x, 1210.56, w, 1.46, -0.24, 0.32, granite, 0x564636);
      g.beam([x, 1212.02], [x + w, 1212.02], 0.19, 0.26, 0.45, granite);
      for (let i = 0; i < 7; i++) {
        const cx = x + 0.36 + i * 0.77,
          cz = 1211.25 + 0.108 * Math.sin(i * 3),
          h = 0.8 + 0.133 * Math.cos(i * 7);
        const rim = arc(cx, cz, 0.51, 0.1 * i, Math.PI * 2 + 0.1 * i, 7, 0.58).slice(0, -1);
        g.mass(rim, 0.29, h - 0.18, 0x364c2e);
        edges(rim, (a, b, j) =>
          g.tri(V(a, h - 0.18), V(b, h - 0.18), [cx, cz, h + 0.24], [0x56703d, 0x698440, 0x4f713a][j % 3]),
        );
      }
    }
    // Open steel racks beside the ramp, visible from the corner.
    for (let i = 0; i < 4; i++) {
      const z = 1172 + i * 0.89;
      for (const x of [1298.61, 1299.63]) g.pole(x, z, 0.044, -0.31, 1.05, iron, 6);
      g.beam([1298.6, z], [1299.65, z], 0.09, 0.98, 1.07, iron);
    }
  }
}
export function drawHouse(g, row, rings, detail) {
  if (row === 15699) phiBetaEpsilon(g, detail);
  else if (row === 15700) deltaKappaEpsilon(g, detail);
  else if (row === 15697 || row === 17185) steppedHouse(g, rings[0], row === 15697, detail);
  else if (row === 15698) numberSix(g, rings[0], detail);
  else if (row === 3557) thetaDeltaChi(g, detail);
  else return false;
  return true;
}

function sideWindows(g, a, b, floors, step, detail) {
  const f = face(g, a, b),
    n = Math.max(1, Math.round(f.len / 3.94));
  for (let j = 0; j < floors; j++)
    for (let i = 0; i < n; i++)
      f.sash(((i + 0.5) * f.len) / n, 1.01 + step * j, 1.36, step * 0.55, 0.052, limestone, detail);
}
function deltaKappaEpsilon(g, detail) {
  const shell = rect(1265.1, 1194.65, 20.21, 15.85),
    top = rect(1265.1, 1194.65, 20.21, 13.62);
  g.mass(shell, -2, 15.31, 0x914733, slate, brick);
  mansard(g, shell, top, 15.31, 19.39, slate);
  g.box(1272, 1189, 4.13, 5.72, -2, 14.6, 0x874736, slate, brick);
  g.ring(shell, 0.49, 14.85, 15.25, limestone);
  g.ring(shell, 0.63, 15.19, 15.46, white);
  g.ring(shell, 0.24, 0.16, 0.94, limestone);
  const deck = rect(1266.6, 1197.3, 16.97, 9.22);
  g.mass(deck, 19.39, 19.52, 0x916b50);
  g.ring(deck, 0.078, 20.5, 20.59, iron);
  edges(deck, (a, b) => {
    const { at, len } = axis(a, b);
    for (let i = 0; i < len; i += 1.12) g.pole(...at(i), 0.043, 19.5, 20.54, iron, 5);
  });
  const f = face(g, [1265.1, 1210.5], [1285.31, 1210.5]);
  f.block(10.1, 20.21, 4.29, 0.2, 0, 0.17, limestone);
  for (let i = 0; i < 5; i++) {
    const x = 2.1 + i * 4;
    if (i === 2) {
      f.arch(x, 2.38, 1, 3.14, 0.14, iron, limestone);
      f.door(x, 0.98, 1.89, 2.49, 0.21, 0x422f29);
      f.stairs(x, 3.1, 0.98, 2.64, 6);
      f.block(x, 3.84, 4.47, 0.33, 0, 0.57, ivory);
      for (const d of [-1, 1]) f.block(x + 1.4 * d, 0.31, 1, 3.45, 0, 0.35, limestone);
    } else f.sash(x, 1.36, 1.56, 2.32, 0.046, white, detail);
    for (const y of [5.27, 8.89, 12.1]) {
      f.sash(x, y, 1.5, y < 8 ? 2.49 : 1.98, 0.05, ivory, detail);
      f.block(x, 1.93, y + (y < 8 ? 2.64 : 2.13), 0.2, 0, 0.155, 0xaa7051);
    }
    f.block(x, 2.18, 15.38, 2.61, -1.65, 1.41, 0x60645f);
    f.sash(x, 15.76, 1.37, 1.92, -0.205, white, detail);
    f.block(x, 2.46, 17.92, 0.21, -1.67, 1.69, 0x939387);
  }
  sideWindows(g, [1285.3, 1194.65], [1265.1, 1194.65], 4, 3.66, detail);
  sideWindows(g, [1265.1, 1194.65], [1265.1, 1210.5], 4, 3.66, detail);
  g.box(1265.6, 1196.7, 1.37, 1.28, 19.2, 20.8, 0x854733, limestone, brick);
}
function steppedHouse(g, ring, ks, detail) {
  const c = ks ? 0x93442d : 0xaf6549,
    trim = ks ? 0xb7aea0 : 0xebdcc5;
  g.mass(ring, -2, 19.4, c, 0x83837b, brick);
  g.ring(ring, 0.3, 19.24, 19.65, trim);
  g.ring(ring, 0.26, 0.21, 1, granite);
  // The two footprints share a taller core at the angle between the wings.
  if (ks) g.box(1242.4, 1193.7, 1.74, 4.3, 19.4, 22, 0x975442, slate, brick);
  else
    g.mass(
      [
        [1244.14, 1190.5],
        [1249.9, 1190.5],
        [1249.9, 1194.4],
        [1247.8, 1194.4],
        [1247.8, 1198],
        [1244.14, 1198],
      ],
      19.4,
      22,
      c,
      slate,
      brick,
    );
  const clockwise =
    ring.reduce((s, [x, z], i) => s + x * ring[(i + 1) % ring.length][1] - z * ring[(i + 1) % ring.length][0], 0) >
    0;
  edges(ring, (p, q) => {
    const f = clockwise ? face(g, q, p) : face(g, p, q),
      { len } = f;
    if (len < 2.4) return;
    const [cx, cz] = f.at(len / 2);
    const front = cz > 1204 && len > 7;
    if ((ks && cx > 1248 && cz < 1204.5) || (!ks && cx < 1248.7 && cz > 1185.2)) return;
    const n = Math.max(1, Math.round(len / 3.66)),
      w = len / n;
    for (let j = 0; j < 5; j++) {
      const y = 1.1 + 3.78 * j;
      for (let i = 0; i < n; i++) {
        const x = (i + 0.5) * w;
        if (front && i === Math.floor(n / 2) && !j) {
          f.door(x, 0.71, 1.82, 2.95, 0.04, ks ? 0x54271e : 0x1b4f59);
          f.block(x, 3.87, 3.72, 0.23, 0, 1.83, trim, slate);
          f.stairs(x, 3.21, 0.71, 2.7, 4);
        } else {
          f.panel(x, w * 0.76, y - 0.11, 2.48, 0.054, iron);
          f.panel(x, w * 0.7, y, 2.24, 0.09, panes[(i + j) % 5], glass);
          f.panel(x, 0.093, y, 2.24, 0.13, trim);
          if (detail) f.panel(x, w * 0.7, y + 0.69, 0.059, 0.14, trim);
          f.block(x, w * 0.79, y - 0.2, 0.17, 0, 0.23, trim);
        }
      }
      if ((front || len > 6) && j < 4) f.block(len / 2, len, y + 2.63, 0.158, 0, 0.109, trim);
    }
    if (front && ks) {
      const x = len / 2;
      for (const line of [
        [
          [-1, 0],
          [-1, 1],
        ],
        [
          [-0.39, 1],
          [-1, 0.49],
          [-0.39, 0],
        ],
        [
          [0.99, 1],
          [0.38, 1],
          [0.78, 0.5],
          [0.38, 0],
          [0.99, 0],
        ],
      ])
        f.stroke(
          line.map(([u, v]) => [x + u, 4.03 + v * 0.76]),
          0.12,
          0.17,
          ivory,
        );
      f.panel(x, 0.37, 4.19, 0.49, 0.17, 0x325650);
    }
  });
}
function numberSix(g, ring, detail) {
  g.mass(ring, -2, 13.58, 0xa4593e, slate, brick);
  const top = rect(1083.76, 1172.64, 12.49, 37.2);
  mansard(g, rect(1083.4, 1172.14, 13.3, 38.36), top, 13.58, 16.92, 0x6d6358);
  g.ring(ring, 0.27, 0.04, 1.16, granite);
  g.ring(ring, 0.46, 4.39, 4.84, limestone);
  g.ring(ring, 0.63, 13.05, 13.67, ivory);
  for (const x of [1083.36, 1096.77])
    sideWindows(g, [x, x < 1090 ? 1172.14 : 1210.54], [x, x < 1090 ? 1210.54 : 1172.14], 4, 3.26, detail);
  const f = face(g, [1083.37, 1210.6], [1096.8, 1210.5]);
  for (let i = 0; i < 5; i++) {
    const x = 1.32 + 2.68 * i;
    if (i === 2) {
      f.stairs(x, 2.62, 0.8, 2.9, 5);
      f.door(x, 0.8, 1.58, 3.16, 0.049);
      f.block(x, 2.85, 4.14, 0.39, 0, 1.14, ivory);
      f.panel(x, 1.64, 4.72, 3.2, 0.15, iron);
      f.block(x, 2.81, 5.65, 0.084, 1.07, 0.09, iron);
      for (let k = -6; k <= 6; k++) f.panel(x + k * 0.203, 0.058, 4.53, 1.12, 1.09, iron);
      for (let k = 0; k < 2; k++) f.block(x, 1.13 - 0.22 * k, 8.16 + k * 0.32, 0.32, 0, 0.27, limestone);
    } else {
      f.sash(x, 1.35, 1.15, 2.27, 0.052, iron, detail);
      f.arch(x, 1.59, 5.06, 8.45, 0.052, 0x2d454f, 0x744637);
      f.block(x, 0.46, 9.14, 0.54, 0, 0.21, limestone);
    }
    f.sash(x, 10.51, 1.23, 1.98, 0.052, iron, detail);
    f.block(x, 1.87, 13.85, 2.85, -0.54, 0.58, 0xa45b43, limestone, brick);
    f.sash(x, 14.18, 1.22, 2.04, 0.089, iron, detail);
  }
  for (let x = 0.14; x < 13.45; x += 0.32) f.block(x, 0.133, 12.79, 0.33, 0, 0.298, limestone);
  for (const x of [0.19, 13.19])
    for (let j = 0; j < 7; j++) f.block(x, 0.37 + (j % 2) * 0.39, 1.16 + j * 0.44, 0.335, 0, 0.16, limestone);
}

function thetaDeltaChi(g, detail) {
  const dark = 0x805143,
    light = 0xb07657,
    trim = 0xc7b99f;
  g.box(1321.1, 1185.84, 9.27, 8.88, -2, 7.3, dark, slate, brick);
  g.box(1330.37, 1188.3, 11.33, 6.42, -2, 15.61, dark, slate, brick);
  g.box(1321.1, 1194.72, 20.6, 15.2, -2, 15.8, dark, slate, brick);
  sideWindows(g, [1321.1, 1194.72], [1321.1, 1209.92], 4, 3.84, detail);
  sideWindows(g, [1341.7, 1209.92], [1341.7, 1194.72], 4, 3.84, detail);
  const f = face(g, [1321.1, 1209.92], [1341.7, 1209.92]);
  f.block(10.3, 20.75, 12, 0.26, 0, 0.44, trim);
  f.block(10.3, 20.68, 9.4, 0.15, 0, 0.23, limestone);
  for (const x of [7.36, 10.25, 13.32]) {
    f.sash(x, 10.01, 1.16, 1.58, 0.039, white, detail);
    f.sash(x, 13.71, 1.79, 1.17, 0.045, white, detail);
  }
  for (const x of [7, 13.65]) f.sash(x, 5.58, 0.94, 2.35, 0.043, ivory, detail);
  f.sash(10.26, 5.43, 2.13, 2.82, 0.058, white, detail);
  f.block(10.38, 6.69, 12.91, 0.15, 0.1, 0.83, trim);
  for (let k = 0; k < 20; k++) f.panel(7.23 + 0.33 * k, 0.148, 12.23, 0.76, 0.79, trim);
  f.door(11.81, 0.72, 1.67, 2.83, 0.15, 0x88412b);
  f.stairs(11.81, 2.44, 0.72, 1.92, 4);
  f.stroke(arc(11.81, 3.79, 1.33, 0, Math.PI, 14, 0.86), 0.31, 0.27, trim);
  for (const x of [10.71, 12.89]) f.block(x, 0.254, 0.6, 3.15, 0, 0.28, limestone);
  f.block(8.63, 3.16, 0, 4.25, 0, 1.14, dark, copper, brick);
  f.arch(8.63, 1.58, 1.01, 2.94, 1.21, 0x42515b, trim);
  for (const x of [3.49, 17.11]) {
    const wing = rect(1321.1 + x - 3.48, 1194.71, 6.96, 15.21);
    g.mass(wing, 15.8, 18.73, light, slate, brick);
    const ridge = [1321.1 + x, 1209.92],
      back = [1321.1 + x, 1194.71];
    g.tri(V(wing[3], 18.73), V(wing[2], 18.73), V(ridge, 22.5), light, brick);
    g.tri(V(wing[0], 18.73), V(wing[1], 18.73), V(back, 22.5), light, brick);
    for (const i of [0, 1])
      g.quad(V(wing[i], 18.73), V(wing[3 - i], 18.73), V(ridge, 22.5), V(back, 22.5), slate, metal);
    const bay = [f.at(x - 2.63), f.at(x - 1.26, 1.42), f.at(x + 1.26, 1.42), f.at(x + 2.63)];
    for (const [y, h, c] of [
      [-0.6, 9.5, dark],
      [8.9, 3.17, limestone],
      [12.07, 5.98, light],
    ])
      g.mass(bay, y, y + h, c, c, brick);
    for (const y of [0.75, 4.8, 8.78, 11.82, 14.45, 17.87]) g.ring(bay, 0.31, y, y + 0.234, trim);
    for (let j = 0; j < 3; j++) {
      const b = face(g, bay[j], bay[j + 1]);
      if (j === 1) b.arch(b.len / 2, 1.54, 1.08, 3.23, 0.087, 0x364955, trim);
      else b.sash(b.len / 2, 1.15, 0.8, 2.42, 0.06, white, detail);
      for (const y of [5.42, 9.67, 15.11]) b.sash(b.len / 2, y, j === 1 ? 1.79 : 0.98, 2.17, 0.06, white, detail);
      g.tri(V(bay[j], 18.1), V(bay[j + 1], 18.1), V(f.at(x), 20.35), 0x619384, metal);
    }
  }
}
