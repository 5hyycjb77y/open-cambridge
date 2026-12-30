import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { createAtmosphere } from "./atmosphere.mjs";
import { createLighting } from "./lighting.js";
import { createTimedSky } from "./timed-sky.mjs";

function setup(atmosphere) {
  const sun = new T.DirectionalLight(), fill = new T.HemisphereLight();
  const fog = new T.FogExp2(), dome = new T.Mesh();
  const lighting = createLighting(sun, fill, dome, fog, new T.Color(), null, atmosphere);
  return { lighting, sun, fill, fog, dome };
}

test("the two height slices cover twilight, clear noon and the solar aureole", () => {
  const material = new T.ShaderMaterial();
  createAtmosphere().apply(material);
  const texture = material.uniforms.atmosphereMap.value;
  assert.equal(texture.internalFormat, "RGB8");
  assert.equal(texture.minFilter, T.LinearFilter);
  const { data, width, height, depth } = texture.image;
  assert.equal(data.length, 3 * width * height * depth);
  const rgb = (x, y, z) => {
    const n = 3 * (x + width * (y + height * z));
    return data.slice(n, n + 3);
  };
  for (const i of [0, depth / 2]) {
    const zenith = rgb(8, 19, i + 18);
    assert.ok(zenith[2] > zenith[1] && zenith[1] > zenith[0]);
    const sunset = rgb(0, 5, i + 7);
    assert.ok(sunset[0] > sunset[2] * 1.5);
    assert.ok(rgb(0, 10, i + 15)[0] > rgb(11, 10, i + 15)[0]);
  }
  assert.notDeepEqual(rgb(10, 6, 18), rgb(10, 6, 40));
});

test("river, preset, live and timed skies share one volume without cumulative shader edits", () => {
  const { lighting, dome } = setup(createAtmosphere());
  const clock = createTimedSky(lighting);
  const live = { name: "day", offset: [1, 2, 3], cloudBias: .01, nightFactor: 0 };
  let first;
  for (const name of ["morning", "golden", "live", "time", "morning"]) {
    lighting.corridor(name === "golden");
    lighting.set(name, false, false, name === "time" ? clock(Date.UTC(2026, 5, 10, 16), 0, 0) : live);
    const m = dome.material;
    first ??= m.uniforms.atmosphereMap.value;
    assert.equal(m.uniforms.atmosphereMap.value, first);
    assert.equal(m.uniforms.clearFraction.value, 1);
    assert.equal(m.fragmentShader.split("vec3 clearSky(").length, 2);
    assert.equal(m.defines.USE_CAMBRIDGE_SKY, 1);
  }
});

test("daylight hue changes without changing brightness, shadow strength or distance fog", () => {
  const original = setup(), next = setup(createAtmosphere());
  const y = c => .2126*c.r + .7152*c.g + .0722*c.b;
  for (const name of ["golden", "morning", "rain", "blueHourEmber", "live", "time", "day"]) {
    const live = { name: "day", offset: [0, 1, 0], cloudBias: .48, nightFactor: 0 };
    for (const s of [original, next]) {
      s.lighting.set(name, name === "day", false, name === "time" ? { ...live, cloudBias: 0, nightFactor: 1 } : live);
      s.lighting.setFog(name === "day", false);
    }
    for (const source of ["sun", "fill"]) {
      assert.equal(original[source].intensity, next[source].intensity);
      const a = original[source].color, b = next[source].color;
      assert.ok(Math.abs(y(a) - y(b)) < 1e-6);
      assert.equal(a.equals(b), !["golden", "morning"].includes(name));
    }
    assert.equal(original.fog.density, next.fog.density);
    assert.ok(original.fog.color.equals(next.fog.color));
  }
});

test("the horizon haze blends over the clear-sky lookup in every dome, and each still compiles without it", () => {
  for (const atmosphere of [createAtmosphere(), undefined]) {
    const { lighting, dome, fog } = setup(atmosphere);
    const clock = createTimedSky(lighting);
    const live = { name: "day", offset: [1, 2, 3], cloudBias: .01, nightFactor: 0 };
    for (const [name, river] of [["morning"], ["golden"], ["golden", true], ["live"], ["time"]]) {
      lighting.corridor(!!river);
      lighting.set(name, false, !atmosphere, name === "time" ? clock(Date.UTC(2026, 5, 10, 16), 0, 0) : live);
      const { fragmentShader: code, uniforms, defines } = dome.material;
      const lookup = code.lastIndexOf("clearSky("), air = name === "live" ? "horizon" : "airColor";
      const blend = code.search(new RegExp("(sky|col) *= *mix\\(" + air + ","));
      assert.ok(lookup > 0 && blend > code.indexOf("#ifdef USE_CAMBRIDGE_SKY"), name);
      assert.equal(uniforms[air].value, fog.color);
      assert.equal(!!uniforms.atmosphereMap, !!atmosphere);
      assert.equal(!!defines?.USE_CAMBRIDGE_SKY, !!atmosphere);
    }
  }
});
