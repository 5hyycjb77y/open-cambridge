import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import * as T from "three";
import "../data/traffic/city.js";
import { axis, eastWest, sign } from "./junctions.mjs";
import { createProfiles, profileHour } from "./profiles.mjs";
import { signalLayout } from "./signal-layout.mjs";
import { studies } from "./studies.mjs";
import { drawTrafficSignals } from "./traffic-signals.js";

const furniture = JSON.parse(readFileSync(new URL("../walk/furniture.json", import.meta.url)));
const sites = { ...studies, ...createProfiles(globalThis.OC_TRAFFIC) };
const priority = new Set(["cambridge-warren", "cambridge-windsor", "cambridge-lambert"]);
const outbound = { "broadway-inman": "S", "broadway-fayette": "N", "broadway-ellery": "S" };

test("only modeled signal entries have heads, facing the incoming lane in every hour", () => {
  let controlled = 0, arms = 0;
  for (const [id, study] of Object.entries(sites)) {
    const site = study.site;
    const layout = signalLayout(id, site, study.hampshireDesigns ? furniture : site.signals);
    const entries = new Set(layout.map((f) => f.d));
    if (priority.has(id)) {
      assert.deepEqual(layout, []);
      continue;
    }
    if (study.profile) {
      for (let i = 0; i < 12; i++) {
        const turns = profileHour(study, i).turns;
        assert.deepEqual(entries, new Set(turns.filter((t) => !t.held).map((t) => t.from)), id);
      }
    } else {
      const covered = Object.keys(study.coverage).filter((d) => study.coverage[d].length && outbound[id] !== d);
      assert.deepEqual(entries, new Set(covered), id);
    }
    for (const { d, base, head, facing: [u, v] } of layout) {
      const [a, b] = axis(site, d);
      assert.ok(sign(d) * (a * u + b * v) > 0.94, `${id} ${d}`);
      assert.ok([...head, ...base].every(Number.isFinite));
    }
    controlled++;
    arms += entries.size;
  }
  assert.deepEqual([Object.keys(sites).length, controlled, arms], [42, 39, 131]);
});

test("one shared Concord mast and one Fawcett post follow both motor phases and all-red", () => {
  const id = "j-91991_40369";
  const layout = signalLayout(id, sites[id].site);
  assert.equal(new Set(layout.map((f) => f.base.join())).size, 2);
  assert.deepEqual(layout.map((f) => [f.d, f.post]), [
    ["E", false], ["E", false], ["W", false], ["W", false], ["N", true],
  ]);
  const group = new T.Group();
  const set = drawTrafficSignals(group, layout, { solid: { mat: new T.MeshBasicMaterial() } }, {});
  const entries = new Set(["E", "W", "N"]);
  const lights = group.getObjectByName("Traffic signal lenses");
  const bloom = group.getObjectByName("Traffic signal bloom");
  assert.equal(lights.count, 15);
  assert.equal(lights.layers.mask, 2);
  assert.equal(bloom.layers.mask, 2);
  assert.ok(lights.material.depthTest && bloom.material.depthTest && !bloom.material.depthWrite);
  const colors = ["red", "yellow", "green"];
  for (const [ew, ns] of [[0, 2], [0, 1], [0, 0], [2, 0], [1, 0]]) {
    set(colors[ew], colors[ns], entries);
    for (let i = 0; i < lights.count; i++) {
      const active = (eastWest(layout[Math.floor(i / 3)].d) ? ew : ns) === i % 3;
      for (const mesh of [lights, bloom]) {
        const color = new T.Color();
        mesh.getColorAt(i, color);
        assert.equal(Math.max(...color.toArray()) > 0.8, active);
      }
    }
  }
});
