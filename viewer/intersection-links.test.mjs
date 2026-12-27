import test from "node:test";
import assert from "node:assert/strict";
import sites from "../walk/traffic/index.json" with { type: "json" };
import { geometry } from "./traffic-paths.mjs";
import { historicalHref, scenarioHref } from "./intersection-links.mjs";

test("Fawcett links transfer only the intersection, not a clock, day or movement", () => {
  assert.equal(scenarioHref("fawcett-concord"), "streets.html#site=j-91991_40369");
  assert.equal(historicalHref("j-91991_40369"), "central-traffic.html#site=fawcett-concord");
});

test("all 19 replay sites round trip, including shared and offset approaches", () => {
  const offsets = {
    "binney-fulkerson": ["j64650_-41555", "W", "Galilei Way"],
    "broadway-third": ["j75075_-55412", "S", "Main St link"],
    "cambridge-springfield": ["j31094_-15454", "S", "Hampshire St"],
    "mass-somerville": ["j-20943_39979", "E", "Somerville Ave"],
  };
  assert.equal(sites.length, 19);
  for (const {slug} of sites) {
    const {center, legs} = geometry(slug);
    const key = "j" + center.map(n => Math.round(n * 10)).join("_");
    const [id, arm, street] = offsets[slug] ?? [key];
    if (arm) {
      assert.equal(legs[arm], street);
      assert.equal(historicalHref(key), null);
    }
    assert.equal(scenarioHref(slug), `streets.html#site=${id}`);
    assert.equal(historicalHref(id), `central-traffic.html#site=${slug}`);
  }
});

test("no fallback for unreported sensors, adjacent sites or malformed keys", () => {
  for (const key of ["j29189_-15071", "j80208_-44414", "j-3454_-28725", "j-2354_-28705",
    "hampshire", "cambridge", "j-91991_40370", "fawcett-concord&at=08:00",
    "j-91991_40369&day=sun", "__proto__", "", null, undefined]) {
    assert.equal(historicalHref(key), null);
    assert.equal(scenarioHref(key), null);
  }
});
