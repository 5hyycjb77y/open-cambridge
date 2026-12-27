import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { studies, trafficView, trafficPins, trafficHit } from "./traffic-studies.js";

test("only studies with quarter-hour tables open playback, using the pilot's Prospect IDs", () => {
  const expected = [
    "broadway-trowbridge", "broadway-ellery", "broadway-fayette", "broadway-inman",
    "broadway-prospect", "broadway-columbia", "broadway-windsor", "cambridge", "cambridge-warren",
    "cambridge-lambert", "cambridge-webster", "cambridge-windsor", "hampshire",
    "broadway-hampshire", "broadway-portland", "kirkland-quincy",
  ];
  assert.deepEqual(studies.filter(s => s.playback).map(s => s.id), expected);
  assert.equal(new Set(studies.map(s => s.id)).size, 21);
  assert.equal(studies.filter(s => s.group === "Daytime").length, 12);
  assert.equal(studies.filter(s => s.group === "Split peaks").length, 4);
  for (const site of studies) {
    const url = new URL(site.source);
    assert.equal(url.origin, "https://www.cambridgema.gov");
    assert.match(url.pathname, /\.pdf$/);
    assert.equal(url.hash, "#page=" + parseInt(site.pages, 10));
    if (expected.includes(site.id)) {
      assert.equal(site.playback, `streets.html#site=${site.id}&view=plan`);
      assert.match(site.hours, /07:00/);
    } else {
      assert.equal(site.playback, null);
      assert.equal(site.hours, undefined);
      assert.match(site.note, /15-minute counts/i);
    }
  }
  const date = id => studies.find(s => s.id === id).date;
  assert.equal(date("cambridge-warren"), "Apr 10, 2024");
  assert.equal(date("broadway-hampshire"), "Nov 10, 2022");
  assert.equal(date("hampshire"), "Apr 26, 2023");
});

test("pins match named City centerline junctions or the midpoint along their offset connector", () => {
  const file = new URL("../walk/streets.json.gz", import.meta.url);
  const { paths } = JSON.parse(gunzipSync(readFileSync(file)));
  const nodes = new Map();
  for (const [name, xy, , a, b] of paths) {
    for (const [id, point] of [[a, xy.slice(0, 2)], [b, xy.slice(-2)]]) {
      if (!nodes.has(id)) nodes.set(id, { id, point, names: new Set() });
      nodes.get(id).names.add(name);
    }
  }
  const junction = (road, cross) => {
    const matches = [...nodes.values()].filter(n => n.names.has(road) && n.names.has(cross));
    assert.equal(matches.length, 1, `${road} & ${cross}`);
    return matches[0];
  };
  for (const site of studies) {
    const [road, cross] = site.name.split(" & ");
    let arms = cross.split(" / ");
    if (site.id === "cambridge-webster") {
      const here = junction(road, "Columbia St"), next = junction("Webster Ave", "Columbia St");
      assert.ok(paths.some(([name, , , a, b]) => name === "Columbia St" && a === here.id && b === next.id));
      arms = ["Columbia St"];
    }
    if (site.id === "broadway-hampshire") arms = ["Hampshire St"];
    const start = junction(road, arms[0]);
    let [east, north] = start.point;
    if (arms.length === 2) {
      const end = junction(road, arms[1]);
      const [, xy] = paths.find(([name, , , a, b]) => name === road &&
        [a, b].includes(start.id) && [a, b].includes(end.id));
      const segments = [];
      for (let i = 2; i < xy.length; i += 2) {
        const dx = xy[i] - xy[i - 2], dy = xy[i + 1] - xy[i - 1];
        segments.push({ i, dx, dy, length: Math.hypot(dx, dy) });
      }
      let rest = segments.reduce((sum, s) => sum + s.length, 0) / 2;
      for (const { i, dx, dy, length } of segments) {
        if (rest <= length) {
          east = xy[i - 2] + dx * rest / length;
          north = xy[i - 1] + dy * rest / length;
          break;
        }
        rest -= length;
      }
    }
    assert.deepEqual([site.east, site.north], [Math.round(east) / 10, Math.round(north) / 10], site.name);
  }
});

test("phone, desktop and split map: fit all, expand groups, then pick each pin", () => {
  for (const [width, height] of [[320, 330], [390, 437], [1090, 831]]) {
    for (const compare of [false, true]) {
      const fit = sites => {
        const left = compare ? width * (sites.length === 1 ? 0.5 : 0.12) : 0;
        const [x, y, span] = trafficView(sites, width, height, left);
        const z = Math.max(width / span, Math.min(width / 27000, height / 19600));
        return trafficPins(width, height, x, y, z, left);
      };
      const all = fit(studies);
      assert.equal(new Set(all.flatMap(pin => pin.sites)).size, studies.length);
      for (const pin of all) {
        assert.equal(trafficHit(all, pin.u, pin.v), pin);
        if (pin.sites.length > 1) {
          const zoomed = fit(pin.sites);
          assert.ok(pin.sites.every(site => zoomed.some(p => p.sites.includes(site))));
          assert.ok(zoomed.every(p => p.sites.length < pin.sites.length));
        }
      }
      for (const site of studies) {
        const pins = fit([site]);
        const center = width * (compare ? 0.75 : 0.5);
        assert.deepEqual(trafficHit(pins, center, height / 2)?.sites, [site]);
        assert.equal(trafficHit(pins, center, height / 2 + 18), undefined);
      }
    }
  }
});

test("the historic side cannot contribute a marker to a modern group", () => {
  const { east, north } = studies.find(s => s.id === "hampshire");
  const pins = trafficPins(800, 600, east, north, 0.05, 401);
  assert.ok(!pins.some(p => p.sites.some(s => s.id === "hampshire")));
});
