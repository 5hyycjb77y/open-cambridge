import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as T from "three";
import { METRO, REGION, horizonFeet, regionalGround } from "./region.mjs";
import { AIR_CEILING } from "./drone.mjs";
const data = JSON.parse(gunzipSync(readFileSync(new URL("../walk/region/relief.json.gz", import.meta.url))));

test("relief extends past the horizon through 2,000 feet, even from the edge of town", () => {
  for (const height of [13, 100, 400, 1000, 2000]) {
    const range = horizonFeet(height+300);
    for (let i=0; i<360; ++i) {
      const angle = i*Math.PI/180;
      assert.ok(Math.max(Math.abs(range*Math.sin(angle)), Math.abs(range*Math.cos(angle)))+18000 < REGION);
    }
  }
  assert.ok(METRO > 60000);
  // At full height the mesh covers only part of the geometric horizon.
  // The outer ring fades away before it ends in each cardinal direction.
  assert.ok(horizonFeet(AIR_CEILING) > REGION);
  const shell = regionalGround(data, null, null, new T.FogExp2());
  assert.match(shell.material.fragmentShader, /1\.-smoothstep\(\.82,1\.,edge\/regionSize\)/);
  shell.geometry.dispose();
  shell.material.dispose();
});

test("the regional shell is complete, correctly oriented and never blocks street picking", () => {
  const {axis,ft} = data, n = axis.length;
  assert.equal(axis[0],-REGION);
  assert.ok(axis.every((x,i) => (!i || x>axis[i-1]) && x===-axis[n-1-i]));
  assert.ok(ft.every(z => Number.isFinite(z) && z>=0 && z<4000));
  const mesh = regionalGround(data, null, null, new T.FogExp2());
  const geo = mesh.geometry;
  assert.equal(geo.index.count,6*(n-1)**2);
  assert.equal(geo.getAttribute("position").getZ(0),-REGION);
  assert.equal(mesh.material.depthWrite,false);
  const hits = [];
  mesh.raycast(null,hits);
  assert.deepEqual(hits,[]);
  const occupied = new Set();
  for (let i=0; i<geo.index.count; i+=6) {
    const a = geo.index.array[i];
    assert.ok(a<(n-1)*n && a%n!==n-1 && !occupied.has(a));
    occupied.add(a);
  }
  mesh.material.dispose();
  geo.dispose();
});
