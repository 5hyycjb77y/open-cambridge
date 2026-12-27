import test from "node:test";
import assert from "node:assert/strict";
import { buildingSectors } from "./memorial-buildings.mjs";
import { layers } from "./memorial-buildings-finish.mjs";
import { boiler, isPowerStation, stacks, tank, topEdges, units } from "./memorial-power-station.mjs";
import route from "../walk/memorial-route.json" with { type: "json" };
import records from "../walk/memorial-buildings.json" with { type: "json" };

const record = (row) => records.find((r) => r[0] === row);
const draw = (r) => [...buildingSectors(route, [r]).values()][0];

function top(block, x, y, reach) {
  let high = -Infinity;
  for (let i = 0; i < block.xyz.length; i += 3)
    if (Math.hypot(block.xyz[i] - x, -block.xyz[i + 2] - y) < reach) high = Math.max(high, block.xyz[i + 1]);
  return high;
}

test("Four stacks rise from the matching wings at the scanned heights", () => {
  assert.equal(stacks[14129].length, 3);
  assert.equal(stacks[14132].length, 1);
  for (const row of [14129, 14132]) {
    const block = draw(record(row));
    assert.ok(block.xyz.every(Number.isFinite));
    for (const s of stacks[row]) assert.ok(Math.abs(top(block, s.x, s.y, 10.5) - s.top) < 0.01);
  }
});

test("The stack tops agree with the City footprint peaks within four feet", () => {
  const peak = { 14129: 175.5, 14132: 248.6 };
  for (const row of [14129, 14132])
    assert.ok(Math.abs(Math.max(...stacks[row].map((s) => s.top)) - peak[row]) < 4);
});

test("The power station needs both its row and building ID", () => {
  for (const row of [14129, 14132]) {
    const r = record(row);
    assert.ok(isPowerStation(row, r[7]));
    assert.equal(r[2], "first");
    const other = [...r];
    other[7] = "elsewhere";
    assert.ok(Math.max(...draw(other).xyz.filter((_, i) => i % 3 === 1)) < 145);
  }
  assert.ok(!isPowerStation(14192, record(14192)[7]));
});

test("The stair housing on the middle roof has no brick", () => {
  const block = draw(record(14129));
  let metal = 0;
  for (let i = 0; i < block.layer.length; i++) {
    const [x, z, s] = block.xyz.slice(3 * i, 3 * i + 3);
    if (x < 8821 || x > 8838 || -s < -5421 || -s > -5396 || z < 107) continue;
    assert.notEqual(block.layer[i], layers.first);
    if (block.layer[i] === layers.paint) metal++;
  }
  assert.ok(metal > 200);
});

test("The three ridged units beside the brick stacks have no brick", () => {
  const block = draw(record(14129));
  for (const [se, ne, , nw] of units) {
    const mid = [(se[0] + ne[0]) / 2, (se[1] + ne[1]) / 2];
    let metal = 0;
    for (let i = 0; i < block.layer.length; i++) {
      const [x, z, s] = block.xyz.slice(3 * i, 3 * i + 3);
      if (z < 43 || z > 63) continue;
      // Northern half only. The brick main block closes the southern end.
      if (-s < mid[1] || -s > nw[1] + 0.5 || x < nw[0] - 4 || x > ne[0] + 0.5) continue;
      if (block.layer[i] === layers.first) assert.ok(z < 43.5);
      if (block.layer[i] === layers.paint) metal++;
    }
    assert.ok(metal > 100);
  }
});

test("The round tank is painted, with no brick and no red cap", () => {
  const block = draw(record(14129));
  let painted = 0;
  for (let i = 0; i < block.layer.length; i++) {
    const [x, z, s] = block.xyz.slice(3 * i, 3 * i + 3);
    if (Math.hypot(x - tank.x, -s - tank.y) > 7.2 || z < 45) continue;
    assert.notEqual(block.layer[i], layers.first);
    if (block.layer[i] !== layers.paint) continue;
    const [r, , b] = block.color.slice(3 * i, 3 * i + 3);
    assert.ok(b > 0.8 * r);
    painted++;
  }
  assert.ok(painted > 100);
});

test("On the canal side only the lower row of windows runs past the roof step", () => {
  const block = draw(record(14129));
  const rows = { front: new Set(), rear: new Set() };
  for (let i = 0; i < block.layer.length; i++) {
    const [x, z, s] = block.xyz.slice(3 * i, 3 * i + 3);
    // Just outside the canal wall, which falls 0.095 feet north per foot east.
    const out = s - (5503.67 + 0.09497 * (x - 8738.31));
    if (block.layer[i] !== layers.paint || out < 0.15 || out > 0.25) continue;
    if (z > 31 && z < 56) rows[x < 8805 ? "rear" : "front"].add(Math.round(z));
  }
  assert.ok(rows.front.has(39) && rows.front.has(55));
  assert.ok(rows.rear.has(39));
  assert.ok(Math.max(...rows.rear) < 45);
  // The frames of fifteen lower windows of one width, evenly spaced across the step.
  const edges = new Set();
  for (let i = 0; i < block.layer.length; i++) {
    const [x, z, s] = block.xyz.slice(3 * i, 3 * i + 3);
    const out = s - (5503.67 + 0.09497 * (x - 8738.31));
    if (block.layer[i] === layers.paint && Math.abs(z - 39.3) < 0.01 && out > 0.1 && out < 0.15)
      edges.add(Math.round(x * 10) / 10);
  }
  const sorted = [...edges].sort((a, b) => a - b).filter((x, i, all) => !i || x - all[i - 1] > 0.3);
  assert.equal(sorted.length, 30);
  for (let i = 2; i < 30; i++) assert.ok(Math.abs(sorted[i] - sorted[i - 2] - 13.56) < 0.3);
});

test("The openings around the canal wing sit on their own walls", () => {
  const block = draw(record(14129));
  const lit = (a, b, low, high) => {
    const span = Math.hypot(b[0] - a[0], b[1] - a[1]),
      dx = (b[0] - a[0]) / span,
      dy = (b[1] - a[1]) / span;
    const found = new Set();
    for (let i = 0; i < block.layer.length; i++) {
      const [x, z, s] = block.xyz.slice(3 * i, 3 * i + 3);
      const u = (x - a[0]) * dx + (-s - a[1]) * dy,
        d = (x - a[0]) * dy - (-s - a[1]) * dx;
      if (block.layer[i] === layers.paint && Math.abs(d - 0.12) < 0.005 && u > 0 && u < span && z > low && z < high)
        found.add(u.toFixed(1));
    }
    return found.size;
  };
  // Two frame edges for each opening.
  assert.equal(lit([8741.27, -5472.53], [8950.06, -5492.36], 59, 63.5) >= 12, true);
  assert.equal(lit([8806.12, -5510.11], [8947.1, -5523.5], 20, 21) >= 8, true);
  assert.equal(lit([8950.06, -5492.36], [8974.85, -5494.72], 2, 34) >= 8, true);
  assert.equal(lit([8974.85, -5494.72], [8992.32, -5310.81], 0, 6) >= 10, true);
});

test("The red unit on the boiler roof stays on the roof and clear of the stack", () => {
  const block = draw(record(14132)),
    [stack] = stacks[14132];
  assert.ok(boiler.to[0] < stack.x - stack.radius[0] - 5);
  // Test the footprint against the actual horizontal roof triangles in
  // the retained City shell. Coordinates in the cache are tenths of feet.
  const [, , , , , xyz, indices] = record(14132);
  const dx = boiler.to[0] - boiler.from[0], dy = boiler.to[1] - boiler.from[1];
  const scale = boiler.depth / Math.hypot(dx, dy);
  const roof = [];
  for (let i = 0; i < indices.length; i += 3) {
    const face = indices.slice(i, i + 3).map(k => xyz.slice(3*k, 3*k+3).map(v => v / 10));
    if (face.every(p => Math.abs(p[2] - boiler.low) < 0.001)) roof.push(face);
  }
  for (const t of [0, 0.5, 1]) for (const s of [0, 0.5, 1]) {
    const x = boiler.from[0] + t*dx - s*dy*scale;
    const y = boiler.from[1] + t*dy + s*dx*scale;
    assert.ok(roof.some(face => {
      const sides = face.map(([a,b], k) => {
        const [c,d] = face[(k+1)%3];
        return (c-a)*(y-b) - (d-b)*(x-a);
      });
      return sides.every(v => v >= 0) || sides.every(v => v <= 0);
    }), "Unsupported roof unit at " + [x,y]);
  }
  let high = 0;
  for (let i = 0; i < block.layer.length; i++) {
    const [x, z, s] = block.xyz.slice(3 * i, 3 * i + 3);
    if (block.layer[i] === layers.paint && x > 8685 && x < 8714 && -s < -5368 && -s > -5387 && z < 130)
      high = Math.max(high, z);
  }
  assert.ok(Math.abs(high - boiler.top) < 0.3);
});

test("The illustration adds detail without mutating the two City shells", () => {
  for (const row of [14129, 14132]) {
    const r = record(row), original = structuredClone(r), block = draw(r);
    assert.deepEqual(r, original);
    assert.ok(block.layer.includes(layers.first));
    assert.ok(block.index.length > r[6].length);
  }
});

test("Parapet caps step down with the wall instead of crossing open air", () => {
  // Ten feet tall for the first half, six feet for the second.
  const quad = (u, v, h) => [
    [u, 0, 0],
    [v, 0, 0],
    [v, 0, h],
    [u, 0, 0],
    [v, 0, h],
    [u, 0, h],
  ];
  const w = { x: 0, y: 0, dx: 1, dy: 0, points: [...quad(0, 20, 10), ...quad(20, 40, 6)] };
  assert.deepEqual(topEdges(w), [
    [0, 20, 10],
    [20, 40, 6],
  ]);
  w.points = [...quad(0, 40, 6), [0, 0, 6], [20, 0, 6], [20, 0, 10], [0, 0, 6], [20, 0, 10], [0, 0, 10]];
  assert.deepEqual(topEdges(w), [
    [20, 40, 6],
    [0, 20, 10],
  ]);
});
