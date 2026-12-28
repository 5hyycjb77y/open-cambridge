import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {beside, blend, DAYS, INK, measure, nearestBlock, NONE, readHash, search, series, shade, shape, span, waits, writeHash} from "./map.mjs";
import {speedLines} from "../viewer/bus-speed.js";

const load = name => JSON.parse(readFileSync(new URL(name, import.meta.url)));
const network = load("network.json"), {routes} = load("routes.json"), {stops} = load("stops.json"), summary = load("summary.json");

test("the page and the build work out the same headline figures", () => {
  const near = (a, b, by) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);
  near(measure("speed", routes, DAYS[0]).value, summary.weekday.mph, .051);
  near(measure("ontime", routes, DAYS[0]).value, summary.weekday.on_time, .051);
  near(measure("bunching", routes, DAYS[0]).value, summary.weekday.bunched, .051);
  const w = waits(routes, DAYS[0]);
  near(w.wait, summary.weekday.wait, .051);
  near(w.planned, summary.weekday.planned_wait, .051);
  const hourly = (group, k) => routes.reduce((a, r) => a + (r[group]?.[k].slice(0, 5)
    .reduce((n, day) => n + day.slice(11, 14).reduce((s, v) => s + v, 0), 0) || 0), 0);
  const peak = hourly("headways", "s2") / (2 * hourly("headways", "s1")) - hourly("plan", "p2") / (2 * hourly("plan", "p1"));
  near(waits(routes, DAYS[0], [16, 17, 18]).extra, peak, 1e-8);
});

test("the live map colors each block at the study's one-bus-per-day threshold", () => {
  const colors = [];
  const pen = {beginPath() {}, moveTo() {}, lineTo() {}, stroke() { colors.push(this.strokeStyle); }};
  speedLines(network)(pen, p => p, .05, "");
  assert.deepEqual(colors.slice(network.blocks.length), network.blocks.map(b =>
    shade("speed", measure("speed", [b], [0], null, network.days[0]).value)));
});

test("rust always means worse", () => {
  assert.equal(shade("speed", 3), INK[0]);
  assert.equal(shade("speed", 20), INK[6]);
  assert.equal(shade("ontime", 20), INK[0]);
  assert.equal(shade("bunching", 30), INK[0]);
  assert.equal(shade("bunching", 0), INK[6]);
  assert.equal(shade("speed", 4), INK[1]);
  assert.equal(shade("speed", null), NONE);
});

test("the city average falls in the neutral color", () => {
  assert.equal(shade("speed", summary.weekday.mph), INK[3]);
  assert.equal(shade("ontime", summary.weekday.on_time), INK[3]);
  assert.equal(shade("bunching", summary.weekday.bunched), INK[3]);
});

test("small samples give no figure", () => {
  const grid = n => [[n, ...Array(20).fill(0)]];
  const row = n => ({on_time: {n: grid(n), early: grid(1), late: grid(2)}});
  assert.equal(measure("ontime", [row(19)], [0]).value, null);
  assert.equal(measure("ontime", [row(20)], [0]).value, 85);
  assert.equal(measure("bunching", [row(20)], [0]).value, null);
  assert.equal(measure("speed", [{travel: {m: grid(1000), s: grid(200), n: grid(4)}}], [0], null, 5).value, null);
});

test("directions sit on the right-hand side and can be picked apart", () => {
  const east = shape({path: [0, 0, 10000, 0]}, 0), west = shape({path: [10000, 0, 0, 0]}, 1);
  assert.deepEqual(beside(east, 10).map(p => p[1]), [-10, -10]);
  assert.deepEqual(beside(west, 10).map(p => p[1]), [10, 10]);
  assert.equal(nearestBlock([east, west], 500, -12, 15, 10), east);
  assert.equal(nearestBlock([east, west], 500, 12, 15, 10), west);
  assert.equal(nearestBlock([east, west], 500, 90, 15, 10), null);
});

test("links survive a round trip and bad ones fall back", () => {
  const link = {show: "bunching", days: 1, hour: 17, route: "1", stop: "110", street: null};
  assert.deepEqual(readHash(writeHash(link)), link);
  assert.equal(writeHash({show: "speed", days: 0, hour: null}), "");
  assert.equal(readHash("#method"), null);
  const odd = readHash("#show=toString&days=monday&hour=99");
  assert.deepEqual([odd.show, odd.days, odd.hour], ["speed", 0, null]);
});

test("search reads street names the way people type them", () => {
  const things = [{kind: "route", id: "1", name: "1", note: "Harvard - Nubian"}, {kind: "street", id: "4", name: "Massachusetts Ave", note: ""},
    {kind: "stop", id: "102", name: "Massachusetts Ave at Prospect St", note: ""}];
  assert.equal(search(things, "1")[0].kind, "route");
  assert.equal(search(things, "Route 1")[0].kind, "route");
  assert.equal(search(things, "mass ave")[0].kind, "street");
  assert.equal(search(things, "Mass Ave & Prospect Street")[0].id, "102");
  assert.deepEqual(search(things, " "), []);
});

test("hours read as people say them", () => {
  assert.equal(span(8), "8–9 am");
  assert.equal(span(11), "11 am–12 pm");
  assert.equal(span(25), "1–2 am");
  assert.equal(blend("#000000", "#ffffff", .5), "#808080");
});

test("every block, stop and route can be drawn and linked", () => {
  network.blocks.forEach((b, i) => {
    const s = shape(b, i);
    assert.ok(s.points.length > 1 && s.right.flat().every(Number.isFinite), b.street);
    assert.ok(b.next.every(n => network.blocks[n]) && b.routes.length);
  });
  for (const s of stops) for (const r of s.rows) assert.ok(routes.some(x => x.id === r.route), s.name);
  for (const r of routes) assert.equal(series("speed", [r], DAYS[0]).length, 21);
  let strokes = 0;
  const pen = {beginPath() {}, moveTo() {}, lineTo() {}, stroke() { strokes++; }};
  speedLines(network)(pen, p => p, .05, "1");
  assert.equal(strokes, 2 * network.blocks.filter(b => b.routes.includes("1")).length);
});
