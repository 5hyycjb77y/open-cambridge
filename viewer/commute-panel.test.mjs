import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { arrivalText, createSetup, distanceText, durationText, exact, likely, minuteOf, nextOption, problemText, tripText } from "./commute-panel.mjs";

const markup = readFileSync(new URL("walk.html", import.meta.url), "utf8");
const source = readFileSync(new URL("commute-panel.mjs", import.meta.url), "utf8");
const home = { label: "112 Berkshire St", x: 1, y: 2, street: "Berkshire St" };
const work = { label: "66 Oxford St", x: 3, y: 4, street: "Oxford St" };
const settle = () => new Promise((done) => setImmediate(done));

// A router whose answers arrive when the test says so.
function setup() {
  const asked = [], drawn = [];
  const trip = createSetup({
    plan: (question) => new Promise((resolve, reject) => asked.push({ question, resolve, reject })),
    preview: (route) => drawn.push(route),
  });
  return { trip, asked, drawn };
}

test("distances, durations and arrival times read plainly", () => {
  assert.deepEqual([4, 414, 527, 528, 11250].map(distanceText), ["10 ft", "410 ft", "530 ft", "0.1 mi", "2.1 mi"]);
  assert.deepEqual([20, 59.9, 60, 640, 3580, 3600, 5000].map(durationText),
    ["Under 1 min", "Under 1 min", "1 min", "11 min", "1 hr", "1 hr", "1 hr 23 min"]);
  assert.equal(arrivalText(480, 640), "Arrive about 8:10 AM");
  assert.equal(arrivalText(1435, 600), "Arrive about 12:05 AM the next day");
  assert.deepEqual(["08:00", "23:59", "00:05:30", "", "24:00", undefined].map(minuteOf), [480, 1439, 5, null, null, null]);
});

test("every reason a route can fail has its own message", () => {
  const reasons = ["start", "end", "same", "none", "failed", "begin"];
  const messages = reasons.map((reason) => problemText(reason, "bike"));
  assert.equal(new Set(messages).size, reasons.length);
  assert.match(problemText("none", "drive"), /driving route/);
  assert.match(problemText("surprise", "walk"), /didn’t work/);
});

test("arrow keys wrap through the suggestions", () => {
  assert.equal(nextOption("ArrowDown", -1, 3), 0);
  assert.equal(nextOption("ArrowDown", 2, 3), 0);
  assert.equal(nextOption("ArrowUp", -1, 3), 2);
  assert.equal(nextOption("ArrowUp", 1, 3), 0);
  assert.equal(nextOption("ArrowDown", -1, 0), -1);
});

test("Enter never picks a nearby door or another street by itself", () => {
  assert.equal(likely([home, work]), home);
  assert.equal(likely([{ ...home, nearby: true }]), null);
  assert.equal(likely([{ ...home, elsewhere: true }]), null);
  assert.equal(likely([]), null);
  assert.equal(exact([work, home], "112 berkshire st "), home);
  assert.equal(exact([work, home], "112 berk"), null);
});

test("a route is asked for once both ends are set, and drawn when it arrives", async () => {
  const { trip, asked, drawn } = setup();
  trip.set({ from: home });
  assert.equal(trip.phase, "empty");
  assert.equal(asked.length, 0);
  trip.set({ to: work });
  assert.equal(trip.phase, "finding");
  assert.deepEqual(asked[0].question, { from: home, to: work, mode: "walk", stops: [] });
  assert.equal(trip.canStart, false);
  const route = { ok: true, feet: 100, seconds: 20 };
  asked[0].resolve(route);
  await settle();
  assert.equal(trip.canStart, true);
  assert.deepEqual(drawn, [route]);
  // The day and time don't change the route, but a trip needs a time.
  trip.set({ day: "sunday", minute: 1300 });
  assert.equal(asked.length, 1);
  assert.equal(trip.canStart, true);
  trip.set({ minute: null });
  assert.equal(trip.canStart, false);
});

test("a late answer to an earlier question is ignored", async () => {
  const { trip, asked, drawn } = setup();
  trip.set({ from: home, to: work });
  trip.set({ mode: "bike" });
  trip.set({ mode: "drive" });
  asked[2].resolve({ ok: true, feet: 3, seconds: 3 });
  await settle();
  asked[0].resolve({ ok: true, feet: 1, seconds: 1 });
  asked[1].reject(new Error("offline"));
  await settle();
  assert.equal(trip.route.feet, 3);
  assert.equal(trip.phase, "ready");
  assert.equal(drawn.length, 1);
  // Clearing an end, or closing the panel, also drops what is on its way.
  trip.swap();
  assert.equal(drawn.at(-1), null);
  trip.set({ from: null });
  asked[3].resolve({ ok: true, feet: 4, seconds: 4 });
  await settle();
  assert.equal(trip.route, null);
  assert.equal(trip.phase, "empty");
  trip.set({ from: home });
  trip.clear();
  asked[4].resolve({ ok: true, feet: 5, seconds: 5 });
  await settle();
  assert.equal(trip.route, null);
  assert.deepEqual([trip.trip.from, trip.trip.to], [home, home], "the choices stay for next time");
});

test("a refused route and a failed load are different problems, and a load can be retried", async (t) => {
  t.mock.method(console, "warn", () => {});
  const { trip, asked } = setup();
  trip.set({ from: home, to: work });
  asked[0].resolve({ ok: false, reason: "end" });
  await settle();
  assert.deepEqual([trip.phase, trip.problem, trip.canStart], ["problem", "end", false]);
  trip.set({ mode: "bike" });
  assert.equal(trip.problem, "");
  asked[1].reject(new Error("offline"));
  await settle();
  assert.equal(trip.problem, "failed");
  trip.find();
  asked[2].resolve({ ok: true, feet: 9, seconds: 9 });
  await settle();
  assert.equal(trip.canStart, true);
});

test("dragging the route keeps the old one until a new one is found, and a new end forgets the drag", async () => {
  const { trip, asked, drawn } = setup(), stop = { x: 5, y: 6 }, later = { x: 7, y: 8 };
  trip.reroute([stop]);
  assert.equal(asked.length, 0, "nothing to drag yet");
  trip.set({ from: home, to: work });
  asked[0].resolve({ ok: true, feet: 1 });
  await settle();
  trip.reroute([stop]);
  assert.deepEqual([trip.phase, trip.route.feet, asked[1].question.stops], ["ready", 1, [stop]]);
  asked[1].resolve({ ok: true, feet: 2 });
  await settle();
  assert.deepEqual([trip.route.feet, trip.trip.stops], [2, [stop]]);
  // A place with no way through, or a failed load, changes nothing.
  trip.reroute([stop, later]);
  asked[2].resolve({ ok: false, reason: "none" });
  await settle();
  trip.reroute([later]);
  asked[3].reject(new Error("offline"));
  await settle();
  assert.deepEqual([trip.phase, trip.route.feet, trip.trip.stops], ["ready", 2, [stop]]);
  assert.ok(!drawn.includes(null));
  trip.reroute([stop, later]);
  asked[4].resolve({ ok: true, feet: 3 });
  await settle();
  // The way back passes them in the other order, and another way to travel keeps them.
  trip.swap();
  assert.deepEqual(asked[5].question.stops, [later, stop]);
  trip.set({ mode: "bike" });
  assert.deepEqual(asked[6].question.stops, [later, stop]);
  // With no way through the stops, the trip goes without them.
  asked[6].resolve({ ok: false, reason: "none" });
  await settle();
  assert.deepEqual([asked[7].question.mode, asked[7].question.stops], ["bike", []]);
  asked[7].resolve({ ok: true, feet: 4 });
  await settle();
  trip.reroute([stop]);
  asked[8].resolve({ ok: true, feet: 5 });
  await settle();
  trip.set({ to: { ...home } });
  assert.deepEqual(asked[9].question.stops, []);
});

test("a trip status becomes the words in the controls", () => {
  const status = { paused: false, arrived: false, mode: "drive", street: "Main St", mph: 21.7, fraction: 0.499,
    secondsLeft: 95, clock: "8:04 AM", rate: 2, rates: [1, 2, 5], seat: true, slowed: false, traffic: "" };
  assert.deepEqual(tripText(status), {
    street: "Main St", clock: "8:04 AM", left: "2 min left", speed: "22 mph", share: 0.499, percent: 49,
    pause: "Pause", camera: "Outside view", traffic: "",
  });
  const paused = tripText({ ...status, paused: true, seat: false, street: "", fraction: 1.2 });
  assert.deepEqual([paused.pause, paused.camera, paused.street, paused.percent], ["Resume", "First person", "On the way", 100]);
});

test("Walk has the menu link, every control the panel looks up, and a label for each field", () => {
  const menu = markup.slice(markup.indexOf('id="destinations"'), markup.indexOf("</nav>"));
  assert.match(menu, /id="riverRace"[^\n]*\n\s*<a href="#" id="commuteOpen">My commute <span>→<\/span><\/a>/);
  const panel = /<section id="commute"[\s\S]*?<\/section>/.exec(markup)[0];
  const ids = [...panel.matchAll(/\bid="(\w+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, name] of source.matchAll(/\b(?:get|act)\("(\w+)"/g)) assert.ok(ids.includes("commute" + name), name);
  for (const id of ["commuteFrom", "commuteTo", "commuteTime"]) assert.ok(panel.includes(`<label for="${id}">`), id);
  for (const [, id] of panel.matchAll(/aria-(?:controls|describedby)="(\w+)"/g)) assert.ok(ids.includes(id), id);
  // A form could send the addresses in the page link.
  assert.doesNotMatch(panel, /<form/);
});

test("the panel never writes addresses as HTML, to the link or to storage", () => {
  assert.doesNotMatch(source, /innerHTML|insertAdjacentHTML|localStorage|sessionStorage|location|history\./);
});
