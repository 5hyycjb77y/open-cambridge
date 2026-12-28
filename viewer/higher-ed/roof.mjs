// Map a world point (east, north, relative height) to the pen's local axes.
// Only used on the principal face, where Walk passes the original roof triangles.
export function local(f, east, north, height) {
  const dx = east - f.X, dy = north - f.Y;
  return [dx * f.u + dy * f.v, height - f.base, dx * f.v - dy * f.u];
}

// Follow the fall line on each slope. Adjacent triangles on the same plane
// share a seam pitch and phase. The City roof underneath is untouched.
export function standingSeams(f, p, spacing, color, low = 0) {
  if (f.dist > (f.mobile ? 185 : 335)) return;
  for (const triangle of f.roof ?? []) {
    const pts = triangle.map(pt => local(f, ...pt));
    const [[x, y, z], [a, b, c], [d, e, g]] = pts;
    if (Math.max(y, b, e) < low) continue;
    const dx = (b - y) * (g - z) - (e - y) * (c - z),
      dz = (e - y) * (a - x) - (b - y) * (d - x),
      area = (g - z) * (a - x) - (c - z) * (d - x),
      len = Math.hypot(dx, dz);
    if (Math.abs(area) < 3 || len < Math.abs(area) * 0.08 || len > Math.abs(area) * 2.5) continue;
    const u = dz / len, v = -dx / len;
    const cuts = pts.map(([a, , b]) => a * u + b * v);
    for (let q = Math.ceil(Math.min(...cuts) / spacing) * spacing; q < Math.max(...cuts); q += spacing) {
      const ends = [];
      for (let i = 0; i < 3; i++) {
        const j = (i + 1) % 3;
        if ((q < cuts[i]) === (q < cuts[j])) continue;
        const t = (q - cuts[i]) / (cuts[j] - cuts[i]);
        ends.push(pts[i].map((a, k) => a + t * (pts[j][k] - a)));
      }
      if (ends.length !== 2 || Math.hypot(ends[0][0] - ends[1][0], ends[0][2] - ends[1][2]) < 0.4) continue;
      const edge = (i, w) => [ends[i][0] + w * u, ends[i][1] + 0.13, ends[i][2] + w * v];
      p.form([edge(0, -0.065), edge(0, 0.065), edge(1, 0.065), edge(1, -0.065)], 0, color, "plan");
    }
  }
}

// Narrow courses on pitched roofs. Intersect each triangle with horizontal
// planes in the building's height datum so adjoining strips meet at hips.
// The gap between courses is vertical, not distance along the pitch.
export function courses(p, triangle, gap, width, color, lift = 0.11) {
  const heights = triangle.map(t => t[1]);
  const low = Math.min(...heights), high = Math.max(...heights);
  if (high - low < 0.42) return;
  const span = y => {
    const result = [];
    for (let i = 0; i < 3; i++) {
      const a = triangle[i], b = triangle[(i + 1) % 3];
      if ((a[1] <= y) === (b[1] <= y)) continue;
      const t = (y - a[1]) / (b[1] - a[1]);
      result.push([a[0] + (b[0] - a[0]) * t, y + lift, a[2] + (b[2] - a[2]) * t]);
    }
    return result;
  };
  for (let y = Math.ceil(low / gap) * gap; y + width < high; y += gap) {
    const [a, b] = span(y), [c, d] = span(y + width);
    if (!a || !b || !c || !d) continue;
    const dot = (a[0] - b[0]) * (c[0] - d[0]) + (a[2] - b[2]) * (c[2] - d[2]);
    p.form(dot >= 0 ? [a, b, d, c] : [a, b, c, d], 0, color, "plan");
  }
}


// Draw the pitches of a slate roof on the original triangles. A true
// crease shared by two planes gets a two-sided cap. Coplanar diagonals
// of the triangulation and unsupported edges are left alone.
export function slateRoof(f, p, run, joint, trim, low = 0) {
  if (!f.roof || f.dist > (f.mobile ? 240 : 405)) return;
  const drawCourses = run > 0 && f.dist < (f.mobile ? 115 : 255);
  const edges = new Map();
  const key = a => a.map(x => Math.round(x * 100)).join("/");
  for (const t of f.roof) {
    const triangle = t.map(v => local(f, ...v));
    if (triangle.every(a => a[1] < low)) continue;
    if (drawCourses) courses(p, triangle, run, run * 0.116, joint);
    for (let i = 0; i < 3; i++) {
      let a = triangle[i], b = triangle[(i + 1) % 3];
      const c = triangle[(i + 2) % 3];
      if (key(b) < key(a)) [a, b] = [b, a];
      const k = key(a) + ":" + key(b);
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dz);
      if (len < 0.38) continue;
      const u = dx / len, v = dz / len, ax = c[0] - a[0], az = c[2] - a[2];
      const depth = u * az - v * ax;
      if (Math.abs(depth) < 0.11) continue;
      const slope = (c[1] - a[1] - dy * (u * ax + v * az) / len) / depth;
      if (Math.abs(slope) > 3.8) continue;
      const other = edges.get(k);
      if (!other) {
        edges.set(k, { slope, depth });
        continue;
      }
      if (depth * other.depth >= 0 || Math.abs(slope - other.slope) < 0.23) continue;
      const valley = Math.sign(depth) * (slope - other.slope) > 0;
      for (const side of [other, { slope, depth }]) {
        const d = Math.sign(side.depth) * Math.min(0.28, Math.abs(side.depth) * 0.45);
        const point = (end, w) => [end[0] - v * w, end[1] + 0.17 + w * side.slope, end[2] + u * w];
        p.form([point(a, 0), point(b, 0), point(b, d), point(a, d)], 0, valley ? joint : trim, "plan");
      }
    }
  }
}

// Lower pitch on the pair of Bunting mansards. Carry the slate courses
// round the hips, with two bands of scallops in the close view.
export function slateSkirt(f, p, w, low, high, body, joint) {
  const line = (i, y, d = 0) => {
    const z = 0.93 - (y - low) * (1.82 / (high - low));
    return [i ? w + z : -z, y, z + d];
  };
  p.form([line(0, low), line(1, low), line(1, high), line(0, high)], 0, body);
  if (f.dist < (f.mobile ? 124 : 227)) for (let i = 1; (i + 1) * 0.551 < high - low; i++) {
    const y = low + i * 0.551, a = line(0, y, 0.054), b = line(1, y, 0.054);
    const path = [a];
    if (!f.mobile && f.fine && [4, 5, 9, 10].includes(i)) {
      const n = Math.round(w / 1.03), pitch = (b[0] - a[0]) / n;
      for (let j = 0; j < n; j++) {
        const x = a[0] + j * pitch;
        path.push([x + pitch * 0.28, y - 0.17, a[2] + 0.04],
          [x + pitch * 0.721, y - 0.17, a[2] + 0.04], [x + pitch, y, a[2]]);
      }
    } else path.push(b);
    p.form([...path, ...path.map(([x, h, z]) => [x, h + 0.064, z - 0.015]).reverse()], 0, joint);
  }
}
