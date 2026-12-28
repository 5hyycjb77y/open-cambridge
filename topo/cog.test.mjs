import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {levelFor, openCog, readIndex, tilesOn} from "./cog.mjs";
import others from "./other-scans.mjs";

const files = Object.entries(others).filter(([, m]) => m.file.startsWith("scans/")).map(([key, m]) => [key, m, readFileSync(new URL(`./${m.file.split("?")[0]}`, import.meta.url))]);
const slice = (b, from, to) => b.buffer.slice(b.byteOffset + from, b.byteOffset + to);
const settle = async (map, draw) => { for (let i = 0; i < 200; i++) { draw(); await new Promise(r => setTimeout(r, 1)); if (!map.busy) return; } throw new Error("never finished"); };

test("every saved map opens from its first 64 KB, and each tile is an image by itself", () => {
  for (const [key, m, file] of files) {
    const levels = readIndex(slice(file, 0, 65536));
    assert.deepEqual([levels[0].width, levels[0].height], [m.grid.width, m.grid.height], key);
    assert.ok(levels.at(-1).width <= 512 && levels.at(-1).height <= 512, "one small tile shows the whole map");
    for (const l of levels) {
      assert.equal(l.offsets.length, l.across * l.down);
      l.offsets.forEach((at, i) => {
        assert.equal(file.toString("latin1", at, at + 4) + file.toString("latin1", at + 8, at + 12), "RIFFWEBP");
        assert.ok(file.readUInt32LE(at + 4) + 8 <= l.counts[i]);
      });
    }
  }
});

test("zooming in picks a larger level, and only tiles on screen are wanted", () => {
  const levels = [4096, 2048, 1024].map(n => ({width: n, height: n, size: 512, across: n / 512, down: n / 512}));
  assert.deepEqual([100, 1024, 2048, 4096, 90000].map(w => levelFor(levels, w)), [2, 2, 1, 0, 0]);
  assert.deepEqual(tilesOn(levels[0], -512, -512, 4096, 4096, 512, 512), [[1, 1]]);
  assert.equal(tilesOn(levels[0], 0, 0, 4096, 4096, 4096, 4096).length, 64);
  assert.equal(tilesOn(levels[0], 5000, 0, 4096, 4096, 800, 800).length, 0);
  assert.deepEqual(tilesOn(levels[0], -1024, -1024, 4096, 4096, 1536, 1536)[0], [3, 3], "the middle comes first");
});

function browser(t, answer) {
  const asked = [], drawn = [], real = {fetch: globalThis.fetch, createImageBitmap: globalThis.createImageBitmap};
  const state = {asked, drawn, open: 0};
  globalThis.fetch = async (url, {headers}) => {
    const [from, to] = headers.Range.match(/\d+/g).map(Number);
    asked.push([from, to]);
    return answer(from, to + 1);
  };
  globalThis.createImageBitmap = async () => { state.open++; return {close() { state.open--; }}; };
  t.after(() => Object.assign(globalThis, real));
  state.ctx = {canvas: {width: 1125, height: 1050}, save() {}, restore() {}, setTransform() {}, drawImage(...a) { drawn.push(a.slice(5)); }};
  return state;
}
const [, , file] = files[0];

test("a phone view at full detail reads a small part of the file and covers the screen once", async t => {
  const b = browser(t, (from, to) => new Response(slice(file, from, to), {status: 206}));
  const map = openCog("map.tif");
  await map.opened;
  const box = [-5000, -4000, 11077, 9692];
  await settle(map, () => map.draw(b.ctx, ...box));
  assert.ok(b.asked.reduce((n, [from, to]) => n + to - from, 0) < 1.5e6);
  b.drawn.length = 0;
  map.draw(b.ctx, ...box);
  // Overlapping tiles would print twice as dark, and gaps would show as lines.
  const covered = b.drawn.reduce((n, [x, y, w, h]) => n + Math.max(0, Math.min(1125, x + w) - Math.max(0, x)) * Math.max(0, Math.min(1050, y + h) - Math.max(0, y)), 0);
  assert.equal(covered, 1125 * 1050);
  map.close();
  assert.equal(b.open, 0);
});

test("wandering around the map does not keep every tile", async t => {
  const b = browser(t, (from, to) => new Response(slice(file, from, to), {status: 206}));
  const map = openCog("map.tif");
  await map.opened;
  for (let x = 0; x > -9900; x -= 900) for (const y of [0, -3000, -6000]) await settle(map, () => map.draw(b.ctx, x, y, 11077, 9692));
  assert.ok(b.open <= 32 + 20, `${b.open} tiles held`);
  map.close();
});

test("a server that ignores ranges is asked only once", async t => {
  const b = browser(t, () => new Response(slice(file, 0, file.length), {status: 200}));
  const map = openCog("map.tif");
  await map.opened;
  await settle(map, () => map.draw(b.ctx, -5000, -4000, 11077, 9692));
  assert.equal(b.asked.length, 1);
  assert.equal(map.failed, false);
  map.close();
});

test("a longer index is read in full, and a broken file is not read forever", async t => {
  // One level of 100 by 100 tiles: 80 KB of index.
  const count = 10000, size = 8 + 2 + 7 * 12 + 4 + count * 8, v = new DataView(new ArrayBuffer(size));
  v.setUint32(0, 0x49492a00); v.setUint32(4, 8, true); v.setUint16(8, 7, true);
  const at = size - count * 8;
  [[256, 1, 51200], [257, 1, 51200], [259, 1, 50001], [322, 1, 512], [323, 1, 512], [324, count, at], [325, count, at + count * 4]]
    .forEach(([tag, n, value], i) => { const p = 10 + i * 12; v.setUint16(p, tag, true); v.setUint16(p + 2, 4, true); v.setUint32(p + 4, n, true); v.setUint32(p + 8, value, true); });
  const long = Buffer.concat([Buffer.from(v.buffer), Buffer.alloc(300000)]);
  let file = long;
  const b = browser(t, (from, to) => new Response(slice(file, from, Math.min(to, file.length)), {status: 206}));
  const map = openCog("map.tif");
  await map.opened;
  assert.deepEqual(b.asked, [[0, 65535], [0, 262143]]);
  assert.equal(map.ready, true);
  map.close();
  file = Buffer.from(long.subarray(0, 70000));
  await assert.rejects(openCog("map.tif").opened, RangeError);
});

test("a lost connection is reported, not retried in a loop", async t => {
  let up = true;
  const b = browser(t, (from, to) => up ? new Response(slice(file, from, to), {status: 206}) : new Response("", {status: 503}));
  const map = openCog("map.tif");
  await map.opened;
  up = false;
  const draw = () => map.draw(b.ctx, -5000, -4000, 11077, 9692);
  await settle(map, draw);
  const n = b.asked.length;
  for (let i = 0; i < 5; i++) { draw(); await new Promise(r => setTimeout(r, 1)); }
  assert.equal(b.asked.length, n);
  assert.equal(map.failed, true);
  map.close();
});
