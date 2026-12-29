import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { BODY, driveShare, lead, pose, RIG, shove, SITTING, surge } from "./rowing-stroke.mjs";
import { BLADES, BOATS, crewFleet, FRAMES, hullGeometry, rowerGeometry, seats } from "./rowing-crews.mjs";
import { riverCrews } from "./walk-crews.mjs";
import { CLUBS, DOCKS, SHOVE, shoveOff, station, TYPES } from "../river/crews.mjs";

const drive = driveShare(20), kinds = ["scull", "port", "starboard"], gap = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
const depth = (q, kind) => { const rig = kind === "scull" ? RIG.scull : RIG.sweep; return rig.pin[1] - Math.sin(q.tip) * (rig.outboard - 0.4); };

test("limbs keep their length and hands stay on the oars", () => {
  for (const kind of kinds) for (let f = 0; f < 200; f++) {
    const q = pose(kind, f / 200, drive);
    for (const s of ["left", "right"]) {
      const l = q.legs[s], a = q.arms[s];
      for (const [p, r, n] of [[l.hip, l.knee, BODY.thigh], [l.knee, l.ankle, BODY.shank], [a.shoulder, a.elbow, BODY.upper], [a.elbow, a.hand, BODY.fore]]) assert.ok(Math.abs(gap(p, r) - n) < 0.06, `${kind} ${f} ${gap(p, r)} ${n}`);
    }
  }
});

test("the blade is buried on the drive and clear on the way forward", () => {
  for (const kind of kinds) {
    for (let u = 0.12; u < 0.9; u += 0.05) assert.ok(depth(pose(kind, u * drive, drive), kind) < 0, `${kind} drive ${u}`);
    for (let u = 0.12; u < 0.9; u += 0.05) assert.ok(depth(pose(kind, drive + u * (1 - drive), drive), kind) > 0.2, `${kind} recovery ${u}`);
  }
});

test("legs push before the back opens and the arms draw", () => {
  const at = (u) => pose("scull", u * drive, drive), share = (get, u) => (get(at(u)) - get(at(0))) / (get(at(1)) - get(at(0)));
  const legs = share((q) => q.hip[2], 0.45), back = share((q) => q.lean, 0.45), arm = (q) => gap(q.arms.left.shoulder, q.arms.left.hand);
  assert.ok(legs > back && legs > 0.5, `${legs} ${back}`);
  assert.ok(arm(at(0.45)) > (BODY.upper + BODY.fore) * 0.93 && arm(at(1)) < 1.6);
});

test("the stroke has no jumps, even from the last frame to the first", () => {
  for (const kind of kinds) for (let f = 0; f < FRAMES; f++) {
    const a = pose(kind, f / FRAMES, drive), b = pose(kind, (f + 1) / FRAMES, drive);
    for (const s of ["left", "right"]) assert.ok(gap(a.arms[s].hand, b.arms[s].hand) < 0.42 && gap(a.legs[s].knee, b.legs[s].knee) < 0.5, `${kind} ${f}`);
  }
  let total = 0;
  for (let i = 0; i < 1000; i++) total += surge(i / 1000, drive) / 1000;
  assert.ok(Math.abs(total) < 0.01 && Math.abs(lead(0, drive) - lead(1, drive)) < 1e-9);
});

test("each class has its own length, seats and rowers, and stays light to draw", () => {
  assert.deepEqual(Object.keys(BOATS), Object.keys(TYPES));
  for (const [type, b] of Object.entries(BOATS)) {
    assert.equal(b.length, TYPES[type].length);
    const list = seats(type);
    assert.equal(list.length, b.seats);
    assert.equal(list.filter((s) => s.kind === "port").length, b.scull ? 0 : b.seats / 2);
    const g = hullGeometry(type);
    g.computeBoundingBox();
    assert.ok(Math.abs(g.boundingBox.max.z - g.boundingBox.min.z - b.length) < 0.3 && g.attributes.position.array.every(Number.isFinite));
    assert.ok(list.every((s) => Math.abs(s.z) < b.length / 2 - 3));
  }
  for (const kind of kinds) assert.ok(rowerGeometry(kind).index.count / 3 < 1500, String(rowerGeometry(kind).index.count / 3));
});

test("every club has a blade design and the fleet draws in a few batches", () => {
  for (const c of Object.values(CLUBS)) assert.ok(BLADES[c.blade], c.name);
  const scene = new T.Scene(), fleet = crewFleet(scene), club = CLUBS.newell;
  fleet.update([{ type: "8+", x: 0, y: 0, heading: 0, level: 0, phase: 0, club, id: 1 }, { type: "2x", x: 90, y: 0, heading: 1, level: 0, phase: 0.4, club: CLUBS.weld, id: 2 }]);
  const count = (name) => scene.getObjectByName(name).count;
  assert.deepEqual([count("Rowers, port"), count("Rowers, starboard"), count("Rowers, scull"), count("Coxswains")], [4, 4, 2, 1]);
  assert.ok(fleet.meshes.length <= 10);
});

test("the river shows nearby crews, leaves puddles and answers a click", () => {
  const scene = new T.Scene(), life = riverCrews(scene), cam = new T.PerspectiveCamera(), eight = 8 * 3600;
  cam.position.set(-1294, 20, 4941);
  life.update(cam, eight);
  assert.ok(life.shown.length > 2 && life.group.visible);
  const c = life.shown.find((o) => !o.still);
  cam.position.set(c.x + 40, 10, -c.y);
  life.update(cam, eight);
  assert.ok(scene.getObjectByName("Wakes and puddles").count > 5);
  const target = new T.Vector3(c.x, -3.5, -c.y), ray = new T.Raycaster(cam.position.clone(), target.sub(cam.position).normalize());
  const hit = life.pick(ray, null);
  assert.equal(hit.id, c.id);
  assert.ok(life.card(hit).lines.at(-1) === "Simulated crew");
  life.update(cam, 2 * 3600);
  assert.ok(!life.group.visible);
});

test("a crew shoves off by hand: it reaches the dock, pushes, and comes up to the catch", () => {
  for (const kind of kinds) {
    const at = (u) => shove(kind, u, drive, shoveOff((u - 1) * SHOVE).out);
    // The dock's edge is 3 feet from the middle of the boat, 1.05 above the water.
    const hold = at(0.26).arms.left.hand;
    assert.ok(hold[0] > 2.6 && hold[1] > 0.95 && hold[1] < 1.6, `${kind}: ${hold}`);
    for (const [u, phase, rest] of [[0, SITTING, 1], [1, 0, 0]]) {
      const a = at(u), b = pose(kind, phase, drive, 0, 2.9, rest);
      for (const s of ["left", "right"]) assert.ok(gap(a.arms[s].hand, b.arms[s].hand) < 0.03 && gap(a.legs[s].knee, b.legs[s].knee) < 0.03, `${kind} ${u}`);
    }
    for (let f = 0; f < 100; f++) {
      const a = at(f / 100), b = at((f + 1) / 100);
      for (const s of ["left", "right"]) {
        const { shoulder, elbow, hand } = a.arms[s];
        assert.ok(gap(hand, b.arms[s].hand) < 0.35, `${kind} ${s} ${f}`);
        assert.ok(Math.abs(gap(shoulder, elbow) - BODY.upper) < 0.03 && Math.abs(gap(elbow, hand) - BODY.fore) < 0.06, `${kind} ${s} ${f}`);
      }
    }
  }
});

test("oars on the dock side lie on the float, not in it", () => {
  for (const kind of ["scull", "starboard"]) {
    const q = shove(kind, 0, drive), rig = kind === "scull" ? RIG.scull : RIG.sweep;
    for (const r of [1, 4, rig.outboard - 0.2]) assert.ok(rig.pin[1] - Math.sin(q.tips.at(-1)) * r > 1.08, `${kind} ${r}`);
  }
});

test("the shove moves each boat away from its float before the first stroke", () => {
  assert.equal(shoveOff(-SHOVE - 1).out, 0);
  assert.ok(shoveOff(-0.01).out > 4.5 && shoveOff(60).out === 0);
  for (const list of Object.values(DOCKS)) for (const { at, way } of list) {
    const [, here] = station(...at), [, moved] = station(at[0] - way[1] * 5, at[1] + way[0] * 5);
    assert.ok(Math.abs(moved) < Math.abs(here) - 3);
  }
});

test("shoulders tilt with the body, so no arm comes away from it", () => {
  for (const kind of kinds) for (let u = 0; u <= 1; u += 0.05) {
    const q = shove(kind, u, drive), across = q.arms.left.shoulder.map((v, i) => v - q.arms.right.shoulder[i]), up = q.neck.map((v, i) => v - q.hip[i]);
    const square = (across[0] * up[0] + across[1] * up[1]) / Math.hypot(...across) / Math.hypot(...up);
    assert.ok(Math.abs(square) < 0.03, `${kind} ${u.toFixed(2)}: ${square}`);
  }
});

test("High reuses the club batches with the detailed portrait and kit", () => {
  const fleet = crewFleet(new T.Scene(), 20, true);
  assert.equal(fleet.meshes.length, 10);
  for (const kind of kinds) {
    const g = fleet.group.getObjectByName("Rowers, " + kind).geometry;
    assert.ok(g.index.count > rowerGeometry(kind).index.count);
    assert.ok(g.index.count / 3 < 3000);
    for (const a of Object.values(g.attributes)) assert.ok(a.array.every(Number.isFinite));
    assert.ok(g.attributes.color.array.some((c, i) => g.attributes.part.getX(Math.floor(i / 3)) === 3 && c < .95));
  }
});
