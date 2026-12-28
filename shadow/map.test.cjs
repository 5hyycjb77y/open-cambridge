// Run with node --test shadow/map.test.cjs. No GIS download or browser required.
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');
const { makeMap, palette } = require('./map.js');

// Probe one pixel in every canvas, including the offscreen shadow masks. Only
// opaque path interiors matter here. Ignore labels, strokes and antialiasing.
function probe(x, y) {
  const canvas = { color: null, getContext: () => ctx };
  let paths;
  function paint(color) {
    if (!color) return;
    if (ctx.globalCompositeOperation === 'source-in' && !canvas.color) return;
    canvas.color = ctx.globalCompositeOperation === 'destination-out' ? null : color;
  }
  const ctx = new Proxy(
    {
      canvas,
      beginPath: () => (paths = []),
      moveTo: (u, v) => paths.push([[u, v]]),
      lineTo: (u, v) => paths.at(-1)[0].push(u, v),
      fill() {
        if (E.inside(x, y, paths)) paint(this.fillStyle);
      },
      fillRect(u, v, w, h) {
        if (u <= x && x < u + w && v <= y && y < v + h) paint(this.fillStyle);
      },
      drawImage: (source) => paint(source.color),
      measureText: () => ({ width: 0 }),
    },
    { get: (target, key) => target[key] ?? (() => {}) },
  );
  return canvas;
}

// Off-center footprint in Cambridge State Plane feet. Its neighbor masks part
// of the taller building's noon shadow, which must not count as new shade.
const x = 765790,
  y = 2958980;
function square(east, north, r) {
  const u = x + east,
    v = y + north;
  return [[[u - r, v - r, u + r, v - r, u + r, v + r, u - r, v + r]]];
}
function scene(before, after, z = 0) {
  const city = {
    streets: [],
    roads: [],
    parks: [],
    parcels: [],
    water: [],
    buildings: [
      { row: 1, h: before, polys: square(20, 15, 10) },
      { row: 2, h: 20, polys: square(12, 39, 5) },
    ],
  };
  const cfg = { changes: [{ row: 1, h: after }], cap: 35, target: { z, polys: square(0, 0, 100) } };
  const study = E.prepare(E.dataset(city), cfg);
  const map = makeMap(E, city);
  const view = { x, y, scale: 2 };
  function sample(hour, east, north) {
    const sun = E.sun(study.m.loc, '2026-09-22', hour * 60);
    const createElement = () => probe(250 + east * 2, 225 - north * 2);
    const canvas = createElement();
    globalThis.document = { createElement };
    try {
      map.render(canvas, 500, 450, 1, view, study.m, cfg, 'diff', sun, study, null, [], true);
    } finally {
      delete globalThis.document;
    }
    return [study.shade(sun, [x + east, y + north]) & 3, canvas.color];
  }
  return { sample, map, model: study.m, cfg };
}

test('north projects up and the proposal covers its own mask', () => {
  const { sample } = scene(20, 50);
  assert.equal(sample(9, 20, 15)[1], palette.proposal);
  assert.notEqual(sample(9, 20, -15)[1], palette.proposal);
});

test('morning and afternoon shadow limits, overlap and removal agree with the ground rays', () => {
  const { sample } = scene(20, 50);
  const ground = sample(9, 20, -15)[1];
  // The 50 ft roof projects about 94 ft west / 45 ft north at 9, and
  // 48 ft east / 46 ft north at 3. Check both sides of each projected end.
  assert.deepEqual(sample(9, -70, 57), [2, palette.added]);
  assert.deepEqual(sample(9, -90, 68), [0, ground]);
  assert.deepEqual(sample(15, 67, 59), [2, palette.added]);
  assert.deepEqual(sample(15, 85, 76), [0, ground]);
  assert.deepEqual(sample(15, 34, 27), [3, palette.existing]); // both heights
  assert.deepEqual(sample(12, 10, 55), [3, palette.existing]); // unchanged neighbor
  assert.deepEqual(scene(50, 20).sample(9, -70, 57), [1, palette.removed]);
});

test('one comparison extent contains the study area and all seasonal shadow ends', () => {
  for (const [before, after] of [
    [20, 50],
    [50, 20],
  ]) {
    const { map, model, cfg } = scene(before, after);
    const view = map.fitComparison(model, cfg, 380, 230);
    const visible = (u, v) =>
      Math.abs(u - view.x) * view.scale < 190 && Math.abs(v - view.y) * view.scale < 115;
    assert.ok(view.scale > 0 && visible(x - 100, y - 100) && visible(x + 100, y + 100));
    for (const date of E.dates) {
      for (const hour of [9, 12, 15]) {
        const sun = E.sun(model.loc, date, hour * 60);
        const u = x + 20 + 50 * sun.dx,
          v = y + 15 + 50 * sun.dy;
        assert.ok(visible(u - 10, v - 10) && visible(u + 10, v + 10), date + ' ' + hour);
      }
    }
  }
});

test('raised plans match rays and use only the height above the receiving plane', () => {
  const raised = scene(20, 50, 30);
  const clear = raised.sample(9, 20, -15)[1];
  assert.deepEqual(raised.sample(9, -12, 30), [2, palette.added]);
  assert.deepEqual(raised.sample(9, -70, 57), [0, clear]);
  assert.deepEqual(scene(50, 20, 30).sample(9, -12, 30), [1, palette.removed]);
  assert.deepEqual(scene(20, 50, 50).sample(9, -12, 30), [0, clear]);
  const bounds = raised.map.sweptBounds(raised.model, raised.cfg, [{ altitude: 30, dx: -9, dy: 0 }]);
  assert.equal(bounds.l, x + 10 - 9 * 20);
});
