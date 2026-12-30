import test from "node:test";
import assert from "node:assert/strict";
import { openAir } from "./river-haze.mjs";
import { riverDaylight } from "./river-daylight.mjs";
import { Color, Vector3 } from "three";

test("clear flight opens the basin gradually and fog still limits visibility", () => {
  for (const compact of [false, true]) {
    assert.equal(openAir(.001, 0, 0, compact, false), .001);
    let last = .001;
    for (let height = 0; height <= 2000; height += 10) {
      const d = openAir(.001, height, 0, compact, false);
      assert.ok(d > 0 && d <= last && last-d < .00002);
      assert.ok(openAir(.001, height, 0, compact, true) >= d);
      last = d;
    }
    assert.ok(Math.exp(-((last * 10000) ** 2)) > .6);
  }
});

test("the river dome follows the fog color through lighting changes", () => {
  const fog = new Color(0xcbd9e0);
  const sky = riverDaylight(new Vector3(0,1,0), fog);
  for (const preset of ["day", "golden", "morning", "autumn"]) {
    sky.set(preset);
    assert.equal(sky.material.uniforms.airColor.value, fog);
  }
  sky.material.dispose();
});
