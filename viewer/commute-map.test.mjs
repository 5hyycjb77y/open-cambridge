import test from "node:test";
import assert from "node:assert/strict";
import { createTripMap, frame, grab, SIZE } from "./commute-map.mjs";

const legs = [{ points: [[0, 0], [1000, 0]] }, { points: [[1000, 0], [1000, 800]] }];
const planned = { legs, start: [0, 0], end: [1000, 800], stops: [] };

test("a route fits inside the round map", () => {
  const { x, y, k } = frame(planned);
  for (const [a, b] of legs.flatMap((l) => l.points)) assert.ok(k * Math.hypot(a - x, b - y) < SIZE / 2 - 20);
  assert.equal(frame({ legs: [{ points: [[0, 0], [10, 0]] }] }).k, 0.49, "a short one is not blown up");
});

test("a pointer takes hold of a stop first, then the line, and a new stop goes in order", () => {
  const stops = [{ x: 500, y: 0, feet: 500 }, { x: 1000, y: 400, feet: 1400 }], route = { ...planned, stops };
  assert.equal(grab(route, { x: 300, y: 200 }, 50), null);
  assert.deepEqual([grab(route, { x: 520, y: 20 }, 50)].map((g) => [g.stop, g.at, g.x]), [[true, 0, 500]]);
  const on = (x, y) => { const g = grab(route, { x, y }, 50); return [g.stop, g.at, g.x, g.y]; };
  assert.deepEqual(on(200, 10), [false, 0, 200, 0]);
  assert.deepEqual(on(800, 10), [false, 1, 800, 0]);
  assert.deepEqual(on(1010, 700), [false, 2, 1000, 700]);
});

// A canvas that remembers its listeners, at half the map's size on the page.
function map() {
  const on = {}, asked = [], ctx = new Proxy({}, { get: (o, k) => o[k] ?? (() => {}), set: (o, k, v) => ((o[k] = v), true) });
  globalThis.Path2D ??= class { moveTo() {} lineTo() {} };
  const canvas = { style: {}, width: SIZE, getContext: () => ctx, setPointerCapture() {}, addEventListener: (k, f) => { on[k] = f; }, getBoundingClientRect: () => ({ left: 100, top: 50, width: SIZE / 2, height: SIZE / 2 }) };
  const state = { route: planned, stops: [] }, view = frame(planned);
  const trip = createTripMap(canvas, { streets: () => [], route: () => state.route, stops: () => state.stops,
    change: async (stops) => { asked.push(stops); state.stops = stops; state.route = { ...state.route, stops: stops.map((s) => ({ ...s, feet: 1 })) }; trip.draw(); } });
  trip.draw();
  const at = (x, y, more) => ({ button: 0, pointerId: 1, pointerType: "mouse", clientX: 100 + (SIZE / 2 + view.k * (x - view.x)) / 2, clientY: 50 + (SIZE / 2 - view.k * (y - view.y)) / 2, ...more });
  return { canvas, state, asked, send: (kind, ...where) => on["pointer" + kind](at(...where)) };
}
const settle = () => new Promise((done) => setImmediate(done));
const whole = (stops) => stops.map((s) => [Math.round(s.x), Math.round(s.y)]);

test("dragging the line adds a stop, dragging it again moves it and a click removes it", async () => {
  const { asked, state, send, canvas } = map();
  send("move", 400, 5);
  assert.equal(canvas.style.cursor, "grab");
  send("down", 400, 5);
  send("move", 400, 100);
  await settle();
  send("move", 400, 300);
  send("up", 400, 300);
  await settle();
  assert.deepEqual(whole(state.stops), [[400, 300]]);
  const { length } = asked;
  // The map fits the new route after a drag. This one still has the same legs, so nothing moved.
  send("down", 400, 300);
  send("move", 600, 300);
  send("up", 600, 300);
  await settle();
  assert.deepEqual(whole(state.stops), [[600, 300]]);
  send("down", 600, 300);
  send("up", 600, 300);
  await settle();
  assert.deepEqual(state.stops, []);
  assert.equal(asked.length, length + 2);
});

test("a click on the line, a press beside it, another button and a canceled drag change nothing", async () => {
  const { asked, state, send } = map();
  send("down", 400, 0), send("up", 400, 0);
  send("down", 300, 500), send("move", 300, 100), send("up", 300, 100);
  send("down", 400, 0, { button: 2 }), send("move", 400, 300), send("up", 400, 300);
  await settle();
  assert.deepEqual(asked, []);
  send("down", 400, 0), send("move", 400, 300), send("cancel", 400, 300);
  await settle();
  assert.deepEqual(state.stops, []);
  state.route = null; // a trip is under way
  send("down", 400, 0), send("move", 400, 300), send("up", 400, 300);
  await settle();
  assert.deepEqual(state.stops, []);
});
