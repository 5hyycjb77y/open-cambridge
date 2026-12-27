import assert from "node:assert/strict";
import test from "node:test";
import "../data/traffic/city.js";
import { clockPeriod, scenarioInfo, scenarioSite, trafficPeriod } from "./atlas-traffic.js";
import { historicalHref } from "./intersection-links.mjs";
import { days, hours, playKind, playLink, reportSites, viewHash } from "./traffic-links.js";

const sites = globalThis.OC_TRAFFIC.junctions.filter(playKind);

test("the traffic map uses its own day and time, never the historical replay clock", () => {
  for (const [d, day] of ["weekday", "saturday", "sunday"].entries()) {
    for (const [h, hour] of hours.entries()) {
      const slot = d * 4 + h;
      assert.equal(clockPeriod(day, +hour * 60), slot);
      assert.equal(clockPeriod(day, +hour * 60 + 59), slot);
      assert.equal(trafficPeriod(new URLSearchParams({day: days[d], hour})), slot);
    }
  }
  assert.equal(clockPeriod("saturday", 0), 4);
  assert.equal(clockPeriod("sunday", 1439), 11);
  assert.equal(clockPeriod("weekday", 16 * 60), 2);
  assert.equal(trafficPeriod(new URLSearchParams("day=sat")), 6);
  assert.equal(trafficPeriod(new URLSearchParams("day=Monday&hour=25")), 0);
});

test("the traffic clock switches profiles just after each midpoint, with ties going earlier", () => {
  for (const [d, day] of ["weekday", "saturday", "sunday"].entries()) {
    for (const [slot, midpoint] of [630, 900, 1110].entries()) {
      assert.equal(clockPeriod(day, midpoint - 1), 4 * d + slot);
      assert.equal(clockPeriod(day, midpoint), 4 * d + slot);
      assert.equal(clockPeriod(day, midpoint + 1), 4 * d + slot + 1);
    }
    assert.equal(clockPeriod(day, 10 * 60 + 59), 4 * d + 1);
  }
});

test("map return links select the same playable junction, not a nearby road or duplicate name", () => {
  assert.equal(sites.length, 42);
  assert.equal(sites.filter(site => historicalHref(site.id)).length, 19);
  for (const site of sites) {
    const hash = viewHash(...site.xy, 1400, 10, site);
    const params = new URLSearchParams(hash);
    assert.equal(scenarioSite(sites, params), site);
    assert.equal(trafficPeriod(params), 10);
    const study = site.study || reportSites[site.id];
    if (study) assert.equal(scenarioSite(sites, new URLSearchParams({ traffic: study })), site);
  }
  for (const hash of ["flow=1", "flowPick=r:j-91991_40369", "flowPick=j:unknown", "traffic=unknown"])
    assert.equal(scenarioSite(sites, new URLSearchParams(hash)), undefined);
});

test("only real weekday study windows carry an hour; estimates and sensors keep weekend profiles", () => {
  for (const site of sites) {
    const slot = clockPeriod("sunday", 17 * 60);
    const link = playLink(site, slot);
    const params = new URLSearchParams(link.href.split("#")[1]);
    if (site.study) {
      assert.equal(params.has("at"), false);
      assert.equal(params.has("day"), false);
      assert.match(link.textContent, /weekday study/);
      assert.match(scenarioInfo(site, slot, link, true), /Other hours · weekday study/);
      assert.match(scenarioInfo(site, 0, playLink(site, 0), false), /Study · .* · 8 AM ET/);
    } else {
      assert.equal(params.get("day"), "sun");
      assert.equal(params.get("hour"), "17");
      const label = scenarioInfo(site, slot, link, true);
      assert.match(label, /Sunday 5 PM ET · nearest profile/);
      assert.match(label, reportSites[site.id] ? /Model estimate/ : /Sensor average/);
    }
  }
});
