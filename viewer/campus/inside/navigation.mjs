// Indoor coordinates are metres, with +x along the Infinite from 7 to 8.
// Levels are separate drawings. Only explicit links can change the sheet.
export const sheets = {
  lower: "Tunnels",
  main: "First floor",
  north2: "North 2",
  upper2: "Main 2 · North 3",
  upper3: "Main 3 · North 4",
  upper4: "Main 4 · North 5",
};
export const distance = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const direction = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
export const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
export const mural = new Set(["t68", "t68e", "t68x", "t17s"]);
export function project([x, z], [u, v], [a, b]) {
  const dx = a - u,
    dz = b - v;
  const t = clamp(((x - u) * dx + (z - v) * dz) / (dx * dx + dz * dz || 1), 0, 1);
  return [u + dx * t, v + dz * t];
}

export function graph(plan) {
  const { nodes, edges, levels } = plan;
  const pairs = Object.fromEntries(Object.keys(levels).map((k) => [k, []]));
  const near = new Map(Object.keys(nodes).map((k) => [k, []]));
  for (const [a, b, source] of edges) {
    const p = nodes[a],
      q = nodes[b],
      link = source === "link";
    if (!link) pairs[p[2]].push([a, b]);
    const cost = link ? 35 : distance(p, q);
    near.get(a).push({ id: b, link, cost });
    near.get(b).push({ id: a, link, cost });
  }
  function nearest(pos) {
    let best;
    for (const [a, b] of pairs[pos[2]]) {
      const p = project(pos, nodes[a], nodes[b]);
      const gap = distance(pos, p);
      if (!best || gap < best.gap) {
        const id = distance(pos, nodes[a]) < distance(pos, nodes[b]) ? a : b;
        best = { p, a, b, id, gap, building: nodes[id][3] || nodes[id === a ? b : a][3] };
      }
    }
    return best;
  }
  // Route from either end of the segment, even when the user is between stops.
  function route(pos, target) {
    const { p, a, b } = nearest(pos),
      dist = new Map(),
      prev = new Map(),
      todo = new Set();
    const start = [...p, pos[2]];
    for (const id of [a, b]) {
      dist.set(id, distance(start, nodes[id]));
      todo.add(id);
    }
    while (todo.size) {
      let u;
      for (const k of todo) if (!u || dist.get(k) < dist.get(u)) u = k;
      if (u === target) {
        const ids = [];
        for (let k = u; k; k = prev.get(k)) ids.unshift(k);
        const path = [start, ...ids.map((k) => nodes[k])];
        // A central handrail divides the front steps. Stay on the
        // walker's side until the portico, then rejoin the axis.
        if (pos[2] === "main" && pos[0] < -14 && Math.abs(pos[1]) < 10) {
          const side = pos[1] < 0 ? -1 : 1;
          path[0] = [pos[0], 0.85 * side, "main"];
          path.splice(1, 0, [-14, 0.85 * side, "main"]);
        }
        return path;
      }
      todo.delete(u);
      for (const { id, cost } of near.get(u)) {
        const d = dist.get(u) + cost;
        if (d < (dist.get(id) ?? Infinity)) {
          dist.set(id, d);
          prev.set(id, u);
          todo.add(id);
        }
      }
    }
    return null;
  }
  return { near, nearest, route, pairs };
}

// The same boundaries drive the rendered walls and collision. Never allow
// a single movement step to skip across a corner or a freestanding column.
export function barrierField(walls) {
  const cells = new Map();
  const cell = (x) => Math.floor(x / 8);
  for (const [x, z, u, v] of walls) {
    const edge = [
      [x, z],
      [u, v],
    ];
    for (let i = cell(Math.min(x, u) - 1); i <= cell(Math.max(x, u) + 1); i++)
      for (let j = cell(Math.min(z, v) - 1); j <= cell(Math.max(z, v) + 1); j++) {
        const k = i + "," + j;
        if (!cells.has(k)) cells.set(k, []);
        cells.get(k).push(edge);
      }
  }
  function move(pos, dx, dz, radius = 0.34) {
    const steps = Math.ceil(Math.hypot(dx, dz) / 0.15);
    let [x, z] = pos;
    for (let i = 0; i < steps; i++) {
      const next = [x + dx / steps, z + dz / steps];
      const edges = cells.get(cell(x) + "," + cell(z));
      if (edges)
        for (let pass = 0; pass < 2; pass++)
          for (const [a, b] of edges) {
            const q = project(next, a, b),
              d = distance(q, next);
            if (d >= radius) continue;
            if (!d) return [x, z, pos[2]];
            next[0] = q[0] + ((next[0] - q[0]) * radius) / d;
            next[1] = q[1] + ((next[1] - q[1]) * radius) / d;
          }
      [x, z] = next;
    }
    return [x, z, pos[2]];
  }
  return move;
}

export function lobbyWalls(plan, blockers) {
  const walls = [];
  function rect(x, z, w, d) {
    const a = x - w / 2,
      b = x + w / 2,
      c = z - d / 2,
      e = z + d / 2;
    walls.push([a, c, b, c], [b, c, b, e], [b, e, a, e], [a, e, a, c]);
  }
  for (const [k, room] of Object.entries(plan.rooms)) {
    const x = plan.nodes[k][0],
      z = plan.nodes[k][1] - room.corridorZ;
    const w = room.width / 2,
      d = room.length / 2,
      o = room.openings;
    for (const side of [-1, 1]) {
      const X = x + side * w,
        Z = z + side * d;
      const a = o[side < 0 ? "west" : "east"] / 2,
        b = o[side < 0 ? "north" : "south"] / 2;
      walls.push(
        [X, z - d, X, z + room.corridorZ - a],
        [X, z + room.corridorZ + a, X, z + d],
        [x - w, Z, x - b, Z],
        [x + b, Z, x + w, Z],
      );
    }
    for (const b of blockers[k]) rect(x + b.x, z + b.z, b.width, b.length);
  }
  walls.push([-27, -9.6, -27, 9.6], [-27, -9.6, -10, -9.6], [-27, 9.6, -10, 9.6]);
  return walls;
}
