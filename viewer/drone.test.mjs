import assert from "node:assert/strict";
import test from "node:test";
import { CEILING, column, droneCamera, droneExit, flyDrone, GEAR, launch, mph, sticks } from "./drone.mjs";
import { droneModel, heightAt } from "./drone-model.mjs";
import { Vector3 } from "three";

const flat = () => ({ land: 10 });
const idle = sticks(new Set());
const fly = (d, stick, seconds, survey = flat, dt = 1 / 60) => {
  for (let t = 0; t < seconds; t += dt) d = flyDrone(d, { ...idle, ...stick }, dt, survey);
  return d;
};
const hover = (survey = flat, yaw = 0) => fly(launch(0, 0, 10, yaw), {}, 5, survey);
const near = (a, b, by) => assert.ok(Math.abs(a - b) < by, `${a} is not near ${b}`);

test("the left stick climbs and turns, and the right stick flies", () => {
  assert.deepEqual(sticks(new Set(["w", "d"])), { climb: 1, turn: 1, ahead: 0, side: 0, sport: false });
  assert.deepEqual(sticks(new Set(["ArrowUp", "ArrowLeft", "Shift"])), { climb: 0, turn: 0, ahead: 1, side: -1, sport: true });
  // Up is negative on a touch pad and on a gamepad.
  const both = sticks(new Set(["w"]), { left: [0, -1], right: [0.5, 0] }, { axes: [0.05, -1, 0, -0.5] });
  assert.deepEqual([both.climb, both.turn, both.ahead, both.side], [1, 0, 0.5, 0.5]);
  assert.equal(sticks(new Set(["w", "s"])).climb, 0);
});

test("it takes off by itself, hovers, and holds its place when the sticks are released", () => {
  const d = hover();
  near(d.z, 23, 0.8);
  assert.deepEqual([d.x, d.y, d.landed], [0, 0, false]);
  const moving = fly(d, { ahead: 1 }, 3);
  assert.ok(moving.pitch > 0.2, "leans forward");
  near(mph(moving), 23, 1);
  const still = fly(moving, {}, 4);
  assert.equal(mph(still), 0);
  near(still.pitch, 0, 0.01);
  near(still.z, d.z, 0.2);
});

test("forward and sideways follow the nose, and sport mode is faster", () => {
  const east = fly(hover(flat, Math.PI / 2), { ahead: 1 }, 3);
  assert.ok(east.x > 60 && Math.abs(east.y) < 1);
  const right = fly(hover(), { side: 1 }, 3);
  assert.ok(right.x > 60 && Math.abs(right.y) < 1 && right.roll > 0.2);
  assert.ok(fly(hover(), { turn: 1 }, 1).yaw > 1);
  const diagonal = fly(hover(), { ahead: 1, side: 1 }, 4);
  near(mph(diagonal), 23, 1);
  near(mph(fly(hover(), { ahead: 1, sport: true }, 5)), 42, 1.5);
});

test("it stops at the height limit and lands softly", () => {
  const high = fly(hover(), { climb: 1, sport: true }, 25);
  near(high.z, 10 + CEILING, 0.01);
  assert.equal(high.capped, true);
  const down = fly(hover(), { climb: -1 }, 4);
  assert.deepEqual([down.landed, down.z, down.vz], [true, 10 + GEAR, 0]);
  assert.equal(fly(down, { ahead: 1 }, 1).y, 0, "it does not slide along the ground");
  assert.ok(fly(down, { climb: 1 }, 1).z > 15);
});

test("walls stop it at any frame rate, it slides along them, and it can land on the roof", () => {
  const house = (x, y) => ({ land: 10, top: y > 50 && y < 90 ? 45 : -Infinity });
  for (const dt of [1 / 120, 1 / 60, 0.093]) {
    const hit = fly(hover(house), { ahead: 1, sport: true }, 4, house, dt);
    assert.ok(hit.y > 45 && hit.y < 50, `${hit.y}`);
  }
  const slide = fly(hover(house), { ahead: 1, side: 1 }, 5, house);
  assert.ok(slide.y < 50 && slide.x > 80);
  const above = fly(hover(house), { climb: 1 }, 3, house);
  assert.ok(above.z > 50);
  let over = above;
  while (over.y < 60) over = flyDrone(over, { ...idle, ahead: 1 }, 1 / 60, house);
  over = fly(over, {}, 3, house);
  assert.ok(over.y > 55 && over.y < 90);
  assert.equal(fly(over, { climb: -1 }, 5, house).z, 45 + GEAR);
});

test("it can pass under a bridge but not up through the deck", () => {
  const river = (x, y) => (y > 40 && y < 80 ? { land: 30, water: 5 } : { land: 5, water: 5 });
  assert.deepEqual(column(river(0, 60), 15), { floor: 5, ceiling: 26, solid: false });
  assert.equal(column(river(0, 60), 40).floor, 30);
  const low = fly(launch(0, 0, 5, 0), {}, 5, river);
  let under = low;
  while (under.y < 48) under = flyDrone(under, { ...idle, ahead: 1 }, 1 / 60, river);
  under = fly(under, { climb: 1 }, 3, river);
  assert.ok(under.z < 26 && under.z > 20, `${under.z}`);
  const level = { ...low, z: 28, rise: null };
  assert.ok(fly(level, { ahead: 1 }, 4, river).y < 40, "the edge of the deck is solid");
});

test("a splash returns to the launch point and heading, even when descending by inertia", () => {
  const pond = () => ({ land: 5, water: 5, waterline: 0.5 });
  const craft = { ...launch(72, 93, 11, 1.25), x: 8, y: 9, z: 1.1, vz: -12, rise: null, yaw: -2 };
  const ride = { craft, yaw: -2, orbit: .25, pose: { at: [8, 9] } };
  assert.deepEqual(droneExit(ride), [[8, 9], -1.75]);
  for (const dt of [1 / 30, .1]) {
    const hit = flyDrone(craft, idle, dt, pond);
    assert.ok(hit.splash);
    assert.equal(hit.z, .5 + GEAR);
    assert.deepEqual(droneExit({ ...ride, craft: hit }), [[72, 93], 1.25]);
  }
  // Even a fast crossing of a narrow channel is tested before the far bank.
  const brook = x => x > 9 && x < 11 ? pond() : { land: 0 };
  const crossing = { ...craft, z: .8, vx: 60, vz: 0 };
  const hit = flyDrone(crossing, { ...idle, sport: true, side: 1 }, .1, brook);
  assert.ok(hit.splash && hit.x > 9 && hit.x < 11);
});

test("the waterline sits below bridge decks and roofs, with no contact while hovering", () => {
  const bridge = () => ({ land: 25, water: 5, waterline: .5 });
  const start = { ...launch(0, 0, 10, 0), rise: null };
  const sink = { ...idle, climb: -1 };
  for (const dt of [1 / 120, .05, .095]) {
    const above = fly({ ...start, z: 34 }, sink, 3, bridge, dt);
    assert.equal(above.z, 25 + GEAR);
    assert.ok(above.landed && !above.splash);
    const roof = fly({ ...start, z: 60 }, sink, 3, () => ({ ...bridge(), top: 39 }), dt);
    assert.ok(roof.landed && !roof.splash);
    assert.equal(roof.z, 39 + GEAR);
    const under = fly({ ...start, z: .5 + GEAR + .04 }, idle, 1, bridge, dt);
    assert.ok(!under.splash);
    const down = flyDrone({ ...under, vz: -8 }, sink, dt, bridge);
    assert.ok(down.splash);
  }
});

test("the water mirror sees the posed aircraft from either camera and restores visibility", () => {
  const model = droneModel(), d = { ...launch(2, 3, 10, 1), z: 14, pitch: .4, roll: .3, spin: 3 };
  const [craft, shade] = model.group.children;
  for (const seat of [true, false]) {
    model.pose(d, { floor: 10, normal: new Vector3(0, 1, 0), seat, night: 0, overWater: true });
    assert.equal(craft.visible, !seat);
    assert.equal(shade.visible, false);
    model.reflect(() => {
      assert.ok(craft.visible && !shade.visible);
      assert.deepEqual(craft.position.toArray(), [2, 14, -3]);
      assert.equal(craft.rotation.x, -.4);
      assert.equal(craft.children[1].rotation.y, 3);
    });
    assert.equal(craft.visible, !seat);
  }
  model.pose(d, { floor: 10, normal: new Vector3(0, 1, 0), seat: true, night: 0 });
  assert.throws(() => model.reflect(() => { throw Error("interrupted"); }), /interrupted/);
  assert.ok(!craft.visible && shade.visible);
  model.dispose();
});

test("the view stays level, and comes closer in front of a wall", () => {
  const d = { ...launch(0, 0, 10, 0), z: 60, pitch: 0.4 };
  const open = droneCamera(d, { yaw: 0, orbit: 0, elevation: 0, zoom: 1 });
  assert.ok(open.eye[1] < -7 && open.eye[2] > d.z);
  const tight = droneCamera(d, { yaw: 0, orbit: 0, elevation: 0, zoom: 1 }, (x, y) => y < -5);
  assert.ok(tight.eye[1] >= -5);
  const seat = droneCamera(d, { yaw: 0, orbit: 0, elevation: 2, zoom: 1, seat: true });
  assert.ok(seat.target[2] - seat.eye[2] < -0.99, "the camera can look straight down");
});

test("the model builds, and heights survive two bytes", () => {
  const model = droneModel(), d = { ...launch(5, 7, 10, 1), z: 40 };
  model.pose(d, { floor: 10, normal: new Vector3(0, 1, 0), seat: false, night: 0 });
  assert.equal(model.group.children[0].children.length, 13);
  model.group.traverse((o) => o.geometry && assert.ok(o.geometry.attributes.position.array.every(Number.isFinite)));
  model.dispose();
  const v = Math.round(((63.5 + 100) / 1000) * 65535);
  near(heightAt([v >> 8, v & 255, 0, 255], 0), 63.5, 0.02);
  assert.equal(heightAt([0, 0, 0, 0], 0), -Infinity);
});
