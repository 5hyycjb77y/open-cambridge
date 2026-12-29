import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { CHARGE, EYE, STROLL, createKaiju, kaijuCamera, lumber, playBlast, playStep, spelling } from "./kaiju.mjs";
import { bendArm, clear, foothold, hurdle, layTip, widest } from "./kaiju-reach.mjs";
import { createMotion, stepMotion } from "./walker.mjs";

const type = (spell, text, gap = 100, from = 0) => [...text].map((k, i) => spell(k, from + i * gap));
const flat = () => 20;
function grown(options = {}) {
  const scene = new T.Scene(), steps = [], k = createKaiju(scene, { ground: flat, onStep: (h) => steps.push(h), ...options });
  for (let i = 0; i < 120; i++) k.tick(1 / 60, { x: 0, y: 0, heading: 0, speed: 0, yaw: 0 });
  return { scene, steps, k };
}

test("The word works in any case and among other keys, and only when it is typed in one go", () => {
  assert.deepEqual(type(spelling(), "kaiju"), [false, false, false, false, true]);
  assert.equal(type(spelling(), "wasdKAIJU").at(-1), true);
  assert.equal(type(spelling(), "kakaiju").at(-1), true);
  assert(!type(spelling(), "kaiuj").includes(true));
  assert(!type(spelling(), "kaiju", 2000).includes(true), "a long pause starts over");
  const spell = spelling();
  type(spell, "kaiju");
  assert.equal(spell("u", 600), false, "one word is one change");
  assert.equal(type(spell, "kaiju", 100, 700).at(-1), true);
  // Held Shift and arrow keys are not letters.
  const mixed = spelling();
  assert.equal(["k", "a", "Shift", "i", "ArrowUp", "j", "u"].map((k, i) => mixed(k, i * 50)).at(-1), true);
});

test("It turns slowly, walks the way it faces and stops", () => {
  let m = { ...stepMotion(createMotion(), { x: 0, y: 0, yaw: 0, dt: 0 }), arriving: false };
  for (let i = 0; i < 30; i++) m = lumber(m, { dir: [1, 0], dt: 1 / 60 });
  assert(m.heading > 0.2 && m.heading < 0.7, "half a second is not enough to face east");
  for (let i = 0; i < 300; i++) m = lumber(m, { dir: [1, 0], dt: 1 / 60 });
  assert(Math.abs(m.heading - Math.PI / 2) < 0.02);
  assert(Math.abs(m.drive - STROLL) < 0.5);
  assert(Math.abs(m.step[0] - STROLL / 60) < 0.02 && Math.abs(m.step[1]) < 0.02);
  for (let i = 0; i < 300; i++) m = lumber(m, { dir: [1, 0], running: true, pace: 4, dt: 1 / 60 });
  assert(m.drive > CHARGE && m.drive <= 88, "the city must keep up at the fastest pace");
  for (let i = 0; i < 180; i++) m = lumber(m, { dir: null, dt: 1 / 60 });
  assert.equal(m.drive, 0);
  assert.equal(m.keyed, false);
});

// A 30 ft street running north between two rows of 36 ft houses, 50 ft deep, with 14 ft gaps.
const houses = (x, y) => Math.abs(x) > 22 && Math.abs(x) < 72 && ((y % 60) + 60) % 60 < 46 ? 56 : -Infinity;
const block = (x, y) => Math.max(20, houses(x, y));
// How deep the drawn curve of a limb runs into a building, sampled between the joints too.
function deepest(limbs, surface) {
  let worst = 0;
  for (const path of limbs) for (let i = 5; i < path.length; i++) for (const t of [0, 0.5]) {
    const [x, h, y] = path[i].map((v, a) => v + (path[i - 1][a] - v) * t);
    worst = Math.max(worst, surface(x, y) - h);
  }
  return worst;
}

test("A joint inside a building leaves by the nearest side", () => {
  const wall = (x) => (x > 0 ? 60 : 0), side = [3, 20, 0], roof = [40, 55, 0], open = [-20, 20, 0];
  clear(side, 4, wall);
  assert(side[0] <= -4 && side[1] === 20, "out through the wall: " + side);
  clear(roof, 4, wall);
  assert.deepEqual(roof, [40, 64, 0]);
  assert.equal(clear(open, 4, wall), 0);
});

test("The arm joins the body to the foothold around a building between them", () => {
  const wall = (x, y) => (x > 25 && x < 45 && Math.abs(y) < 200 ? 45 : 0), base = [0, 57, 0], hand = [60, 3, 0];
  const joints = Array.from({ length: 13 }, (_, i) => [i * 5, 57 - i * 4.5, 0]);
  for (let i = 0; i < 20; i++) bendArm(joints, base, hand, { length: 92, radius: () => 4, surface: wall });
  assert.deepEqual(joints[0], base);
  assert.deepEqual(joints[12], hand);
  for (const [x, h, y] of joints.slice(1, -1)) assert(h >= widest(wall, x, y, 4) + 4 - 1e-6);
});

test("Arms prefer the street, take a flat roof if they must, and lift over what is between", () => {
  const options = { base: [0, 77, 20], reach: 92, radius: 3, surface: block, ground: flat };
  const [x, h, y] = foothold([30, 20], options);
  assert.equal(block(x, y), 20, "stepped off the house at the edge of the street");
  assert.equal(h, 23);
  assert.equal(foothold([47, 20], { ...options, surface: (a) => (Math.abs(a) > 5 ? 56 : 20) })[1], 59);
  assert(hurdle([0, 23, 0], [90, 23, 0], 3, block) > 36);
  assert.equal(Math.max(0, hurdle([0, 23, 0], [0, 23, 60], 3, flat)) < 9, true);
});

test("A loose tip climbs a wall instead of entering it", () => {
  const tip = layTip(Array.from({ length: 5 }, () => [0, 0, 0]), [14, 23, 20], Math.PI / 2, 5.6, () => 1.5, block);
  assert(tip.every(([x, h, y]) => h >= block(x, y)));
  assert(tip.at(-1)[1] > 30);
});

test("Arms and tentacles stay out of the houses all the way down a street and across a block", () => {
  for (const [name, speed, way] of [["street", STROLL, 0], ["charge", CHARGE, 0], ["across", STROLL, Math.PI / 2], ["slant", STROLL, 0.7]]) {
    const k = createKaiju(new T.Scene(), { ground: flat, top: houses });
    let x = 0, y = 0, bad = 0, frames = 0, worst = 0, before = null, jumps = 0;
    for (let i = 0; i < 600; i++) {
      const v = i < 100 ? 0 : speed;
      x += Math.sin(way) * v / 60;
      y += Math.cos(way) * v / 60;
      k.tick(1 / 60, { x, y, heading: way, speed: v, yaw: way });
      if (i < 90) continue;
      const now = k.limbs().map((path) => path.map((q) => [...q]));
      if (before) now.forEach((path, l) => path.forEach((q, j) => { if (Math.hypot(...q.map((v, a) => v - before[l][j][a])) > 12) jumps++; }));
      before = now;
      const depth = deepest(k.limbs(), block);
      frames++;
      if (depth > 1.5) bad++;
      worst = Math.max(worst, depth);
    }
    assert(jumps / frames / 460 < 0.03, `${name}: arms snap from place to place`);
    assert(bad / frames < 0.01, `${name}: ${bad} of ${frames} frames, ${worst.toFixed(1)} ft`);
  }
});

test("Planted arms do not slide, neighbors take turns, and it climbs a tower", () => {
  const tower = (x, y) => (y > 150 && y < 260 && Math.abs(x) < 60 ? 220 : -Infinity), k = createKaiju(new T.Scene(), { ground: flat, top: tower });
  let before = null, y = 0, steps = 0;
  for (let i = 0; i < 500; i++) {
    if (i > 90) y = Math.min(205, y + STROLL / 60);
    k.tick(1 / 60, { x: 0, y, heading: 0, speed: i > 90 && y < 205 ? STROLL : 0, yaw: 0 });
    const feet = k.feet();
    for (let j = 0; j < 8; j++) {
      assert(feet[j].down || feet[(j + 1) % 8].down);
      if (before?.[j].down && feet[j].down) assert.deepEqual(before[j].foot, feet[j].foot);
      if (before?.[j].down && !feet[j].down) steps++;
    }
    before = feet;
  }
  assert(steps > 16, String(steps));
  assert(k.feet().some(({ foot }) => foot[1] > 200), "it holds on to the roof");
  assert(deepest(k.limbs(), (a, b) => Math.max(20, tower(a, b))) < 2);
});

test("The camera stays behind and above, and follows the zoom", () => {
  const view = kaijuCamera({ x: 0, y: 0, base: 20, yaw: 0, tilt: 0.087 });
  assert(Math.abs(view.x) < 1e-9 && view.y < -200 && view.z > 120);
  assert(kaijuCamera({ x: 0, y: 0, base: 20, yaw: 0, tilt: 0.087, zoom: 0.5 }).y > view.y / 1.9);
});

test("It grows to its full height with every point finite and normals facing out", () => {
  const { scene, k } = grown(), cam = new T.PerspectiveCamera();
  assert.equal(k.size, 1);
  k.draw(cam, { yaw: 0, tilt: 0, zoom: 1, first: false });
  scene.updateMatrixWorld(true);
  const mesh = scene.getObjectByName("Kaiju skin"), p = mesh.geometry.attributes.position, n = mesh.geometry.attributes.normal;
  assert([...p.array, ...n.array].every(Number.isFinite));
  mesh.geometry.computeBoundingBox();
  const { min, max } = mesh.geometry.boundingBox;
  assert(max.y > 160 && max.y < 185, String(max.y));
  assert(min.y > -2 && min.y < 4, "arms rest on the ground, not under it: " + min.y);
  // Halfway up the mantle the surface looks away from its middle.
  let out = 0, total = 0;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 100 && p.getY(i) < 120 && Math.hypot(p.getX(i), p.getZ(i)) < 26) {
    total++;
    if (p.getX(i) * n.getX(i) + p.getZ(i) * n.getZ(i) > 0) out++;
  }
  assert(total > 100 && out / total > 0.95, `${out} of ${total}`);
  k.draw(cam, { yaw: 0, tilt: 0, zoom: 1, first: true });
  assert(Math.abs(cam.position.y - 20 - EYE) < 4);
});

test("Arms land in turn as it walks, and stand still when it does", () => {
  const { steps, k } = grown();
  steps.length = 0; // it takes a few as it grows
  for (let i = 0; i < 240; i++) k.tick(1 / 60, { x: 0, y: 0, heading: 0, speed: 0, yaw: 0 });
  assert.equal(steps.length, 0);
  for (let i = 0; i < 240; i++) k.tick(1 / 60, { x: 0, y: i * STROLL / 60, heading: 0, speed: STROLL, yaw: 0 });
  assert(steps.length >= 6 && steps.length < 60, String(steps.length));
  assert(steps.every((h) => h > 0 && h <= 1));
});

test("Ink waits its turn, and leaving clears the scene", () => {
  const { scene, k } = grown();
  assert.equal(k.blast(), true);
  assert.equal(k.blast(), false);
  k.leave();
  let here = true;
  for (let i = 0; i < 200 && here; i++) here = k.tick(1 / 60, { x: 0, y: 0, heading: 0, speed: 0, yaw: 0 });
  assert.equal(here, false);
  k.dispose();
  assert.equal(scene.children.length, 0);
});

test("Reduced motion skips the growth, dust, ink cloud and shaking", () => {
  const scene = new T.Scene(), k = createKaiju(scene, { ground: flat, still: () => true }), cam = new T.PerspectiveCamera(), heights = new Set();
  assert.equal(k.size, 1);
  k.blast();
  for (let i = 0; i < 40; i++) {
    k.tick(1 / 60, { x: 0, y: 0, heading: 0, speed: 0, yaw: 0 });
    k.draw(cam, { yaw: 0, tilt: 0, zoom: 1, first: false });
    heights.add(cam.position.y.toFixed(3));
  }
  assert.equal(heights.size, 1);
  k.leave();
  assert.equal(k.tick(1 / 60, { x: 0, y: 0, heading: 0, speed: 0, yaw: 0 }), false);
});

test("It is silent, not broken, without web audio", () => {
  assert.equal(playStep(1, undefined), false);
  assert.equal(playBlast(undefined), false);
  assert.equal(playBlast(class { constructor() { throw new Error("blocked"); } }), false);
});

test("Suckers face the ground after it turns about and walks off", () => {
  const scene = new T.Scene(), k = createKaiju(scene, { ground: flat, top: houses }), at = new T.Vector3(), m = new T.Matrix4();
  let y = 0;
  for (let i = 0; i < 400; i++) {
    const way = i < 120 ? 0 : 2.4;
    y += i < 120 ? 0 : Math.cos(way) * STROLL / 60;
    k.tick(1 / 60, { x: 0, y, heading: way, speed: i < 120 ? 0 : STROLL, yaw: way });
  }
  k.draw(new T.PerspectiveCamera(), { yaw: 0, tilt: 0, zoom: 1, first: false });
  scene.updateMatrixWorld(true);
  const suckers = scene.getObjectByName("Kaiju suckers"), limbs = k.limbs();
  let below = 0, total = 0;
  // The outer half of each arm, past the arch.
  for (let l = 0; l < 8; l++) for (let i = 7; i < 15; i++) {
    suckers.getMatrixAt(l * 15 + i, m);
    at.setFromMatrixPosition(m).applyMatrix4(suckers.matrixWorld);
    let near = null, d = Infinity;
    for (const [x, h, n] of limbs[l]) {
      const e = Math.hypot(x - at.x, h - at.y, n + at.z);
      if (e < d) [near, d] = [[x, h, n], e];
    }
    total++;
    const inward = (0 - near[0]) * (at.x - near[0]) + (y - near[2]) * (-at.z - near[2]);
    if (at.y < near[1] || inward > 0) below++;
  }
  assert(below / total > 0.9, `${below} of ${total}`);
});
