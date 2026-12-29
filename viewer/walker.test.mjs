import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { streetFigure } from "./streetside-figure.mjs";
import { createWalls } from "./roam.mjs";
import { figureBatch } from "./streetside-life.mjs";
import { RANGE, RUN, WALK, choices, createMotion, createTrunks, defaultLook, facing, fly, followCamera, footSpeed, gaitOf, leap, loadWalker, randomLook, readCharacter, readLook, saveWalker, steer, stepMotion, trail, writeCharacter } from "./walker.mjs";
import { footPath, gaitShape, hipPath, poseWalker, strideLength } from "./walker-gait.mjs";
import { walkerForm } from "./walker-panel.mjs";
import { createFooting, levelSurfaces, levelSurfaceSteps } from "./walker-footing.mjs";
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
  const look = { ...defaultLook, hair: "bun", scarf: true };
  saveWalker(get, { view: "first", look });
  assert.deepEqual(loadWalker(get), { view: "first", look });
  assert.equal(loadWalker(get, new URLSearchParams("view=third")).view, "third");
});

test("A first visit gets a random character, and a link can carry one to another browser", () => {
  const seen = new Set();
  for (let i = 0; i < 20; i++) {
    const { look } = loadWalker(() => store());
    assert.deepEqual(readLook(look), look);
    seen.add(writeCharacter(look));
  }
  assert(seen.size > 15, "visitors must not all look alike");
  for (let i = 0; i < 50; i++) {
    const look = randomLook();
    assert.deepEqual(readCharacter(writeCharacter(look)), look);
  }
  const mine = { ...defaultLook, top: "polo", belt: true, hair: "crop" }, saved = store(JSON.stringify({ look: defaultLook }));
  assert.deepEqual(loadWalker(() => saved, new URLSearchParams({ character: writeCharacter(mine) })).look, mine);
  for (const bad of ["", "1", "1.2", "<b>", "-1", null, "x".repeat(99)]) assert.equal(readCharacter(bad), null);
  assert.deepEqual(readCharacter(choices.map(() => 0).join(".").replace(/^0/, "99")).body, defaultLook.body);
});

test("A chosen rider fits on the bicycle, coasts with still feet and leans into corners", () => {
  for (const look of [defaultLook, { ...defaultLook, bottom: "skirt", hair: "bun", top: "polo", belt: true, scarf: true }]) {
    const { geometry, pose } = streetFigure("bike", 0, true, false, look), p = geometry.attributes.position.array;
    assert(p.length / 3 < 12288);
    for (let c = 0; c < 8; c++) {
      pose(c / 8, 1, c);
      assert(p.every(Number.isFinite));
      let low = Infinity;
      for (let i = 1; i < p.length; i += 3) low = Math.min(low, p[i]);
      assert(Math.abs(low) < 0.05, `tires on the ground: ${low}`);
    }
  }
  const group = new T.Group(), draws = figureBatch(group, true), figure = streetFigure("bike", 0, true, false, defaultLook);
  const top = (lean, yaw) => {
    draws.begin(null);
    draws.add({ x: 100, y: 50, ground: 10, h: 0, yaw: -yaw, role: "bike", fade: 1, ride: { crank: 0, wheel: 0 }, lean }, 0, true, figure);
    draws.finish();
    const q = group.children[0].geometry.attributes.position.array, k = figure.geometry.attributes.position.count;
    let best = [0, -Infinity];
    for (let i = 0; i < k * 3; i += 3) if (q[i + 1] > best[1]) best = [(q[i] - 100) * Math.cos(yaw) - (-q[i + 2] - 50) * Math.sin(yaw), q[i + 1]];
    return best;
  };
  for (const yaw of [0, 1, 2.5]) {
    const [across, high] = top(0.2, yaw), [middle, tall] = top(0, yaw);
    assert(across > middle + 0.8, "a right turn tips the rider right");
    assert(high < tall && high > tall - 0.6);
  }
});

// Skin that faces a viewer beside, above, ahead of or behind the hips must meet
// cloth first. Knees and shins beyond the hem are meant to show.
test("A skirt covers both thighs through the whole pedal stroke", () => {
  const hue = (hex) => { const c = new T.Color(hex), m = Math.max(c.r, c.g, c.b); return [c.r / m, c.g / m, c.b / m]; };
  const ray = new T.Raycaster(), face = new T.Vector3(), from = new T.Vector3(), way = new T.Vector3();
  for (const [body, top] of [["woman", "tee"], ["man", "polo"], ["nonbinary", "hoodie"], ["woman", "jacket"]]) {
    const look = { ...defaultLook, body, top, belt: true, bottom: "skirt", backpack: false, skin: 0x996849, topColor: 0x263752, bottomColor: 0xe0a63a };
    const { geometry: g, pose } = streetFigure("bike", 0, true, false, look);
    const { position, normal, color, index } = { ...g.attributes, index: g.index };
    const dyed = (i, [r, y, b]) => {
      const c = [color.getX(i), color.getY(i), color.getZ(i)], m = Math.max(...c);
      return Math.abs(c[0] / m - r) + Math.abs(c[1] / m - y) + Math.abs(c[2] / m - b) < 0.02;
    };
    const skin = hue(look.skin), clothes = [hue(look.topColor), hue(look.bottomColor)], kept = [];
    for (let i = 0; i < index.count; i += 3)
      if (clothes.some((c) => dyed(index.getX(i), c))) kept.push(index.getX(i), index.getX(i + 1), index.getX(i + 2));
    const cloth = new T.Mesh(new T.BufferGeometry().setAttribute("position", position).setIndex(kept), new T.MeshBasicMaterial({ side: T.DoubleSide }));
    const legs = Array.from({ length: position.count }, (_, i) => i).filter((i) => dyed(i, skin));
    let checked = 0;
    for (let k = 0; k < 8; k++) {
      pose(k / 8, 1, k);
      cloth.geometry.computeBoundingSphere();
      for (const i of legs) {
        from.fromBufferAttribute(position, i);
        face.fromBufferAttribute(normal, i);
        const side = Math.sign(from.x), reach = Math.hypot(from.x - side * 0.346, from.y - 3.36, from.z - 0.57);
        if (reach > 1 || from.y > 3.7) continue;
        for (const [x, y, z] of [[0, 1, 0], [side, 0, 0], [0, 0.7, -0.7], [side * 0.6, 0.5, -0.6], [side * 0.7, 0.3, 0.65], [0, 0.2, 1]]) {
          if (face.dot(way.set(x, y, z).normalize()) < 0.05 || (z === 1 && reach > 0.6)) continue;
          ray.set(from, way);
          assert(ray.intersectObject(cloth).length, `${body} ${top}: thigh shows at ${k}/8 of a turn, ${reach.toFixed(2)} ft from the hip`);
          checked++;
        }
      }
    }
    assert(checked > 300);
    g.dispose();
  }
});

test("The saddle stays under a chosen rider's hips", () => {
  const { geometry: g } = streetFigure("bike", 0, true, false, { ...defaultLook, backpack: false, topColor: 0xa02c38, bottomColor: 0xa02c38, shoes: 0xe6e3d9 });
  const p = g.attributes.position, c = g.attributes.color, saddle = [], hips = [];
  for (let i = 0; i < p.count; i++) {
    const [x, y, back] = [Math.abs(p.getX(i)), p.getY(i), p.getZ(i)];
    if (x > 0.3 || back < 0 || y < 2.98 || y > 3.8) continue;
    if (c.getX(i) > 3 * c.getZ(i)) hips.push(back);
    else if (y < 3.2) saddle.push(back);
  }
  assert(saddle.length > 6 && hips.length > 20);
  assert(Math.max(...saddle) <= Math.max(...hips) + 0.02, "no tail behind the rider");
  g.dispose();
});

test("Blocked storage and damaged settings still give a complete character", () => {
  const blocked = () => { throw new Error("denied"); };
  assert.equal(loadWalker(blocked).view, "third");
  saveWalker(blocked, { view: "first", look: defaultLook });
  for (const text of ["{", "null", "7"]) {
    const { look } = loadWalker(() => store(text));
    assert.deepEqual(readLook(look), look);
  }
  for (const text of ['{"look":{"hair":"<img>","skin":"red","beard":"yes","body":4}}'])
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
    const { geometry, rig } = streetFigure("walk", 0, true, false, look);
    const p = geometry.attributes.position.array;
    assert(p.length / 3 < 12288);
    assert(geometry.index.count < 12288 * 6);
    for (const [cycle, effort, speed] of [[0, 0, 0], [0.3, 1, WALK], [0.7, 1, RUN], [0.4, 0.5, 1]]) {
      poseWalker(rig, { cycle, effort, speed });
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

test("Feet stay planted at every speed, and the legs always reach them", () => {
  for (const speed of [1.2, 3, WALK, 6.5, 7.5, 9, 12, RUN, 32]) {
    const shape = gaitShape(speed), hip = hipPath(shape), { stride, duty, run } = shape;
    let last = null;
    for (let i = 0; i <= 400; i++) {
      const u = (i / 400) % 1, foot = footPath(u, shape);
      assert(Math.hypot(hip(u) - foot.y, foot.f) <= 2.815, `${speed} reaches its foot`);
      assert(foot.y > 0.2 && foot.y < 2.4);
      if (last) assert(Math.hypot(foot.y - last.y, foot.f - last.f) < stride / 100, "no snapping");
      last = foot;
    }
    // Flat on the ground, a shoe moves back exactly as fast as the body moves on.
    const a = footPath(duty * 0.25, shape), b = footPath(duty * 0.4, shape);
    near(a.f - b.f, stride * duty * 0.15, 1e-6);
    near(a.a, 0, 1e-6);
    const both = footPath(duty * 0.99, shape).down && footPath((duty * 0.99 + 0.5) % 1, shape).down;
    assert.equal(both, run < 0.5, "a walk always has a foot down, a run leaves the ground");
  }
  assert(120 * WALK / strideLength(WALK) < 140, "an unhurried walk");
  assert(strideLength(RUN) > 2 * strideLength(WALK), "running opens the stride");
});

test("Running keeps a real runner's rhythm, leaves the ground and follows the measured legs", () => {
  for (const speed of [9, 11, RUN]) {
    const shape = gaitShape(speed), steps = (120 * speed) / strideLength(speed);
    assert(steps > 155 && steps < 180, `${steps} steps a minute`);
    assert(shape.duty < 0.4);
    const hip = hipPath(shape), heights = Array.from({ length: 40 }, (_, i) => hip(i / 40));
    const bounce = Math.max(...heights) - Math.min(...heights);
    assert(bounce > 0.12 && bounce < 0.36, `${bounce} ft of rise and fall`);
    assert(Math.min(...heights) > 2.6, "no crouching");
    // The swinging heel folds up behind the body, then reaches ahead.
    const swing = Array.from({ length: 60 }, (_, i) => footPath(shape.duty + ((1 - shape.duty) * i) / 60, shape));
    const top = swing.reduce((best, foot) => (foot.y > best.y ? foot : best));
    assert(top.y > 1.2 && top.y < 1.9 && top.f < -0.8, `heel at ${top.y}, ${top.f}`);
    assert(Math.max(...swing.map((foot) => foot.f)) > 0.08 * speed, "reaches ahead");
  }
});

test("Every pose is finite and stands on the ground", () => {
  const { geometry, rig } = streetFigure("walk", 0, true, false, { ...defaultLook, bottom: "skirt" });
  const p = geometry.attributes.position.array;
  for (const speed of [0, 0.5, WALK, 8, RUN, 64]) for (const air of [0, 0.5, 1]) for (const rise of [-1, 0, 1]) for (let c = 0; c < 8; c++) {
    poseWalker(rig, { cycle: c / 8, speed, effort: Math.min(1, speed / 2), push: c / 4 - 1, air, rise, lead: c % 2 ? 1 : -1, land: 1 - air, head: 0.5, time: c });
    assert(p.every(Number.isFinite));
    if (!air) {
      let low = Infinity;
      for (let i = 1; i < p.length; i += 3) low = Math.min(low, p[i]);
      assert(low > -0.09 && low < 0.9);
    }
  }
});

// Hold a direction for some seconds, as the frame loop does.
function hold(m, dir, speed, seconds, { turning = true, blocked = false } = {}) {
  const dt = 1 / 60, path = [];
  for (let i = 0; i < seconds * 60; i++) {
    m = steer(m, { dir, speed, dt, turning });
    const [x, y] = blocked ? [0, 0] : m.step;
    m = stepMotion(m, { x: m.x + x, y: m.y + y, yaw: 0, dt });
    path.push(m);
  }
  return [m, path];
}

test("Walking and running pick up smoothly, then stop within a step or two", () => {
  for (const speed of [WALK, RUN]) {
    let [m, path] = hold(start(), [0, 1], speed, 3);
    near(m.drive, speed);
    assert(path[2].drive < speed * 0.5, "no jump to full speed");
    for (let i = 1; i < path.length; i++) assert(path[i].drive >= path[i - 1].drive);
    const from = m.y;
    [m] = hold(m, null, speed, 2.5);
    assert.equal(m.drive, 0);
    assert(m.y - from > 0.1 && m.y - from < 5);
    assert.equal(m.effort, 0);
    assert.equal(m.active, false, "a resting character must not keep redrawing the city");
  }
  assert.equal(footSpeed(1, false), WALK);
  assert.equal(footSpeed(2, true), 2 * RUN);
  assert(footSpeed("stroll", false) < WALK);
});

test("The character turns into a new direction, never sliding sideways or backward", () => {
  let [m] = hold(start(), [0, 1], WALK, 1), path;
  [m, path] = hold(m, [0, -1], WALK, 1.5);
  near(Math.cos(m.heading), -1, 0.001);
  for (const q of path) near(Math.hypot(...q.step), Math.max(0, q.step[0] * Math.sin(q.heading) + q.step[1] * Math.cos(q.heading)), 1e-9);
  assert(path.some((q) => q.drive < WALK * 0.6), "it slows to turn around");
  // First person sidesteps at once and keeps its view.
  const [side] = hold(start(), [1, 0], WALK, 1, { turning: false });
  assert(side.x > 3 && Math.abs(side.y) < 1e-9);
});

test("A guided walk turns the character along its path and leaves no drift", () => {
  let m = walk(start(), 4.2, 0, 120);
  near(m.heading, Math.PI / 2, 0.02);
  m = steer({ ...m, drive: 5, keyed: false }, { dir: null, speed: 5, dt: 1 / 60 });
  assert.deepEqual([m.drive, ...m.step], [0, 0, 0]);
});

test("A jump rises about two feet, lands on what is below, and cannot repeat in the air", () => {
  let m = leap(start(), 10), top = 0, n = 0;
  assert.equal(leap(m, 10), m);
  while (m.feet !== null && n++ < 200) {
    m = fly(m, 10, 1 / 60);
    top = Math.max(top, m.feet ?? 0);
  }
  assert(top > 11.8 && top < 12.4);
  assert(n > 35 && n < 55);
  assert(m.land > 0.3);
  // A bench reached at the top of the jump holds the character.
  m = leap(start(), 10);
  for (let i = 0; i < 20; i++) m = fly(m, 10, 1 / 60);
  for (n = 0; m.feet !== null; n++) m = fly(m, 11.5, 1 / 60);
  assert(n < 20);
});

test("The camera trails gently, stays out of buildings, and settles", () => {
  let m = trail(start(), { height: 10, inside: () => false, dt: 1 / 60 });
  assert.deepEqual([m.px, m.py, m.eye], [0, 0, 10]);
  m = trail({ ...m, x: 1, y: 0 }, { height: 10.5, inside: () => false, dt: 1 / 60 });
  assert(m.px > 0 && m.px < 0.5 && m.eye > 10 && m.eye < 10.3 && m.trailing);
  assert.equal(trail(m, { height: 10.5, inside: () => true, dt: 1 / 60 }).px, 1);
  for (let i = 0; i < 200; i++) m = trail(m, { height: 10.5, inside: () => false, dt: 1 / 60 });
  assert.equal(m.trailing, false);
  assert.equal(trail({ ...m, x: 40 }, { height: 10.5, inside: () => false, dt: 1 / 60 }).px, 40);
});

test("Idle eyes follow the view, but never over the shoulder", () => {
  const m = start();
  assert(gaitOf(m, 0.5).head < -0.4);
  near(gaitOf(m, Math.PI).head, 0);
});

test("A new place turns the character to the view", () => {
  let m = walk(start(), 19, 0, 60);
  m = stepMotion(m, { x: 900, y: 900, yaw: 2, dt: 1 / 60 });
  assert.equal(m.heading, 2);
  assert.equal(m.effort, 0);
  // Until the first step it follows a view that is still being aimed.
  m = stepMotion(m, { x: 910, y: 900, yaw: -1, dt: 1 / 60 });
  assert.equal(m.heading, -1);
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

test("The camera stays in front of a tree behind the character", () => {
  const reach = createTrunks([[0, -80, 24], [2000, 0, 24]]);
  near(reach(0, 0, 0, -13.5), (8 - 1.45) / 13.5, 1e-9);
  assert.equal(reach(0, 0, 0, 13.5), 1, "a tree ahead does not matter");
  assert.equal(reach(3, 0, 0, -13.5), 1, "nor does one off to the side");
  assert.equal(reach(0, -7.5, 0, -13.5), 1, "nor one the character stands beside");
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

function paving(coords, copies = 1) {
  const p = new Float32Array(coords.length * copies);
  for (let i = 0; i < p.length; i += coords.length) p.set(coords, i);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.BufferAttribute(p, 3));
  return new T.Mesh(geometry);
}

function gather(steps) {
  let next;
  do next = steps.next();
  while (!next.done);
  return next.value;
}

test("A ramp can enter the height band after its first corner, even through a shear", () => {
  const ramp = paving([-10, 95, -10, 10, 105, -10, 0, 100, 10]);
  near(levelSurfaces([ramp], 0, 0, 100).under(0, 0, 101), 100);
  ramp.matrixWorld.elements[4] = 1;
  const slope = gather(levelSurfaceSteps([ramp], 100, 0, 100));
  near(slope.under(100, 0, 101), 100);
  assert.equal(slope.under(100, 0, 99), null);
});

test("Trim bounds skip a remote group and retain a translated instance near the walker", () => {
  const mesh = new T.InstancedMesh(new T.BoxGeometry(4, 1, 4), undefined, 2);
  mesh.setMatrixAt(0, new T.Matrix4().makeTranslation(30, 100, -10));
  mesh.setMatrixAt(1, new T.Matrix4().makeTranslation(33, 100, -12));
  mesh.computeBoundingSphere();
  mesh.position.x = -180;
  mesh.updateMatrixWorld();
  let reads = 0;
  const get = mesh.getMatrixAt.bind(mesh);
  mesh.getMatrixAt = (...args) => { reads++; return get(...args); };
  assert.equal(levelSurfaces([mesh], 0, 0, 100).count, 0);
  assert.equal(reads, 0);
  near(levelSurfaces([mesh], -150, 10, 100).under(-150, 10, 102), 100.5);
  assert.equal(reads, 2);
});

test("Bounded triangle runs respect subranges, index changes and replacement attributes", () => {
  const mesh = paving([70, 0, -1, 72, 0, -1, 71, 0, 1, -1, 1, -1, 1, 1, -1, 0, 1, 1]);
  const g = mesh.geometry;
  g.setIndex(Array.from({ length: 3 * 800 }, (_, i) => i % 3));
  const patch = () => gather(levelSurfaceSteps([mesh], 0, 0, 0));
  assert.equal(patch().count, 0);
  g.index.array.set([3, 4, 5], 128 * 3);
  g.index.needsUpdate = true;
  g.setDrawRange(3, 128 * 3);
  near(patch().under(0, 0, 2), 1);
  g.setDrawRange(3, 127 * 3);
  assert.equal(patch().count, 0);
  g.setDrawRange(0, Infinity);
  const p = g.attributes.position.clone();
  for (let i = 0; i < 3; i++) p.setXYZ(i, p.getX(i) - 71, 0, p.getZ(i));
  g.setAttribute("position", p);
  assert.equal(patch().count, 800);
  assert.equal(patch().count, levelSurfaces([mesh], 0, 0, 0).count);
});

test("A position edit during a yield cannot poison the next patch", () => {
  const mesh = paving([70, 0, -1, 72, 0, -1, 71, 0, 1], 4300);
  const g = mesh.geometry, p = g.attributes.position;
  g.boundingSphere = new T.Sphere(new T.Vector3(), 90);
  const search = levelSurfaceSteps([mesh], 0, 0, 0);
  assert(!search.next().done);
  for (let i = 0; i < 3; i++) p.setX(i, p.getX(i) - 71);
  p.needsUpdate = true;
  assert.equal(gather(search).count, 1);
  assert.equal(gather(levelSurfaceSteps([mesh], 0, 0, 0)).count, 1);
});

test("An overlapping block refreshes in pieces and a superseding block retires the unfinished search", () => {
  const slab = (y, n) => paving([-100, y, -100, 100, y, -100, 0, y, 100], n);
  let time = 0;
  const foot = createFooting(() => time += 2);
  const step = (ground, east = 0) => foot.step({ ground, east, north: 0, base: 0, dt: 1 / 60 });
  near(step(slab(0.5)), 0.5);
  foot.newBlock(false);
  near(step(slab(1, 5000)), 0.5);
  assert(foot.settling);
  foot.newBlock(false);
  const replacement = slab(0.75);
  step(replacement);
  near(foot.to, 0.75);
  for (let i = 0; i < 60 && foot.settling; i++) step(replacement);
  assert(!foot.settling);
  near(foot.lift, 0.75);
  // A new patch must not let a stationary character climb another level.
  replacement.add(slab(1.6));
  foot.newBlock(false);
  near(step(replacement), 0.75);
  step(replacement, 1);
  near(foot.to, 1.6, 1e-5);
  foot.newBlock(true);
  near(step(slab(1)), 1);
  step(slab(1, 5000), 25);
  assert(foot.settling);
  near(step(slab(0.25), 50), 0.25);
  assert(!foot.settling);
});
