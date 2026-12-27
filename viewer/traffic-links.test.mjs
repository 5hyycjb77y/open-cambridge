import assert from "node:assert/strict";
import test from "node:test";
import "../data/traffic/city.js";
import { studyCatalog, studySettings } from "./study-catalog.mjs";
import { trafficPeriod } from "./atlas-traffic.js";
import {
  entryUnit, junctionGroups, key, playLink, reportFor, reportLink, reportSites, studyLink, studyMapHref, trafficHash, trafficSources, viewHash,
} from "./traffic-links.js";
import { studies } from "./traffic-studies.js";

const { junctions, roads } = globalThis.OC_TRAFFIC;

test("returning from a weekday study opens the closest map hour at the same intersection", () => {
  for (const [start, hour] of [["07:15", "08"], ["08:00", "08"], ["12:45", "13"], ["17:30", "17"], ["18:00", "17"]]) {
    const link = studyMapHref("broadway-prospect", start);
    assert.equal(link, `baseline.html#traffic=broadway-prospect&day=weekday&hour=${hour}`);
  }
});

test("all selectable study windows use the nearest map hour, with ties going earlier", () => {
  for (const [id, study] of Object.entries(studyCatalog)) {
    for (const [window] of study.windows) {
      const [start] = window.split(",");
      const hour = start <= "10:30" ? "08" : start <= "15:00" ? "13" : start <= "18:30" ? "17" : "20";
      assert.equal(studyMapHref(id, start), `baseline.html#traffic=${id}&day=weekday&hour=${hour}`, `${id} ${window}`);
    }
  }
});

test("map and Atlas exchange a camera, period and exact road or junction", () => {
  for (const item of [junctions[0], roads[0]]) {
    for (let i = 0; i < 12; i++) {
      const hash = viewHash(2983.7, -3139.4, 2050, i, item);
      const params = new URLSearchParams(hash);
      assert.equal(params.get("flowPick"), key(item));
      assert.equal(trafficPeriod(params), i);
      assert.equal(trafficHash(hash, false, i), "x=2983.7&y=-3139.4&w=2050");
      assert.equal(trafficHash(hash, true, i, item), hash);
      assert.ok(!trafficHash(hash, true, i).includes("flowPick"));
    }
  }
});

test("both traffic views link only observed study hours to the matching car counts", () => {
  const sites = junctions.filter(j => j.study);
  assert.deepEqual(sites.map(j => j.study).sort(), Object.keys(studyCatalog).sort());
  for (const item of sites) {
    for (let i = 0; i < 12; i++) {
      const { href } = studyLink(item, i);
      const params = new URLSearchParams(href.split("#")[1]);
      const { id, study, window } = studySettings(params, studyCatalog);
      assert.equal(id, item.study);
      assert.equal(params.has("at"), item.basis[i] === "study");
      if (!params.has("at")) continue;
      assert.equal(window, params.get("at"));
      const rows = study.data.intervals.filter(row => row.start.slice(0, 2) === window.slice(0, 2));
      assert.equal(rows.length, 4);
      assert.equal(rows.reduce((n, row) => n + row.totals.cars, 0), item.v[i]);
    }
  }
});

test("both pickers group all junctions by playable evidence without merging equal names", () => {
  const groups = junctionGroups(junctions);
  assert.deepEqual(groups.map(([, items]) => items.length), [16, 21, 5, 147]);
  assert.equal(new Set(groups.flatMap(([, items]) => items.map(j => j.id))).size, junctions.length);
  for (const [label] of groups.slice(0, 3)) assert.match(label, /Play/);
  assert.ok(groups[0][1].every(j => j.study));
  assert.ok(groups[1][1].every(j => j.basis[0] === "sensor"));
  assert.ok(groups[2][1].every(j => reportSites[j.id]));
  const garden = junctions.filter(j => j.name === "Garden St & Massachusetts Ave");
  assert.equal(garden.length, 2);
  assert.equal(garden.filter(j => playLink(j, 0)).length, 1);
  assert.equal(entryUnit("study"), "Cars entering / hour");
  assert.equal(entryUnit("sensor"), "Light vehicles entering / hour");
  assert.equal(entryUnit("estimate"), "vehicles entering / hour");
});

test("Plan and Aerial preserve 252 Light profiles, 60 scenarios and the separate dated studies", () => {
  for (const view of ["plan", "aerial"]) {
    let sensors = 0, scenarios = 0;
    for (const item of junctions) {
      for (const [d, day] of ["weekday", "sat", "sun"].entries()) {
        for (const [h, hour] of ["08", "13", "17", "20"].entries()) {
          const slot = d * 4 + h;
          const link = playLink(item, slot, view);
          if (item.study) {
            const study = studyLink(item, slot);
            assert.equal(link.href, study.href.replace("view=plan", "view=" + view));
            assert.equal(link.textContent, study.textContent);
          } else if (item.basis[slot] === "sensor" || reportSites[item.id]) {
            assert.equal(link.href, `streets.html#site=${item.id}&view=${view}&day=${day}&hour=${hour}`);
            if (item.basis[slot] === "sensor") {
              sensors++;
              assert.match(link.textContent, /sensor average/i);
            } else {
              scenarios++;
              assert.equal(item.basis[slot], "estimate");
              assert.match(link.textContent, /scenario/i);
            }
          } else assert.equal(link, undefined);
        }
      }
    }
    assert.equal(sensors, 252);
    assert.equal(scenarios, 60);
    for (const road of roads) assert.equal(playLink(road, 0, view), undefined);
  }
});

test("the five report pins link to independent estimates and keep their original PDF locators", () => {
  assert.deepEqual(reportSites, {
    "j-91150_-10223": "mount-auburn-aberdeen",
    "j-21894_-19789": "mount-auburn-jfk",
    "j-10987_-25166": "mount-auburn-dewolfe",
    "j-3454_-28725": "mount-auburn-putnam",
    "j-2354_-28705": "mass-trowbridge",
  });
  for (const [id, key] of Object.entries(reportSites)) {
    const report = studies.find(s => s.id === key);
    const item = junctions.find(j => j.id === id);
    assert.equal(report.playback, null);
    const sources = trafficSources(globalThis.OC_TRAFFIC, item);
    assert.equal(sources.at(-1).url, report.source);
    assert.match(sources.at(-1).note, /estimate/i);
    assert.deepEqual(reportLink(report), playLink(item, 0));
    for (let slot = 0; slot < 12; slot++) assert.deepEqual(reportLink(report, slot), playLink(item, slot));
  }
  const flagged = junctions.filter(j => reportFor(j)?.warning);
  assert.deepEqual(flagged.map(j => j.id), ["j-3454_-28725"]);
  assert.match(reportFor(flagged[0]).warning, /omits a disputed Putnam direction/);
});
