import test from "node:test";
import assert from "node:assert/strict";
import { alongPath, bearing, courtFoot, createWalls, look, rejoin, pressMovement } from "./roam.mjs";
import { placeFor, promenade } from "./places.mjs";

const close = (a, b) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 1e-6, a + " ≠ " + b));
const keys = (...k) => new Set(k);
const block = (ring, kind = "BLDG") => ({
  2: kind, 3: [[ring.map((v) => v * 10)]],
  box: [0, 1].map((k) => Math.min(...ring.filter((_, i) => i % 2 === k)))
    .concat([0, 1].map((k) => Math.max(...ring.filter((_, i) => i % 2 === k)))),
});
const square = [10, -20, 50, -20, 50, 20, 10, 20];

test("WASD follows the camera at any heading", () => {
  close(bearing(keys("w"), 0), [0, 1]);
  close(bearing(keys("w"), Math.PI / 2), [1, 0]);
  close(bearing(keys("w"), Math.PI), [0, -1]);
  close(bearing(keys("s"), Math.PI / 2), [-1, 0]);
  close(bearing(keys("d"), 0), [1, 0]);
  close(bearing(keys("a"), Math.PI), [1, 0]);
  close(bearing(keys("w", "d"), 0), [Math.SQRT1_2, Math.SQRT1_2]);
  close(bearing(keys("ArrowUp"), Math.PI / 2), [1, 0]);
  assert.equal(bearing(keys("w", "s"), 1), null);
  assert.equal(bearing(keys("ArrowLeft"), 1), null);
});

test("captured mouse travel turns with the hand and stops at the pitch limits", () => {
  const view = { yaw: 0, tilt: 0 };
  assert.ok(look(view, 100, 0).yaw > 0);
  assert.ok(look(view, 0, -100).tilt > 0);
  assert.equal(look(view, 0, -1e5).tilt, 1.32);
  assert.equal(look(view, 0, 1e5).tilt, -1.05);
});

test("walls stop a walker, let them slide and cannot be skipped at speed", () => {
  const walls = createWalls([block(square)]);
  close(walls.move(0, 0, 5, 0), [5, 0]);
  close(walls.move(0, 0, 100, 0), [8, 0]);
  const slid = walls.move(0, 0, 14, 10);
  close(slid, [8, 10]);
  const past = walls.move(8, 0, 1, 40);
  assert.ok(past[1] > 38);
  assert.ok(!walls.inside(...past));
});

test("walkers can leave a footprint, and overhead walkways never block", () => {
  close(createWalls([block(square)]).move(30, 0, -25, 0), [5, 0]);
  close(createWalls([block(square, "OVHD-WALKWAY")]).move(0, 0, 60, 0), [60, 0]);
});

test("a guided path runs whichever way the camera points", () => {
  const path = promenade(placeFor("hampshire")),
    { yaw } = path.sample(20);
  assert.equal(alongPath(path, 20, bearing(keys("w"), yaw)), 1);
  assert.equal(alongPath(path, 20, bearing(keys("w"), yaw + Math.PI)), -1);
  assert.equal(alongPath(path, 20, bearing(keys("s"), yaw)), -1);
});

test("returning to Walk never steps through a building to reach a clear street", () => {
  const walls = createWalls([block(square)]), rail = { x: 0, y: 0 };
  for (const step of [100, 1]) {
    let foot = [60, 0];
    for (let i = 0; i < 10; i++) {
      const result = rejoin(walls, foot, rail, step);
      assert.equal(result.feet, 0);
      assert.ok(result.foot[0] >= 52 - 1e-6);
      foot = result.foot;
    }
    assert.equal(rejoin(walls, foot, rail, step).blocked, true);
  }
  assert.deepEqual(rejoin(walls, [3, 4], rail, -28), { foot: null, feet: -23 });
});

test("A rear court can rejoin around a corner with either sign of step", () => {
  const rail = { x: 0, y: 0 }, via = { x: 60, y: 0 };
  const view = [60, 25, 72, 22, 0, 0, via];
  const walls = createWalls([block([10, 8, 48, 8, 48, 20, 10, 20])]);
  assert.deepEqual(courtFoot(view.slice(0, 6)), [60, 25]);
  for (const sign of [-1, 1]) {
    const first = rejoin(walls, courtFoot(view), rail, 10 * sign);
    assert.equal(first.foot.via, via);
    close(first.foot, [60, 15]);
    const corner = rejoin(walls, first.foot, rail, sign * 15);
    assert.deepEqual(corner, { foot: [60, 0], feet: 0 });
    close(rejoin(walls, courtFoot(view), rail, sign * 36).foot, [49, 0]);
    assert.deepEqual(rejoin(walls, courtFoot(view), rail, sign * 92), { foot: null, feet: 7 * sign });
    for (const obstruction of [[55, 9, 66, 9, 66, 15, 55, 15], square]) {
      const blocked = createWalls([block(obstruction)]);
      const partial = rejoin(blocked, courtFoot(view), rail, sign * 92);
      assert.ok(partial.foot);
      assert.equal(partial.foot.via, obstruction === square ? undefined : via);
      assert.equal(rejoin(blocked, partial.foot, rail, sign * 92).blocked, true);
    }
  }
});

test("forward and reverse stay consistent through Central Square's first bend", () => {
  const path = promenade(placeFor("central"));
  for (let d = 0; d <= path.length; d += 0.5) {
    const { yaw } = path.sample(d);
    assert.equal(alongPath(path, d, bearing(keys("w"), yaw)), 1);
    assert.equal(alongPath(path, d, bearing(keys("s"), yaw)), -1);
    assert.equal(alongPath(path, d, bearing(keys("w"), yaw + Math.PI)), -1);
  }
});

test("pausing discards held movement until a fresh key press", () => {
  const held = new Set();
  for (const key of ["w", "ArrowRight", "a", "ArrowDown"]) {
    assert.equal(pressMovement(held, key, false), true);
    assert.ok(held.has(key));
    held.clear();
    assert.equal(pressMovement(held, key, true), true);
    assert.equal(held.size, 0);
  }
  assert.equal(pressMovement(held, "b", false), false);
  assert.equal(held.size, 0);
});

test("a courtyard and an adjoining wing keep the same clearance across negative cells", () => {
  const site = block([-60, -20, -20, -20, -20, 20, -60, 20, -60, -20]);
  site[3][0].push([-500, -100, -300, -100, -300, 100, -500, 100]);
  const wing = block([-41, -5, -39, -5, -39, 5, -41, 5]);
  const walls = createWalls([site, wing], 10);
  assert.ok(walls.inside(-55, 0));
  assert.ok(!walls.inside(-48, 0));
  assert.ok(walls.inside(-40, 0));
  assert.ok(!walls.inside(-49, 0));
  assert.ok(walls.reach(-48, 0, 8, 0) < 1);
  close(walls.move(-48, 0, 8, 0), [-43, 0]);
  close(walls.move(-55, 0, 2, 0), [-53, 0]);
});
