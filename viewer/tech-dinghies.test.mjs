import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { techDinghies } from "./tech-dinghies.mjs";
import { addRiver, moored, moorings } from "./memorial-river.mjs";
import { typical } from "../river/conditions.mjs";

test("dinghies draw in three batches with a wake, lean to leeward and answer a click", () => {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(), life = techDinghies(scene, moored), wind = typical(10, 14);
  cam.position.set(7000, 30, 7300);
  life.update(cam, 14 * 3600, wind);
  assert.equal(life.group.children.length, 4);
  assert.ok(life.shown.length >= 6);
  for (const m of life.group.children) assert.ok(m.geometry.attributes.position.array.every(Number.isFinite) && m.geometry.index.count / 3 < 1200);
  for (const b of life.shown) if (b.state === "sail" && !b.slack && Math.abs(b.heel) > 0.05 && Math.abs(b.rel) > 0.7 && Math.abs(b.rel) < 2.5) assert.ok(b.heel * b.rel > 0 && b.boom * b.rel < 0);
  const b = life.shown[0], ray = new T.Raycaster(cam.position.clone(), new T.Vector3(b.x, -2, -b.y).sub(cam.position).normalize());
  assert.ok(life.card(life.pick(ray, null)).title);
  cam.position.set(-3000, 30, 3000);
  life.update(cam, 14 * 3600, wind);
  assert.ok(!life.group.visible);
});

test("Walk leaves out only the still boats under sail", () => {
  const size = (sails) => addRiver(new T.Group(), sails).reduce((n, m) => n + m.geometry.index.count, 0);
  assert.ok(size(false) < size(true));
  assert.equal(moored.length, moorings.filter((m) => !m[4]).length);
});
