// navigation.test.mjs: run with `node --test navigation.test.mjs` (Node 18+). MIT.
import test from "node:test";
import assert from "node:assert/strict";
import { createNavigator } from "./navigation.mjs";

// Build a path from FEET coordinates (converted to integer tenths, the real format).
const P = (name, ft, major, from, to) => [name, ft.map((v) => Math.round(v * 10)), major, from, to];
const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `${a} != ${b}`);

const paths = [
  P("Main St", [0, 0, 400, 0, 1000, 0], true, 1, 2), // 0  west -> B
  P("Main St", [2000, 0, 1500, 0, 1000, 0], true, 3, 2), // 1  stored reversed (east -> B)
  P("Elm St", [1000, -1000, 1000, 0], false, 4, 2), // 2  south -> B
  P("Elm St", [1000, 0, 1000, 0, 1000, 1000], false, 2, 5), // 3  B -> north, has a duplicate vertex
  P("Bridge Rd", [500, -500, 500, 500], true, 6, 7), // 4  crosses Main with no shared node
  P("Dead End Ct", [2000, 0, 2000, 300], false, 3, 8), // 5  only way on at node 3, then dead end
  P("Zero", [1000, 0, 1000, 0], false, 2, 2), // 6  degenerate at B
  P("Far Rd", [5000, 5000, 6000, 5000], false, 2, 9), // 7  wrong node id: must not join B
  P("Gap St", [1000.5, 0.5, 1500, 500], false, 10, 11), // 8  touches B geometrically, no shared node
  ["Broken", [1, 2, 3], false, 12, 13], // 9  malformed (odd length)
];
const nav = createNavigator(paths);

test("nearest projects onto the closest segment", () => {
  const p = nav.nearest(400, 3);
  assert.equal(p.i, 0);
  near(p.d, 400);
  near(p.dist, 3);
  const q = nav.nearest(500, 200);
  assert.equal(q.i, 4);
  near(q.d, 700);
  assert.equal(nav.nearest(1000, 0.0001).i === 6, false);
  assert.equal(nav.nearest(9e6, 9e6, { maxDist: 100 }), null);
  assert.equal(nav.nearest(1700, 0, { dx: -1, dy: 0 }).dir, 1); // path 1 runs westward
});

test("sample gives position, unit forward tangent and name", () => {
  const s = nav.sample({ i: 1, d: 1000, dir: -1 }); // at B, heading back toward path start (east)
  near(s.x, 1000);
  near(s.y, 0);
  near(s.dx, 1);
  near(s.dy, 0);
  assert.equal(s.name, "Main St");
  const t = nav.sample({ i: 3, d: 0, dir: 1 }); // duplicate vertex skipped
  near(t.dx, 0);
  near(t.dy, 1);
  const z = nav.sample({ i: 6, d: 0, dir: 1 });
  assert.equal(z.dx, 0);
  assert.equal(z.dy, 0);
  assert.throws(() => nav.sample({ i: 99, d: 0, dir: 1 }), RangeError);
});

test("advance continues on the same street across a reversed path", () => {
  const p = nav.advance({ i: 0, d: 900, dir: 1 }, 300);
  assert.deepEqual(p, { i: 1, d: 800, dir: -1 });
  near(nav.sample(p).x, 1200);
});

test("advance never snaps onto a bridge or a near-miss road", () => {
  assert.deepEqual(nav.advance({ i: 0, d: 400, dir: 1 }, 200), { i: 0, d: 600, dir: 1 });
  const b = nav.advance({ i: 4, d: 400, dir: 1 }, 200);
  assert.equal(b.i, 4);
  near(nav.sample(b).y, 100);
  assert.deepEqual(nav.advance({ i: 8, d: 10, dir: -1 }, 500), { i: 8, d: 0, dir: -1 });
  assert.deepEqual(nav.advance({ i: 7, d: 0, dir: -1 }, 100), { i: 7, d: 0, dir: -1 });
});

test("advance turns when it must, then clamps at a dead end", () => {
  const p = nav.advance({ i: 0, d: 0, dir: 1 }, 5000);
  assert.equal(p.i, 5);
  near(p.d, 300);
  assert.equal(p.dir, 1);
});

test("negative distance moves backward but keeps facing", () => {
  assert.deepEqual(nav.advance({ i: 0, d: 500, dir: 1 }, -100), { i: 0, d: 400, dir: 1 });
  assert.deepEqual(nav.advance({ i: 0, d: 500, dir: 1 }, -1000), { i: 0, d: 0, dir: 1 });
  const back = nav.advance({ i: 1, d: 800, dir: -1 }, -300); // reverse across B onto path 0
  assert.equal(back.i, 0);
  near(back.d, 900);
  assert.equal(back.dir, 1);
});

test("turns lists choices at the next intersection, right positive", () => {
  const t = nav.turns({ i: 0, d: 500, dir: 1 });
  assert.deepEqual(
    t.map((c) => [c.name, c.angle, c.pos.i, c.pos.dir]),
    [
      ["Elm St", -90, 3, 1],
      ["Main St", 0, 1, -1],
      ["Elm St", 90, 2, -1],
    ],
  );
  near(t[0].distance, 500);
  near(nav.turns({ i: 2, d: 1000, dir: -1 }).length, 0); // nothing south before node 4 dead end
  assert.deepEqual(nav.turns({ i: 0, d: 0, dir: 1 }, { maxAhead: 100 }), []);
  assert.deepEqual(nav.turns({ i: 6, d: 0, dir: 1 }), []);
});

test("same street beats a straighter different street; U-turns are refused", () => {
  const n2 = createNavigator([
    P("Oak St", [0, 0, 100, 0], false, 1, 2),
    P("Pine St", [100, 0, 200, 0], false, 2, 3),
    P("Oak St", [100, 0, 186.6, 50], false, 2, 4), // 30 degrees left
    P("Hook Ln", [100, 0, 0, 5], false, 2, 5), // about 177 degrees: a U-turn
  ]);
  assert.equal(n2.advance({ i: 0, d: 50, dir: 1 }, 100).i, 2);
  assert.ok(n2.turns({ i: 0, d: 50, dir: 1 }).every((c) => c.name !== "Hook Ln"));
  const n3 = createNavigator([
    P("A", [0, 0, 100, 0], false, 1, 2),
    P("Hook", [100, 0, 0, 3], false, 2, 3),
  ]);
  assert.deepEqual(n3.advance({ i: 0, d: 50, dir: 1 }, 500), { i: 0, d: 100, dir: 1 });
});

test("pass-through nodes are skipped when looking for turns", () => {
  const n4 = createNavigator([
    P("Long St", [0, 0, 100, 0], false, 1, 2),
    P("Long St", [100, 0, 200, 0], false, 2, 3),
    P("Long St", [200, 0, 300, 0], false, 3, 4),
    P("Side St", [200, 0, 200, -100], false, 3, 5),
  ]);
  const t = n4.turns({ i: 0, d: 0, dir: 1 });
  assert.deepEqual(
    t.map((c) => [c.name, c.angle]),
    [
      ["Long St", 0],
      ["Side St", 90],
    ],
  );
  near(t[0].distance, 200);
});

test("2600-path grid builds and queries fast", () => {
  const big = [];
  let id = 0;
  const node = (x, y) => x * 1000 + y;
  for (let y = 0; y < 26; y++)
    for (let x = 0; x < 50; x++)
      big.push(
        P(
          "E" + y,
          [x * 300, y * 300, x * 300 + 150, y * 300 + 7, (x + 1) * 300, y * 300],
          y % 5 === 0,
          node(x, y),
          node(x + 1, y),
        ),
      );
  for (let x = 0; x < 51; x++)
    for (let y = 0; y < 26; y++)
      if (big.length < 2600)
        big.push(
          P("N" + x, [x * 300, y * 300, x * 300, (y + 1) * 300], false, node(x, y), node(x, y + 1)),
        );
  assert.equal(big.length, 2600);
  let t0 = performance.now();
  const nb = createNavigator(big);
  const build = performance.now() - t0;
  t0 = performance.now();
  let pos = nb.nearest(1234, 2345);
  for (let k = 0; k < 20000; k++) {
    nb.nearest((k * 7919) % 15000, (k * 104729) % 7800);
    pos = nb.advance(pos, 37);
    nb.sample(pos);
  }
  for (let k = 0; k < 2000; k++) nb.turns(pos);
  const run = performance.now() - t0;
  console.log(
    `build ${build.toFixed(1)} ms, 20k nearest+advance+sample + 2k turns ${run.toFixed(1)} ms`,
  );
  assert.ok(build < 500 && run < 2000);
});
