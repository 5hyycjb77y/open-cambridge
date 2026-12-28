import assert from "node:assert/strict";
import test from "node:test";
import { corridorWeight, farDensity, farReach } from "./walk-visibility.mjs";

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

test("the street softens the model handoff without shortening open views", () => {
  for (const phone of [false, true]) {
    const density = distance => farDensity(.0026, "day", phone, corridorWeight(distance));
    assert.equal(farReach(phone), phone ? 3000 : 6500);
    assert.equal(density(0), phone ? .0006 : .00036);
    const local = density(Infinity);
    // At the 760 ft block edge, a shell replacing the survey model
    // contributes less than 10% of the pixel, even in daylight.
    assert.ok(Math.exp(-((760 * local) ** 2)) < .1);
    assert.ok(local < .0026);
    for (let d = 1; d <= 300; d++) {
      const change = density(d) - density(d - 1);
      assert.ok(change >= 0 && change < .000016);
    }
    for (const light of ["rain", "blueHourEmber", "live"])
      assert.equal(farDensity(.003, light, phone, 0), .003);
  }
});
