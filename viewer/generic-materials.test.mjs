import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";

globalThis.location = { pathname: "/walk.html", search: "?quality=full" };
const { art, shadeArchitecture } = await import("./architecture.js");
const { wallDetail, setWallFinish } = await import("./oc-materials.js");
const { flatCover, cedarShingles } = await import("./residential-finish.mjs");
const { skylineSteps } = await import("./avenue.mjs");
const { farCitySteps } = await import("./far-city.mjs");
const { finishNow } = await import("./slices.mjs");
delete globalThis.location;

function compile(material) {
  const shader = { ...T.ShaderLib.lambert, uniforms: {} };
  material.onBeforeCompile(shader);
  for (const text of [shader.vertexShader, shader.fragmentShader]) {
    assert.equal(text.split("{").length, text.split("}").length);
    assert.doesNotMatch(text, /undefined|\[object/);
  }
  return shader;
}

test("the High city and neighborhood share one filtered local map and their existing geometry", t => {
  const loads = t.mock.method(T.TextureLoader.prototype, "load", () => new T.Texture());
  const b = ["Building", 80, "BLDG", [[[0,0, 300,0, 300,400, 0,400]]], 17];
  b.box = [0, 0, 30, 40];
  const mid = finishNow(skylineSteps({
    all: [b], near: [], group: new T.Group(), x: 0, y: 0, displayHeight: item => item[1],
  }));
  const far = finishNow(farCitySteps({
    buildings: [b], group: new T.Group(), from: [0, 0], terrain: { elevationAt: () => 0 },
    heightOf: item => item[1], colorOf: () => 0xaa6666,
  }));
  assert.equal(far.tiles[0].meshes.length, 1);
  const [mesh] = far.tiles[0].meshes;
  const a = compile(mid.material), c = compile(mesh.material);
  assert.ok(c.uniforms.drawn, "row visibility stays in the city material");
  assert.equal(a.uniforms.ocRelief.value, c.uniforms.ocRelief.value);
  assert.equal(loads.mock.callCount(), 1);
  const file = new URL("../" + loads.mock.calls[0].arguments[0], import.meta.url);
  const bytes = readFileSync(file);
  assert.equal(bytes.toString("ascii", 8, 16), "WEBPVP8 ");
  assert.ok(bytes.length < 150000);
  assert.deepEqual([bytes.readUInt16LE(26), bytes.readUInt16LE(28)], [512, 512]);
  const map = a.uniforms.ocRelief.value;
  assert.equal(map.colorSpace, T.NoColorSpace);
  assert.equal(map.minFilter, T.LinearMipmapLinearFilter);
  assert.ok(map.generateMipmaps);
  for (const shader of [a, c]) {
    assert.equal(shader.uniforms.ocOn, art.on);
    assert.equal(shader.uniforms.ocWallDetail, wallDetail);
    assert.match(shader.vertexShader, /dot\(ocAt.xyz,across\)/);
    assert.match(shader.fragmentShader, /ocOn>.5 && \(!wall \|\| ocWallDetail\)/);
    assert.match(shader.fragmentShader, /textureSize\(ocRelief,0\).x>1/);
    assert.match(shader.fragmentShader, /clamp\(log2\(max\(1.,texels\)\),0.,5.\)/);
    assert.match(shader.fragmentShader, /smoothstep\(12.,32.,texels\)/);
    assert.match(shader.fragmentShader, /normal = uncoatedNormal/);
    assert.ok(shader.fragmentShader.indexOf("normal = uncoatedNormal") >
      shader.fragmentShader.indexOf("#include <lights_fragment_end>"));
  }
  assert.ok(!mesh.geometry.getAttribute("vSurfaceFt"), "projection uses existing positions and normals");
});

test("flat covers and generic walls preserve seams, window masks and independent shader keys", t => {
  t.mock.method(T.TextureLoader.prototype, "load", () => new T.Texture());
  const facade = key => shadeArchitecture(new T.MeshLambertMaterial({ map: new T.Texture() }), "facade", key);
  const wall = facade("masonry"), wood = facade("wood"), glass = facade("");
  const painted = compile(wall);
  assert.match(painted.fragmentShader, /smoothstep\(.82,.99,diffuseColor.a\)/);
  assert.match(painted.fragmentShader, /ocLightThrough/);
  assert.doesNotMatch(compile(wood).fragmentShader, /tangent \* print.r/);
  const keys = new Set([wall, wood, glass].map(m => m.customProgramCacheKey()));
  assert.equal(keys.size, 3);
  for (const kind of ["membrane", "gravel", "rolled"]) {
    const cover = flatCover({ 8: ["flat", kind] });
    const roof = compile(cover);
    assert.equal(roof.uniforms.ocRelief.value, painted.uniforms.ocRelief.value);
    assert.match(roof.fragmentShader, /step\(.988,abs\(vTurn.z\)\)/);
    assert.equal(cover.map.image.width, 256);
  }
  for (const m of [glass, cedarShingles(), shadeArchitecture(new T.MeshLambertMaterial(), "ground")])
    assert.equal(compile(m).uniforms.ocRelief, undefined);
  const mats = { brick: {mat: wall}, boards: {mat: wood} };
  t.after(() => { wallDetail.value = true; });
  setWallFinish(mats, false);
  assert.equal(painted.uniforms.ocWallDetail.value, false);
});
