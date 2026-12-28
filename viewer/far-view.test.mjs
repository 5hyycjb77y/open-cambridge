import assert from "node:assert/strict";
import test from "node:test";
import { farDensity, farReach } from "./walk-visibility.mjs";

test("clear light thins the haze and never thickens it", () => {
  for (const light of ["day", "morning", "golden", "springAfterRain", "autumn"])
    for (const phone of [false, true]) {
      assert.ok(farDensity(0.0026, light, phone) < 0.001);
      assert.equal(farDensity(0.0001, light, phone), 0.0001);
    }
});
test("rain, night and live weather keep their own haze", () => {
  for (const light of ["rain", "blueHourEmber", "live"]) assert.equal(farDensity(0.0026, light, false), 0.0026);
});
test("the haze has mostly closed where the city stops", () => {
  // Three's squared exponential fog, on phones and larger screens.
  for (const phone of [false, true]) {
    const left = Math.exp(-((farDensity(1, "day", phone) * farReach(phone)) ** 2));
    assert.ok(left < 0.05, `${left}`);
  }
});
