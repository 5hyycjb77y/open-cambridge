// Magazine Beach: the pool and its deck, picnic tables, the footbridge over
// Memorial Drive, the iron fence, playing fields, outdoor gym and the Shell sign. City
// outlines place the pool, tables and ramps. Trees and benches from the same data are drawn by
// memorial-park.mjs, the bank by memorial-waterfront.mjs. Photographs, sources
// and estimates are listed in walk/magazine-beach.md.
import * as T from "three";
import { finishNow } from "./slices.mjs";
import beach from "../walk/magazine-beach.json" with { type: "json" };

const water = 0xbcdde8,
  deep = 0xa3cddc,
  tile = 0xd9e4e4,
  coping = 0xcfcabd,
  board = 0x8d7a63,
  frame = 0x4a4f4c;

function batch() {
  const p = [],
    c = [],
    ix = [],
    tone = new T.Color();
  function quad(points, color) {
    const n = p.length / 3;
    tone.set(color);
    for (const [x, y, h] of points) {
      p.push(x, h, -y);
      c.push(tone.r, tone.g, tone.b);
    }
    ix.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  // A box between two ground points, long enough runs cut to follow the land.
  function bar([x, y, h], [X, Y, H], w, t, color, step = 9) {
    const l = Math.hypot(X - x, Y - y),
      n = Math.max(1, Math.ceil(l / step)),
      u = l ? ((X - x) * w) / l / 2 : w / 2,
      v = l ? ((Y - y) * w) / l / 2 : 0;
    const at = (k, side, up) => [x + ((X - x) * k) / n - v * side, y + ((Y - y) * k) / n + u * side, h + ((H - h) * k) / n + up];
    for (let i = 0; i < n; i++) {
      const a = (side, up) => at(i, side, up),
        b = (side, up) => at(i + 1, side, up);
      quad([a(-1, t), b(-1, t), b(1, t), a(1, t)], color);
      quad([a(-1, 0), a(1, 0), b(1, 0), b(-1, 0)], color);
      for (const q of [-1, 1]) quad([a(q, 0), b(q, 0), b(q, t), a(q, t)], color);
    }
    for (const k of [0, n]) quad([at(k, -1, 0), at(k, 1, 0), at(k, 1, t), at(k, -1, t)], color);
  }
  function post([x, y, h], height, w, color, lean = [0, 0]) {
    const r = w / 2,
      c = [[-r, -r], [r, -r], [r, r], [-r, r]];
    for (let i = 0; i < 4; i++) {
      const [a, b] = c[i],
        [A, B] = c[(i + 1) % 4];
      quad([[x + a, y + b, h], [x + A, y + B, h], [x + A + lean[0], y + B + lean[1], h + height], [x + a + lean[0], y + b + lean[1], h + height]], color);
    }
    quad(c.map(([a, b]) => [x + a + lean[0], y + b + lean[1], h + height]), color);
  }
  function drum([x, y, h], r, height, color, sides = 8, top = color) {
    const ring = Array.from({ length: sides }, (_, i) => [x + r * Math.cos((i * 2 * Math.PI) / sides), y + r * Math.sin((i * 2 * Math.PI) / sides)]);
    ring.forEach(([a, b], i) => {
      const [A, B] = ring[(i + 1) % sides];
      quad([[a, b, h], [A, B, h], [A, B, h + height], [a, b, h + height]], color);
      quad([[a, b, h + height], [A, B, h + height], [x, y, h + height], [x, y, h + height]], top);
    });
  }
  function mesh(name) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
    m.name = name;
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    return m;
  }
  return { quad, bar, post, drum, mesh };
}

// Local frame along the pool's long side, from its corner nearest the
// building: a runs north, b toward the river.
function poolFrame() {
  const ring = beach.pool.map(([x, y]) => [x / 10, y / 10]);
  const side = (i) => Math.hypot(ring[(i + 1) % 4][0] - ring[i][0], ring[(i + 1) % 4][1] - ring[i][1]);
  const start = side(0) > side(1) ? 0 : 1,
    [ox, oy] = ring[start],
    along = ring[(start + 1) % 4],
    across = ring[(start + 3) % 4],
    l = side(start),
    w = side((start + 1) % 4);
  const at = (a, b, h) => [
    ox + ((along[0] - ox) * a) / l + ((across[0] - ox) * b) / w,
    oy + ((along[1] - oy) * a) / l + ((across[1] - oy) * b) / w,
    h,
  ];
  return { at, l, w };
}

// Cut every surface into short pieces, because the terrain lifts each vertex
// separately.
function pool() {
  const { quad, mesh } = batch(),
    { at, l, w } = poolFrame();
  function patch(a, b, A, B, h, color) {
    const n = Math.max(1, Math.ceil((A - a) / 8)),
      m = Math.max(1, Math.ceil((B - b) / 8));
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const x = a + ((A - a) * i) / n,
          X = a + ((A - a) * (i + 1)) / n,
          y = b + ((B - b) * j) / m,
          Y = b + ((B - b) * (j + 1)) / m;
        quad([at(x, y, h), at(X, y, h), at(X, Y, h), at(x, Y, h)], typeof color === "function" ? color((x + X) / 2) : color);
      }
  }
  // Slightly darker toward one end, with six painted lane lines.
  const blue = new T.Color();
  patch(0, 0, l, w, 0.42, (x) => blue.set(water).lerp(new T.Color(deep), x / l).getHex());
  for (let i = 1; i <= 6; i++) patch(7, (w * i) / 7 - 0.4, l - 7, (w * i) / 7 + 0.4, 0.45, 0x65798a);
  // A tiled edge and a raised concrete coping outside the measured outline.
  for (const [out, inn, h, color] of [[0, 0.7, 0.5, tile], [-1.6, 0, 0.62, coping]]) {
    patch(out, out, l - out, inn, h, color);
    patch(out, w - inn, l - out, w - out, h, color);
    patch(out, inn, inn, w - inn, h, color);
    patch(l - inn, inn, l - out, w - inn, h, color);
  }
  // The water and coping stay horizontal. The outside of the coping
  // extends down to the local grade at each point along the pool.
  const rim = [[-1.6, -1.6], [l + 1.6, -1.6], [l + 1.6, w + 1.6], [-1.6, w + 1.6]];
  for (const [i, [a, b]] of rim.entries()) {
    const [A, B] = rim[(i + 1) % rim.length], n = Math.ceil(Math.hypot(A - a, B - b) / 8);
    const edge = (j, h) => at(a + ((A - a) * j) / n, b + ((B - b) * j) / n, h);
    for (let j = 0; j < n; j++)
      quad([edge(j, -0.5), edge(j + 1, -0.5), edge(j + 1, 0.62), edge(j, 0.62)], coping);
  }
  const m = mesh("Magazine Beach pool");
  m.userData.levelTop = true;
  return m;
}

function tables() {
  const { quad, mesh } = batch();
  for (const [x, y, angle] of beach.tables) {
    const u = Math.cos(angle / 1000),
      v = Math.sin(angle / 1000),
      at = (a, b, h) => [x / 10 + a * u - b * v, y / 10 + a * v + b * u, h];
    const box = (a, b, h, l, w, t, color) => {
      const q = (s, r, k) => at(a + (s * l) / 2, b + (r * w) / 2, h + k * t);
      quad([q(-1, -1, 1), q(1, -1, 1), q(1, 1, 1), q(-1, 1, 1)], color);
      quad([q(-1, -1, 0), q(1, -1, 0), q(1, 1, 0), q(-1, 1, 0)], color);
      for (const s of [-1, 1]) {
        quad([q(-1, s, 0), q(1, s, 0), q(1, s, 1), q(-1, s, 1)], color);
        quad([q(s, -1, 0), q(s, 1, 0), q(s, 1, 1), q(s, -1, 1)], color);
      }
    };
    for (let i = -2; i <= 2; i++) box(0, i * 0.52, 2.35, 6.2, 0.46, 0.14, board);
    for (const s of [-1, 1]) {
      for (const k of [0, 0.48]) box(0, s * (2 + k), 1.4, 6.2, 0.42, 0.14, board);
      box(s * 2.1, 0, 1.2, 0.2, 4.9, 0.2, frame);
      for (const k of [-1, 1]) box(s * 2.1, k * 0.95, -0.3, 0.2, 0.2, 2.65, frame);
    }
  }
  const m = mesh("Magazine Beach picnic tables");
  m.castShadow = true;
  return m;
}

const black = 0x26292a,
  white = 0xe6e5df;

// Transparent diamond mesh for the chain-link fences.
let link;
function chain() {
  if (link) return link;
  const n = 32,
    data = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) {
    const x = i % n,
      y = Math.floor(i / n),
      wire = Math.min((x + y) % 16, 16 - ((x + y) % 16), (x - y + n) % 16, 16 - ((x - y + n) % 16)) < 1.5;
    data.set([44, 47, 48, wire ? 255 : 0], i * 4);
  }
  link = new T.DataTexture(data, n, n);
  link.wrapS = link.wrapT = T.RepeatWrapping;
  link.colorSpace = T.SRGBColorSpace;
  link.magFilter = T.LinearFilter;
  link.minFilter = T.LinearMipmapLinearFilter;
  link.generateMipmaps = true;
  link.needsUpdate = true;
  return link;
}

function fences(b, runs) {
  const p = [],
    uv = [];
  for (const [line, height] of runs)
    for (let i = 1; i < line.length; i++) {
      const [x, y] = line[i - 1],
        [X, Y] = line[i],
        l = Math.hypot(X - x, Y - y),
        n = Math.max(1, Math.round(l / 9));
      b.bar([x, y, height], [X, Y, height], 0.16, 0.16, black);
      b.bar([x, y, 0.45], [X, Y, 0.45], 0.1, 0.1, black);
      if (height > 6) b.bar([x, y, height / 2], [X, Y, height / 2], 0.13, 0.13, black);
      for (let k = 0; k < n + (i === line.length - 1); k++) b.post([x + ((X - x) * k) / n, y + ((Y - y) * k) / n, -0.4], height + 0.6, 0.24, black);
      for (let k = 0; k < n; k++) {
        const c = (q, h) => [x + ((X - x) * q) / n, h, -(y + ((Y - y) * q) / n)],
          t = (q, h) => [(q * l) / n / 0.75, h / 0.75];
        for (const [q, h] of [[k, 0.45], [k + 1, 0.45], [k + 1, height], [k, 0.45], [k + 1, height], [k, height]]) {
          p.push(...c(q, h));
          uv.push(...t(q, h));
        }
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshLambertMaterial({ map: chain(), transparent: true, depthWrite: false, side: T.DoubleSide }));
  m.name = "Magazine Beach chain link";
  m.matrixAutoUpdate = false;
  return m;
}

// Dry ornamental grass: a small fan of tapering blades.
function tuft(b, x, y, size, seed) {
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4 + seed,
      r = size * (0.24 + 0.05 * ((i * 7 + Math.floor(seed * 10)) % 5)),
      h = size * (0.72 + 0.07 * ((i * 5) % 5)),
      c = Math.cos(a),
      s = Math.sin(a),
      w = 0.16;
    b.quad([[x - s * w, y + c * w, -0.1], [x + s * w, y - c * w, -0.1], [x + c * r + s * w, y + s * r - c * w, h], [x + c * r - s * w, y + s * r + c * w, h]], [0xb79a63, 0xa98a55, 0xc7ad78][i % 3]);
  }
}

// A stretched fabric shade: the long edges sag, the middle rides higher.
function sail(b, at, [a, c], [l, w], low, high, color) {
  const n = 6,
    q = (i, j) => {
      const s = (2 * i) / n - 1,
        t = (2 * j) / n - 1;
      return at(a + (s * l * (1 - 0.06 * (1 - t * t))) / 2, c + (t * w * (1 - 0.07 * (1 - s * s))) / 2, high - (high - low) * (0.72 * t * t + 0.28 * s * s));
    };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) b.quad([q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)], color);
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) b.post(at(a + s * l * 0.46, c + t * w * 0.42, -0.4), low + 0.5, 0.42, black);
    b.bar(at(a + s * l * 0.46, c - w * 0.47, low - 0.1), at(a + s * l * 0.46, c + w * 0.47, low - 0.1), 0.24, 0.24, black, 99);
  }
}

// Deck furniture. The City's 2026 aerial photograph gives the plan and the
// photographs of December 26, 2026 give the forms. Heights are estimates.
export const furniture = {
  planters: [[-843.4, -7763.0], [-831.3, -7767.1], [-818.7, -7776.7], [-797.3, -7787.7], [-806.2, -7798.0], [-812.6, -7808.3], [-832.0, -7819.7], [-846.4, -7828.4], [-860.1, -7828.9], [-870.9, -7779.7], [-882.3, -7795.7]],
  chairs: [[-956.6, -7650.6], [-928.7, -7699.7], [-899.4, -7751.1], [-890.3, -7659.7], [-856.9, -7718.0]],
  splash: [-851.0, -7804.9],
  hoops: [-790.2, -7795.0],
};
// The City's survey draws this enclosure as one run, which is replaced here by
// its photographed chain link.
const lowFence = [[-797, -7772], [-789, -7786], [-804, -7795], [-805, -7803], [-808, -7808], [-811, -7811], [-840, -7827], [-853, -7834], [-858, -7833], [-861, -7831], [-866, -7827], [-888, -7790], [-894, -7779]],
  highFence = [[-894, -7779], [-932, -7716], [-988, -7618], [-912, -7575], [-898, -7598]],
  innerFence = [[-894, -7779], [-872, -7766], [-862, -7761], [-853, -7759], [-844, -7760], [-834, -7763], [-824, -7768], [-813, -7781], [-797, -7772]];

function deck() {
  const b = batch(),
    { at, l, w } = poolFrame(),
    dir = (angle) => [Math.cos(angle), Math.sin(angle)];
  sail(b, at, [-24.5, 22], [14, 27], 9.6, 12.4, 0x2c4c8f);
  sail(b, at, [-58, 53], [29, 9], 9.2, 11, 0xc3c8ae);
  const [sx, sy] = furniture.splash;
  for (let i = 0; i < 28; i++) {
    const [k, K] = [(i * Math.PI) / 14, ((i + 1) * Math.PI) / 14],
      q = (r, t) => [sx + r * Math.cos(t), sy + r * Math.sin(t), 0.44];
    b.quad([q(7, k), q(15, k), q(15, K), q(7, K)], 0xb3a182);
    b.quad([q(0, k), q(7, k), q(7, K), q(0, K)], 0xb8a789);
  }
  furniture.planters.forEach(([x, y], i) => {
    b.drum([x, y, -0.3], 1.9, 2.9, white, 8, 0x6b5a45);
    tuft(b, x, y, 4.6, i + 1);
    tuft(b, x + 0.5, y + 0.4, 4.1, i * 1.7);
  });
  // Tall lifeguard chairs facing the water.
  const [a0, c0] = [at(0, w / 2, 0), at(l, w / 2, 0)],
    along = [(c0[0] - a0[0]) / l, (c0[1] - a0[1]) / l];
  for (const [x, y] of furniture.chairs) {
    const side = Math.sign((x - a0[0]) * along[1] - (y - a0[1]) * along[0]),
      n = [-along[1] * side, along[0] * side],
      on = (a, c, h) => [x + along[0] * a + n[0] * c, y + along[1] * a + n[1] * c, h];
    for (const s of [-1, 1]) for (const t of [-1, 1]) b.post(on(s * 1.5, t * 1.6, 0.3), 6.2, 0.2, white);
    b.bar(on(-1.6, 0, 5.9), on(1.6, 0, 5.9), 3.1, 0.2, white, 99);
    b.bar(on(-1.6, -1.45, 6.1), on(1.6, -1.45, 6.1), 0.2, 2.3, white, 99);
    for (const h of [2, 3.3, 4.6]) b.bar(on(-1.5, 1.7, h), on(1.5, 1.7, h), 0.24, 0.16, white, 99);
  }
  // Five hoops on their own slab outside the gate.
  const [ox, oy] = furniture.hoops,
    [u, v] = dir(0.47);
  b.bar([ox - 10 * u, oy - 10 * v, 0.3], [ox + 10 * u, oy + 10 * v, 0.3], 10, 0.16, 0xc5c3bb, 5);
  for (let i = -2; i <= 2; i++) {
    const x = ox + i * 3 * u,
      y = oy + i * 3 * v,
      c = (k, h) => [x - v * k, y + u * k, h];
    const path = [c(-1.4, 2.3), c(-0.8, 2.95), c(0.8, 2.95), c(1.4, 2.3)];
    for (const k of [-1.4, 1.4]) b.post(c(k, 0.2), 2.2, 0.17, 0xa9adad);
    for (let k = 1; k < path.length; k++) b.bar(path[k - 1], path[k], 0.17, 0.17, 0xa9adad, 99);
  }
  const wire = fences(b, [[lowFence, 4], [highFence, 9.5], [innerFence, 7]]);
  for (let i = 6; i < lowFence.length; i++) {
    const [x, y] = lowFence[i - 1],
      [X, Y] = lowFence[i],
      d = Math.hypot(X - x, Y - y);
    for (let k = 1.5; k < d; k += 3.1) tuft(b, x + ((X - x) * k) / d + (1.9 * (Y - y)) / d, y + ((Y - y) * k) / d - (1.9 * (X - x)) / d, 2.7 + ((k * 7) % 1), k + i);
  }
  const m = b.mesh("Magazine Beach pool deck");
  m.castShadow = true;
  return [m, wire];
}

// The two ramps are City sidewalk outlines. Each lane climbs to a hairpin and
// returns to a landing beside the drive. Heights are estimates.
const clear = 17.5;
export const ramps = [
  { path: [[-557.5, -8004], [-420, -8119.5], [-411.5, -8119.5], [-409.5, -8111], [-466, -8054]], end: [-464.5, -8053] },
  { path: [[-481.5, -7904.5], [-341, -8024], [-338.5, -8031], [-346, -8035.5], [-412.5, -7984]], end: [-415, -7989] },
];
const green = 0x1f6a50,
  concrete = 0xa9a598;

function railing(b, line, step = 8, base = 0) {
  // Curved green posts lean over the walkway and carry six thin rails.
  for (let i = 1; i < line.length; i++) {
    const [p, q] = [line[i - 1], line[i]],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (l < 0.5) continue;
    const n = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l],
      lean = (k) => 0.75 * k * k;
    const on = (t, k) => [p[0] + (q[0] - p[0]) * t + n[0] * lean(k), p[1] + (q[1] - p[1]) * t + n[1] * lean(k), p[2] + (q[2] - p[2]) * t + base + 2.9 * k];
    for (let k = 1; k <= 6; k++) b.bar(on(0, k / 6), on(1, k / 6), k === 6 ? 0.24 : 0.08, k === 6 ? 0.2 : 0.08, green);
    const count = Math.max(1, Math.round(l / step));
    for (let j = 0; j <= count; j++)
      for (let k = 0; k < 3; k++) {
        const a = on(j / count, k / 3),
          c = on(j / count, (k + 1) / 3);
        b.post(a, c[2] - a[2], 0.3, green, [c[0] - a[0], c[1] - a[1]]);
      }
  }
}

function footbridge() {
  const b = batch();
  for (const { path } of ramps) {
    const lengths = path.slice(1).map((q, i) => Math.hypot(q[0] - path[i][0], q[1] - path[i][1])),
      total = lengths.reduce((a, c) => a + c, 0);
    // Center line, with a height every few feet.
    const line = [];
    let run = 0;
    path.slice(1).forEach((q, i) => {
      const p = path[i],
        n = Math.ceil(lengths[i] / 7);
      for (let k = i ? 1 : 0; k <= n; k++) line.push([p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n, 0.35 + (clear * (run + (lengths[i] * k) / n)) / total]);
      run += lengths[i];
    });
    const half = 5.3;
    const edge = (side) =>
      line.map(([x, y, h], i) => {
        const [a, c] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]],
          l = Math.hypot(c[0] - a[0], c[1] - a[1]);
        return [x - (side * half * (c[1] - a[1])) / l, y + (side * half * (c[0] - a[0])) / l, h];
      });
    const [left, right] = [edge(1), edge(-1)];
    // Solid walls give way to a steel deck on piers opposite the bridge.
    const solid = line.findIndex(([x, y]) => Math.hypot(x - path[0][0], y - path[0][1]) > 100);
    for (let i = 1; i < line.length; i++) {
      b.quad([right[i - 1], right[i], left[i], left[i - 1]], 0xb7b3a8);
      const raised = i > solid;
      if (raised) {
        const under = (e) => [e[0], e[1], e[2] - 1.6];
        b.quad([right[i - 1], right[i], left[i], left[i - 1]].map(under), 0x7f7c72);
        if ((i - solid) % 6 === 3 || i === line.length - 3) {
          const [x, y, h] = line[i];
          b.drum([x, y, -1], 1.25, h - 1.4, concrete, 10);
          b.bar([left[i][0], left[i][1], h - 3], [right[i][0], right[i][1], h - 3], 1.8, 1.5, concrete, 99);
        }
      }
      for (const side of [left, right]) {
        const [p, q] = [side[i - 1], side[i]];
        if (raised) {
          b.bar([p[0], p[1], p[2] - 1.8], [q[0], q[1], q[2] - 1.8], 0.5, 3.4, green, 99);
          continue;
        }
        // Solid concrete to the ground, with a parapet and weather stains.
        b.quad([[p[0], p[1], -1.5], [q[0], q[1], -1.5], [q[0], q[1], q[2] + 0.2], [p[0], p[1], p[2] + 0.2]], i % 4 ? concrete : 0x9d998c);
        b.bar([p[0], p[1], p[2] + 0.2], [q[0], q[1], q[2] + 0.2], 0.8, 1.2, 0xb0ac9f, 99);
      }
    }
    for (const i of [0, solid]) b.quad([[right[i][0], right[i][1], -1.5], [left[i][0], left[i][1], -1.5], left[i], right[i]], concrete);
    // The rails lean inward from both parapets. The road side of the last
    // stretch stays open for the bridge.
    const gap = 2;
    railing(b, left.slice(0, -gap), 8, 1.4);
    railing(b, right.slice().reverse(), 8, 1.4);
  }
  // Steel span over both carriageways, widening at each landing.
  const [p, q] = ramps.map((r) => r.end),
    l = Math.hypot(q[0] - p[0], q[1] - p[1]),
    u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l],
    at = (s, t, h) => [p[0] + u[0] * s - u[1] * t, p[1] + u[1] * s + u[0] * t, h];
  const top = clear + 0.35,
    steps = 12,
    broad = (s) => 5.2 + 3.4 * Math.max(0, 1 - Math.min(s + 4, l + 4 - s) / 13) ** 2;
  for (const t of [-1, 1]) {
    const run = [];
    for (let i = 0; i <= steps; i++) {
      const s = -4 + ((l + 8) * i) / steps;
      run.push(at(s, t * broad(s), top));
    }
    for (let i = 1; i <= steps; i++) {
      const [a, c] = [run[i - 1], run[i]];
      b.bar([a[0], a[1], top - 3.6], [c[0], c[1], top - 3.6], 0.5, 4.2, green, 99);
      b.bar([a[0], a[1], top - 3.7], [c[0], c[1], top - 3.7], 1.1, 0.25, 0x195741, 99);
    }
    railing(b, t < 0 ? run : run.slice().reverse(), 7, 0.6);
  }
  for (let i = 0; i < steps; i++) {
    const [s, S] = [-4 + ((l + 8) * i) / steps, -4 + ((l + 8) * (i + 1)) / steps];
    for (const [h, color] of [[top, 0xaaa79c], [top - 3.2, 0x2b4a3f]]) b.quad([at(s, -broad(s), h), at(S, -broad(S), h), at(S, broad(S), h), at(s, broad(s), h)], color);
  }
  for (const s of [3, l - 3]) {
    const [x, y] = at(s, 0, 0);
    b.drum([x, y, -1], 1.7, top - 4.6, concrete, 12);
    b.bar(at(s, -5, top - 5.7), at(s, 5, top - 5.7), 2.6, 2, concrete, 99);
  }
  const m = b.mesh("Magazine Street footbridge");
  m.castShadow = true;
  return m;
}

// Brown pickets between green posts, on the park side of the sidewalk.
export const ironFence = [[-601, -7917], [-573, -7947], [-528, -7992], [-496, -8022], [-463.5, -8050.5], [-434, -8075.5], [-369.5, -8136.5], [-317.5, -8195.5], [-270, -8247]];
function pickets() {
  const b = batch(),
    brown = 0x4d3a31;
  for (let i = 1; i < ironFence.length; i++) {
    const [x, y] = ironFence[i - 1],
      [X, Y] = ironFence[i],
      l = Math.hypot(X - x, Y - y),
      on = (d, h) => [x + ((X - x) * d) / l, y + ((Y - y) * d) / l, h];
    for (const h of [0.6, 3.3]) b.bar(on(0, h), on(l, h), 0.14, 0.12, brown);
    const n = Math.round(l / 8);
    for (let k = 0; k < n; k++) {
      b.post(on((l * k) / n, -0.3), 4.6, 0.32, 0x24553f);
      for (let j = 1; j < 14; j++) b.post(on((l * (k + j / 14)) / n, 0.3), 3.6, 0.1, brown);
    }
  }
  const m = b.mesh("Magazine Beach iron fence");
  m.castShadow = true;
  return m;
}

// Rubber oval with a climbing net, bars, benches and a sign beside a small
// paved corner with tables. The aerial photograph gives the outline.
export const gym = [-78.5, -8473.1];
function outdoorGym() {
  const b = batch(),
    [x, y] = gym,
    turn = -2.2,
    at = (a, c, h) => [x + a * Math.cos(turn) - c * Math.sin(turn), y + a * Math.sin(turn) + c * Math.cos(turn), h];
  const rim = (k, r) => at(r * 37 * Math.cos(k), r * 34 * Math.sin(k), 0.34);
  for (let i = 0; i < 40; i++) {
    const [k, K] = [(i * Math.PI) / 20, ((i + 1) * Math.PI) / 20];
    for (let r = 0; r < 4; r++) b.quad([rim(k, r / 4), rim(K, r / 4), rim(K, (r + 1) / 4), rim(k, (r + 1) / 4)], r > 1 && i > 5 && i < 14 ? 0xb9b3a5 : 0x46606a);
    b.bar(rim(k, 1), rim(K, 1), 0.7, 0.18, 0xc9c7bf, 99);
  }
  // Net between two tall posts.
  for (const s of [-1, 1]) b.post(at(10 + s * 3.2, 3, 0), 9.6, 0.34, black);
  b.bar(at(6.8, 3, 9.3), at(13.2, 3, 9.3), 0.3, 0.3, black, 99);
  for (let i = 1; i < 8; i++) b.bar(at(6.9, 3, i * 1.15), at(13.1, 3, i * 1.15), 0.06, 0.06, black, 99);
  for (let i = 1; i < 6; i++) b.post(at(6.8 + i * 1.07, 3, 0.4), 8.9, 0.06, black);
  // Curved ladder.
  for (const s of [-1, 1]) {
    let last;
    for (let i = 0; i <= 8; i++) {
      const k = (i * Math.PI) / 8,
        next = at(19 - 4 * Math.cos(k), 1 + s * 1.3, 0.3 + 6.6 * Math.sin(k));
      if (last) {
        const d = next[2] - last[2];
        b.post(d > 0 ? last : next, Math.abs(d) || 0.1, 0.2, 0xb4b8b8, d > 0 ? [next[0] - last[0], next[1] - last[1]] : [last[0] - next[0], last[1] - next[1]]);
      }
      last = next;
    }
  }
  for (let i = 1; i < 8; i++) {
    const k = (i * Math.PI) / 8;
    b.bar(at(19 - 4 * Math.cos(k), -0.3, 0.3 + 6.6 * Math.sin(k)), at(19 - 4 * Math.cos(k), 2.3, 0.3 + 6.6 * Math.sin(k)), 0.12, 0.12, 0xb4b8b8, 99);
  }
  // Bars at three heights, three plyometric benches and the notice.
  for (const [a, h] of [[-3, 4.2], [1.5, 6.4], [-20, 3.4]]) {
    for (const s of [-1, 1]) b.post(at(a + s * 2, 6, 0), h, 0.22, black);
    b.bar(at(a - 2, 6, h), at(a + 2, 6, h), 0.17, 0.17, 0xb4b8b8, 99);
  }
  for (const a of [-16, -8, 0]) {
    b.bar(at(a - 2.6, -7, 1.45), at(a + 2.6, -7, 1.45), 1.5, 0.22, 0x33383b, 99);
    for (const s of [-1, 1]) b.bar(at(a + s * 2.1, -7.6, 0.3), at(a + s * 2.1, -6.4, 0.3), 0.3, 1.2, 0x33383b, 99);
  }
  b.post(at(-13, -9.5, 0), 6.8, 0.2, black);
  b.bar(at(-13.9, -9.5, 3.2), at(-12.1, -9.5, 3.2), 0.12, 3.4, white, 99);
  // Green tables on the paved corner.
  for (const [a, c] of [[-6, 24], [4, 26], [14, 23]]) {
    b.bar(at(a - 2.7, c, 2.4), at(a + 2.7, c, 2.4), 2.5, 0.16, 0x2f6048, 99);
    for (const s of [-1, 1]) {
      b.bar(at(a - 2.7, c + s * 2.2, 1.45), at(a + 2.7, c + s * 2.2, 1.45), 0.8, 0.14, 0x2f6048, 99);
      b.bar(at(a + s * 1.8, c - 2.3, 1.2), at(a + s * 1.8, c + 2.3, 1.2), 0.2, 0.2, black, 99);
      b.post(at(a + s * 1.8, c, 0), 2.4, 0.3, black);
    }
  }
  const m = b.mesh("Magazine Beach outdoor gym");
  m.castShadow = true;
  return m;
}

// Playing fields and wet meadow, traced from the City's 2026 aerial photograph.
export const fields = {
  soccer: [[-478.2, -8165.3], [-245.1, -8350.3], [-316.7, -8444.0], [-551.0, -8259.1]],
  goals: [[-522.5, -8205.2], [-271.1, -8401.6], [-625.1, -8419.9], [-558.6, -8472.5]],
  diamond: [[-234.3, -8616.9], [-193.2, -8635.9], [-218.5, -8681.5], [-258.4, -8659.3]],
  mound: [-226.7, -8645.4],
  backstop: [[-229.3, -8704.9], [-207.7, -8710.0], [-196.3, -8689.7], [-180.5, -8649.8]],
  bleachers: [[-222.9, -8719.5], [-183.7, -8703.7], [-307.2, -8279.3]],
  reeds: [
    [[-513.0, -8387.0], [-478.2, -8396.5], [-411.7, -8456.7], [-370.5, -8488.3], [-389.5, -8535.8], [-433.8, -8608.7], [-478.2, -8602.3], [-528.8, -8561.2], [-506.7, -8513.7], [-478.2, -8463.0]],
    [[-646.0, -8222.3], [-585.8, -8228.7], [-595.3, -8292.0], [-544.7, -8355.3], [-570.0, -8380.7], [-598.5, -8364.8], [-639.7, -8355.3], [-696.7, -8415.5], [-718.8, -8418.7], [-709.3, -8330.0], [-646.0, -8304.7]],
  ],
};

function playing() {
  const b = batch(),
    { soccer: k, goals, diamond, mound, backstop, bleachers, reeds } = fields,
    chalk = 0xe9ebe2;
  const mix = ([x, y], [X, Y], t) => [x + (X - x) * t, y + (Y - y) * t],
    line = (p, q) => b.bar([...p, 0.34], [...q, 0.34], 0.4, 0.05, chalk, 5),
    // u runs between the goals, v across the field, both from 0 to 1.
    spot = (u, v) => mix(mix(k[0], k[1], u), mix(k[3], k[2], u), v);
  for (let i = 0; i < 4; i++) line(k[i], k[(i + 1) % 4]);
  line(spot(0.5, 0), spot(0.5, 1));
  const center = spot(0.5, 0.5);
  for (let i = 0; i < 24; i++) {
    const c = (j) => [center[0] + 24 * Math.cos((j * Math.PI) / 12), center[1] + 24 * Math.sin((j * Math.PI) / 12)];
    line(c(i), c(i + 1));
  }
  for (const [deep, a, c] of [[0.17, 0.17, 0.83], [0.07, 0.34, 0.66]])
    for (const end of [0, 1]) {
      const t = end ? 1 - deep : deep;
      line(spot(end, a), spot(t, a));
      line(spot(t, a), spot(t, c));
      line(spot(t, c), spot(end, c));
    }
  const l = Math.hypot(k[3][0] - k[0][0], k[3][1] - k[0][1]),
    n = [(k[3][0] - k[0][0]) / l, (k[3][1] - k[0][1]) / l];
  goals.forEach(([x, y], i) => {
    const [r, h] = i < 2 ? [12, 8] : [6, 5],
      e = (s) => [x + n[0] * r * s, y + n[1] * r * s];
    for (const s of [-1, 1]) b.post([...e(s), 0], h, 0.32, white);
    b.bar([...e(-1), h - 0.3], [...e(1), h - 0.3], 0.32, 0.32, white, 99);
  });
  // Ball diamond: clay around a grass square, then the mound.
  const c = diamond.reduce(([x, y], [a, d]) => [x + a / 4, y + d / 4], [0, 0]);
  const clay = 0xb79a78;
  for (let i = 0; i < 32; i++) {
    const out = (j) => {
      const t = (j * Math.PI) / 16,
        d = [Math.cos(t), Math.sin(t)];
      // Distance from the center to the square along this ray.
      let near = 40;
      diamond.forEach(([x, y], m) => {
        const [X, Y] = diamond[(m + 1) % 4],
          det = d[0] * (Y - y) - d[1] * (X - x);
        if (Math.abs(det) < 1e-6) return;
        const s = ((x - c[0]) * (Y - y) - (y - c[1]) * (X - x)) / det,
          g = ((x - c[0]) * d[1] - (y - c[1]) * d[0]) / det;
        if (s > 0 && g >= -0.001 && g <= 1.001) near = Math.min(near, s);
      });
      return [near, 58].map((s) => [c[0] + d[0] * s, c[1] + d[1] * s]);
    };
    const [p, P] = [out(i), out(i + 1)];
    for (let q = 0; q < 4; q++) {
      const at = (e, t) => [...mix(e[0], e[1], t), 0.34];
      b.quad([at(p, q / 4), at(p, (q + 1) / 4), at(P, (q + 1) / 4), at(P, q / 4)], clay);
    }
  }
  b.drum([...mound, -0.2], 7, 0.95, clay, 14);
  const wire = fences(b, [[backstop, 13]]);
  wire.name = "Magazine Beach backstop";
  bleachers.forEach(([x, y], i) => {
    const a = [2.9, 1, -0.72][i],
      [u, v] = [Math.cos(a), Math.sin(a)];
    for (let r = 0; r < 4; r++) {
      const o = [x - v * r * 2, y + u * r * 2];
      b.bar([o[0] - u * 8, o[1] - v * 8, 1.1 + r * 0.75], [o[0] + u * 8, o[1] + v * 8, 1.1 + r * 0.75], 0.9, 0.14, 0xb9bdbd, 99);
      for (const s of [-1, 0, 1]) b.post([o[0] + u * 7 * s, o[1] + v * 7 * s, -0.3], 1.4 + r * 0.75, 0.16, 0x9b9f9f);
    }
  });
  // Tall dry reeds, on a grid with stable offsets.
  for (const ring of reeds) {
    const inside = (x, y) => ring.reduce((hit, [a, d], i) => {
      const [A, D] = ring[(i + 1) % ring.length];
      return d > y !== D > y && x < a + ((A - a) * (y - d)) / (D - d) ? !hit : hit;
    }, false);
    const xs = ring.map((q) => q[0]),
      ys = ring.map((q) => q[1]);
    for (let x = Math.min(...xs); x < Math.max(...xs); x += 5.2)
      for (let y = Math.min(...ys); y < Math.max(...ys); y += 5.2) {
        const r = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5) % 1,
          X = x + r * 4,
          Y = y + ((r * 17) % 1) * 4;
        if (inside(X, Y)) tuft(b, X, Y, 5.4 + ((r * 31) % 1) * 2.6, r * 6);
      }
  }
  const m = b.mesh("Magazine Beach fields");
  m.castShadow = true;
  return [m, wire];
}

// Low granite wall around the river side of the nature center's terrace.
function terrace() {
  const b = batch(),
    [x, y] = [-895.5, -8130.5];
  for (let i = 0; i < 16; i++) {
    const q = (j) => {
      const t = Math.PI * (0.5 + (j * 1.12) / 16);
      return [x + 28.5 * Math.cos(t), y + 28.5 * Math.sin(t), 0];
    };
    b.bar(q(i + 0.02), q(i + 0.98), 1.8, 1.65, [0x8f918f, 0x9b9a95, 0x858889][i % 3], 9);
  }
  const m = b.mesh("Nature center terrace");
  m.castShadow = true;
  return m;
}

// The landmark Shell sign beside the gas station at Magazine Street. The aerial
// photograph shows it edge-on, which gives its place and direction. Its face is
// traced from the photograph of December 26, 2026, in pixels from its middle
// line and then down the picture. Its size and height are estimates.
export const shellSign = { x: -613, y: -7715, along: [0.646, 0.763], foot: 27 };
function landmarkSign() {
  const b = batch(),
    { x, y, along: d, foot } = shellSign,
    n = [d[1], -d[0]],
    yellow = 0xd0b01c,
    bulbs = 0xe9d567,
    red = 0x96262c,
    groove = 0x6a1a20,
    lattice = 0xa5a8a6;
  // Feet along the sign, height above the ground and feet toward the park.
  const at = (u, h, out) => [x + d[0] * u + n[0] * out, y + d[1] * u + n[1] * out, h];
  const px = ([u, v]) => [u * 0.0397, foot + (1515 - v) * 0.027];
  function stroke([u, h], [U, H], w, out, deep, color) {
    const l = Math.hypot(U - u, H - h) || 1,
      a = (-(H - h) * w) / l / 2,
      c = ((U - u) * w) / l / 2,
      e = [[u + a, h + c], [U + a, H + c], [U - a, H - c], [u - a, h - c]];
    const [front, back] = [out, out - deep].map((o) => e.map(([q, r]) => at(q, r, o)));
    b.quad(front, color);
    b.quad([...back].reverse(), color);
    for (let i = 0; i < 4; i++) b.quad([front[i], back[i], back[(i + 1) % 4], front[(i + 1) % 4]], color);
  }
  // Each stroke has a thin line of bulbs or a groove down its face.
  const line = (points, w, color, seam) =>
    points.slice(1).forEach((q, i) => {
      stroke(points[i], q, w, 0.9, 0.9, color);
      stroke(points[i], q, w * 0.24, 0.96, 0.06, seam);
    });
  const mirror = (points) => [points, points.map(([u, v]) => [-u, v])];
  const right = [[62, 295], [170, 331], [277, 468], [355, 617], [372, 823], [383, 995], [232, 1250]];
  // One scallop between two joints, bulging away from the middle of the shell.
  const scallop = ([u, v], [U, V], bulge) =>
    Array.from({ length: 9 }, (_, i) => {
      const t = i / 8,
        k = Math.sin(Math.PI * t) ** 0.75 * bulge,
        [a, c] = px([u + (U - u) * t, v + (V - v) * t]),
        [e, f] = [a, c - px([0, 850])[1]],
        l = Math.hypot(e, f);
      return [a + (e / l) * k, c + (f / l) * k];
    });
  line(scallop([-62, 295], [62, 295], 1.5), 0.85, yellow, bulbs);
  for (const side of mirror(right)) {
    for (let i = 1; i < side.length; i++) line(scallop(side[i - 1], side[i], i < 6 ? 1.5 : 0.7), 0.85, yellow, bulbs);
    const [u] = side[6].map(Math.sign);
    line([[232 * u, 1250], [196 * u, 1390], [205 * u, 1510], [130 * u, 1505], [62 * u, 1440], [0, 1415]].map(px), 0.85, yellow, bulbs);
  }
  // Short ribs hang inward from the joints.
  const ribs = [[35, 603], [140, 675], [240, 625], [275, 800], [305, 928], [295, 1096]];
  ribs.forEach((q, i) => mirror([right[i], q]).forEach((r) => line(r.map(px), 0.95, yellow, bulbs)));
  // The fan at the foot of the shell.
  for (let i = -6; i <= 6; i++) line([[i * 34, 1038 + (i / 6) ** 2 * 150], [i * 13, 1420]].map(px), 0.8, yellow, bulbs);
  const word = [
    [[-207, 690], [-217, 655], [-254, 643], [-291, 663], [-301, 712], [-287, 765], [-246, 825], [-219, 880], [-213, 928], [-232, 962], [-264, 974], [-298, 952], [-312, 912]],
    [[-162, 622], [-162, 995]], [[-78, 622], [-78, 995]], [[-162, 808], [-78, 808]],
    [[-22, 622], [-22, 995]], [[-22, 648], [68, 648]], [[-22, 808], [62, 808]], [[-22, 969], [72, 969]],
    [[107, 622], [107, 995]], [[107, 969], [195, 969]],
    [[222, 622], [222, 995]], [[222, 969], [310, 969]],
  ];
  word.forEach((points) =>
    points.slice(1).forEach((q, i) => {
      stroke(px(points[i]), px(q), 1.55, 1.9, 0.8, red);
      stroke(px(points[i]), px(q), 0.28, 1.96, 0.06, groove);
    }),
  );
  // Light steel lattice with braces behind it.
  const top = foot + 30,
    legs = [-13, -4.5, 4.5, 13];
  for (const u of legs) {
    const h = Math.abs(u) > 9 ? top - 5 : top;
    stroke([u, -0.5], [u, h], 0.4, -0.2, 0.4, lattice);
    const [a, c] = [at(u, -0.5, -12), at(u, h - 6, -0.6)];
    b.quad([a, [a[0] + d[0] * 0.4, a[1] + d[1] * 0.4, a[2]], [c[0] + d[0] * 0.4, c[1] + d[1] * 0.4, c[2]], c], lattice);
    for (let k = 6; k < h - 8; k += 9) {
      const deep = 12 - (11.4 * (k + 0.5)) / (h - 5.5);
      b.bar(at(u, k, -0.4), at(u, k, -deep), 0.25, 0.25, lattice, 99);
    }
  }
  for (let h = 3; h < top - 4; h += 6.4) {
    stroke([-13, h], [13, h], 0.26, -0.2, 0.26, lattice);
    for (let i = 1; i < 4; i++) stroke([legs[i - 1], h], [legs[i], Math.min(h + 6.4, top - 5)], 0.18, -0.25, 0.18, lattice);
  }
  const m = b.mesh("Magazine Street Shell sign");
  m.castShadow = true;
  return m;
}

export function addBeach(...args) {
  return finishNow(addBeachSteps(...args));
}

export function* addBeachSteps(scene) {
  scene.add(pool(), tables(), ...deck());
  yield;
  scene.add(footbridge(), pickets());
  yield;
  scene.add(outdoorGym(), ...playing());
  yield;
  scene.add(terrace(), landmarkSign());
}
