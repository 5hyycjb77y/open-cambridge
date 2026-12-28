import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { avenueGlass, displaySeed } from "./avenue-glass.mjs";
import { facadeBatches } from "./avenue-batches.mjs";
import { smokedBlinds, screenedGlass } from "./screened-glass.mjs";
import { glassBlock } from "./glass-blocks.mjs";
import { roofField } from "./avenue-light.mjs";
import { dispose } from "./dispose.js";
import { createLighting } from "./lighting.js";

// Record the draw operations so we can check deterministic artwork without
// requiring a browser, display or native canvas module in the offline suite.
function canvasMock(t) {
  const createElement = t.mock.fn(() => {
    const commands = [];
    const ctx = {};
    for (const key of [
      "setTransform",
      "fillRect",
      "rect",
      "clip",
      "rotate",
      "translate",
      "scale",
      "beginPath",
      "save",
      "restore",
      "fill",
      "ellipse",
    ]) {
      ctx[key] = (...args) => commands.push([key, ...args, ctx.fillStyle?.stops ?? ctx.fillStyle]);
    }
    ctx.createLinearGradient = ctx.createRadialGradient = (...args) => ({
      stops: [args],
      addColorStop(offset, color) {
        this.stops.push([offset, color]);
      },
    });
    return { getContext: () => ctx, commands };
  });
  globalThis.document = { createElement };
  t.after(() => {
    delete globalThis.document;
  });
  return createElement;
}

test("a fixed shop window samples the same part of a roof texel across block changes", t => {
  canvasMock(t);
  for (const mobile of [true, false]) {
    const sample = (x, y) => {
      const field = roofField([], x, y, mobile, () => 0);
      const { image } = field.texture;
      const [, sx, , , sy, dx, dy] = image.commands[0];
      assert.ok(Number.isInteger(dx) && Number.isInteger(dy));
      assert.equal(dx, image.width / 2 - field.center.x * sx);
      assert.equal(dy, image.height / 2 + field.center.y * sy);
      // The reflected roof is in world coordinates, not block coordinates.
      const u = (3009.57 - field.center.x) / field.span * image.width;
      const v = (5033.98 - field.center.y) / field.span * image.height;
      field.texture.dispose();
      return [u, v];
    };
    const a = sample(3107.79, -4907.68), b = sample(3009.57, -5033.98);
    for (let i = 0; i < 2; i++)
      assert.ok(Math.abs(a[i] - b[i] - Math.round(a[i] - b[i])) < 1e-9);
  }
});

function block() {
  const model = new T.Mesh();
  const light = createLighting(
    new T.DirectionalLight(),
    new T.HemisphereLight(),
    model,
    new T.FogExp2(),
    new T.Color(),
  );
  const field = { texture: new T.Texture(), center: new T.Vector2(2187, 4507), span: 1600 };
  return { light, field };
}

test("shop displays remain in one illustrated family across adjacent panes", () => {
  const names = ["Pill Hardware", "Central Square Florist", "DUNKIN’", "Leader Bank"];
  for (const label of ["CÀ PHÊ COLLECTIVE", "CAFFÈ NERO", "JAHO"])
    assert.equal(displaySeed(label, 0.4), displaySeed("Cafe", 0.4));
  for (const [index, label] of names.entries()) {
    for (const seed of [0, 0.1, 0.5, 0.99, 1]) {
      assert.equal(Math.floor(Math.fround(displaySeed(label, seed)) * 4), index);
    }
    assert.notEqual(displaySeed(label, 0.1), displaySeed(label, 0.3));
  }
});

test("one atlas per active resolution, with ownership separate from the block height field", (t) => {
  const create = canvasMock(t);
  const { light, field } = block();
  const first = avenueGlass(T, light.windowSky, field, false);
  const second = avenueGlass(T, light.windowSky, field, false);
  const phone = avenueGlass(T, light.windowSky, field, true);
  const atlas = first.uniforms.bwInterior.value;
  const small = phone.uniforms.bwInterior.value;
  assert.equal(create.mock.callCount(), 2);
  assert.equal(atlas, second.uniforms.bwInterior.value);
  assert.notEqual(atlas, small);
  assert.equal(small.image.width, atlas.image.width / 2);
  assert.equal(small.image.height, atlas.image.height / 2);
  assert.equal(small.flipY, false);
  assert.equal(atlas.colorSpace, T.SRGBColorSpace);
  assert.equal(atlas.image.commands.filter(([op]) => op === "clip").length, 48);
  assert.equal(atlas.image.height, 12 * 160);
  assert.equal(phone.defines.COMPACT_GLASS, 1);
  const disposed = [];
  for (const texture of [atlas, small, field.texture])
    texture.addEventListener("dispose", () => disposed.push(texture));
  const firstBlock = new T.Group();
  firstBlock.add(new T.Mesh(new T.PlaneGeometry(), first));
  dispose(firstBlock);
  first.dispose();
  assert.equal(disposed.length, 0);
  second.dispose();
  phone.dispose();
  assert.deepEqual(disposed, [atlas, small]);
  const reloaded = avenueGlass(T, light.windowSky, field, false);
  assert.notEqual(reloaded.uniforms.bwInterior.value, atlas);
  assert.deepEqual(reloaded.uniforms.bwInterior.value.image.commands, atlas.image.commands);
  reloaded.dispose();
});

test("windows keep the live block and lighting references across preset changes", (t) => {
  canvasMock(t);
  const { light, field } = block();
  const material = avenueGlass(T, light.windowSky, field);
  assert.ok(material.fog);
  assert.equal(material.uniforms.roof.value, field.texture);
  assert.equal(material.uniforms.fieldCenter.value, field.center);
  assert.equal(material.uniforms.fieldSpan.value, field.span);
  light.set("morning", false);
  const before = material.uniforms.towardSun.value.clone();
  light.set("golden", false);
  assert.ok(before.distanceTo(material.uniforms.towardSun.value) > 1);
  light.set("rain", false);
  assert.equal(material.uniforms.dusk.value, 1);
  light.set("live", false, false, { name: "rain", offset: [50, -120, 84], nightFactor: 0.9 });
  assert.equal(material.uniforms.nightFactor.value, 0.9);
  material.dispose();
});

test("glass finishes share the pane mesh and only compile on the blocks that need them", (t) => {
  canvasMock(t);
  const { light, field } = block();
  for (const mobile of [false, true]) for (const kind of [1, glassBlock, screenedGlass, smokedBlinds]) {
    const group = new T.Group(), batches = facadeBatches(group, light.windowSky, field, mobile);
    const panel = (row, x, k) => batches.writer({ X: 0, Y: 0, u: 1, v: 0, w: 25, row })
      .glass(x, .8, .3, 8, 10, k);
    panel(9703, 3, 5);
    panel(13288, 12, kind);
    batches.finish();
    assert.equal(group.children.length, 1);
    const [mesh] = group.children;
    assert.deepEqual([...mesh.userData.rows], [9703, 9703, 13288, 13288]);
    const pane = mesh.geometry.getAttribute("room");
    assert.equal(pane.count, 8);
    for (let i = 0; i < 8; i++) assert.equal(pane.getW(i), i < 4 ? 5 : kind);
    assert.equal(mesh.material.defines.SCREENED_GLASS, kind === screenedGlass || kind === smokedBlinds ? 1 : undefined);
    assert.equal(mesh.material.defines.BLOCK_GLASS, kind === glassBlock ? 1 : undefined);
    assert.equal(mesh.material.uniforms.roof.value, field.texture);
    assert.equal(mesh.material.transparent, false);
    mesh.geometry.dispose();
    mesh.material.dispose();
  }
});

test("opaque glass keeps the wall basis, room seed and triangle owners through an angled return", t => {
  canvasMock(t);
  const group = new T.Group(), field = { center: { x: 0, y: 0 }, span: 1200 };
  const layer = facadeBatches(group, {}, field, true, "District");
  const wall = { X: 10, Y: -4, base: 3, u: 1, v: 0, row: 27 };
  const pen = layer.writer(wall);
  pen.glass(5, 1, .5, 2, 4, 1, .25);
  pen.glass(5, 1, .5, .12, 4, 1, .25); // Too thin to draw.
  layer.writer({ ...wall, row: 91 }).glass(6, 2, .25, 4, 3, 2, .75, Math.PI / 2);
  layer.finish();
  assert.equal(group.children.length, 1);
  const [mesh] = group.children;
  const { position, normal, uv, room } = mesh.geometry.attributes;
  assert.deepEqual([...mesh.userData.rows], [27, 27, 91, 91]);
  assert.deepEqual(mesh.geometry.index.array, new Uint16Array([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]));
  assert.deepEqual([...position.array], [
    14, 4, 4.5, 16, 4, 4.5, 16, 8, 4.5, 14, 8, 4.5,
    16, 5, 6.25, 16, 5, 2.25, 16, 8, 2.25, 16, 8, 6.25,
  ]);
  for (let i = 0; i < 8; i++) {
    assert.deepEqual([...room.array.slice(4 * i, 4 * i + 4)], i < 4 ? [2, 4, .25, 1] : [4, 3, .75, 2]);
    assert.equal(normal.getX(i), i < 4 ? 0 : 1);
    assert.equal(normal.getY(i), 0);
    assert.ok(Math.abs(normal.getZ(i) - (i < 4 ? 1 : 0)) < 1e-6);
  }
  for (let i = 0; i < 2; i++) assert.deepEqual([...uv.array.slice(i * 8, i * 8 + 8)], [0, 0, 1, 0, 1, 1, 0, 1]);
  dispose(group);
});

test("glass reserves the primitive restart index at 16,384 panes", () => {
  const field = { center: { x: 0, y: 0 }, span: 1200 };
  for (const [count, Index] of [[16383, Uint16Array], [16384, Uint32Array]]) {
    const group = new T.Group();
    const layer = facadeBatches(group, {}, field, false);
    const pen = layer.writer({ X: 0, Y: 0, u: 1, v: 0, row: 22 });
    for (let i = 0; i < count; i++) pen.clearGlass(i % 128, i >> 7, .3, .8, .8);
    layer.finish();
    const mesh = group.children[0], indices = mesh.geometry.index.array;
    assert.ok(indices instanceof Index);
    assert.equal(indices.length, count * 6);
    assert.equal(indices.at(-1), count * 4 - 1);
    assert.equal(mesh.userData.rows.at(-1), 22);
    dispose(group);
  }
});
