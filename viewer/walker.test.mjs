import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { streetFigure } from "./streetside-figure.mjs";
import { createWalls } from "./roam.mjs";
import { RANGE, choices, createMotion, defaultLook, facing, followCamera, loadWalker, randomLook, readLook, saveWalker, stepMotion } from "./walker.mjs";
import { walkerForm } from "./walker-panel.mjs";
import { levelSurfaces } from "./walker-footing.mjs";
import * as T from "three";

const open = () => 1;
const near = (a, b, e = 1e-6) => assert(Math.abs(a - b) < e, `${a} is not ${b}`);
const store = (text = null) => ({ getItem: () => text, setItem(_, v) { text = v; } });
function walk(m, dx, dy, frames, yaw = 0, dt = 1 / 60) {
  for (let i = 0; i < frames; i++) m = stepMotion(m, { x: m.x + dx * dt, y: m.y + dy * dt, yaw, dt });
  return m;
}
const start = (yaw = 0) => ({ ...stepMotion(createMotion(), { x: 0, y: 0, yaw, dt: 0 }), arriving: false });

test("Third person is the default, and a choice of view and look survives a reload", () => {
  const box = store(), get = () => box;
  assert.equal(loadWalker(get).view, "third");
  assert.deepEqual(loadWalker(get).look, defaultLook);
  const look = { ...defaultLook, hair: "bun", scarf: true };
  saveWalker(get, { view: "first", look });
  assert.deepEqual(loadWalker(get), { view: "first", look });
  assert.equal(loadWalker(get, new URLSearchParams("view=third")).view, "third");
});

test("Blocked storage and damaged settings fall back to the default character", () => {
  const blocked = () => { throw new Error("denied"); };
  assert.equal(loadWalker(blocked).view, "third");
  saveWalker(blocked, { view: "first", look: defaultLook });
  for (const text of ["{", "null", "7", '{"look":{"hair":"<img>","skin":"red","beard":"yes","body":4}}'])
    assert.deepEqual(loadWalker(() => store(text)).look, defaultLook);
  assert.deepEqual(readLook([]), defaultLook);
});

test("Every single choice builds a finite figure within a phone's vertex budget", () => {
  const looks = [];
  for (const { key, options, colors, toggles } of choices) {
    for (const [v] of options ?? []) looks.push({ ...defaultLook, [key]: v });
    for (const [, c] of colors ?? []) looks.push({ ...defaultLook, [key]: c });
    for (const [v] of toggles ?? []) looks.push({ ...defaultLook, [v]: !defaultLook[v] });
  }
  let n = 7;
  const random = () => (n = (n * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 25; i++) looks.push(randomLook(random));
  looks.push({ ...defaultLook, hair: "curly", hat: "none", glasses: "glasses", scarf: true, headphones: true, beard: true });
  for (const look of looks) {
    assert.deepEqual(readLook(look), look);
    const { geometry, pose } = streetFigure("walk", 0, true, false, look);
    const p = geometry.attributes.position.array;
    assert(p.length / 3 < 12288);
    assert(geometry.index.count < 12288 * 6);
    for (const [cycle, effort, sprint] of [[0, 0, 0], [0.3, 1, 0], [0.7, 1, 1], [0.4, 0.5, 0.5]]) {
      pose(cycle, effort, sprint);
      assert(p.every(Number.isFinite));
      let low = Infinity, high = -Infinity;
      for (let i = 1; i < p.length; i += 3) [low, high] = [Math.min(low, p[i]), Math.max(high, p[i])];
      assert(low > -0.15 && high > 4.8 && high < 6.6, `${low} to ${high}`);
    }
    geometry.dispose();
  }
});

test("The form names every choice, marks the current one, and has a label for each color", () => {
  const html = walkerForm(defaultLook);
  for (const { key, label, options, colors, toggles } of choices) {
    assert(html.includes(`<legend>${label}</legend>`));
    if (options || colors) assert.equal(html.match(new RegExp(`name="${key}"[^>]* checked`, "g")).length, 1, key);
    for (const [name] of toggles ?? []) assert(html.includes(`name="${name}"`));
    for (const [name] of colors ?? []) assert(html.includes(`aria-label="${name}"`));
  }
});

test("The character faces its direction of travel, not the camera, and settles when it stops", () => {
  let m = walk(start(), 4.2, 0, 90);
  near(m.heading, Math.PI / 2, 0.02);
  assert(m.effort > 0.99 && m.sprint < 0.05 && m.active);
  m = walk(m, 0, -19, 90);
  near(Math.abs(m.heading), Math.PI, 0.02);
  assert(m.sprint > 0.99);
  m = walk(m, 0, 0, 200, 1.1);
  near(Math.abs(m.heading), Math.PI, 0.02);
  assert.equal(m.effort, 0);
  assert.equal(m.active, false, "a resting character must not keep redrawing the city");
});

test("A new place turns the character to the view, and speed never blurs the legs", () => {
  let m = walk(start(), 19, 0, 60);
  m = stepMotion(m, { x: 900, y: 900, yaw: 2, dt: 1 / 60 });
  assert.equal(m.heading, 2);
  assert.equal(m.effort, 0);
  // Until the first step it follows a view that is still being aimed.
  m = stepMotion(m, { x: 910, y: 900, yaw: -1, dt: 1 / 60 });
  assert.equal(m.heading, -1);
  const fast = start(), next = walk(fast, 76, 0, 30);
  assert(next.cycle <= 0.5 * 2.3 + 1e-6);
});

test("The camera stands behind, above the ground, and sees the whole sky when looking up", () => {
  const m = start();
  for (const yaw of [0, 1, 2.5, -2]) for (const tilt of [-1.05, -0.4, 0, 0.19, 0.42, 1.32]) {
    const c = followCamera(m, { x: 5, y: 6, yaw, tilt, reach: open });
    near(Math.hypot(c.x - 5, c.y - 6), Math.hypot(RANGE, 1.3));
    assert((c.x - 5) * Math.sin(yaw) + (c.y - 6) * Math.cos(yaw) < -RANGE + 0.001);
    assert(c.height > 3 && c.height < 17);
    assert.equal(c.fade, 1);
    assert(c.tilt <= tilt && c.tilt > -Math.PI / 2);
  }
  near(followCamera(m, { x: 0, y: 0, yaw: 0, tilt: 1.2, reach: open }).tilt, 1.2);
  let last = -Infinity;
  for (let tilt = -1.05; tilt <= 1.32; tilt += 0.01) {
    const next = followCamera(m, { x: 0, y: 0, yaw: 0, tilt, reach: open }).tilt;
    assert(next > last, "looking up must never tip the view down");
    last = next;
  }
});

test("A wall pulls the camera in at once, hides a character too close to see past, and eases back", () => {
  // A long wall 6 ft south of the visitor, in the footprint format.
  const wall = [0, 0, "BLDG", [[[-500, -160, 500, -160, 500, -60, -500, -60]]]];
  wall.box = [-50, -16, 50, -6];
  const walls = createWalls([wall]);
  const view = (m, y, dt = 0) => followCamera(m, { x: 0, y, yaw: 0, tilt: 0, reach: walls.reach, dt });
  const close = view(start(), 0);
  assert(close.y > -5.01 && close.y < -4);
  assert(close.range < 5.1);
  assert(view(start(), -4).fade < 0.01);
  const away = view({ ...start(), range: close.range }, 40, 1 / 60);
  assert(away.range > close.range && away.range < RANGE && away.settling);
  let m = { ...start(), range: close.range };
  for (let i = 0; i < 200; i++) m = { ...m, range: view(m, 40, 1 / 60).range };
  assert.equal(m.range, RANGE);
  assert.equal(view(m, 40, 1 / 60).settling, false);
  // Mapped streets that pass beneath a building keep the usual distance.
  assert.equal(walls.reach(0, -11, 0, 30), 1);
});

test("The wardrobe looks at the character's face from the side with room", () => {
  const m = { ...start(), heading: 0.6 };
  const front = (yaw) => Math.cos(yaw - (m.heading + Math.PI));
  assert(front(facing(m, open, 9)) > 0.85);
  const blocked = (x, y, dx) => (dx > 0 ? 0.2 : 1);
  const yaw = facing(m, blocked, 9);
  assert(-Math.sin(yaw) <= 0, "the camera stands on the open side");
});

test("Walk offers both controls by name and keeps embeds in first person", () => {
  const html = readFileSync(new URL("./walk.html", import.meta.url), "utf8");
  for (const id of ["walkerCard", "walkerLook", "walkerView", "walkerPanel"]) assert(html.includes(`id="${id}"`));
  assert.match(readFileSync(new URL("./walk.js", import.meta.url), "utf8"), /onFoot = \(\) => !embedded/);
});

test("Shoes meet the highest drawn surface within a step, and ignore walls and awnings", () => {
  const block = new T.Group();
  const box = (w, h, d, x, y, z) => {
    const mesh = new T.Mesh(new T.BoxGeometry(w, h, d));
    mesh.position.set(x, y, z);
    block.add(mesh);
    return mesh;
  };
  box(40, 0.36, 10, 0, 100.18, -5); // sidewalk, top at 100.36
  box(6, 0.5, 2, 0, 100.61, -6); // stair, top at 100.86
  box(6, 0.2, 6, 0, 109, -5); // awning
  box(5, 5, 5, 10, 102, -5).visible = false;
  const slabs = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), undefined, 2);
  slabs.setMatrixAt(0, new T.Matrix4().makeScale(4, 0.5, 4).setPosition(-20, 100.55, -5));
  slabs.setMatrixAt(1, new T.Matrix4().makeScale(4, 0.5, 4).setPosition(900, 100.55, -5));
  block.add(slabs);
  block.updateMatrixWorld(true);
  const s = levelSurfaces([block, null], 0, 0, 100);
  near(s.under(-10, 5, 101.4), 100.36, 1e-4);
  near(s.under(0, 6, 101.4), 100.86, 1e-4);
  near(s.under(0, 6, 100.5), 100.36, 1e-4);
  near(s.under(10, 5, 101.4), 100.36, 1e-4);
  near(s.under(-19, 5, 101.4), 100.8, 1e-4);
  assert.equal(s.under(-10, 30, 101.4), null);
  assert(s.covers(15, 0) && !s.covers(25, 0));
});
