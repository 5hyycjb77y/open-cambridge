import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as T from "three";
import { streetRenderer } from "./street-renderer.mjs";
import { point } from "./junctions.mjs";
import { inWater as onSurface } from "./walk-trains.js";
import prospect from "./study-sites/broadway-prospect.mjs";

test("Fast frames render directly; slow playback reuses only the stationary color and depth", () => {
  const city = new T.Scene(), camera = new T.PerspectiveCamera();
  camera.layers.enable(1);
  const canvas = Object.assign(new EventTarget(), { width: 800, height: 600 });
  const passes = [];
  let resolves = 0, copies = 0;
  let target, ratio = 1, width = 800, error = 0, viewport = 800;
  const context = {
    NO_ERROR: 0,
    isContextLost: () => false,
    bindFramebuffer() {},
    readPixels(x, y, w, h, format, type, bytes) {
      assert.deepEqual([x, y, w, h, bytes.length], [0, 0, 1, 1, 4]);
      assert.equal(passes.at(-1), "street");
      resolves++;
    },
    getError: () => error,
    blitFramebuffer() {
      assert.equal(resolves, ++copies);
      assert.equal(target.width, canvas.width);
      assert.equal(target.height, canvas.height);
      assert.ok(target.depthTexture.isDepthTexture);
    },
  };
  const renderer = {
    domElement: canvas,
    getContext: () => context,
    shadowMap: { needsUpdate: true },
    getSize: (size) => size.set(width, 600),
    getPixelRatio: () => ratio,
    setPixelRatio(value) {
      ratio = value;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(600 * ratio);
      viewport = Math.round(width * ratio);
    },
    setRenderTarget(value) {
      target = value;
      viewport = value?.width ?? canvas.width;
    },
    render(scene, view) {
      assert.ok(!target);
      assert.equal(viewport, canvas.width);
      passes.push({ 1: "street", 2: "traffic", 3: "all" }[view.layers.mask]);
      this.shadowMap.needsUpdate = false;
    },
  };
  const draw = streetRenderer(renderer, city, camera);
  function frame(dt) {
    passes.length = 0;
    draw(dt);
    assert.equal(camera.layers.mask, 3);
    return passes.join("+");
  }
  for (const dt of [0, 0.2, 0.016, 0.016, 0.016, 0.016]) assert.equal(frame(dt), "all");
  assert.equal(city.children.length, 0);
  for (let i = 0; i < 10; i++) frame(0.1);
  assert.equal(frame(0.016), "traffic");
  assert.equal(resolves, 1);
  assert.equal(city.children.length, 1);
  const rebuild = () => {
    const count = resolves;
    assert.equal(frame(0.1), "street+traffic");
    assert.equal(frame(0.1), "traffic");
    assert.equal(resolves, count + 1);
  };
  camera.position.x++;
  rebuild();
  camera.rotateY(0.3);
  rebuild();
  camera.setViewOffset(width, 600, 171, 0, width, 600);
  rebuild();
  renderer.shadowMap.needsUpdate = true;
  rebuild();
  canvas.dispatchEvent(new Event("webglcontextrestored"));
  rebuild();
  canvas.width = width = 3200;
  rebuild();
  assert.ok(ratio < 1);
  canvas.width = width = 800;
  rebuild();
  assert.equal(ratio, 1);
  error = 1282;
  canvas.dispatchEvent(new Event("webglcontextrestored"));
  assert.equal(frame(0.1), "street+all");
  assert.equal(frame(0.1), "all");
  assert.equal(city.children.length, 0);
});

test("Reverse Broadway & Prospect camera stands on a sidewalk clear of near tree trunks", () => {
  const streets = JSON.parse(gunzipSync(readFileSync(new URL("../walk/streets.json.gz", import.meta.url))));
  const [x, y] = point(prospect, "E", ...prospect.reverseCurb);
  assert.ok(onSurface(x, y, streets.walks));
  const heading = Math.atan2(...prospect.east) - 0.285 + Math.PI;
  for (const [tx, ty] of streets.trees) {
    const dx = tx / 10 - x, dy = ty / 10 - y;
    if (Math.hypot(dx, dy) > 25) continue;
    const alignment = (dx * Math.sin(heading) + dy * Math.cos(heading)) / Math.hypot(dx, dy);
    assert.ok(alignment < Math.cos(0.15));
  }
});
