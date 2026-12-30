import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { lakeDistance, riverDistance } from "./memorial-bounds.mjs";
import { corridorWeight } from "./walk-visibility.mjs";
import { openAir } from "./river-haze.mjs";
import { riverDaylight } from "./river-daylight.mjs";
import { Color, Vector3 } from "three";

test("clear flight opens the basin gradually and fog still limits visibility", () => {
  for (const compact of [false, true]) {
    assert.equal(openAir(.001, 0, 0, compact, false), .001);
    let last = .001;
    for (let height = 0; height <= 2000; height += 10) {
      const d = openAir(.001, height, 0, compact, false);
      assert.ok(d > 0 && d <= last && last-d < (height < 100 ? .00015 : .00002));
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

test("Fresh Pond from the path and from a low drone retains the opposite shore", () => {
  const {water} = JSON.parse(gunzipSync(readFileSync(new URL("../walk/sites.dat", import.meta.url))));
  const lake = lakeDistance(water), charles = riverDistance(water);
  assert.equal(charles(-8358,1735,700),700);
  assert.equal(lake(5296,-7535,300),300);
  assert.equal(lake(-10000,2000,300),0);
  for (const [x,y] of [[-8348,1750],[-8358,1735]]) {
    const edge = corridorWeight(lake(x,y,1500) * .2);
    assert.ok(edge > .9);
    for (const h of [0,10,50,120,200,450,1000,2000]) {
      const d = openAir(.0021,h,edge,false,false);
      assert.ok(Math.exp(-((d*3500)**2)) > .8);
    }
  }
  // Clear weather above the tree line anywhere in Cambridge, even at sunset.
  for (const h of [95,120,250,600])
    assert.ok(openAir(.000486,h,0,false,false) <= .0001051);
  assert.ok(openAir(.001,120,0,false,true) > .0008);
});
