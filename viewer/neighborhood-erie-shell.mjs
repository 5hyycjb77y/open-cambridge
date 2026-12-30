// Connect the pitched roofs and the two open courts on Erie. The inputs
// are convex roof pieces in plan order, in feet above the seated base.
// Where a smaller plane ends halfway down a longer one, split BOTH edges.
// That gives the sloping cheeks and the wall below them common vertices.
export function courtShell(shape, base, origin, end, patches) {
  const source = shape.vertices;
  const x = source[3 * origin],
    y = source[3 * origin + 1];
  const dx = source[3 * end] - x,
    dy = source[3 * end + 1] - y;
  const u = dx / Math.hypot(dx, dy),
    v = dy / Math.hypot(dx, dy);
  const index = [],
    vertices = [],
    columns = new Map(),
    sides = new Map();
  function column(s, t) {
    const key = s + "/" + t;
    if (!columns.has(key)) columns.set(key, { s, t, id: columns.size, knots: new Map() });
    return columns.get(key);
  }
  function level(p, height) {
    const h = Math.round(1e5 * height) / 1e5;
    if (!p.knots.has(h)) {
      const i = vertices.push(x + u * p.s - v * p.t, y + v * p.s + u * p.t, base + h) / 3 - 1;
      p.knots.set(h, i);
    }
    return p.knots.get(h);
  }

  const facets = patches.map(([path, height, bottom = 0]) => [
    path.map(([s, t]) => column(s, t)),
    height,
    bottom,
  ]);
  const endpoints = [...columns.values()];
  for (const [path, height, bottom] of facets) {
    const ring = [];
    for (const [k, a] of path.entries()) {
      const b = path[(k + 1) % path.length],
        ds = b.s - a.s,
        dt = b.t - a.t;
      const along = (p) => (p.s - a.s) * ds + (p.t - a.t) * dt;
      const interior = endpoints.filter(
        (p) =>
          Math.abs((p.s - a.s) * dt - (p.t - a.t) * ds) < 1e-6 &&
          along(p) > 1e-6 &&
          along(p) < ds * ds + dt * dt - 1e-6,
      );
      ring.push(a, ...interior.sort((p, q) => along(p) - along(q)));
    }
    const at = (p) => level(p, height(p.s, p.t));
    // A projecting rake can follow the pitch above it. Porches and
    // courts still use their own level soffits.
    const floor = (p) => level(p, typeof bottom === "function" ? bottom(p.s, p.t) : bottom);
    // A fan from an interior point keeps all intermediate edge vertices.
    const middle = column(
      path.reduce((n, p) => n + p.s, 0) / path.length,
      path.reduce((n, p) => n + p.t, 0) / path.length,
    );
    for (const [k, a] of ring.entries()) {
      const b = ring[(k + 1) % ring.length];
      index.push(at(middle), at(a), at(b), floor(middle), floor(b), floor(a));
      sides.set(a.id + "/" + b.id, { a, b, topA: at(a), topB: at(b), lowA: floor(a), lowB: floor(b) });
    }
  }

  // Join the two height profiles at a shared edge. On the Erie bay
  // house the perimeter roof also spans three open porches. Join the
  // wall below their ceiling separately from any step in the roof.
  const h = (i) => vertices[3 * i + 2];
  function between(p, low, high) {
    return [...p.knots.values()].filter((i) => h(i) > h(low) && h(i) <= h(high)).sort((i, j) => h(i) - h(j));
  }
  function curtain(a, b, left, right, topA, topB) {
    if (h(left) > h(topA) || h(right) > h(topB) || (left === topA && right === topB)) return;
    for (const next of between(a, left, topA)) {
      index.push(left, right, next);
      left = next;
    }
    for (const next of between(b, right, topB)) {
      index.push(left, right, next);
      right = next;
    }
  }
  for (const { a, b, topA, topB, lowA, lowB } of sides.values()) {
    const other = sides.get(b.id + "/" + a.id);
    if (other) curtain(a, b, lowA, lowB, other.lowB, other.lowA);
    curtain(a, b, other?.topB ?? lowA, other?.topA ?? lowB, topA, topB);
  }
  return { ...shape, vertices, index };
}
