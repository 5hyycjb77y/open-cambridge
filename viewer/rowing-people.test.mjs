import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { crewFleet, FRAMES, seats } from "./rowing-crews.mjs";
import { pose, shove } from "./rowing-stroke.mjs";
import { CLUBS, SHOVE, shoveOff } from "../river/crews.mjs";

const boat = { type: "8+", club: CLUBS.newell, id: 5, x: 0, y: 0, heading: 0, level: 0, phase: .1 };
const kinds = ["scull", "port", "starboard"];

test("both hands follow their own shaft through the stroke and out to the dock", () => {
  const fleet = crewFleet(new T.Scene());
  const { data, width } = fleet.material.userData.uniforms.poses.value.image;
  for (const [index, kind] of kinds.entries()) for (const dock of [false, true]) {
    const at = (frame, bone) => {
      const i = (((index + (dock ? 3 : 0)) * FRAMES + frame) * width + bone * 3) * 4;
      return new T.Matrix4().set(...data.subarray(i, i + 12), 0, 0, 0, 1);
    };
    for (let f = 0; f < FRAMES; f++) {
      const u = f / (FRAMES - 1);
      const q = dock ? shove(kind, u, fleet.drive, shoveOff((u - 1) * SHOVE).out) : pose(kind, f / FRAMES, fleet.drive);
      for (const [i, side] of ["left", "right"].entries()) {
        const hand = at(f, 14 + i), shaft = at(f, kind === "scull" && !i ? 11 : 10);
        const x = new T.Vector3().setFromMatrixColumn(hand, 0), y = new T.Vector3().setFromMatrixColumn(shaft, 1);
        assert.ok(Math.abs(x.dot(y)) > .99999);
        for (const [matrix, where] of [[hand, q.arms[side].hand], [at(f, 16 + i), q.legs[side].knee], [at(f, 18 + i), q.arms[side].elbow]]) {
          assert.ok(new T.Vector3().setFromMatrixPosition(matrix).distanceTo(new T.Vector3(...where)) < 1e-5);
        }
      }
      // Linear interpolation must never collapse an elbow or twist a wrist.
      for (let b = 14; b < width / 3; b++) {
        const a = at(f, b), next = at((f + 1) % FRAMES, b);
        assert.ok(Math.abs(a.determinant() - 1) < 1e-5);
        if (!dock || f + 1 < FRAMES) {
          const turn = new T.Quaternion().setFromRotationMatrix(a).angleTo(new T.Quaternion().setFromRotationMatrix(next));
          assert.ok(turn < Math.PI / 4, kind + " bone " + b + ", frame " + f);
        }
      }
    }
  }
});

test("both levels join the skin around elbows and knees in the existing crew batches", () => {
  for (const detailed of [false, true]) {
    const fleet = crewFleet(new T.Scene(), 20, detailed);
    assert.equal(fleet.meshes.length, 10);
    for (const m of fleet.meshes) {
      const { attributes, index } = m.geometry;
      assert.ok(Object.keys(attributes).length + 4 <= 16);
      assert.ok(index.count / 3 < (detailed ? 3000 : 1500));
      if (!m.name.startsWith("Rowers")) continue;
      const links = new Set();
      for (let i = 0; i < index.count; i += 3) {
        const bones = Array.from(index.array.subarray(i, i + 3), v => attributes.bone.getX(v));
        if (!bones.every(b => b === bones[0])) links.add(Math.min(...bones) + "-" + Math.max(...bones));
      }
      for (const i of [0, 1]) {
        for (const b of [0, 2]) assert.ok(links.has((b + i) + "-" + (16 + i)));
        for (const b of [6, 8]) assert.ok(links.has((b + i) + "-" + (18 + i)));
        assert.ok(attributes.bone.array.includes(14 + i));
      }
    }
  }
});

test("crew builds and faces are stable per seat across detail switches, club kit stays shared", () => {
  const read = (fleet) => {
    fleet.update([boat]);
    const rows = [];
    for (const kind of kinds.slice(1)) {
      const mesh = fleet.group.getObjectByName("Rowers, " + kind);
      const { kit, legwear, skin, locks } = mesh.geometry.attributes;
      for (let i = 0; i < mesh.count; i++) {
        assert.equal(new T.Color().fromBufferAttribute(kit, i).getHex(), boat.club.kit);
        rows.push([kit, legwear, skin, locks].map(a => a.getW(i)));
      }
    }
    return rows;
  };
  const fleet = crewFleet(new T.Scene()), first = read(fleet);
  assert.equal(first.length, seats(boat.type).length);
  for (let i = 0; i < 3; i++) assert.ok(new Set(first.map(row => row[i])).size > 2);
  assert.deepEqual(first, read(crewFleet(new T.Scene(), 20, true)));
  fleet.update([{ ...boat, id: 18 }]);
  assert.deepEqual(first, read(fleet));
});

test("boarding a quad changes just the visitor and leaving clears that seat again", () => {
  const fleet = crewFleet(new T.Scene());
  const { beat, kit, legwear, skin, locks } = fleet.group.getObjectByName("Rowers, scull").geometry.attributes;
  const board = who => {
    fleet.update([{ ...boat, type: "4x", people: [undefined, undefined, undefined, who] }]);
    return [beat, kit, legwear, skin, locks].map(a => a.array.slice(0, 3 * a.itemSize));
  };
  const first = board("empty");
  assert.equal(beat.getW(3), 2);
  const guest = { kit: 0xa34226, build: "full", face: "oval", hair: "bun", long: true };
  assert.deepEqual(board(guest), first);
  assert.equal(beat.getW(3), 1);
  assert.equal(new T.Color().fromBufferAttribute(kit, 3).getHex(), guest.kit);
  assert.ok(legwear.getW(3) > .15 && skin.getW(3) < 0);
  const before = locks.getW(3);
  board({ ...guest, hair: "shaved", long: false });
  assert.equal(beat.getW(3), 0);
  assert.notEqual(locks.getW(3), before);
  assert.deepEqual(board("empty"), first);
  assert.equal(beat.getW(3), 2);
});
