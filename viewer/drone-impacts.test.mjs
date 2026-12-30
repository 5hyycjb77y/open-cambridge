import test from "node:test";
import assert from "node:assert/strict";
import { AIR_CEILING, flyDrone, GEAR, launch, sticks } from "./drone.mjs";
import { crashLanding, strikeBridge } from "./drone-impacts.mjs";

const idle = sticks(new Set());
const flat = () => ({land: 5});
const wall = (_, y) => ({land: 5, top: y > 120 && y < 128 ? 230 : -Infinity});
const airborne = () => ({...launch(13, 42, 5, 1.2), y: 0, z: 105, rise: null, yaw: 0});
function fly(d, input, survey, dt, seconds) {
  for (let t=0; t<seconds && !d.crashed; t+=dt)
    d = flyDrone(d, {...idle, ...input}, dt, survey, true);
  return d;
}

test("a hard wall strike stops the motors and an uncontrolled fall ends at the launch point", () => {
  for (const dt of [1/120, 1/60, .05, .1]) {
    const hit = fly(airborne(), {ahead: 1, sport: true}, wall, dt, 3.1);
    assert.ok(hit.failed && !hit.crashed && hit.damage === 100);
    assert.ok(hit.y < 120 && hit.vy < 0 && hit.z > 95);
    const fall = fly(hit, {turn: 1, climb: 1, ahead: 1, sport: true}, wall, dt, 1);
    assert.deepEqual(fall, fly(hit, {}, wall, dt, 1));
    assert.ok(fall.z < 90 && fall.z > 70 && fall.vz < -31);
    assert.equal(fall.spin, hit.spin);
    assert.ok(fall.roll > hit.roll + 3);
    const crash = fly(fall, {}, wall, dt, 3);
    assert.ok(crash.crashed && !crash.landed);
    assert.equal(crash.z, 5 + GEAR);
    assert.deepEqual(crashLanding(crash), {pose: {at: [13,42]}, yaw: 1.2, orbit: 0});
    assert.equal(fly(airborne(), {}, flat, dt, .1).damage, 0);
  }
});

test("a glancing scrape preserves lateral motion, while repeated hits accumulate", () => {
  const contact = (vy, damage=0) => flyDrone({...airborne(), y: 117.9, vx: 20, vy, damage}, idle, 1/30, wall);
  const scrape = contact(8);
  assert.ok(scrape.bumped && scrape.vx > 19 && scrape.damage === 0);
  const light = contact(16), hard = contact(34);
  assert.ok(light.damage > 0 && hard.damage > light.damage && hard.damage < 50);
  assert.ok(hard.vy < 0 && hard.vx > 19);
  assert.ok(contact(34, 75).failed);
  const ridge = (_,y) => ({land: y > 120 ? 160 : 5});
  const rock = flyDrone({...airborne(), y: 117.9, vy: 34}, idle, 1/30, ridge);
  assert.ok(rock.bumped && rock.damage > 0 && rock.y < 120);
});

test("normal descent is safe, hard touchdowns damage the gear on terrain, decks and roofs", () => {
  for (const survey of [flat, () => ({land: 25, water: 5}), () => ({land: 5, top: 44})]) {
    const start = airborne(), down = {climb: -1};
    const landed = fly(start, down, survey, .05, 10);
    assert.ok(landed.landed && !landed.failed && !landed.damage);
    const hard = fly(start, {...down, sport: true}, survey, .05, 10);
    assert.ok(hard.landed && hard.damage > 30 && hard.damage < 50);
    const second = fly({...start, damage: hard.damage}, {...down, sport: true}, survey, .05, 10);
    assert.ok(second.damage > hard.damage && !second.failed);
    const third = fly({...start, damage: second.damage}, {...down, sport: true}, survey, .05, 10);
    assert.ok(third.failed && third.crashed);
    assert.equal(third.z, landed.z);
    const freefall = flyDrone({...start, z: landed.z + .45, vz: -60}, idle, .05, survey);
    assert.ok(freefall.failed && freefall.crashed, "downward momentum still counts after releasing the stick");
  }
});

test("the underside of a bridge is solid while the simulated ceiling is harmless", () => {
  const up = {...idle, climb: 1, sport: true};
  const bridge = () => ({land: 50, water: 5});
  const under = flyDrone({...airborne(), z: 45.3, vz: 26}, up, .05, bridge);
  assert.ok(under.bumped && under.damage > 0 && under.vz < 0 && under.z < 46);
  const capped = flyDrone({...airborne(), z: AIR_CEILING + 4.9, vz: 26}, up, .05, flat, true);
  assert.ok(capped.capped && !capped.damage && capped.vz === 0);
});

test("bridge stonework deflects a drone and intercepts a failed fall", () => {
  const before = airborne();
  const next = {...before, x: 14, y: 2, vx: 12, vy: 34, damage: 75};
  strikeBridge(before, next, [0,-1,0]);
  assert.ok(next.failed && !next.crashed && next.vy < 0);
  assert.deepEqual([next.x,next.y,next.vx], [14,0,12]);
  const falling = {...next, z: next.z - 1, vz: -25};
  strikeBridge(next, falling, [0,0,1]);
  assert.ok(falling.crashed && falling.vz === 0);
});
