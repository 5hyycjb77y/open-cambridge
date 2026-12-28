import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as T from "three";
import { avenueBridge, bridgeBackdrop } from "./avenue-bridge.mjs";
import { dispose } from "./dispose.js";
import { finishNow } from "./slices.mjs";
import { smootSteps, footprint, layout, marks, smootStation, SMOOT } from "./smoots.mjs";

const paths = JSON.parse(gunzipSync(readFileSync(new URL("../walk/streets.json.gz", import.meta.url)))).paths;
const streets = { paths };
const path = paths.find(([name]) => name === "Harvard Bridge");
const original = JSON.stringify(path);
const map = new T.Texture();
const mats = { pave: { mat: { map } } };

test("bridge uses the Harvard Bridge edge adjoining Massachusetts Avenue, including the last GIS node", () => {
  assert.deepEqual(path.slice(3), [1673, 1661]);
  assert(paths.some(([name, p]) => name === "Massachusetts Ave" && p[0] === 52985 && p[1] === -75540));
  const group = new T.Group();
  const m = avenueBridge(group, streets, 6007.3, -9528.2, mats, false);
  const p = m.localToWorld(new T.Vector3(1984.92256776, 0, 0));
  assert(Math.abs(p.x - 6007.3) < 0.001 && Math.abs(p.z - 9528.2) < 0.001);
  const deck = m.getObjectByName("Bridge deck").geometry;
  deck.computeBoundingBox();
  assert(deck.boundingBox.min.x < 0 && deck.boundingBox.max.x > 1985);
  assert.equal(JSON.stringify(path), original);
  assert(m.getObjectByName("Bridge lanes"));
  assert(m.getObjectByName("Bridge walkers and cyclists"));
  dispose(group);
});

test("no scenery away from the crossing or on unrelated street networks", () => {
  const group = new T.Group();
  avenueBridge(group, streets, 2187, -4507, mats, false);
  avenueBridge(group, { paths: [] }, 5323, -7665, mats, false);
  assert.equal(group.children.length, 0);
});

test("finite, bounded batches on the long span, without owning the street map", () => {
  let disposed = false;
  map.addEventListener("dispose", () => (disposed = true));
  const totals = [];
  for (const mobile of [false, true]) {
    const group = new T.Group();
    const bridge = avenueBridge(group, streets, 5571.2, -8340.8, mats, mobile);
    let tris = 0;
    // Two of these are the made-up Back Bay blocks and trees that Walk swaps for boston.mjs.
    assert(bridge.children.length <= 14);
    for (const m of bridge.children) {
      const pos = m.geometry.attributes.position;
      assert(pos.array.every(Number.isFinite), m.name);
      if (m.isInstancedMesh) assert(m.instanceMatrix.array.every(Number.isFinite), m.name);
      tris += ((m.geometry.index?.count ?? pos.count) * (m.count ?? 1)) / 3;
    }
    assert(tris < 235000);
    totals.push(tris);
    dispose(group);
    assert.equal(disposed, false);
  }
  assert(totals[1] < totals[0]);
});

test("only local overlapping fence instances are replaced, leaving the municipal source alone", () => {
  const ground = new T.Group(),
    life = new T.Group();
  const fences = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 2);
  fences.name = "Mapped fences, hedges and walls";
  fences.setMatrixAt(0, new T.Matrix4().makeTranslation(5352, 1, 7654));
  fences.setMatrixAt(1, new T.Matrix4().makeTranslation(5021, 1, 7552));
  const second = fences.clone();
  ground.add(fences, second);
  const g = new T.BufferGeometry();
  g.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      [5200, -0.13, 7600, 5200, -0.13, 7900, 5500, -0.13, 7800, 5200, 0.025, 7100],
      3,
    ),
  );
  g.setIndex([0, 1, 2, 3, 0, 2]);
  const mesh = new T.Mesh(g, new T.MeshBasicMaterial());
  mesh.name = "Curbs, paint and water";
  ground.add(mesh);
  avenueBridge(life, streets, 5322.9, -7665, mats, false, ground);
  assert.equal(life.getObjectByName("Charles River").geometry.index.count, 3);
  assert.equal(g.index.count, 6);
  assert.equal(fences.count, 1);
  assert.equal(second.count, 1);
  assert.equal(second.instanceMatrix.array[12], 5021);
  assert.equal(fences.instanceMatrix.array[12], 5021);
  dispose(life);
  dispose(ground);
});

test("Smoot marks count down toward Boston at their own stations on the upstream walk", () => {
  assert.equal(marks.length, 54);
  assert(Math.abs(smootStation(81) - smootStation(82) - SMOOT) < 1e-9);
  // The count reaches zero at the Boston end of the drawn deck.
  assert(Math.abs(smootStation(0) - 1994) < 12);
  for (let i = 1; i < marks.length; i++) assert(marks[i].at < marks[i - 1].at);
  const group = new T.Group();
  const bridge = avenueBridge(group, streets, 5571.2, -8340.8, mats, false);
  const mesh = bridge.getObjectByName("Smoot marks and plaque"),
    p = mesh.geometry.attributes.position;
  assert.equal(p.count, 4 * (marks.length + 1));
  marks.forEach((m, i) => {
    const at = [0, 1, 2, 3].map((k) => new T.Vector3().fromBufferAttribute(p, 4 * i + k));
    assert(Math.abs((at[0].x + at[1].x) / 2 - smootStation(m.at)) < 1e-3);
    // Between the curb and the rail, reading toward Cambridge.
    for (const v of at) assert(-v.z < -25 && -v.z > -36, `${m.at}: ${-v.z}`);
    assert(at[0].x > at[1].x && at[3].z > at[0].z);
  });
  dispose(group);
});

test("Smoot paint survives a cancelled block and retires with the last bridge at each scale", (t) => {
  const previous = globalThis.document, previousPath = globalThis.Path2D;
  globalThis.Path2D = class {
    rect() {}
    ellipse() {}
  };
  const sheets = [];
  globalThis.document = {
    createElement(tag) {
      assert.equal(tag, "canvas");
      let chips = 0;
      const ctx = {
        arc() {
          if (this.globalCompositeOperation === "destination-out") chips++;
        },
      };
      for (const method of "beginPath clip ellipse fill fillRect fillText lineTo moveTo rect restore save scale stroke strokeRect translate".split(" "))
        ctx[method] = () => {};
      const sheet = { getContext: () => ctx, get chips() { return chips; } };
      sheets.push(sheet);
      return sheet;
    },
  };
  t.after(() => {
    if (previousPath === undefined) delete globalThis.Path2D;
    else globalThis.Path2D = previousPath;
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  });

  const build = (mobile = true) => {
    const group = new T.Group();
    const steps = smootSteps(group, { mid: () => 0, grade: () => 0, mobile });
    return { group, steps };
  };
  const partial = build();
  while (!sheets[0]?.chips) assert.equal(partial.steps.next().done, false);
  assert.ok(sheets[0].chips < 2000, "yield partway through the wear pattern");
  assert.equal(partial.group.children.length, 0);
  partial.steps.return();
  dispose(partial.group);

  const finish = ({ group, steps }) => {
    finishNow(steps);
    return group.children[0].material.map;
  };
  // A forced visit can arrive between two checkpoints on approach.
  // It must finish the same drawing and never display a partial sheet.
  const current = build(), next = build(), desktop = build(false);
  while (!sheets[1]?.chips) assert.equal(next.steps.next().done, false);
  const paint = finish(current);
  assert.equal(paint.image, sheets[1]);
  assert.equal(next.group.children.length, 0);
  assert.notEqual(paint.image, sheets[0]);
  assert.equal(paint.image.chips, 187431);
  assert.equal(paint.colorSpace, T.SRGBColorSpace);
  assert.equal(paint.anisotropy, 8);
  const size = (map) => [map.image.width, map.image.height];
  assert.deepEqual(size(paint), [1344, 1546]);
  const large = finish(desktop);
  assert.deepEqual(size(large), [2044, 2351]);
  assert.equal(large.image.chips, paint.image.chips);

  let smallReleased = 0, largeReleased = 0;
  paint.addEventListener("dispose", () => smallReleased++);
  large.addEventListener("dispose", () => largeReleased++);
  const abandoned = build();
  assert.equal(finish(abandoned), paint);
  dispose(abandoned.group);
  assert.equal(finish(next), paint);
  assert.equal(sheets.length, 3);
  dispose(current.group);
  dispose(desktop.group);
  assert.equal(largeReleased, 1);
  assert.equal(smallReleased, 0);
  dispose(next.group);
  assert.equal(smallReleased, 1);

  const approach = build(), revisit = build();
  while (!sheets[3]?.chips) assert.equal(approach.steps.next().done, false);
  const fresh = finish(revisit);
  assert.notEqual(fresh, paint);
  fresh.addEventListener("dispose", () => smallReleased++);
  dispose(revisit.group);
  assert.equal(smallReleased, 1);
  approach.steps.return();
  assert.equal(smallReleased, 2);
  assert.equal(sheets.length, 4);
});

test("no two marks share a place in the paint sheet", () => {
  const { cells, width, height } = layout();
  assert(width <= 28 && height <= 34);
  for (const a of cells) {
    assert(a.x >= 0 && a.x + a.w <= width && a.y + a.h <= height + 1e-9);
    for (const b of cells)
      if (a !== b) assert(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y);
  }
  // Neighboring marks keep clear of each other on the walk as well.
  for (let i = 1; i < marks.length; i++) {
    const gap = smootStation(marks[i].at) - smootStation(marks[i - 1].at);
    assert(gap > 1.6, `${marks[i].at}`);
  }
  for (const m of marks) assert(footprint(m).every((n) => n > 0));
});

test("the distant bank continues along Memorial Drive after the bridge furniture ends", () => {
  const group = new T.Group(), outside = new T.Group();
  const bridge = avenueBridge(group, streets, 4921.5, -7735.7, mats, true);
  assert.ok(bridge);
  const supports = bridgeBackdrop(outside, streets, 4785.2, -7811.5, true);
  assert.equal(outside.children[0].children.length, 6);
  const full = bridge.getObjectByName("Bridge girders and piers");
  assert.equal(outside.getObjectByName(full.name), supports);
  assert.ok(supports.geometry.index.count < full.geometry.index.count / 2);
  for (const m of [full, supports]) m.geometry.computeBoundingBox();
  const close = full.geometry.boundingBox, distant = supports.geometry.boundingBox;
  // The omitted stiffeners overhang the first girder by 0.3 ft.
  assert.deepEqual(distant.max, close.max);
  assert.ok(distant.min.distanceTo(close.min) < .31);
  assert.equal(distant.min.y, close.min.y);
  for (const name of ["Back Bay backdrop", "Back Bay stand-in", "Back Bay stand-in trees", "Back Bay towers", "Esplanade canopy"]) {
    const a = bridge.getObjectByName(name), b = outside.getObjectByName(name);
    assert.deepEqual(b.instanceMatrix.array, a.instanceMatrix.array);
    assert.deepEqual(b.instanceColor.array, a.instanceColor.array);
    a.updateWorldMatrix(true, false);
    b.updateWorldMatrix(true, false);
    assert.deepEqual(a.matrixWorld.elements, b.matrixWorld.elements);
  }
  assert.equal(outside.getObjectByName("Bridge deck"), undefined);
  bridgeBackdrop(outside, streets, 0, 0, true);
  assert.equal(outside.children.length, 1);
  dispose(group);
  dispose(outside);
});

test("the bridge overlaps actors and clips the far ends without changing the skyline", () => {
  const a = new T.Group(), b = new T.Group(), c = new T.Group();
  const [x, y] = [5322.9, -7665];
  const at = t => [x + t * .3448, y - t * .9387];
  const first = avenueBridge(a, streets, ...at(420), mats, true);
  const second = avenueBridge(b, streets, ...at(576), mats, true);
  const third = avenueBridge(c, streets, ...at(732), mats, true);
  const skyline = "Back Bay backdrop", people = "Bridge walkers and cyclists";
  assert.deepEqual(first.getObjectByName(skyline).instanceMatrix.array,
    third.getObjectByName(skyline).instanceMatrix.array);
  const panels = third.children.filter(child => child.name === "Bridge rails and posts");
  assert.equal(panels.length, 3);
  for (const mesh of panels) {
    assert(mesh.count > 0 && mesh.frustumCulled);
    const m = mesh.instanceMatrix.array;
    for (let i = 12; i < m.length; i += 16)
      assert.equal(m[i] < 567 ? 0 : m[i] > 897 ? 2 : 1, panels.indexOf(mesh));
  }
  const actors = first.getObjectByName(people);
  const saved = actors.geometry.attributes.position.array.slice();
  const program = { ...T.ShaderLib.lambert };
  actors.material.onBeforeCompile(program);
  assert.match(program.vertexShader, /bridgeRange/);
  assert.match(program.fragmentShader, /vViewPosition/);
  const count = mesh => {
    const p = mesh.geometry.attributes.position;
    let seen = 0;
    for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i) - 576) < 220) seen++;
    return seen;
  };
  const n = count(actors);
  assert(n > 100);
  assert.equal(n, count(second.getObjectByName(people)));
  assert.equal(n, count(third.getObjectByName(people)));
  actors.geometry.translate(0, 12, 0);
  dispose(a);
  const again = new T.Group();
  const repeated = avenueBridge(again, streets, ...at(420), mats, true);
  assert.deepEqual(repeated.getObjectByName(people).geometry.attributes.position.array, saved);
  for (const group of [b, c, again]) dispose(group);
});
