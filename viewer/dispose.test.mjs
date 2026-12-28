import assert from "node:assert/strict";
import test from "node:test";
import { BoxGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial, Texture } from "three";
import { fences } from "./chain-link.mjs";
import { blockRetirement, dispose } from "./dispose.js";

function block() {
  const parent = new Group(), ground = new Group(), houses = new Group();
  const texture = new Texture(), finish = new MeshBasicMaterial({ map: texture });
  const shared = new MeshBasicMaterial();
  shared.userData.shared = true;
  const windows = new InstancedMesh(new BoxGeometry(), finish, 3);
  ground.add(new Mesh(new BoxGeometry(), shared));
  houses.add(windows, new Mesh(new BoxGeometry(), finish));
  parent.add(ground, houses);
  const events = [];
  for (const [id, object] of Object.entries({ windows, texture, finish, shared, glass: windows.geometry }))
    object.addEventListener("dispose", () => events.push(id));
  return { parent, ground, houses, events };
}

test("the scene detaches at once and releases its buffers once, after the next draw", t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const retiring = blockRetirement();
  const { parent, ground, houses, events } = block();
  retiring.detach(ground, houses);
  assert.equal(parent.children.length, 0);
  t.mock.timers.tick(50);
  assert.deepEqual(events, []);
  retiring.afterDraw();
  retiring.afterDraw();
  assert.deepEqual(events, []);
  t.mock.timers.tick(50);
  retiring.flush();
  assert.deepEqual(events, ["windows", "glass", "texture", "finish"]);
});

test("a jump drains the last block and its timer cannot free a new block before it draws", t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const retiring = blockRetirement();
  const a = block(), b = block(), c = block();
  retiring.detach(a.ground, a.houses);
  retiring.afterDraw();
  retiring.detach(b.ground, b.houses);
  assert.equal(a.events.length, 4);
  t.mock.timers.tick(50);
  assert.equal(b.events.length, 0);
  retiring.detach(c.ground, c.houses);
  assert.equal(b.events.length, 4);
  retiring.flush();
  assert.equal(c.events.length, 4);
  retiring.afterDraw();
  t.mock.timers.tick(50);
  for (const { events } of [a, b, c]) assert.equal(events.length, 4);
});

test("retiring a fence releases its material but keeps the next block’s texture", () => {
  const b = { bar() {}, post() {} };
  const runs = [[[[0, 0], [4, 0]], 6]];
  for (const fine of [false, true]) {
    const old = fences(b, runs, { fine });
    const next = fences(b, runs, { fine });
    const map = old.material.map;
    assert.equal(next.material.map, map);
    const released = [];
    const mark = () => released.push("map");
    map.addEventListener("dispose", mark);
    old.material.addEventListener("dispose", () => released.push("material"));
    dispose(old);
    dispose(next);
    map.removeEventListener("dispose", mark);
    assert.deepEqual(released, ["material"]);
  }
});
