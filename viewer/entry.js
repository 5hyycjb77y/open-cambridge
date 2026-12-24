// An illustrative entry occupies one repeated window bay. Input faces and the
// City's geometry stay untouched. East and north are local US survey feet.
import * as T from "three";

const finish = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
finish.userData.shared = true;
const colors = new Map(),
  surfaces = new WeakMap();
const doors = [0x28515b, 0x7e382f, 0x23493e, 0x404852, 0x7a543e, 0x3e6170];

function inside(r, x, y) {
  let hit = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2)
    if (
      r[i + 1] > y !== r[j + 1] > y &&
      x < r[i] + ((r[j] - r[i]) * (y - r[i + 1])) / (r[j + 1] - r[i + 1])
    )
      hit = !hit;
  return hit;
}

// Index only the ground surfaces that limit a stoop. Source coordinates are tenths of a foot.
function paved(streets, x, y) {
  const cell = (a, b) => Math.floor(a / 1280) * 65536 + Math.floor(b / 1280);
  let bins = surfaces.get(streets);
  if (!bins) {
    bins = new Map();
    surfaces.set(streets, bins);
    for (const set of [streets.walks, streets.roads])
      for (const poly of set || []) {
        const ring = poly[0];
        let w = Infinity,
          e = -Infinity,
          n = -Infinity,
          s = Infinity;
        for (let i = 0; i < ring.length; i += 2) {
          w = Math.min(w, ring[i]);
          e = Math.max(e, ring[i]);
          s = Math.min(s, ring[i + 1]);
          n = Math.max(n, ring[i + 1]);
        }
        for (let i = Math.floor(w / 1280); i <= Math.floor(e / 1280); i++)
          for (let j = Math.floor(s / 1280); j <= Math.floor(n / 1280); j++) {
            const k = i * 65536 + j;
            if (!bins.has(k)) bins.set(k, []);
            bins.get(k).push(poly);
          }
      }
  }
  x *= 10;
  y *= 10;
  return bins
    .get(cell(x, y))
    ?.some((poly) => inside(poly[0], x, y) && !poly.some((r, i) => i && inside(r, x, y)));
}

const norm = (s) => s?.toLowerCase().replace(/[^a-z0-9]/g, "");
function frontage(streets, x, y, address) {
  const name = norm(address?.replace(/^\d+[A-Za-z]?(?:-\d+[A-Za-z]?)?\s+/, ""));
  let best = Infinity,
    road;
  for (const line of streets.paths) {
    const box = line.box;
    if (box && (box[2] < x - 145 || box[0] > x + 145 || box[3] < y - 145 || box[1] > y + 145)) continue;
    const a = line[1],
      penalty = name && norm(line[0]) !== name ? 38 : 0;
    for (let i = 2; i < a.length; i += 2) {
      const u = a[i - 2] / 10 - x,
        v = a[i - 1] / 10 - y,
        dx = a[i] / 10 - x - u,
        dy = a[i + 1] / 10 - y;
      const len = dx * dx + dy * dy;
      if (!len) continue;
      const t = Math.max(0, Math.min(1, -(u * dx + v * dy) / len));
      const X = u + dx * t,
        Y = v + dy * t,
        d = Math.hypot(X, Y);
      if (d > 145 || d < 9 || d + penalty >= best) continue;
      best = d + penalty;
      road = { dx: X / d, dy: Y / d, d };
    }
  }
  return road;
}

// Clip the projected triangles against the whole surround. A bounding box
// alone can span a gap between two wings, a raised floor or a roof slope.
function backed(triangles, center, width, top) {
  const target = width * (top - 0.46);
  let area = 0;
  for (const [pts, s] of triangles) {
    let poly = pts.map((p, i) => [s[i] - center, p[2]]);
    for (const [axis, sign, edge] of [
      [0, 1, width / 2],
      [0, -1, width / 2],
      [1, 1, top],
      [1, -1, -0.46],
    ]) {
      const out = [];
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i],
          b = poly[(i + 1) % poly.length];
        const u = sign * a[axis] - edge,
          v = sign * b[axis] - edge;
        if (u <= 0) out.push(a);
        if (u <= 0 !== v <= 0) out.push(a.map((q, j) => q + ((b[j] - q) * u) / (u - v)));
      }
      poly = out;
      if (!poly.length) break;
    }
    let twice = 0;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i],
        b = poly[(i + 1) % poly.length];
      twice += a[0] * b[1] - a[1] * b[0];
    }
    area += Math.abs(twice) / 2;
  }
  return Math.abs(area - target) < target * 0.001;
}

function choose(row, faces, b, streets) {
  if (!streets?.paths || !b.box || b[2] !== "BLDG" || b[3].length !== 1 || b[3][0].length !== 1) return;
  if (["metal", "glass"].includes(b[7]?.[0])) return;
  const [w, s, e, n] = b.box,
    x = (w + e) / 2,
    y = (s + n) / 2,
    ring = b[3][0][0];
  const height = b[6]?.[4] || b[1];
  if (!(height >= 11 && height <= 52) || Math.max(e - w, n - s) > 103 || Math.min(e - w, n - s) < 12)
    return;
  let area = 0;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2)
    area += ring[j] * ring[i + 1] - ring[j + 1] * ring[i];
  if (Math.abs(area) / 200 > 3100 || Math.abs(area) / 200 < 275) return;
  const road = frontage(streets, x, y, b.address);
  if (!road) return;
  const grouped = new Map();
  for (const face of faces) {
    const reg = face[2];
    if (!grouped.has(reg)) grouped.set(reg, []);
    grouped.get(reg).push(face);
  }
  const opts = [];
  for (const [reg, tris] of grouped) {
    const { nx, ny, min, max, hi, lo } = reg,
      W = max - min;
    const facing = road.dx * nx + road.dy * ny;
    if (lo > 0.46 || hi < 9 || W < 5.35 || Math.abs(facing) < 0.76) continue;
    const [px, py] = tris[0][0][0],
      d = nx * px + ny * py;
    if (tris.some(([ps]) => ps.some((p) => Math.abs(nx * p[0] + ny * p[1] - d) > 0.045))) continue;
    const sign = Math.sign(facing),
      u = nx * sign,
      v = ny * sign;
    const count = Math.max(1, Math.round(W / 8.3)),
      bay = W / count;
    // The third clapboard variant has shutters spanning 288 of 384 pixels.
    const shutters = row % 4 === 2 && !["brick", "stucco", "concrete", "stone"].includes(b[7]?.[0]);
    const width = Math.max(4.28, (shutters ? 0.78 : 0.535) * bay + 0.12);
    const band =
      reg.band ||
      Math.max(8.75, Math.min(13.3, (hi - 0.6) / Math.max(1, Math.floor(b[7]?.[2] || height / 10))));
    const top = Math.max(8.75, 0.52 + 0.83 * band);
    if (band < 7.2 || width > 7.5 || top + 0.12 > hi || bay < width + 0.6) continue;
    for (let i = 0; i < count; i++) {
      const center = min + bay * (i + 0.5),
        X = d * nx + center * ny,
        Y = d * ny - center * nx;
      const front = (X - x) * road.dx + (Y - y) * road.dy;
      if (front < 3 || road.d - front < 8) continue;
      const side = Math.abs((X - x) * road.dy - (Y - y) * road.dx);
      const score = front - 25 * (1 - Math.abs(facing)) - 0.46 * side + Math.min(W, 20) * 0.13;
      opts.push({ score, X, Y, u, v, center, width, top, tris });
    }
  }
  opts.sort((a, b) => b.score - a.score);
  for (const opt of opts) {
    const { X, Y, u, v, width, center, tris, top } = opt;
    const onHouse = (a, d) => inside(ring, 10 * (X + u * d - v * a), 10 * (Y + v * d + u * a));
    if (!onHouse(0, -2.5) || onHouse(0, 2.5) || onHouse(0, 6) || !backed(tris, center, width, top))
      continue;
    const radius = Math.min(width / 2 - 0.12, 2.35);
    let depth = 0;
    for (const d of [0.84, 1.74, 2.69, 3.64]) {
      if (
        [-radius, 0, radius].some(
          (a) => paved(streets, X + u * d - v * a, Y + v * d + u * a) || (d > 1 && onHouse(a, d)),
        )
      )
        break;
      depth = d;
    }
    if (depth) return { ...opt, depth: depth - 0.12, radius };
  }
}

// One indexed mesh per entry. The viewer disposes its geometry with the block.
// The material is shared and holds no texture or per-building state.
export function addEntry({ row, faces, b, group, streets }) {
  const site = choose(row, faces, b, streets);
  if (!site) return;
  const { X, Y, u, v, top, width, depth, radius } = site;
  const pos = [],
    rgb = [],
    idx = [];
  function box(center, w, low, high, back, front, paint, slope = 0) {
    if (!colors.has(paint)) colors.set(paint, new T.Color(paint));
    const color = colors.get(paint),
      a = center - w / 2,
      c = center + w / 2;
    const corners = [];
    for (const d of [front, back])
      for (const [x, z] of [
        [a, low],
        [c, low],
        [c, high],
        [a, high],
      ])
        corners.push([X + u * d - v * x, z + slope * (d - back), -Y - v * d - u * x]);
    for (const face of [
      [0, 1, 2, 3],
      [5, 4, 7, 6],
      [1, 5, 6, 2],
      [4, 0, 3, 7],
      [3, 2, 6, 7],
      [4, 5, 1, 0],
    ]) {
      const i = pos.length / 3;
      for (const j of face) {
        pos.push(...corners[j]);
        rgb.push(color.r, color.g, color.b);
      }
      idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
  }
  const trim = row % 4 === 2 ? 0xede4d2 : 0xf3ecdb,
    wood = doors[row % doors.length],
    dark = 0x353833;
  const steps = depth > 3 ? 3 : depth > 2 ? 2 : 1;
  const base = depth < 1 ? 0.7 : 0.34 + 0.51 * steps;
  const head = Math.min(top - 0.31, base + 7.1),
    half = width / 2;
  // Recessed panels, divided lights, stained wood and a brass plate.
  box(0, width, -0.28, top, -0.07, 0.135, trim);
  box(0, 3.38, base, head, 0.13, 0.19, dark);
  box(0, 3.13, base + 0.04, head - 0.1, 0.18, 0.22, wood);
  for (const x of [-0.62, 0.62]) {
    box(x, 1.07, base + 0.36, base + 2.84, 0.21, 0.24, dark);
    box(x, 0.95, base + 0.44, base + 2.76, 0.235, 0.26, wood);
  }
  box(0, 2.44, base + 3.12, head - 0.54, 0.21, 0.245, dark);
  box(0, 2.26, base + 3.21, head - 0.63, 0.24, 0.267, 0x415765);
  for (const x of [-0.38, 0.38]) box(x, 0.055, base + 3.21, head - 0.63, 0.262, 0.284, trim);
  box(0, 2.26, head - 1.54, head - 1.48, 0.262, 0.284, trim);
  box(1.31, 0.14, base + 2.85, base + 3.32, 0.215, 0.31, 0xc79951);
  box(1.31, 0.21, base + 3, base + 3.2, 0.3, 0.445, 0xe2b86c);
  if (top - head > 0.96) {
    box(0, 3.34, head + 0.11, top - 0.36, 0.13, 0.18, 0x384952);
    for (const x of [-0.8, 0, 0.8]) box(x, 0.06, head + 0.11, top - 0.36, 0.173, 0.2, trim);
    if (top - head > 2.65)
      box(0, 3.34, (head + top) / 2 - 0.17, (head + top) / 2 - 0.11, 0.17, 0.205, trim);
  }
  for (const side of [-1, 1]) {
    const x = side * (half - 0.16);
    box(x, 0.29, base, top - 0.2, 0.13, 0.29, trim);
    box(x, 0.34, base, base + 0.47, 0.125, 0.33, trim);
    if (width > 5.15) {
      const center = (side * (half + 1.43)) / 2;
      box(center, half - 2.19, base + 3.06, head - 0.39, 0.13, 0.19, 0x384952);
      box(center, half - 2.19, head - 1.54, head - 1.48, 0.18, 0.205, trim);
      box(center, half - 2.19, base + 4.3, base + 4.36, 0.18, 0.205, trim);
    }
  }
  box(0, width + 0.16, top - 0.31, top - 0.24, 0.12, 0.36, dark);
  box(0, width + 0.28, top - 0.24, top, 0.08, 0.48, trim);
  for (let i = 0; i < steps; i++) {
    const t = depth - 0.95 * i,
      h = base - 0.51 * (steps - i - 1),
      start = i === steps - 1 ? -0.09 : t - 0.95;
    box(0, 2 * radius, -0.28, h - 0.095, start, t, 0x89847d);
    box(0, 2 * radius + 0.09, h - 0.095, h, start, t + 0.055, 0xbcb6ab);
  }
  if (steps === 3)
    for (const a of [-radius + 0.14, radius - 0.14]) {
      const edge = depth - 0.14,
        landing = edge - 1.9;
      for (let i = 0; i < 3; i++) {
        const h = base - 0.51 * i,
          d = landing + 0.95 * i;
        box(a, 0.095, h - 0.025, h + 2.88, d - 0.048, d + 0.048, dark);
      }
      box(a, 0.115, base + 2.86, base + 2.98, 0.1, landing, dark);
      box(a, 0.115, base + 2.86, base + 2.98, landing, edge + 0.065, dark, -0.51 / 0.95);
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const mesh = new T.Mesh(g, finish);
  mesh.name = "Illustrated entry";
  mesh.userData.rows = new Uint32Array(idx.length / 3).fill(row);
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}
