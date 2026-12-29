import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import "../data/traffic/city.js";
import { atlasPlace, atlasViewHash, clockPeriod, scenarioInfo, scenarioPicker, scenarioSite, trafficPeriod } from "./atlas-traffic.js";
import { historicalHref } from "./intersection-links.mjs";
import { days, hours, playKind, playLink, reportSites, viewHash } from "./traffic-links.js";

const sites = globalThis.OC_TRAFFIC.junctions.filter(playKind);

function pickerPanel(t) {
  const elements = {}, scripts = [];
  const panel = {
    querySelector(selector) {
      return elements[selector] ??= {
        append() {}, replaceChildren() {}, add() {}, removeAttribute(key) { delete this[key]; },
        querySelector: panel.querySelector,
      };
    },
    scrollIntoView() {},
  };
  globalThis.document = {
    getElementById: () => panel,
    createElement: () => ({ append() {} }),
    head: { append: script => scripts.push(script) },
  };
  globalThis.Option = class {};
  t.after(() => { delete globalThis.document; delete globalThis.Option; });
  return { panel, scripts, elements };
}

test("the standalone Atlas embeds every playable site and opens only navigation links online", t => {
  const html = readFileSync(new URL("../Cambridge.html", import.meta.url), "utf8");
  const junctions = JSON.parse(html.match(/id="trafficJunctions">([^<]+)<\/script>/)[1]);
  assert.deepEqual(junctions.map(site => site.id), sites.map(site => site.id));
  for (const [i, site] of junctions.entries()) {
    assert.deepEqual(site.xy, sites[i].xy);
    assert.equal(site.name, sites[i].name);
    for (let slot = 0; slot < 12; slot++)
      assert.deepEqual(playLink(site, slot, "aerial"), playLink(sites[i], slot, "aerial"));
  }
  const { panel, scripts, elements } = pickerPanel(t);
  const online = "https://burhanazeem.github.io/open-cambridge/";
  const picker = scenarioPicker({ view: "aerial", focus() {}, junctions, online });
  picker.visit(new URLSearchParams("flow=1&flowPick=j%3Aj-91991_40369&day=sat&hour=13"));
  panel.ontoggle();
  assert.deepEqual(scripts, []);
  assert.equal(elements["#playScenario"].href, online + "streets.html#site=j-91991_40369&view=aerial&day=sat&hour=13");
  assert.equal(elements["#replayCounts"].href, online + "central-traffic.html#site=fawcett-concord");
  assert.equal(elements["#otherMap"].href, online + "baseline.html#x=-9199.1&y=4036.9&w=1400&flow=1&day=sat&hour=13&flowPick=j%3Aj-91991_40369");
  assert.ok(elements.div.innerHTML.includes(`href="${online}traffic/"`));
  picker.visit(new URLSearchParams("flow=1&flowPick=j%3Aunknown"));
  assert.equal(elements["#playScenario"].href, undefined);
  assert.equal(elements["#replayCounts"].href, undefined);
});

test("a failed or empty map script can retry the original deep link without losing the period", t => {
  const { panel, scripts, elements } = pickerPanel(t);
  const picker = scenarioPicker({ view: "plan", focus() {} });
  picker.visit(new URLSearchParams("flow=1&flowPick=j%3Aj-91991_40369&day=sun&hour=20"));
  panel.ontoggle();
  assert.equal(scripts[0].src, "data/traffic/city.js");
  scripts[0].onerror();
  elements.button.onclick();
  const data = globalThis.OC_TRAFFIC;
  delete globalThis.OC_TRAFFIC;
  try { scripts[1].onload(); } finally { globalThis.OC_TRAFFIC = data; }
  elements.button.onclick();
  scripts[2].onload();
  assert.equal(elements["#playScenario"].href, "streets.html#site=j-91991_40369&view=plan&day=sun&hour=20");
  assert.equal(elements["#replayCounts"].href, "central-traffic.html#site=fawcett-concord");
});

test("a pending deep link keeps live map layers and a new camera through retry", t => {
  const { panel, scripts, elements } = pickerPanel(t);
  const traffic = "flow=1&day=sat&hour=13&flowPick=j%3Aj-91991_40369";
  let camera = "x=2800&y=-3000&w=1600";
  const picker = scenarioPicker({ view: "plan", cameraKey: () => camera, focus: () => assert.fail("camera reset") });
  picker.visit(new URLSearchParams(`${camera}&air=0&${traffic}`));
  panel.ontoggle();
  camera = "x=2964.9&y=-3000&w=1000";
  const live = `${camera}&dates=1&lots=0&lot=F_766991_2960534`;
  assert.equal(picker.hash(live), `${live}&${traffic}`);
  scripts[0].onerror();
  assert.equal(picker.hash(live), `${live}&${traffic}`);
  elements.button.onclick();
  scripts[1].onload();
  assert.equal(elements["#junctions"].value, "j-91991_40369");
  assert.equal(picker.hash(live), `${live}&${traffic}`);
});

test("an untouched study still centers after a layer change, not on the placeholder view", t => {
  const { panel, scripts } = pickerPanel(t);
  const camera = "x=2255&y=-4595&w=1420";
  const focused = [];
  const picker = scenarioPicker({ view: "plan", cameraKey: () => camera, focus: (...args) => focused.push(args) });
  picker.visit(new URLSearchParams("traffic=broadway-prospect&day=weekday&hour=13"));
  panel.ontoggle();
  const shared = new URLSearchParams(picker.hash(`${camera}&dates=1&air=0`));
  assert.equal(shared.has("x"), false);
  assert.equal(shared.get("dates"), "1");
  assert.equal(shared.get("air"), "0");
  assert.equal(shared.get("traffic"), "broadway-prospect");
  assert.equal(shared.get("hour"), "13");
  scripts[0].onload();
  assert.deepEqual(focused, [[2983.7, -3139.4, 1400]]);
});

test("a newer link supersedes prior movement and restores its own saved camera", t => {
  const { panel, scripts, elements } = pickerPanel(t);
  let camera = "first";
  const focused = [];
  const picker = scenarioPicker({ view: "plan", cameraKey: () => camera, focus: (...args) => focused.push(args) });
  picker.visit(new URLSearchParams("flow=1&flowPick=j%3Aj-91991_40369"));
  panel.ontoggle();
  camera = "second";
  picker.visit(new URLSearchParams("traffic=broadway-prospect&x=2800&y=-3000&w=920"));
  assert.equal(new URLSearchParams(picker.hash("x=5&y=6&w=7")).get("w"), "920");
  scripts[0].onload();
  assert.deepEqual(focused, [[2800, -3000, 920, true]]);
  assert.equal(elements["#junctions"].value, "j29837_-31394");
});

test("a pan before the debounced URL update prevents automatic site centering", t => {
  const { panel, scripts, elements } = pickerPanel(t);
  let camera = "first";
  const picker = scenarioPicker({ view: "plan", cameraKey: () => camera, focus: () => assert.fail("camera reset") });
  picker.visit(new URLSearchParams("traffic=broadway-prospect&hour=13"));
  panel.ontoggle();
  camera = "second";
  scripts[0].onload();
  assert.equal(elements["#junctions"].value, "j29837_-31394");
});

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

test("Atlas links keep the place and the moved traffic camera in any field order", () => {
  const site = sites.find(site => site.id === "j-91991_40369");
  const camera = [-9415.7, 4016.9, 966];
  const fields = viewHash(...site.xy, 1400, 5, site).split("&");
  for (const place of ["F_766991_2960534~building", "harvard", "central", "point=3532,-2085"]) {
    for (let i = 0; i <= fields.length; i++) {
      const previous = fields.toSpliced(i, 0, place).join("&");
      assert.equal(atlasPlace(previous), place);
      const moved = atlasViewHash(previous, camera, 5, site);
      assert.equal(moved, `${place}&${viewHash(...camera, 5, site)}`);
      assert.equal(atlasViewHash(moved, null), place);
      assert.equal(atlasViewHash(place, camera, 5, site), moved);
    }
  }
});

test("Atlas traffic links replace legacy fields without changing unrelated parameters", () => {
  const place = "F_766939_2960510~area";
  const hash = `traffic=broadway-prospect&note=a%20b&${place}&day=weekday&hour=13`;
  const site = scenarioSite(sites, new URLSearchParams(hash));
  assert.equal(atlasPlace(hash), place);
  assert.equal(atlasViewHash(hash, null), `note=a%20b&${place}`);
  assert.equal(atlasViewHash(hash, [2800, -3000, 920], 1, site),
    `note=a%20b&${place}&${viewHash(2800, -3000, 920, 1, site)}`);
  assert.equal(atlasPlace("flow=1&day=sun"), "");
  assert.equal(atlasViewHash("flow=1", [0, 0, 1500], 2), viewHash(0, 0, 1500, 2));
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
