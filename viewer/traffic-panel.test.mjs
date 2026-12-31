import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { trafficPanel, together, linkedTrafficTime } from "./traffic-panel.mjs";
import { carDay } from "./walk-riders.js";

test("an explicit bike link supplies the shared time unless cars have a time or are off", () => {
  const ride = { on: true, month: 8, day: 6, minute: 495 };
  const seeded = { on: true, day: "weekday", minute: 1050, seed: 91 };
  assert.deepEqual(linkedTrafficTime({ on: true }, ride), { on: true, day: "sunday", minute: 495 });
  assert.equal(linkedTrafficTime(seeded, ride), seeded);
  assert.deepEqual(linkedTrafficTime({ on: false }, ride), { on: false });
  assert.deepEqual(linkedTrafficTime({ on: true }, { on: true }), { on: true });
});

const markup = readFileSync(new URL("walk.html", import.meta.url), "utf8");

// Keep the simulated clock separate from the controls, as Walk does.
function setup(t) {
  const doc = globalThis.document;
  globalThis.document = { createElement: () => ({}) };
  t.after(() => { globalThis.document = doc; });
  const elements = new Map(), $ = id => {
    if (!elements.has(id)) {
      const tag = markup.match(new RegExp(`<[^>]+id="${id}"[^>]*>`))?.[0];
      assert.ok(tag, id);
      elements.set(id, {
        hidden: tag.includes(" hidden"), dataset: {}, append() {}, addEventListener() {},
        setAttribute(key, value) { this[key] = value; },
      });
    }
    return elements.get(id);
  };
  const state = { cars: { day: "weekday", minute: 1050 }, bikes: { month: 8, day: 1, minute: 1050 }, machine: false };
  const changes = [];
  const panel = trafficPanel({
    $, read: () => state, cancelOffers() { state.offering = false; },
    setTime(cars, bikes, now) {
      changes.push({ cars, bikes, now });
      Object.assign(state, { cars, bikes });
    },
  });
  panel.update();
  return { $, panel, state, changes };
}

test("one Traffic button starts folded, reopens to either ride and never changes a trip or clock", t => {
  const { $, panel, state, changes } = setup(t);
  assert.equal(panel.expanded, false);
  assert.equal($("trafficPanel").hidden, false);
  assert.equal($("carClock").textContent, "5:30 PM");
  $("trafficToggle").onclick();
  assert.equal($("trafficToggle")["aria-expanded"], "true");
  assert.equal($("trafficTabs").hidden, false);
  state.offering = true;
  $("trafficBikes").onclick();
  assert.equal(state.offering, false);
  assert.equal($("trafficBikes")["aria-pressed"], "true");
  assert.equal($("trafficPanel").dataset.kind, "bike");
  for (const ride of ["car", "bike"]) {
    state.ride = ride;
    panel.open(ride);
    assert.equal($("trafficSchedule").hidden, true);
    assert.equal($("trafficTabs").hidden, true);
    $("trafficToggle").onclick();
    assert.equal($("trafficToggle")["aria-expanded"], "false");
    state.cars.minute++;
    panel.update();
    assert.equal(panel.expanded, false);
    $("trafficToggle").onclick();
    assert.equal($("trafficPanel").dataset.kind, ride);
    assert.equal(state.ride, ride);
  }
  assert.equal($("carClock").textContent, "5:32 PM");
  assert.deepEqual(changes, []);
});

test("the driver can dismiss details, keep moving and reopen them from the speed control", t => {
  const { $, panel, state, changes } = setup(t);
  state.ride = "car";
  panel.open("car");
  let focused = false;
  $("trafficToggle").focus = () => { focused = true; };
  $("trafficClose").onclick();
  assert.equal(focused, true);
  assert.equal($("trafficBody").hidden, true);
  assert.equal($("trafficToggle")["aria-expanded"], "false");
  for (let i = 0; i < 12; i++) {
    state.cars.minute++;
    panel.update();
    assert.equal(panel.expanded, false);
    assert.equal(state.ride, "car");
  }
  $("trafficToggle").onclick();
  assert.equal(panel.expanded, true);
  assert.equal($("carClock").textContent, "5:42 PM");
  assert.deepEqual(changes, []);
});

test("one slider, date and Now keep both models together, including weekends", t => {
  const { $, state, changes } = setup(t);
  $("trafficToggle").onclick();
  assert.equal($("carDay").hidden, true);
  assert.equal($("riderMonth").hidden, false);
  $("riderDay").value = 6;
  $("riderDay").onchange();
  $("carRail").value = 495;
  $("carRail").oninput();
  assert.deepEqual(state.cars, { day: "sunday", minute: 495 });
  assert.deepEqual(state.bikes, { day: 6, minute: 495, month: 8 });
  assert.equal($("carClock").textContent, "8:15 AM");
  $("carNow").onclick();
  assert.equal(changes.at(-1).now, true);
  assert.equal(state.cars.minute, state.bikes.minute);
  assert.equal(state.cars.day, carDay(state.bikes.day));
  assert.deepEqual(together({ day: "saturday", minute: 1442 }, 2), { day: 5, minute: 2 });
  assert.deepEqual(together({ day: "weekday", minute: 0 }, 4), { day: 4, minute: 0 });
});

test("only enabled layers get controls, and the Time Machine takes over while active", t => {
  const { $, panel, state, changes } = setup(t);
  const bikes = state.bikes;
  state.bikes = null;
  panel.open();
  assert.equal($("trafficTabs").hidden, true);
  assert.equal($("carDay").hidden, false);
  assert.equal($("riderMonth").hidden, true);
  $("carDay").value = "saturday";
  $("carDay").onchange();
  assert.deepEqual(state.cars, { day: "saturday", minute: 1050 });
  assert.equal(state.bikes, null);
  Object.assign(state, { cars: null, bikes });
  panel.update();
  assert.equal($("trafficPanel").dataset.kind, "bike");
  $("riderMonth").value = 0;
  $("riderMonth").onchange();
  assert.equal(state.bikes.month, 0);
  assert.equal(state.cars, null);
  state.machine = state.paused = true;
  panel.update();
  assert.equal($("trafficSchedule").hidden, true);
  assert.equal($("carClock").textContent, "Paused");
  $("carNow").onclick();
  assert.equal(changes.length, 2);
  state.bikes = null;
  panel.update();
  assert.equal($("trafficPanel").hidden, true);
  assert.equal(panel.expanded, false);
});

test("the visible time is editable while folded and from either tab, including midnight", t => {
  const { $, panel, state, changes } = setup(t);
  const time = $("trafficTime");
  assert.equal(time.hidden, false);
  assert.equal(time.valueAsNumber, 1050 * 60000);
  for (const [kind, minute] of [[null, 0], ["car", 1439], ["bike", 574]]) {
    if (kind) panel.open(kind);
    time.valueAsNumber = minute * 60000;
    time.onchange();
    assert.equal(state.cars.minute, minute);
    assert.equal(state.bikes.minute, minute);
    assert.equal($("carRail").value, minute);
    assert.equal(panel.expanded, !!kind);
  }
  document.activeElement = time;
  time.valueAsNumber = NaN;
  time.onchange();
  assert.equal(changes.length, 3);
  state.cars.minute++;
  panel.update();
  assert.ok(Number.isNaN(time.valueAsNumber));
  document.activeElement = null;
  time.onblur();
  assert.equal(time.valueAsNumber, state.cars.minute * 60000);
  state.ride = "bike";
  panel.update();
  assert.equal(time.hidden, true);
  assert.equal($("carClock").hidden, false);
  time.valueAsNumber = 0;
  time.onchange();
  assert.equal(changes.length, 3);
});
