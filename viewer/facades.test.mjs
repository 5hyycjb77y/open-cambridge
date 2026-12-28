import { test } from "node:test";
import assert from "node:assert/strict";
import { facadeCanvas, facadeCanvasSteps, setCanvasFactory } from "./facades.js";
import { finishNow } from "./slices.mjs";

test("a cancelled or overlapping wall tile publishes only a complete canvas and its own glass mask", t => {
  const gradient = () => ({ addColorStop() {} });
  setCanvasFactory((width, height) => {
    const masks = [];
    const pixels = (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) });
    const ctx = new Proxy({
      createImageData: pixels,
      createLinearGradient: gradient,
      createRadialGradient: gradient,
      getImageData: (x, y, w, h) => pixels(w, h),
      putImageData(image, x, y) {
        if (image.data[3] === 128) masks.push([x, y, image.data.length]);
      },
    }, { get(target, name) { return target[name] ?? (() => {}); } });
    return { width, height, masks, getContext: () => ctx };
  });
  t.after(() => setCanvasFactory(null));

  const cancelled = facadeCanvasSteps("glass");
  assert.equal(cancelled.next().done, false);
  cancelled.return();

  const a = facadeCanvasSteps("glass"), b = facadeCanvasSteps("glass", 1, true);
  assert.equal(a.next().done, false);
  assert.equal(b.next().done, false);
  const tile = finishNow(a);
  const blank = finishNow(b);
  assert.equal(tile.masks.length, 2);
  assert.deepEqual(blank.masks, []);
  assert.equal(facadeCanvas("glass", 4), tile);

  const stale = facadeCanvasSteps("brick", 3);
  assert.equal(stale.next().done, false);
  const fresh = facadeCanvas("brick", -1);
  assert.ok(fresh.masks.length);
  assert.equal(finishNow(stale), fresh);
  assert.equal(facadeCanvas("brick", 3), fresh);
});
