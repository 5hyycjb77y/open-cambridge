import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { ridersPanel } from "./riders-panel.mjs";

const markup = readFileSync(new URL("walk.html", import.meta.url), "utf8");

// Just enough of a page for the panel to attach to.
function page() {
  const parts = new Map();
  return (id) => {
    if (!parts.has(id)) {
      const classes = new Set(), attributes = new Map();
      parts.set(id, {
        classList: { contains: (name) => classes.has(name), toggle: (name, on) => (on ? classes.add(name) : classes.delete(name)) },
        setAttribute: (name, value) => attributes.set(name, value),
        getAttribute: (name) => attributes.get(name),
        append() {}, addEventListener() {},
      });
    }
    return parts.get(id);
  };
}

test("trip details unfold on request, and each ride starts folded", async (t) => {
  const had = { document: globalThis.document, location: globalThis.location, history: globalThis.history };
  t.after(() => Object.assign(globalThis, had));
  globalThis.document = { createElement: () => ({}) };
  globalThis.location = { href: "https://example.test/walk.html" };
  globalThis.history = { replaceState() {} };
  const $ = page(), bikes = { group: { visible: true }, setTime() {}, choose() {}, board() {}, ridden: () => ({}) };
  const panel = ridersPanel({ $, load: async () => bikes, scene: () => ({ available: true }), notice() {}, changed() {}, leave() {} });
  await panel.show(true, { month: 8, day: 1, minute: 495 });

  const open = () => [$("riderPanel").classList.contains("open"), $("riderMore").getAttribute("aria-expanded")];
  assert.equal(panel.board({}), true);
  assert.deepEqual(open(), [false, "false"]);
  $("riderMore").onclick();
  assert.deepEqual(open(), [true, "true"]);
  $("riderMore").onclick();
  assert.deepEqual(open(), [false, "false"]);
  $("riderMore").onclick();
  panel.board({});
  assert.deepEqual(open(), [false, "false"]);
});

test("the details button names what it opens, and only phones on a ride show it", () => {
  assert.match(markup, /<button id="riderMore" type="button" aria-expanded="false" aria-controls="riderRows">/);
  assert.match(markup, /\n      #riderMore \{display:none\}\n      @media\(max-width:790px\) \{/);
  assert.match(markup, /body\[data-riding=rider\] #riderMore \{display:inline-block\}/);
});

test("bikes on by default leave the panel closed until a clock, a bike or a ride is asked for", async (t) => {
  const had = { document: globalThis.document, location: globalThis.location, history: globalThis.history, innerWidth: globalThis.innerWidth };
  t.after(() => Object.assign(globalThis, had));
  const node = () => ({ append() {}, children: [] });
  globalThis.document = { createElement: node, activeElement: null, hidden: false };
  globalThis.location = { href: "https://example.test/walk.html" };
  globalThis.history = { replaceState: (a, b, url) => { location.href = String(url); } };
  globalThis.innerWidth = 390;
  const parts = page(), $ = (id) => Object.assign(parts(id), { dataset: parts(id).dataset ?? {}, style: { setProperty() {}, removeProperty() {} },
    getBoundingClientRect: () => ({ height: 0 }), replaceChildren() {}, matches: () => false, children: [] });
  const words = [], bikes = {
    group: { visible: false }, time: { month: 8, day: 1, minute: 495 }, near: 0, chosen: null, bodies: [],
    setTime(month, day, minute) { this.time = { month, day, minute }; }, choose(o) { this.chosen = o; }, covers: () => true,
    advance() {}, update() {}, settle() {}, clock: () => "8:15 AM", card: () => null, inView: () => [], nearby: () => [], board() {}, ridden: () => null,
  };
  const at = { available: true, riding: false, x: 0, y: 0 };
  let broken = false;
  const make = () => ridersPanel({ $, scene: () => at, notice: (text) => words.push(text), changed() {}, leave() {}, opened() {}, solids: () => [],
    load: async () => { if (broken) throw Error("offline"); return bikes; } });
  const closed = () => { panel.tick(0); return $("riderPanel").hidden; };
  let panel = make();
  $("riderPanel").hidden = $("riders").checked = true;

  await panel.show(true, { on: true }, { quiet: true });
  assert.equal(closed(), true);
  assert.equal(bikes.group.visible, true, "the bikes are still on the street");
  assert.deepEqual(words, []);
  assert.equal(new URL(location.href).search, "");

  assert.equal(panel.clock(), true);
  assert.equal(closed(), false);
  panel.clock();
  assert.equal(closed(), true);
  panel.choose({});
  assert.equal(closed(), false);
  $("riderClear").onclick();
  assert.equal(closed(), true);
  at.riding = true;
  assert.equal(closed(), false);
  at.riding = false;

  // A link with a time asked for the clock, and an opt-out is kept.
  await panel.show(true, { on: true, month: 8, day: 1, minute: 495 });
  assert.equal(closed(), false);
  assert.equal(new URL(location.href).searchParams.get("riders"), "9-tuesday-495");
  await panel.show(false);
  assert.equal(new URL(location.href).searchParams.get("riders"), "0");

  // Without a connection the default stays quiet and does not become an opt-out.
  location.href = "https://example.test/walk.html";
  words.length = 0;
  broken = true;
  t.mock.method(console, "error", () => {});
  panel = make();
  await panel.show(true, { on: true }, { quiet: true });
  assert.deepEqual(words, []);
  assert.equal(new URL(location.href).search, "");
  await panel.show(true, { on: true });
  assert.ok(words.includes("Simulated bikes could not load."));
});

test("a conflicting bike link joins the car clock and keeps riding while the panel is folded", async (t) => {
  const had = { document: globalThis.document, location: globalThis.location, history: globalThis.history };
  t.after(() => Object.assign(globalThis, had));
  globalThis.document = { hidden: false };
  globalThis.location = { href: "https://example.test/walk.html?cars=weekday-1050&riders=9-sunday-495" };
  globalThis.history = { replaceState() {} };
  const $ = page(), cars = { day: "weekday", minute: 1050 };
  $("riders").checked = true;
  $("trafficBody").hidden = true;
  const bikes = {
    group: { visible: true }, updates: 0,
    setTime(month, day, minute) { this.time = { month, day, minute }; },
    choose() {}, covers: () => true, settle() {}, update() { ++this.updates; },
    board(o) { this.rider = o; }, ridden() { return this.rider; },
  };
  const panel = ridersPanel({ $, load: async () => bikes, scene: () => ({ available: true, cars }), notice() {}, changed() {}, leave() {} });
  await panel.show(true, { month: 8, day: 6, minute: 495 });
  assert.deepEqual(panel.time, { month: 8, day: 1, minute: 1050 });
  const bike = {};
  panel.board(bike);
  cars.minute = 1050.1;
  panel.tick(1 / 60);
  assert.equal(panel.ridden(), bike);
  assert.equal(panel.time.minute, cars.minute);
  assert.equal(bikes.updates, 1);
});
