import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { streetFigure, sequence } from "./streetside-figure.mjs";
import { gaitShape, poseWalker } from "./walker-gait.mjs";
import { walkerPanel } from "./walker-panel.mjs";
import { WALK, RUN, choices, defaultLook, dogOptions, randomLook, readCharacter, readLook,
  writeCharacter, saveWalker, loadWalker } from "./walker.mjs";

test("Smile fits the existing room field and companion links", () => {
  const smiling = { ...defaultLook, smile: true };
  const preset = "2.3.0.1.1.4.0.1.0.0.0.33.8";
  assert.equal(writeCharacter(smiling), preset);
  assert.deepEqual(readCharacter(preset), smiling);
  const extras = choices.find(c => c.key === "extras").toggles;
  for (let bits = 0; bits < 64; bits++) {
    const flags = Object.fromEntries(extras.map(([k], i) => [k, !!(bits & (1 << i))]));
    const room = preset.replace(".33.", "." + bits + ".");
    const outfit = { ...defaultLook, ...flags };
    assert.deepEqual(readCharacter(room), outfit);
    assert.equal(writeCharacter(outfit), room);
    assert.deepEqual(readCharacter(preset.replace(".33.", "." + (bits + 64) + ".")), outfit);
    for (const [dog] of dogOptions) {
      const look = { ...outfit, dog };
      assert.equal(writeCharacter(look, { includeDog: false }), room);
      assert.deepEqual(readCharacter(writeCharacter(look)), look);
    }
  }
  const { smile, ...old } = defaultLook;
  assert.deepEqual(readLook(old), defaultLook);
  assert.deepEqual(readLook({ ...old, smile: "true" }), defaultLook);
  for (const text of [preset + ".1.1", preset + ".", preset.replace(".33.", ".-1."),
    preset.replace(".33.", ".99999999999999999."), 1, {}, null]) assert.equal(readCharacter(text), null);
});

test("editing, randomizing and undo keep the chosen companion", () => {
  const html = readFileSync(new URL("./walk.html", import.meta.url), "utf8");
  const controls = { form: {} };
  for (const name of ["random", "reset", "done"]) {
    assert.ok(html.includes("data-" + name));
    controls["[data-" + name + "]"] = {};
  }
  const look = { ...defaultLook, smile: true, dog: "lab" };
  let current, closed = false, saved;
  const box = () => ({ getItem: () => saved, setItem(_, value) { saved = value; } });
  const panel = walkerPanel({ querySelector: key => controls[key] }, {
    look, change(next) { current = next; saveWalker(box, { view: "third", look: next }); },
    close() { closed = true; },
  });
  panel.opened();
  assert.match(controls.form.innerHTML, /name="smile" checked/);
  controls.form.onchange({ target: { type: "checkbox", name: "smile", checked: false } });
  assert.equal(current.smile, false);
  assert.equal(look.smile, true);
  assert.deepEqual(loadWalker(box).look, current);
  controls["[data-random]"].onclick();
  assert.equal(current.dog, "lab");
  assert.deepEqual(readLook(current), current);
  controls["[data-reset]"].onclick();
  assert.deepEqual(current, look);
  controls["[data-done]"].onclick();
  assert.ok(closed);
});

test("heel and toe geometry reach the ground through walk and run contact", () => {
  const { geometry, rig } = streetFigure("walk", 0, true, false, { ...defaultLook, shoes: 0x9c6136 });
  const p = geometry.attributes.position.array;
  const lowest = () => {
    let low = Infinity;
    for (let i = 1; i < p.length; i += 3) low = Math.min(low, p[i]);
    return low;
  };
  poseWalker(rig, { cycle: 0, speed: 0, effort: 0 });
  const rest = p.slice();
  assert.ok(Math.abs(lowest()) < 1e-6);
  for (const speed of [WALK, RUN]) {
    const { duty } = gaitShape(speed);
    for (let i = 0; i < 60; i++) {
      const cycle = i / 60;
      poseWalker(rig, { cycle, speed, effort: 1 });
      if (cycle < duty || (cycle + .5) % 1 < duty)
        assert.ok(Math.abs(lowest()) < 1e-5, speed + " at " + cycle);
    }
  }
  poseWalker(rig, { cycle: 0, speed: 0, effort: 0 });
  assert.deepEqual(p, rest);
  geometry.dispose();
});

test("the smile changes the face but leaves the scalp and clothes untouched", () => {
  const figures = [false, true].map(smile => streetFigure("walk", 0, true, false, { ...defaultLook, smile }));
  for (const { rig } of figures) poseWalker(rig, { cycle: 0, speed: 0, effort: 0 });
  const [a, b] = figures.map(f => f.geometry.attributes.position.array);
  assert.equal(a.length, b.length);
  let changed = 0;
  for (let i = 0; i < a.length; i += 3) {
    if (a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2]) continue;
    assert.ok(a[i + 1] > 4.75 && a[i + 1] < 5.2);
    changed++;
  }
  assert.ok(changed > 30);
  figures.forEach(f => f.geometry.dispose());
});

test("nearby builds vary while preserving their height and frame at a detail boundary", () => {
  const shoulders = [];
  for (let id = 97; id < 128; id++) {
    const near = streetFigure("walk", id), far = streetFigure("walk", id, false);
    assert.equal(near.scale, far.scale);
    assert.equal(near.rig.armX, far.rig.armX);
    shoulders.push(near.rig.armX);
    assert.ok(near.geometry.attributes.position.count < 3000);
    assert.ok(far.geometry.attributes.position.count < near.geometry.attributes.position.count);
    near.geometry.dispose();
    far.geometry.dispose();
  }
  assert.ok(Math.max(...shoulders) - Math.min(...shoulders) > .15);
});

test("a customized character and a neighbor fit together in the phone batch", () => {
  const rng = sequence(762), looks = [defaultLook, { ...defaultLook, backpack: true, scarf: true,
    headphones: true, beard: true, hair: "curly", glasses: "glasses" }];
  for (let i = 0; i < 12; i++) looks.push(randomLook(rng));
  for (const look of looks) for (const role of ["walk", "bike"]) {
    const { geometry: g, rig, pose } = streetFigure(role, 0, true, false, look);
    const n = g.attributes.position.count;
    assert.ok(n + 3000 < 12288);
    assert.ok(g.index.count < n * 6);
    assert.equal(g.groups.length, 0);
    assert.ok(g.index.array.every(i => i < n));
    if (role === "walk") poseWalker(rig, { cycle: .3, speed: RUN, effort: 1, air: .6, head: .62 });
    else pose(.39);
    for (const a of Object.values(g.attributes)) assert.ok(a.array.every(Number.isFinite));
    g.dispose();
  }
});

test("Every combination of body, build and face round trips through the original room format", () => {
  const codes = new Set();
  for (const body of ["woman", "man", "nonbinary"])
    for (const build of ["regular", "slim", "broad", "full"])
      for (const face of ["classic", "oval", "round", "square"]) {
        const outfit = { ...defaultLook, body, build, face, top: "tee", belt: true };
        const code = writeCharacter(outfit);
        assert.match(code, /^\d{1,2}(?:\.\d{1,2}){12}$/);
        codes.add(code);
        assert.deepEqual(readCharacter(code), outfit);
        const walk = { ...outfit, dog: "corgi" };
        assert.deepEqual(readCharacter(writeCharacter(walk)), walk);
        assert.equal(writeCharacter(walk, { includeDog: false }), code);
        const { rig, geometry } = streetFigure("walk", 0, true, false, outfit);
        for (const head of [-.32, 0, .32]) {
          poseWalker(rig, { cycle: 0, speed: 0, effort: 0, pocket: true, head });
          assert(geometry.attributes.position.array.every(Number.isFinite));
        }
        geometry.dispose();
      }
  assert.equal(codes.size, 48);
  assert.deepEqual(readLook({ build: "other", face: null }), defaultLook);
  const rng = sequence(1979), looks = Array.from({ length: 96 }, () => randomLook(rng));
  assert.equal(new Set(looks.map(l => l.face)).size, 4);
  assert.equal(new Set(looks.map(l => l.build)).size, 4);
});
