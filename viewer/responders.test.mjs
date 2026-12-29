import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { Group, PerspectiveCamera } from "three";
import { LENGTH } from "../traffic/drive.mjs";
import { bodyShares, departureRates, read } from "../traffic/model.mjs";
import counts from "../walk/response-counts.json" with { type: "json" };
import { responseRates, samples, services } from "./response-rates.mjs";
import { walkTraffic } from "./walk-traffic.js";

const data = () => JSON.parse(readFileSync(new URL("../traffic/data.json", import.meta.url)));

test("Each service keeps its expected hourly scale across ordinary changes in trip volume", () => {
  const city = read(data()), shares = bodyShares(city), rates = responseRates(city);
  assert.ok(Math.abs(Object.values(shares).reduce((a,b) => a+b, 0) - 1) < 1e-8);
  const totals = { ambulance: 20900, fire: 5236, police: 3575 };
  for (const [key, { body }] of Object.entries(services)) {
    assert.equal(counts[key].length, 24);
    assert.equal(counts[key].reduce((a,b) => a+b, 0), totals[key]);
    for (const day of ["weekday", "saturday", "sunday"]) {
      for (let h = 0; h < 24; h++) {
        const minute = 60 * h + 23, p = rates.probability(key, day, minute);
        assert.ok(p > 0 && p < 1);
        const volume = departureRates(city, day, minute).total * shares[body];
        assert.ok(Math.abs(p * volume * 365 - counts[key][h]) < 1e-8);
      }
    }
  }
  assert.equal(rates.choose({}, "sedan"), null);
});

for (const phone of [true, false]) test(`Example rides are ordinary trips and keep their own painted body, phone=${phone}`, async t => {
  t.mock.method(globalThis, "fetch", async path => {
    assert.equal(path, "traffic/data.json");
    return { ok: true, json: data };
  });
  const media = { matches: false }, before = globalThis.matchMedia;
  globalThis.matchMedia = () => media;
  t.after(() => { if (before) globalThis.matchMedia = before; else delete globalThis.matchMedia; });
  const camera = new PerspectiveCamera(), terrain = { enabled: false, elevationAt: () => 0 };
  const cars = await walkTraffic(new Group(), terrain, phone, []);
  for (const [role, [minute, x, y]] of Object.entries(samples)) {
    cars.setTime("weekday", minute, 1);
    cars.update(x, y, 0, false, camera);
    const { body, name } = services[role];
    const offer = cars.offers(x, y).find(({ o }) => o.car.service === role);
    assert.equal(offer?.name, name);
    assert.equal(offer.o.kind, body);
    assert.equal(offer.o.parked, false);
    const mesh = cars.group.getObjectByName("Simulated " + role), g = mesh.geometry;
    assert.ok(mesh.userData.cars.includes(offer.o));
    g.computeBoundingBox();
    assert.ok(g.boundingBox.min.y >= -.01);
    assert.ok(Math.abs(g.boundingBox.max.z - g.boundingBox.min.z - LENGTH[body]) < 1);
    assert.ok(g.index.count / 3 < 3500);
    for (const a of Object.values(g.attributes)) assert.ok(a.array.every(Number.isFinite));
    for (const part of [1,2,3,4,5,6]) assert.ok(g.attributes.part.array.includes(part));
    assert.ok(g.attributes.hub.array.some(x => x > 0));
    cars.board(offer.o, false);
    assert.match(JSON.stringify(cars.card()), /Fictional trip/);
    assert.equal(mesh.material.userData.pulse.value, 0);
    for (let i = 0; i < 5; i++) {
      cars.advance(1 / 30);
      cars.update(x, y, 1 / 30, false, camera);
      assert.ok(cars.ridden().at.every(Number.isFinite));
      assert.ok(mesh.userData.cars.some(o => o.id === offer.o.id));
    }
    assert.notEqual(mesh.material.userData.pulse.value, 0);
    media.matches = true;
    cars.update(x, y, 1 / 30, false, camera);
    assert.equal(mesh.material.userData.pulse.value, 0, "reduced motion disables flashing even during rides");
    media.matches = false;
    cars.board(null, false);
  }
});
