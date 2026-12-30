import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { fleet, passes, pose, timetable } from "./flight-paths.mjs";
import { airframe } from "./aircraft.mjs";
import { airTraffic, flyby, frameFlight, presetStart } from "./walk-air.mjs";
import { AIR_CEILING, flyDrone, launch, sticks } from "./drone.mjs";
import counts from "../walk/air-traffic.json" with { type: "json" };

test("Logan movement rates follow both local columns and the sample repeats over midnight", () => {
  assert.equal(counts.days, 31);
  assert.deepEqual(counts.hourly.reduce(([a,b],[c,d])=>[a+c,b+d],[0,0]), [12379,12323]);
  assert.equal(counts.hourly.length, 24);
  for (const [hour, pair] of counts.hourly.entries()) for (const [i, n] of pair.entries()) {
    const route = i ? "departure" : "arrival";
    const count = timetable.filter(e => e.route === route && Math.floor(e.at / 3600) === hour).length;
    assert.ok(Math.abs(count - n / 31 * (i ? .32 : .18)) < 1);
  }
  function nearby(t) {
    const out = [];
    passes(t, (e, age) => out.push([e.id, age]));
    return out;
  }
  for (const t of [-10, 0, 20, 8400, 86399]) assert.deepEqual(nearby(t), nearby(86400+t));
  for (const hour of [8,11,13,14,15,17,18.5]) assert.ok(nearby(presetStart(hour)).length);
});

test("passes remain aloft with bounded bank, speed and continuous position", () => {
  for (const event of timetable) {
    const { speed } = fleet[event.type];
    for (let t = -22000 / speed; t < 28000 / speed; t += 2) {
      const { at, yaw, pitch, roll } = pose(event, t), q = pose(event, t+.1);
      assert.ok([...at, yaw, pitch, roll].every(Number.isFinite));
      assert.ok(at[2] > 950 && Math.abs(pitch) < .2 && Math.abs(roll) < .45);
      const v = Math.hypot(...at.map((c,i) => c-q.at[i])) * 10;
      assert.ok(v > .96*speed && v < 1.08*speed);
    }
  }
});

test("every silhouette has valid geometry, bounded detail and working moving parts", () => {
  for (const type of Object.keys(fleet)) {
    const high = airframe(type, true), low = airframe(type, false);
    assert.ok(high.body.index.count / 3 < 6000);
    assert.ok(low.body.index.count < high.body.index.count);
    for (const g of [high.body, low.body, ...high.rotors.map(r=>r.geometry)]) {
      assert.ok(g.index.array.every(i => i < g.attributes.position.count));
      for (const attribute of Object.values(g.attributes)) assert.ok(attribute.array.every(Number.isFinite));
    }
    assert.equal(high.rotors.length, ({ helicopter:2, piston:1, turboprop:2 })[type] ?? 0);
    assert.ok(high.lights.length >= 3);
  }
});

test("spotter shows each model on a wide or narrow viewport, reuses slots and releases its scene", () => {
  for (const aspect of [.48,1.78]) {
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(61,aspect,.35,5000);
    const planes = airTraffic(scene, aspect < 1);
    for (let n=0; n<Object.keys(fleet).length; n++) {
      const shot = flyby(n);
      for (shot.age=-7; shot.age<=7; shot.age+=1) {
        frameFlight(cam, shot);
        planes.update(cam, 0, new T.Color(0x8899aa), 0, 0, shot);
        assert.ok(planes.active);
        assert.equal(planes.group.children.length,1);
        const mesh = planes.group.children[0].children[0];
        assert.ok(mesh.geometry.boundingSphere.radius > 10);
      }
    }
    planes.dispose();
    assert.equal(scene.children.length,0);
  }
});

test("high flight reaches the illustrated ceiling, descends and stays below bridge decks", () => {
  const flat = () => ({ land: 10 });
  function climb(d, up, survey) {
    const control = sticks(new Set([up ? "w" : "s", "Shift"]));
    for (let n=0; n<1200; n++) d = flyDrone(d, control, .05, survey, true);
    return d;
  }
  const start = launch(0,0,10,0);
  const high = climb(start,true,flat);
  assert.equal(AIR_CEILING,5200);
  assert.equal(high.z,10+AIR_CEILING);
  assert.ok(climb(high,false,flat).landed);
  assert.ok(climb(start,true,()=>({land:30,water:10})).z < 26);
});
