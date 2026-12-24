// Ray and Maria Stata Center, MIT. Measured envelope and interpretive
// architectural skin are separate. See stata.md and stata-shell.py.
import * as THREE from "three";
import shell from "./stata-shell.json" with { type: "json" };

export const stataSite = {
  row: 17052,
  origin: [766790, 2957065],
  yaw: Math.atan2(6098, 9062) - Math.PI,
  width: 135.125,
  depth: 105.981,
  height: 43.139,
  front: 46.501,
};

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const shift = (a, b, s) => a.clone().addScaledVector(b, s);
const diff = (a, b) => a.clone().sub(b);
const mix = (a, b, t) => a.clone().lerp(b, t);
const Y = V(0, 1, 0),
  X = V(1, 0, 0),
  Z = V(0, 0, 1);
const tau = 2 * Math.PI;
const clamp = (t) => Math.max(0, Math.min(1, t));
function random(n) {
  let h = (n | 0) + 78901;
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// All maps are generated in metres. Staggered orange brick alternates with
// tight-jointed sheets of brushed stainless, their grain running vertically.
function surface(type) {
  const n = 512,
    data = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) {
    const x = i % n,
      y = (i / n) | 0,
      noise = random(i);
    let value;
    if (type === "brick") {
      const row = y >> 4,
        u = (x + 24 * (row % 2)) % n;
      const grain = random((row << 6) + (u >> 6));
      value = y % 16 < 2 || u % 64 < 2 ? 175 + noise * 24 : 209 + grain * 36 + noise * 10;
    } else {
      const col = x >> 7,
        v = (y + (col % 2) * 128) % n;
      const grain = random(col + (v >> 8) * 4);
      value = v % 256 < 2 || x % 128 < 2 ? 142 : 213 + grain * 26 + random(13 * x) * 10 + noise * 5;
    }
    data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = value;
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, n, n);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// Ambient shade in the deep setbacks and narrow side courts. The test
// uses nearby vertical wall segments in the same measured shell, then
// interpolates between samples. No screen-space pass or extra draw calls.
function ambient(vertices, indices) {
  const grid = new Map(),
    segs = new Set();
  const key = (x, z) => (x + 50) * 100 + z;
  for (let j = 0; j < indices.length; j += 3) {
    const a = vertices[indices[j]],
      b = vertices[indices[j + 1]],
      c = vertices[indices[j + 2]];
    const low = Math.min(a.y, b.y, c.y),
      high = Math.max(a.y, b.y, c.y);
    if (high - low < 3) continue;
    const N = diff(b, a).cross(diff(c, a)).normalize();
    if (Math.abs(N.y) > 0.22) continue;
    const seg = [a, b, c].sort((l, r) => N.z * (l.x - r.x) - N.x * (l.z - r.z));
    const p = seg[0],
      q = seg[2],
      dx = q.x - p.x,
      dz = q.z - p.z,
      L = dx * dx + dz * dz;
    if (L < 2.25) continue;
    const id = [p.x, p.z, q.x, q.z, low, high].join(",");
    if (segs.has(id)) continue;
    segs.add(id);
    const wall = { x: p.x, z: p.z, dx, dz, L, high, low };
    for (
      let i = Math.floor((Math.min(p.x, q.x) - 5) / 6);
      i <= Math.floor((Math.max(p.x, q.x) + 5) / 6);
      i++
    )
      for (
        let k = Math.floor((Math.min(p.z, q.z) - 5) / 6);
        k <= Math.floor((Math.max(p.z, q.z) + 5) / 6);
        k++
      ) {
        const id = key(i, k);
        if (!grid.has(id)) grid.set(id, []);
        grid.get(id).push(wall);
      }
  }
  return (p, N) => {
    const nearby = grid.get(key(Math.floor(p.x / 6), Math.floor(p.z / 6)));
    let shade = 0;
    if (nearby)
      for (const w of nearby) {
        if (w.high < p.y + 0.48 || w.low > p.y + 2) continue;
        const t = clamp(((p.x - w.x) * w.dx + (p.z - w.z) * w.dz) / w.L);
        const x = w.x + t * w.dx - p.x,
          z = w.z + t * w.dz - p.z;
        const distance = Math.sqrt(x * x + z * z);
        if (distance > 5) continue;
        const cos = N.y > 0.7 ? 1 : clamp((N.x * x + N.z * z) / (distance + 0.08));
        shade = Math.max(shade, (cos * (5 - distance)) / (5 + distance * 2));
      }
    return 1 - 0.48 * shade;
  };
}

// A cutout of individual leaflets breaks up the silhouette of the small
// terrace trees. Reuse a single deterministic texture on every crown.
function leafSpray() {
  const n = 256,
    pixels = new Uint8Array(n * n * 4);
  for (let i = 1; i < 2100; i++) {
    const a = random(i) * tau,
      radius = Math.sqrt(random(i * 7)) * 115;
    const cx = 128 + radius * Math.cos(a),
      cy = 128 + radius * Math.sin(a);
    const angle = random(i + 112) * tau,
      ca = Math.cos(angle),
      sa = Math.sin(angle);
    const tint = 85 + Math.floor(random(i * 5) * 150);
    for (let dx = -8; dx <= 8; dx++)
      for (let dy = -8; dy <= 8; dy++) {
        const u = ca * dx + sa * dy,
          v = ca * dy - sa * dx;
        if (Math.abs(v) * 0.37 + Math.pow(u / 8, 2) > 1) continue;
        const p = 4 * (Math.round(cy + dy) * n + Math.round(cx + dx));
        pixels[p] = pixels[p + 1] = pixels[p + 2] = tint;
        pixels[p + 3] = 255;
      }
  }
  const t = new THREE.DataTexture(pixels, n, n);
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

function batches(group) {
  const brick = surface("brick"),
    metal = surface("metal");
  const sets = {};
  function layer(key, colour, metalness, roughness, map, repeat = 1) {
    const mat = new THREE.MeshStandardMaterial({
      color: colour,
      metalness,
      roughness,
      vertexColors: true,
      side: THREE.DoubleSide,
      map: map || null,
    });
    if (metalness > 0.5) {
      mat.envMapIntensity = 1.33;
      mat.bumpMap = map;
      mat.bumpScale = 0.006;
    }
    mat.name = key;
    sets[key] = { mat, repeat, p: [], uv: [], tints: [] };
    return key;
  }
  const m = {
    brick: layer("Ochre brick", 0xc77749, 0.02, 0.88, brick, 2.2),
    court: layer("Terrace pavers", 0xd18b5e, 0.01, 0.91, brick, 3),
    nickel: layer("Brushed steel", 0xe7e8e8, 0.63, 0.24, metal, 4.5),
    chrome: layer("Polished steel", 0xf7fafb, 0.88, 0.128, metal, 5.6),
    white: layer("White cladding", 0xf5f6f3, 0.17, 0.49, metal, 5),
    gold: layer("Yellow cladding", 0xffce04, 0.13, 0.42, metal, 4.7),
    pane: layer("Reflective glazing", 0x507987, 0.44, 0.115),
    trim: layer("Frames and flashings", 0xe7e5db, 0.4, 0.37),
    reveals: layer("Window reveals", 0x3a3b3c, 0.14, 0.7),
    roof: layer("Roof membrane", 0xc2c4c0, 0.08, 0.8),
    foliage: layer("Court plantings", 0x4f692f, 0, 0.93),
    leaves: layer("Tree crowns", 0x739139, 0, 0.96, leafSpray()),
    blue: layer("Canopy", 0x3b9fb7, 0.3, 0.4),
  };
  sets[m.leaves].mat.alphaTest = 0.41;
  function spray(o, u, v, t) {
    const { p, uv, tints } = sets[m.leaves];
    for (const [x, y] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const pt = shift(shift(o, u, x), v, y);
      p.push(pt.x, pt.y, pt.z);
      uv.push((x + 1) / 2, (y + 1) / 2);
      tints.push(t, t, t);
    }
  }
  // A single non-indexed buffer per material. Use explicit face normals to
  // keep the high contrast at every return of the folded metal.
  function tri(key, a, b, c, tint = 1, ambientAt = null) {
    const N = diff(b, a).cross(diff(c, a));
    if (N.lengthSq() < 1e-12) return;
    const { p, uv, tints, repeat, mat } = sets[key];
    N.normalize();
    const axis = Math.abs(N.y) > 0.85 ? X : V(N.z, 0, -N.x).normalize();
    for (const pt of [a, b, c]) {
      p.push(pt.x, pt.y, pt.z);
      if (mat.map) uv.push(pt.dot(axis) / repeat, (Math.abs(N.y) > 0.85 ? pt.z : pt.y) / repeat);
      const corner = ambientAt ? ambientAt(pt, N) : 1;
      const atTerrace = pt.z < -1 && pt.y >= 5.65 && pt.y < 12 && Math.abs(N.y) < 0.4;
      const localShade =
        tint *
        corner *
        (0.61 + 0.39 * clamp(pt.y / 7)) *
        (atTerrace ? 0.64 + 0.36 * clamp((pt.y - 5.65) / 3) : 1);
      tints.push(localShade, localShade, localShade);
    }
  }
  function quad(k, a, b, c, d, t = 1) {
    tri(k, a, b, c, t);
    tri(k, a, c, d, t);
  }
  function bar(k, o, u, v, w, t = 1) {
    const pt = (x, y, z) => shift(shift(shift(o, u, x / 2), v, y / 2), w, z / 2);
    const a = pt(-1, -1, 1),
      b = pt(1, -1, 1),
      c = pt(1, 1, 1),
      d = pt(-1, 1, 1);
    const e = pt(-1, -1, -1),
      f = pt(1, -1, -1),
      g = pt(1, 1, -1),
      h = pt(-1, 1, -1);
    quad(k, a, b, c, d, t);
    quad(k, e, h, g, f, t);
    quad(k, e, f, b, a, t);
    quad(k, c, g, h, d, t);
    quad(k, a, d, h, e, t);
    quad(k, b, f, g, c, t);
  }
  function box(k, o, l, h, d, t = 1) {
    bar(k, o, V(l, 0, 0), V(0, h, 0), V(0, 0, d), t);
  }
  function beam(k, a, b, w, h = w, t = 1) {
    const u = diff(b, a),
      v = (Math.abs(u.y) > 0.95 * u.length() ? X : Y).clone().cross(u).setLength(w);
    bar(k, mix(a, b, 0.5), u, v.clone().cross(u).setLength(h), v, t);
  }
  function cone(k, p0, p1, r0, r1, t = 1, count = 32) {
    for (let i = 0; i < count; i++) {
      const radial = (j) => V(Math.sin((j * tau) / count), 0, Math.cos((j * tau) / count));
      const a = shift(p0, radial(i), r0),
        b = shift(p0, radial(i + 1), r0);
      const c = shift(p1, radial(i + 1), r1),
        d = shift(p1, radial(i), r1);
      quad(k, a, b, c, d, t);
      tri(k, d, c, p1, t);
    }
  }
  function finish() {
    for (const [name, { mat, p, uv, tints }] of Object.entries(sets)) {
      if (!p.length) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
      g.setAttribute("color", new THREE.Float32BufferAttribute(tints, 3));
      if (uv.length) g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      g.computeVertexNormals();
      const mesh = new THREE.Mesh(g, mat);
      mesh.name = "Stata · " + name;
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
    }
  }
  return { m, tri, quad, bar, box, beam, cone, spray, finish };
}

// Local offsets to recover the splayed walls flattened in the city's
// primarily vertical prisms. They only affect the illustrated copy.
function lean(p) {
  let { x, y, z } = p,
    dx = 0,
    dz = 0;
  if (y > 10 && x >= -48.5 && x <= -28 && z >= 26 && z < 37) {
    // Folded silver tower above the Vassar awnings.
    dz = clamp((y - 10) / 29) * (2.1 + 0.85 * Math.cos(0.92 * x));
    dx = clamp((y - 10) / 29) * (-1.2 + 0.65 * Math.sin(0.8 * x));
  } else if (x >= -33 && x <= -19 && z >= -17 && z < -3) {
    dz = -2.3 * clamp((y - 22) / 15) - 1.3 * clamp((19 - y) / 12);
    dx = clamp((y - 22) / 15) * 1.05;
  } else if (x >= -22 && x <= -10 && z > 8 && z < 23 && y > 21) {
    dx = -2.9 * clamp((y - 22) / 20);
    dz = 0.5 * clamp((y - 22) / 20);
  } else if (x > 23.8 && x < 35 && z > -8 && z < 0.6 && y > 14) {
    dx = -1.2 * clamp((y - 14) / 24);
  } else if (x >= 5 && x < 22 && z >= -12 && z < -2 && y < 25) {
    const amount = clamp((25 - y) / 19);
    dx = (x - 13) * amount * 0.19;
    dz = (z + 1) * amount * 0.22;
  } else if (x > 36.5 && z > 34 && y >= 12) {
    dz = clamp((y - 12) / 24) * 1.65;
  }
  return V(x + dx, Math.max(0, y), z + dz);
}

// Fixed face ids refer only to the checksum-pinned, 2018 G-4 asset.
function finishFor(j, N, o, m) {
  const inRange = (a, b) => j >= a && j <= b;
  if (inRange(1069, 1121) || inRange(114, 128) || inRange(1697, 1717) || inRange(621, 668)) return m.chrome;
  if (inRange(317, 332) || inRange(1227, 1236)) return m.white;
  if (
    inRange(527, 572) ||
    inRange(997, 1006) ||
    inRange(485, 511) ||
    inRange(68, 76) ||
    inRange(1302, 1312)
  )
    return m.nickel;
  if (
    inRange(681, 698) ||
    inRange(725, 732) ||
    inRange(881, 894) ||
    inRange(915, 946) ||
    inRange(1128, 1160) ||
    inRange(1315, 1316) ||
    inRange(1521, 1522) ||
    inRange(701, 712)
  )
    return m.nickel;
  if ((inRange(853, 870) && o.y > 16) || inRange(1037, 1042) || inRange(723, 724) || inRange(1047, 1056))
    return m.pane;
  if (Math.abs(N.y) > 0.65) {
    if (o.y < 6.2 || (o.y < 14 && o.z < 1)) return m.court;
    if (o.y > 36 || (o.y > 17 && o.z > 5)) return m.roof;
    return m.nickel;
  }
  return m.brick;
}

function sash(B, o, u, w, h, depth, seed, light = false) {
  const { m, bar, quad } = B,
    n = V(-u.z, 0, u.x);
  const pt = (x, y, z) => shift(shift(shift(o, u, x), Y, y), n, z);
  const strip = (k, x, y, z, W, H, D, T) =>
    bar(k, pt(x, y, z), u.clone().multiplyScalar(W), V(0, H, 0), n.clone().multiplyScalar(D), T);
  // Dark reveal, folded metal box, lip and a central meeting rail.
  const edge = light ? 0.1 : 0.065;
  strip(
    light ? m.trim : m.reveals,
    0,
    0,
    (depth - 0.12) / 2,
    w + 0.17,
    h + 0.17,
    depth + 0.12,
    light ? 0.87 : 0.72,
  );
  function face(k, x0, y0, x1, y1, d, t) {
    quad(k, pt(x0, y0, d), pt(x1, y0, d), pt(x1, y1, d), pt(x0, y1, d), t);
  }
  face(m.reveals, -w / 2, -h / 2, w / 2, h / 2, depth + 0.005, 0.66);
  const tone = 0.18 + 0.56 * random(seed);
  face(m.pane, -w / 2 + 0.055, -h / 2 + 0.055, w / 2 - 0.055, h / 2 - 0.055, depth + 0.021, tone);
  if (random(seed + 44) < 0.42)
    face(
      m.trim,
      -w / 2 + 0.055,
      h * (0.08 + 0.31 * random(seed + 11)),
      w / 2 - 0.055,
      h / 2 - 0.055,
      depth + 0.028,
      0.3 + 0.31 * random(seed + 9),
    );
  face(m.trim, -0.037, -h / 2, 0.037, h / 2, depth + 0.041, 0.84);
  strip(m.trim, 0, -h / 2, depth + 0.018, w + 0.14, edge, 0.115, 0.89);
}

function fenestration(B, facets) {
  const { m, beam, quad } = B;
  const custom = {
    35: 4,
    514: 2,
    518: 3,
    523: 3,
    599: 3,
    601: 3,
    697: 1,
    727: 2,
    877: 6,
    895: 5,
    977: 3,
    1029: 1,
    1031: 2,
    1057: 3,
    1059: 5,
    1061: 1,
  };
  for (const { j, faces, mat, width } of facets.values()) {
    const points = faces.flatMap((f) => f);
    const lo = Math.min(...points.map((v) => v.y)),
      hi = Math.max(...points.map((v) => v.y));
    if (width < 2.65 || hi - lo < 3.3) continue;
    const silver = mat === m.nickel,
      glass = mat === m.pane;
    if (!(mat === m.brick || silver || glass)) continue;
    if (j === 971) continue;
    if (
      (j >= 997 && j <= 1006) ||
      (j >= 485 && j <= 511) ||
      (j >= 527 && j <= 572) ||
      (j >= 915 && j <= 946)
    )
      continue;
    if ((hi < 9 && j !== 1013 && j !== 1025) || lo > 35) continue;
    if ((j >= 757 && j <= 856) || (j >= 465 && j <= 485) || j === 516) continue;
    // Intersect each triangulated wall with a horizontal line. This keeps
    // windows attached to bent walls, including partial upper storeys.
    function segment(y) {
      const cuts = [];
      for (const face of faces)
        for (let k = 0; k < 3; k++) {
          const a = face[k],
            b = face[(k + 1) % 3];
          if (a.y > y != b.y > y) cuts.push(mix(a, b, (y - a.y) / (b.y - a.y)));
        }
      if (cuts.length < 2) return;
      let l = 0,
        L,
        R;
      for (const a of cuts)
        for (const b of cuts)
          if (a.distanceToSquared(b) > l) {
            l = a.distanceToSquared(b);
            L = a;
            R = b;
          }
      if (!L) return;
      const f = faces[0],
        n = diff(f[1], f[0]).cross(diff(f[2], f[0]));
      if (diff(R, L).dot(V(n.z, 0, -n.x)) < 0) [L, R] = [R, L];
      return [L, R];
    }
    const t = segment(hi - 0.05);
    if (t && hi > 19 && t[0].distanceTo(t[1]) > 1) beam(m.trim, ...t, 0.15, 0.15);
    if (glass || j === 1013 || j === 1025) {
      const mid = segment((hi + lo) * 0.5);
      if (!mid) continue;
      const [l, r] = mid,
        u = diff(r, l).normalize(),
        n = V(-u.z, 0, u.x);
      const a = shift(l, n, 0.05),
        b = shift(r, n, 0.05);
      const p = (s, y) => mix(a, b, s).setY(y);
      quad(m.pane, p(0, lo), p(1, lo), p(1, hi), p(0, hi), 0.4);
      const count = Math.ceil(width / 1.38);
      for (let g = 0; g <= count; g++) beam(m.trim, p(g / count, lo), p(g / count, hi), 0.074, 0.074, 0.66);
      for (let y = lo + 0.18; y < hi; y += 2.15) beam(m.trim, p(0, y), p(1, y), 0.098, 0.091, 0.66);
      continue;
    }
    const count = custom[j] || Math.max(1, Math.round(width / (silver ? 4.4 : 3.84)));
    for (let level = 0; level < 9; level++) {
      const y = 2.75 + 4 * level;
      if (y < lo + 1.16 || y > hi - 1.2) continue;
      if ((j === 35 || j === 977) && y < 7) continue;
      const pair = segment(y);
      if (!pair) continue;
      const [a, b] = pair,
        u = diff(b, a).normalize(),
        step = a.distanceTo(b) / count;
      if (step < 2.2) continue;
      for (let col = 0; col < count; col++) {
        const seed = j * 107 + level * 8 + col;
        const o = mix(a, b, (col + 0.5) / count);
        sash(
          B,
          o,
          u,
          Math.min(1.83, step * 0.58),
          2.03,
          silver ? 0.38 + random(seed + 1) * 0.26 : 0.082,
          seed,
          silver,
        );
      }
    }
  }
}

// Cut treads into the surveyed fan instead of superimposing circular steps.
// Each radial slice follows its original triangle right up to the terrace.
function theatre(B, face) {
  const { m, tri, quad } = B;
  const outer = face.filter((p) => p.y > 3),
    inner = face.filter((p) => p.y < 3);
  const treads = 13;
  const up = (idx) => outer[idx % outer.length],
    down = (idx) => inner[idx % inner.length];
  const at = (i, t, y) => mix(down(i), up(i), t).setY(y);
  const h = (n) => 0.19 + ((5.89 - 0.19) * n) / treads;
  for (let k = 1; k <= treads; k++) {
    const t = (k - 1) / treads,
      s = k / treads,
      hi = h(k),
      lo = h(k - 1);
    const a = at(0, t, lo),
      b = at(1, t, lo),
      c = at(1, t, hi),
      d = at(0, t, hi);
    const e = at(0, s, hi),
      f = at(1, s, hi);
    quad(m.brick, a, b, c, d, 0.77);
    if (diff(c, d).cross(diff(f, d)).y > 0) quad(m.court, d, c, f, e, 1.18);
    else quad(m.court, d, e, f, c, 1.18);
    if (c.distanceTo(d) > 0.1) B.beam(m.brick, c, d, 0.055, 0.085, 1.14);
    if (k === 1) tri(m.court, V(-45.32, 0.19, -45.23), down(0), down(1));
  }
}

// Separate sculptural elements for the tilted yellow drum, metal flue,
// white folded roof, and silver bands over the amphitheatre terrace.
function court(B) {
  const { m, box, quad, cone, beam, bar } = B;
  const p = V(-12, 12.97, 1.3),
    q = V(-15.34, 22.4, 0.35),
    r = V(-17.3, 27.12, -0.65);
  cone(m.gold, p, q, 6.32, 5.59, 1, 42);
  cone(m.gold, shift(q, Z, -0.5), r, 2.87, 2.47, 1, 32);
  cone(m.reveals, shift(r, Y, 0.02), shift(r, Y, 0.12), 2.08, 2.08);
  cone(m.pane, shift(r, Y, 0.121), shift(r, Y, 0.14), 1.96, 1.96, 0.34);
  // Projecting masonry belt on the outer tower.
  for (const [a, b] of [
    [V(48.3, 21.02, -13.2), V(36.1, 21.02, -22.8)],
    [V(36.1, 21.02, -22.8), V(29.2, 21.02, -13.7)],
  ]) {
    beam(m.brick, a, b, 0.57, 0.31, 0.88);
    beam(m.trim, shift(a, Y, 0.16), shift(b, Y, 0.16), 0.6, 0.054, 0.76);
  }
  // The projecting casements bridge the small facets of the round tower.
  for (let k = 0; k < 7; k++) {
    const y = 10.75 + 4 * k;
    for (const a of [2.97, 3.76, 4.54]) {
      const axis = V(Math.sin(a), 0, Math.cos(a));
      const o = V(29.3 - 1.2 * clamp((y - 14) / 24), y, -3.52);
      sash(B, shift(o, axis, 4.51), V(axis.z, 0, -axis.x), 1.65, 2.06, 0.47, k * 41 + a, true);
    }
  }
  // Two insets along the flared metal base.
  for (const x of [-31.4, -28.1])
    sash(B, V(x, 18.74, -17.78), V(-0.99, 0, 0.12), 1.44, 2, 0.37, 4 * x + 18.74, true);
  // White wing framing the inter-tower terraces.
  const arc = (t, s) =>
    V(-8.6 + 12.4 * t - 1.9 * s, 13.16 + 10.9 * Math.sin((s * Math.PI) / 2), 6.8 + 7.45 * s + t * 0.74);
  for (let k = 0; k < 18; k++) {
    const a = k / 18,
      b = (k + 1) / 18;
    quad(m.white, arc(0, a), arc(1, a), arc(1, b), arc(0, b));
    quad(m.white, arc(1, b), arc(1, a), arc(1, a).setY(13.1), arc(1, b).setY(13.1));
  }
  const a = V(-10.6, 21.1, 13.6),
    b = V(6, 21.1, 14.35);
  quad(m.white, a, b, shift(b, Y, 5.33), shift(a, Y, 5.33));
  beam(m.trim, shift(a, Y, 5.36), shift(b, Y, 5.36), 0.2, 0.21);
  // Reflective flared chimney with inset cap.
  const t = V(-3.4, 23.1, -23.5);
  cone(m.chrome, V(-3.1, 14.8, -22.7), t, 1.22, 2.16, 1, 30);
  cone(m.reveals, t, shift(t, Y, 0.04), 1.96, 1.96);
  cone(m.roof, shift(t, Y, 0.042), shift(t, Y, 0.07), 1.85, 1.85);
  for (const [x, y, z] of [
    [-1.6, 10.25, -32.25],
    [1.4, 10.25, -31.03],
    [4.4, 10.25, -29.82],
  ]) {
    sash(B, V(x, y, z), V(-0.922, 0, -0.387), 1.56, 2.6, 0.46, x * 77, true);
  }
  // Recessed glass cut into the underside of the stainless-steel roof.
  function glazing(a, b, count, high) {
    const pt = (i, h) => shift(mix(a, b, i / count), Y, h);
    quad(m.pane, a, b, pt(count, high), pt(0, high), 0.42);
    for (let i = 0; i <= count; i++) beam(m.trim, pt(i, 0), pt(i, high), 0.07, 0.095, 0.8);
    for (let k = 1; k < 4; k++)
      beam(m.trim, pt(0, (k * high) / 4), pt(count, (k * high) / 4), 0.07, 0.096, 0.8);
  }
  glazing(V(-11.95, 5.72, -29.03), V(-3.1, 5.72, -32.89), 6, 7.51);
  glazing(V(-19.25, 5.72, -22.58), V(-10.04, 5.72, -27.61), 7, 4.2);
  glazing(V(-14.7, 5.72, -11.11), V(-9.87, 5.72, -10.14), 4, 6.75);
  glazing(V(-21.5, 5.72, -24.03), V(-19.25, 5.72, -22.58), 2, 5.01);
  // High vertical curtain windows in the faceted brick meeting rooms.
  for (const [x, z, dx, dz] of [
    [14.84, -11.18, -0.969, 0.241],
    [10.25, -11.1, -0.96, -0.264],
    [6.95, -8.56, 0.18, -0.98],
    [18, -8.8, -0.16, 0.987],
  ]) {
    const o = V(x, 16.6, z - 0.54),
      u = V(dx, 0, dz).normalize();
    sash(B, o, u, 1.85, 6.7, 1.05, x * 54, true);
    bar(
      m.trim,
      shift(o, V(-u.z, 0, u.x), 1.1),
      u.clone().multiplyScalar(1.95),
      V(0, 0.075, 0),
      V(-u.z, 0, u.x).multiplyScalar(0.13),
    );
  }
  for (const [x, y, z, s] of [
    [-59.6, 8.24, -16.9, 3.8],
    [24.5, 12.12, -28.6, 5.2],
    [-12.85, 11.54, -39.75, 2.4],
  ]) {
    box(m.trim, V(x, y, z), s + 0.27, 0.18, s + 0.27);
    box(m.pane, V(x, y + 0.115, z), s, 0.06, s, 0.41);
    for (let i = -2; i <= 2; i++) box(m.trim, V(x + (s * i) / 5, y + 0.158, z), 0.058, 0.061, s);
  }
  // Oval shoulder skylight on the east entrance.
  const o = V(-69.8, 12.49, 3.9);
  cone(m.nickel, shift(o, Y, -2.1), o, 4.5, 4.32);
  cone(m.pane, o, shift(o, Y, 0.05), 3.93, 3.93, 0.44);
  for (let i = -3; i <= 3; i++)
    box(m.trim, V(o.x + i, o.y + 0.105, o.z), 0.082, 0.09, 2 * Math.sqrt(15.45 - i * i));
  // The sloping hood joins the angular roof with its glazed ground storey.
  const hoodA = V(-34.45, 15.4, -18),
    hoodB = V(-26, 15.4, -16);
  const hoodD = V(-30.6, 10.3, -27.3),
    hoodC = V(-22.1, 10.3, -25.3);
  quad(m.white, hoodA, hoodB, hoodC, hoodD);
  beam(m.nickel, hoodC, hoodD, 0.17, 0.2);
  const h1 = shift(hoodD, Z, 1.25),
    h2 = shift(hoodC, Z, 1.25);
  quad(m.pane, h1, h2, h2.clone().setY(5.69), h1.clone().setY(5.69), 0.39);
  for (let i = 0; i <= 6; i++) {
    const v = mix(h1, h2, i / 6);
    beam(m.trim, v, v.clone().setY(5.68), 0.095);
  }
}

function vassar(B) {
  const { m, quad, cone, beam, box } = B;
  // Two white sculptural volumes, each on a different tilted axis.
  const whiteDrum = (x, z, y0, y1, dx, dz, r1, r2, levels) => {
    const low = V(x, y0, z),
      high = V(x + dx, y1, z + dz);
    cone(m.white, low, high, r1, r2, 1, 36);
    for (const y of levels) {
      const t = (y - y0) / (y1 - y0);
      for (let i = -2; i <= 2; i++) {
        const a = i * 0.7,
          ray = V(Math.sin(a), 0, Math.cos(a));
        const base = shift(mix(low, high, t), ray, r1 * (1 - t) + r2 * t);
        sash(B, base, V(ray.z, 0, -ray.x), 1.71, 2.15, 0.44, y * 63 + i, true);
      }
    }
  };
  whiteDrum(-9.3, 30, 0.01, 20.8, -1.85, 0.55, 7.58, 5.8, [3.2, 7.3, 11.4, 15.5]);
  cone(m.white, V(-11.15, 20.8, 30.55), V(-13.8, 30.41, 29.97), 4.9, 3.78, 1, 36);
  whiteDrum(3.42, 35.96, 0.01, 15.9, 0.05, -0.7, 6.97, 5.43, [3.2, 7.3, 11.4]);
  cone(m.white, V(3.47, 15.85, 35.27), V(3.7, 23.68, 36.46), 5.46, 7.17, 1, 36);
  cone(m.pane, V(3.7, 23.69, 36.46), V(3.7, 23.75, 36.46), 2.59, 2.59, 0.24);
  // Distinct folds on the two Vassar awnings and their supporting legs.
  const pleat = (ridge, lip, stripe) => {
    for (let i = 1; i < ridge.length; i++) {
      const a = ridge[i - 1],
        b = ridge[i],
        c = lip[i],
        d = lip[i - 1];
      quad(stripe && i % 2 ? m.blue : m.nickel, a, b, c, d);
      beam(m.trim, d, c, 0.135, 0.145);
      beam(m.reveals, d, a, 0.135, 0.145);
      for (let step = 1; step < 9; step++) {
        const u = step / 9;
        beam(m.trim, mix(a, b, u), mix(d, c, u), 0.032, 0.036, 0.64);
      }
    }
  };
  const folds = [
    [-44.2, 10, 32],
    [-40.2, 8.8, 33.4],
    [-37.7, 11.1, 32.4],
    [-34.8, 8.8, 36],
    [-32.5, 11.4, 33],
    [-28, 9.8, 34],
  ];
  const ends = [
    [-44.1, 6.1, 39],
    [-40, 4.5, 40.8],
    [-37, 7.4, 39.1],
    [-33.7, 4.4, 41.9],
    [-31.9, 7.2, 39.2],
    [-27.35, 5, 40],
  ];
  pleat(
    folds.map((a) => V(...a)),
    ends.map((a) => V(...a)),
    false,
  );
  pleat(
    [V(29, 12.4, 38.5), V(33.4, 10, 39), V(37, 13.8, 40), V(42, 9, 42), V(46.6, 11.6, 40)],
    [V(28, 7.3, 44), V(34.6, 6.7, 47), V(38.3, 9.3, 46), V(42.8, 6.2, 47.1), V(48.3, 8.5, 44)],
    true,
  );
  // Backset vestibules below projecting upper floors.
  box(m.reveals, V(-36.28, 5.33, 28.39), 15.94, 10.66, 6.8, 0.68);
  box(m.pane, V(-36.24, 4.93, 31.87), 15.8, 9.86, 0.21, 0.26);
  for (let i = -5; i <= 5; i++) box(m.trim, V(-36.3 + i * 1.49, 4.95, 32), 0.087, 9.9, 0.127, 0.61);
  for (const y of [2.8, 5.55, 8.5]) box(m.trim, V(-36.2, y, 31.99), 15.88, 0.094, 0.138, 0.62);
  for (const x of [-43.7, -28.71]) {
    cone(m.nickel, V(x, 0, 35.34), V(x, 10, 33), 0.57, 0.48);
    beam(m.reveals, V(x, 3.4, 34.46), V(x, 5.9, 38.81), 0.13, 0.148);
  }
  for (const x of [35.1, 43.5]) {
    cone(m.nickel, V(x, 0, 44.2), V(x + (x > 40 ? -1.5 : 1.3), 10.2, 42), 0.79, 0.65);
    for (let i = 0; i < 3; i++) box(m.gold, V(x + i * 1.4, 0.48, 46.4), 0.1, 0.96, 0.1);
  }
  for (const [x, z] of [
    [-35.7, 32.16],
    [38.4, 41.53],
    [-71, 9.3],
  ]) {
    const w = 7.2,
      h = 5.9;
    box(m.pane, V(x, h / 2, z), w, h, 0.21, 0.26);
    for (let i = 0; i <= 6; i++)
      box(m.trim, V(x + ((i - 3) * w) / 6, h / 2, z + 0.12), 0.071, h, 0.114, 0.76);
    box(m.trim, V(x, 2.65, z + 0.12), w, 0.087, 0.11, 0.69);
    for (const side of [-1, 1]) {
      box(m.reveals, V(x + side * 1.16, 1.31, z + 0.18), 2.29, 2.62, 0.18, 0.86);
      box(m.pane, V(x + side * 1.16, 1.31, z + 0.28), 2.15, 2.47, 0.03, 0.34);
      box(m.trim, V(x + side * 1.16, 1.31, z + 0.3), 0.073, 2.47, 0.07);
      box(m.trim, V(x + side * 1.16, 0.96, z + 0.4), 1.85, 0.054, 0.065);
      box(m.trim, V(x + side * 1.16, 0.15, z + 0.32), 2.15, 0.19, 0.037, 0.75);
    }
  }
}

function terrace(B) {
  const { m, tri, box, beam, cone, bar } = B;
  // Low planting beds in the open-air courts. Branches, crown and leaves
  // use the same material batches as the building.
  function crown(o, r, seed) {
    for (let card = 0; card < 7; card++) {
      const az = card * 2.391 + seed,
        height = 1.38 * (random(seed + card) - 0.5);
      const u = V(Math.cos(az), 0, Math.sin(az)).multiplyScalar(r * 1.12);
      const v = V(-Math.sin(az) * height, 0.85, Math.cos(az) * height).multiplyScalar(r * 1.23);
      B.spray(shift(o, Y, height * r), u, v, 0.78 + random(seed + card * 811) * 0.58);
    }
    r *= 0.63;
    const crownVertex = (i, j) => {
      const az = (j * tau) / 7 + i * 0.51,
        el = (i * Math.PI) / 4;
      const mult = r * (0.68 + 0.42 * random(seed + 17 * i + (j % 7)));
      return shift(
        o,
        V(Math.cos(az) * Math.sin(el), 1.38 * Math.cos(el), Math.sin(az) * Math.sin(el)),
        mult,
      );
    };
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 7; j++) {
        const a = crownVertex(i, j),
          b = crownVertex(i + 1, j),
          c = crownVertex(i + 1, j + 1),
          d = crownVertex(i, j + 1);
        const t = 0.46 + 0.64 * random(seed + 65 * i + j);
        tri(m.foliage, a, c, b, t);
        tri(m.foliage, d, c, a, t * 0.83);
      }
  }
  for (const [x, y, z, r] of [
    [-31, 5.66, -32.98, 1.17],
    [-39.1, 5.66, -29.2, 1.13],
    [-49.4, 5.66, -27.1, 1.32],
    [-56.15, 5.67, -22.2, 1.03],
    [6.5, 5.69, -39.7, 1.46],
    [-5.8, 5.69, -40.4, 2.42],
    [-21.2, 5.69, -40.7, 2.29],
    [18.2, 8.5, -27.9, 1.54],
    [-5.2, 13.08, 3.21, 1.19],
    [-4.5, 13.08, -4.4, 1.32],
    [-17.3, 13.07, -6.4, 1.08],
  ]) {
    const base = V(x, y, z);
    box(m.brick, shift(base, Y, 0.25), r * 1.66, 0.66, r * 1.63, 0.85);
    box(m.foliage, shift(base, Y, 0.61), r * 1.54, 0.12, r * 1.5, 0.53);
    const top = shift(base, Y, r * 2.33);
    cone(m.reveals, base, top, 0.096 * r, 0.052 * r, 0.89, 6);
    for (let i = 0; i < 8; i++) {
      const a = i * 2.37,
        v = shift(top, V(0.68 * Math.cos(a), -0.39 + 0.17 * i, 0.63 * Math.sin(a)), r);
      beam(m.reveals, shift(top, Y, -0.77 * r), v, 0.065, 0.075);
      crown(v, r * (0.48 + 0.37 * random(x * 81 + i)), i * 23 + x * 37);
    }
  }
  for (const [x, z, X, Z] of [
    [6.4, -51.4, -32.7, -57.87],
    [-64.18, -28.57, -67.94, -6.75],
    [17.9, -52.6, 6.75, -54.5],
    [28.1, -41.82, 18.8, -46.9],
  ]) {
    const a = V(x, 5.75, z),
      b = V(X, 5.75, Z),
      n = Math.ceil(a.distanceTo(b) / 1.36);
    for (const h of [0.36, 0.73, 1.03])
      beam(m.trim, shift(a, Y, h), shift(b, Y, h), 0.035, h === 1.03 ? 0.06 : 0.03, 0.63);
    for (let k = 0; k <= n; k++) {
      const p = mix(a, b, k / n);
      beam(m.trim, p, shift(p, Y, 1.05), 0.065, 0.065, 0.68);
    }
  }
  // Open stair to the side court and coping around the raised roof garden.
  const stair = V(10.03, 5.69, -35.28),
    dir = V(0.88, 0, 0.47),
    across = V(-dir.z, 0, dir.x);
  for (let i = 1; i <= 23; i++) {
    const centre = shift(shift(stair, dir, i * 0.315), Y, i * 0.101);
    bar(
      m.brick,
      centre,
      dir.clone().multiplyScalar(0.323),
      V(0, i * 0.202, 0),
      across.clone().multiplyScalar(3.36),
      0.96,
    );
    const edge = shift(shift(centre, Y, i * 0.101), dir, -0.132);
    beam(m.trim, shift(edge, across, -1.68), shift(edge, across, 1.68), 0.031, 0.044, 0.68);
  }
  for (const [x, z, X, Z] of [
    [11.3, -22.9, 21.6, -41.5],
    [26.8, -14.1, 11.3, -22.9],
    [26.5, -38.9, 37.4, -33],
    [37.4, -33, 26.8, -14.1],
  ])
    beam(m.trim, V(x, 10.339, z), V(X, 10.339, Z), 0.28, 0.12, 0.84);
  // Bench slats and the open space in front of the theatre.
  for (const [x, z, ang] of [
    [-46, -25.2, 0.5],
    [-35, -29.6, -0.5],
    [-28.45, -45.8, -1.58],
    [-23, -46.2, -1.54],
  ]) {
    const u = V(Math.cos(ang), 0, -Math.sin(ang)),
      w = V(-u.z, 0, u.x),
      o = V(x, 6.16, z);
    for (let i = -2; i <= 2; i++)
      bar(
        m.brick,
        shift(o, w, i * 0.13),
        u.clone().multiplyScalar(3),
        V(0, 0.096, 0),
        w.clone().multiplyScalar(0.108),
        0.71,
      );
    for (let i of [-1, 1])
      bar(
        m.reveals,
        shift(shift(o, u, i), Y, -0.252),
        u.clone().multiplyScalar(0.124),
        V(0, 0.46, 0),
        w.clone().multiplyScalar(0.49),
      );
  }
}

function rooftop(B) {
  const { m, bar, beam, box, cone } = B;
  for (const [x, y, z, ang] of [
    [-40.4, 37.76, -17, 0.5],
    [38.2, 39.18, -12, -0.66],
    [23.7, 37.39, 31.4, 0.034],
    [-50.42, 42.16, 12, 0.35],
    [47.1, 37.4, 31.4, -0.19],
  ]) {
    const u = V(Math.cos(ang), 0, -Math.sin(ang)),
      v = V(-u.z, 0, u.x),
      o = V(x, y, z);
    const pt = (a, b, h) => shift(shift(shift(o, u, a), v, b), Y, h);
    const unit = (k, a, b, h, W, D, H, t) =>
      bar(k, pt(a, b, h), u.clone().multiplyScalar(W), V(0, H, 0), v.clone().multiplyScalar(D), t);
    unit(m.trim, -0.9, 0, 0.15, 5.9, 4.45, 0.32, 0.88);
    unit(m.reveals, -0.9, 0, 0.32, 5.6, 4.18, 0.08, 1.2);
    for (let i = -2; i <= 2; i++) unit(m.trim, -0.9 + i, 0, 0.4, 0.061, 4.2, 0.083, 0.88);
    for (let i = -1; i <= 1; i++) unit(m.trim, -0.9, i, 0.4, 5.7, 0.066, 0.082, 0.88);
    for (let i = 0; i < 2; i++) {
      const a = pt(2.8, 1.24 - i * 2.55, -0.08),
        b = shift(a, Y, 0.76);
      cone(m.trim, a, b, 0.49, 0.49, 0.82, 12);
      cone(m.reveals, b, shift(b, Y, 0.06), 0.42, 0.42, 0.82, 12);
    }
    beam(m.nickel, pt(-3, -2.8, 0.31), pt(3, -2.8, 0.31), 0.37, 0.39);
  }
  for (const [x, y, z, w, h] of [
    [-43.3, 36.7, 5, 2, 1.5],
    [-50, 36.7, 2.3, 4, 1.9],
    [24.7, 37.3, 21, 5, 2.1],
    [33.5, 37.3, 13.8, 1.9, 2.1],
    [21.6, 37.3, 27, 3, 1.9],
  ]) {
    box(m.roof, V(x, y + 0.7, z), w, 1.56, h, 0.75);
    box(m.trim, V(x, y + 1.54, z), w + 0.14, 0.12, h + 0.1);
    for (let i = 0; i < 6; i++) box(m.reveals, V(x, y + 0.25 + 0.19 * i, z - h / 2), w - 0.27, 0.08, 0.04);
  }
}

export function createStata() {
  const group = new THREE.Group();
  group.name = "Ray and Maria Stata Center · MIT 32";
  const B = batches(group),
    { m, tri } = B;
  const original = shell.v.map((v) => V(...v)),
    vertices = original.map(lean);
  const facets = new Map();
  const ambientAt = ambient(vertices, shell.i);
  // Bisect large faces only, preserving the original wall and roof planes.
  function skin(mat, a, b, c, tint) {
    const ab = a.distanceToSquared(b),
      bc = b.distanceToSquared(c),
      ca = c.distanceToSquared(a);
    if (Math.max(ab, bc, ca) > 14) {
      if (bc > ab && bc >= ca) [a, b, c] = [b, c, a];
      else if (ca > ab && ca >= bc) [a, b, c] = [c, a, b];
      const mid = mix(a, b, 0.5);
      skin(mat, a, mid, c, tint);
      skin(mat, mid, b, c, tint);
    } else tri(mat, a, b, c, tint, ambientAt);
  }
  for (let j = 0; j < shell.i.length / 3; j++) {
    const indices = shell.i.slice(j * 3, j * 3 + 3);
    const [a, b, c] = indices.map((k) => original[k]);
    const face = indices.map((k) => vertices[k]);
    const centroid = a
      .clone()
      .add(b)
      .add(c)
      .multiplyScalar(1 / 3);
    const N = diff(b, a).cross(diff(c, a));
    if (N.lengthSq() < 1e-10) continue;
    N.normalize();
    if ((j >= 44 && j <= 67) || (j >= 1286 && j <= 1291)) {
      theatre(B, face);
      continue;
    }
    if (
      (j >= 333 && j <= 356) ||
      (j >= 787 && j <= 810) ||
      (j >= 1261 && j <= 1270) ||
      (j >= 1582 && j <= 1591)
    )
      continue;
    if (
      (j >= 1161 && j <= 1188) ||
      (j >= 365 && j <= 390) ||
      (j >= 1273 && j <= 1283) ||
      (j >= 1729 && j <= 1748) ||
      (j >= 165 && j <= 276) ||
      j <= 23
    )
      continue;
    if (
      (j >= 983 && j <= 996) ||
      (j >= 1219 && j <= 1226) ||
      (j >= 101 && j <= 109) ||
      (j >= 1665 && j <= 1667)
    )
      continue;
    const mat = finishFor(j, N, centroid, m);
    skin(mat, ...face, mat === m.pane ? 0.42 : 1);
    if (Math.abs(N.y) > 0.002) continue;
    const ends = indices.map((k) => original[k]).sort((u, v) => N.z * (u.x - v.x) - N.x * (u.z - v.z));
    const [l, , r] = ends,
      width = Math.hypot(r.x - l.x, r.z - l.z);
    if (width < 2.5 && j !== 976) continue;
    // The southeast elevation has a short extra vertex at one corner.
    // Fit its whole run together to avoid compressing windows toward it.
    const key = j === 35 || j === 975 || j === 976 ? "SE" : [l.x, l.z, r.x, r.z, mat].join(",");
    if (!facets.has(key)) facets.set(key, { j, faces: [], mat, width });
    facets.get(key).faces.push(face);
  }
  fenestration(B, facets);
  court(B);
  terrace(B);
  vassar(B);
  rooftop(B);
  B.finish();
  return group;
}
