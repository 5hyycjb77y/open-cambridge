import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { createLighting, lightName } from "./lighting.js";

function setup() {
  const sun = new T.DirectionalLight();
  const fill = new T.HemisphereLight();
  const dome = new T.Mesh();
  const fog = new T.FogExp2();
  const lighting = createLighting(sun, fill, dome, fog);
  return { sun, fill, dome, fog, lighting };
}

test("Unrecognized lighting links open in daylight", () => {
  for (const key of [null, "", "constructor", "__proto__", "eclipse"]) {
    assert.equal(lightName(key), "day");
  }
});

test("The sky follows the sun when the scene moves between blocks", () => {
  const { sun, lighting, dome } = setup();
  for (const name of ["morning", "golden"]) {
    lighting.set(name, false);
    for (const [x, y] of [
      [0, 0],
      [5855, -2447],
    ]) {
      lighting.aim(x, y);
      const ray = sun.position.clone().sub(sun.target.position).normalize();
      assert.equal(Math.sign(ray.x), name === "morning" ? 1 : -1);
      assert.ok(ray.y > 0);
      assert.ok(ray.distanceTo(dome.material.uniforms.towardSun.value) < 1e-6);
    }
  }
});

test("Geometry ignores the light preset and restores the original neutral view", () => {
  const { sun, fill, dome, fog, lighting } = setup();
  const material = dome.material;
  for (const name of ["morning", "golden", "rain", "day"]) {
    lighting.set(name, false);
    assert.ok(dome.visible);
    assert.ok(sun.castShadow);
    lighting.set(name, true);
    lighting.aim(0, 0);
    assert.equal(dome.visible, false);
    assert.equal(sun.castShadow, false);
    assert.equal(dome.material, material);
    assert.equal(sun.intensity, 1.65);
    assert.deepEqual(sun.position.toArray(), [119, 228, 145]);
    assert.equal(fill.color.getHex(), 0xf6fbff);
    assert.equal(fill.groundColor.getHex(), 0xeadac8);
    assert.equal(fog.color.getHex(), 0xe7e8dc);
  }
});
