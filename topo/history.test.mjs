import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import test from "node:test";
import {box, cityPicture, describe, inside, link, parse, pick, read, scanBox} from "./history.mjs";

import {GRID, VIEW, scan} from "./scans.mjs";
import others from "./other-scans.mjs";

const data = JSON.parse(gunzipSync(readFileSync(new URL("map.json.gz", import.meta.url))));
const dates = data.dates.map(d => d.key);
const usgs = data.dates.filter(d => d.sheets.length).map(d => d.key);
const square = [[0, 0, 100, 0, 100, 100, 0, 100], [40, 40, 60, 40, 60, 60, 40, 60]];

test("a courtyard is not part of the building", () => {
  assert.equal(inside(20, 20, square), true);
  assert.equal(inside(50, 50, square), false);
  assert.deepEqual(box(square), [0, 0, 100, 100]);
});

test("picking prefers a direct hit, then the closest building in reach", () => {
  const rows = read([["1956-001", "solid", 900, "same", 1, [], 0, square],
    ["1956-002", "solid", 900, "none", 0, [], 0, [[150, 0, 200, 0, 200, 100, 150, 100]]]]);
  assert.equal(pick(rows, 20, 20).id, "1956-001");
  assert.equal(pick(rows, 140, 50, 30).id, "1956-002");
  assert.equal(pick(rows, 140, 50), null);
});

test("links survive a round trip and bad ones fall back", () => {
  const view = {date: "1970", building: "1970-052", at: [-93560, 59255, .02]};
  assert.deepEqual(parse(link(view), dates), view);
  assert.deepEqual(parse("#date=1999&building=x&at=1,2", dates), {date: null, building: null, at: null});
});

test("every building date in the data can be picked and described", () => {
  for (const [key, rows] of Object.entries(data.buildings)) {
    for (const b of read(rows)) {
      assert.ok(b.id.startsWith(key));
      assert.ok(describe(b, data.today[b.row]).length >= 2);
      if (b.today === "same") assert.ok(data.today[b.row], b.id);
    }
  }
});

test("the city sits inside the USGS scans", () => {
  const scan = scanBox(data.scan_grid), city = box(data.outline);
  assert.ok(scan.left < city[0] && scan.right > city[2] && scan.bottom < city[1] && scan.top > city[3]);
});

test("a conflicting year is shown as a question", () => {
  const b = {area: 900, symbol: "solid", today: "same", same: [], assessed: 1998, row: 1};
  assert.match(describe(b, ["1-1", "1998", ""]).at(-1), /Worth checking/);
});

test("the parcel map offers every scan, in the right place", () => {
  const html = readFileSync(new URL("../baseline.html", import.meta.url), "utf8");
  const menu = html.match(/<select id="year"[\s\S]*?<\/select>/)[0];
  const values = [...menu.matchAll(/value="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(values.filter(v => v.startsWith("usgs-")), usgs.map(d => `usgs-${d}`));
  assert.match(menu, /value="1916" selected/);
  assert.equal(scan("1978"), null);
  assert.equal(scan("usgs-1985"), null);
  for (const d of usgs) {
    const s = scan(`usgs-${d}`);
    assert.ok(readFileSync(new URL(`../${s.url}`, import.meta.url)).length > 0);
    assert.ok(menu.includes(`>${s.year} · ${s.kind}<`), d);
  }
  for (const key of Object.keys(GRID)) assert.equal(data.scan_grid[key], GRID[key]);
  assert.ok(VIEW[0] < VIEW[2] && VIEW[1] < VIEW[3]);
});

test("the parcel map offers every fitted map from other sources, in the right place", () => {
  const html = readFileSync(new URL("../baseline.html", import.meta.url), "utf8");
  const fitted = data.dates.filter(d => d.grid);
  assert.deepEqual(fitted.map(d => d.key), Object.keys(others).sort());
  for (const d of fitted) {
    const s = scan(d.key), foot = 1200 / 3937;
    assert.ok(html.includes(`<option value="${d.key}">${s.year} · ${s.kind}</option>`), d.key);
    if (d.file.startsWith("https:")) assert.equal(s.url, d.file);
    else {
      assert.equal(s.url, `topo/${d.file}`);
      assert.ok(readFileSync(new URL(`../${s.url.split("?")[0]}`, import.meta.url)).length > 0);
    }
    assert.ok(Math.abs((s.view[0] + 761000) * foot - d.grid.west_m) < 0.1);
    assert.ok(Math.abs((s.view[3] + 2963000) * foot - d.grid.north_m) < 0.1);
  }
});

test("maps from every source are listed by year, each with its own name and label", () => {
  const source = (file, list) => JSON.parse(readFileSync(new URL(file, import.meta.url)))[list].map(d => d.key);
  const more = source("other-maps.json", "maps");
  assert.deepEqual(dates, [...source("dates.json", "dates"), ...more].sort());
  for (const key of dates) assert.match(key, /^\d{4}(-[a-z0-9-]+)?$/);
  assert.equal(new Set(dates).size, dates.length);
  assert.equal(new Set(data.dates.map(d => d.label)).size, dates.length);
  for (const key of more) assert.ok(!data.buildings[key], `${key} has no outlines`);
});

test("a request to the City covers the same ground as the picture on screen", () => {
  const url = new URL(cityPicture("https://example.org/MapServer", {left: 0, bottom: -500, right: 1000, top: 0}, 8192, 4096));
  assert.equal(url.pathname, "/MapServer/export");
  assert.equal(url.searchParams.get("bbox"), "761000,2962950,761100,2963000");
  assert.equal(url.searchParams.get("size"), "4096,2048");
});

test("a poor direct match cannot be reached through another date", () => {
  const earlier = read(data.buildings["1956"]).find(b => b.id === "1956-361");
  const later = read(data.buildings["1970"]).find(b => b.id === "1970-380");
  assert.ok(!earlier.same.includes(later.id));
  assert.ok(!later.same.includes(earlier.id));
});

test("overlap categories leave room for partial coverage and sheet shifts", () => {
  const low = read(data.buildings["1970"]).find(b => b.id === "1970-600");
  const shifted = read(data.buildings["1949"]).find(b => b.id === "1949-157");
  assert.match(describe(low).join(" "), /less than 30%/);
  assert.match(describe(shifted).join(" "), /shifts of up to 10 m/);
});
