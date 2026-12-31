import { test } from "node:test";
import assert from "node:assert/strict";
import { walkingLanding } from "./drone-landing.mjs";
import { launch, flyDrone, sticks, droneExit } from "./drone.mjs";

const map = {
  survey: () => ({ land: 7.5 }), ground: () => 7.5,
  blocked: () => false, wet: () => false,
};
const pos = { ...launch(-10, 7, 7.5, 1), x: 43.246, y: -108.71, z: 52, rise: null };

test("Land keeps the exact off-street position both while hovering and after flying down", () => {
  assert.deepEqual(walkingLanding(pos, map), [43.246, -108.71]);
  let d = pos;
  for (let i = 0; i < 400 && !d.landed; i++)
    d = flyDrone(d, sticks(new Set(["s"])), 1 / 60, map.survey);
  assert.equal(d.landed, true);
  assert.deepEqual(walkingLanding(d, map), [pos.x, pos.y]);
  const at = walkingLanding(d, map);
  assert.deepEqual(droneExit({craft:d,pose:{at},yaw:d.yaw,orbit:.25}), [at, 1.25]);
});

test("a bridge deck and visible landing can support the walker, open water below cannot", () => {
  const crossing = { ...map, survey: () => ({ land: 30, water: 1, waterline: .85 }), ground: () => 30 };
  assert.deepEqual(walkingLanding(pos, crossing), [pos.x, pos.y]);
  assert.equal(walkingLanding({ ...pos, z: 12 }, crossing), null);
  assert.deepEqual(walkingLanding(pos, { ...map, survey: () => ({land: 1.2, water: 1.2}), ground: () => 1.2 }), [pos.x, pos.y]);
  assert.equal(walkingLanding(pos, { ...map, wet: () => true }), null);
  assert.equal(walkingLanding(pos, { ...map, survey: () => ({ land: 1, waterline: .9 }) }), null);
});

test("reject buildings, missing surfaces, low clearances and damaged flight recovery", () => {
  assert.equal(walkingLanding(pos, {...map, blocked: () => true}), null);
  assert.equal(walkingLanding(pos, {...map, ground: () => NaN}), null);
  assert.equal(walkingLanding(pos, {...map, survey: () => ({land:7.5,top:30})}), null);
  assert.equal(walkingLanding(pos, {...map, survey: () => ({land:7.5,top:80})}), null);
  assert.equal(walkingLanding({...pos,z:9}, {...map,survey:()=>({land:16,water:7.5})}), null);
  for (const reason of ["failed", "crashed", "splash"])
    assert.equal(walkingLanding({...pos,[reason]:true},map), null);
  assert.deepEqual(droneExit({ craft: { ...pos, splash:true } }), [pos.home,pos.homeYaw]);
});
