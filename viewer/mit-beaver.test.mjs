import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { beaver, campusGate } from "./mit-beaver.mjs";
import { streetFigure } from "./streetside-figure.mjs";
import { poseWalker } from "./walker-gait.mjs";
import { domeStop } from "./dome-hack.mjs";
import { defaultLook, readLook } from "./walker.mjs";

test("walking only, in the real campus polygons", () => {
  const { P } = JSON.parse(gunzipSync(readFileSync(new URL("../walk/sites.dat", import.meta.url))));
  // Skip only the coarse bounding box rejection to exercise the actual rings.
  for (const p of P) p.box = [-Infinity, -Infinity, Infinity, Infinity];
  const gate = campusGate(P);
  assert.ok(gate(true, domeStop.x, domeStop.y));
  assert.ok(!gate(false, domeStop.x, domeStop.y));
  assert.ok(gate(true, 5790, -5935), "Stata Center");
  assert.ok(!gate(true, 5792, -5710), "across the parcel line on Vassar");
  for (const key of ["59-35", "57-169", "60-6", "52A-21"]) {
    const p = P.find((p) => p[1] === key);
    assert.ok(gate(true, p[3], p[4]), key);
  }
  for (const coords of [
    [0, 0],
    [5420, -8000],
    [3588, -5472],
    [6860, -5000],
    [1187, -9007],
  ])
    assert.ok(!gate(true, ...coords), String(coords));
});

test("parcel holes, wrong land use and leaving campus suppress the option", () => {
  const p = [
    null,
    "52A-21",
    null,
    0,
    0,
    null,
    null,
    "Higher Education",
    [
      [
        [0, 0, 100, 0, 100, 100, 0, 100],
        [30, 30, 70, 30, 70, 70, 30, 70],
      ],
    ],
  ];
  p.box = [0, 0, 10, 10];
  const gate = campusGate([p]);
  assert.ok(gate(true, 2, 2));
  assert.ok(!gate(true, 5, 5));
  assert.ok(!gate(true, 11, 4));
  p[7] = "Office";
  assert.ok(!campusGate([p])(true, 2, 2));
});

test("the costume animates on the walk rig without replacing a saved look", () => {
  const f = streetFigure("walk", 0, true, false, beaver);
  const regular = streetFigure("walk", 0, true, false, defaultLook);
  assert.notEqual(f.geometry.attributes.position.count, regular.geometry.attributes.position.count);
  assert.notEqual(readLook(beaver), beaver);
  const p = f.geometry.attributes.position.array,
    rest = p.slice();
  for (const air of [0, 1])
    for (let i = 0; i < 8; i++) {
      poseWalker(f.rig, { cycle: i / 8, effort: 1, speed: 9, air });
      assert.ok(p.every(Number.isFinite));
      assert.notDeepEqual(p, rest);
    }
  assert.equal(f.geometry.groups.length, 0);
});
