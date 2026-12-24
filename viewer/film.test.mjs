import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";

const markup = readFileSync(new URL("walk.html", import.meta.url), "utf8");
const curve = markup.match(/<filter id="filmCurve"[^>]*>[\s\S]+?<\/filter>/)[0];
const matrix = curve.match(/<feColorMatrix type="matrix" values="([^"]+)"/)[1].trim().split(/\s+/).map(Number);
const channels = Array.from(curve.matchAll(/<feFunc[RGB] type="table" tableValues="([^"]+)"/g), m => m[1].split(" ").map(Number));

test("the film filter acts on the scene alone and keeps opacity and neutral gray", () => {
  assert.match(markup, /#scene\.film \{ filter: url\("#filmCurve"\); \}/);
  assert.match(curve, /color-interpolation-filters="linearRGB"/);
  assert.deepEqual(matrix.slice(15), [0, 0, 0, 1, 0]);
  assert.equal(channels.length, 3);
  for (const [i, channel] of channels.entries()) {
    assert.equal(channel.length, 17);
    assert.deepEqual(channel, channels[0]);
    assert.ok(channel.every((v, j) => !j || v > channel[j-1]));
    const row = matrix.slice(5 * i, 5 * i + 3);
    assert.ok(Math.abs(row.reduce((a,b) => a+b)-1) < 0.00001);
  }
});

test("linear RGB patches round to the intended display colors", () => {
  for (const [rgb, expected] of [
    [[0,0,0], [0,0,0]], [[1,1,1], [255,255,255]], [[0.18,0.18,0.18], [118,118,118]],
    [[0.30499,0.04817,0.02956], [156,55,41]], [[0.06125,0.11444,0.0319], [63,93,43]],
    [[0.37626,0.30499,0.24228], [171,154,136]], [[0.87137,0.85499,0.7913], [243,241,234]],
    [[0.15593,0.24228,0.30499], [108,137,155]],
  ]) {
    const result = channels.map((t,i) => {
      const v = rgb.reduce((v,c,j) => v + c*matrix[5*i+j], 0);
      const x = Math.max(0,Math.min(1,v))*16;
      const j = Math.min(15, Math.floor(x));
      const c = t[j] + (t[j+1]-t[j])*(x-j);
      return Math.round(255*(c <= 0.0031308 ? c*12.92 : 1.055*c**(1/2.4)-0.055));
    });
    assert.deepEqual(result, expected);
  }
});
