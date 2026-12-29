import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";

globalThis.location = { search: "?summer=1" };
const { roofFinish } = await import("./summer-roof.mjs");
const { shadeArchitecture } = await import("./architecture.js");
const { houses, ensureTiles, hasModel, shellInputs } = await import("./houses.js");
const { readCity } = await import("./context.js");
const { districtLayer, districtSites } = await import("./districts.mjs");
const { buildShells } = await import("./building-geometry.mjs");
const { walkDetail } = await import("./walk-visibility.mjs");
delete globalThis.location;

test("course samples share scans and keep normals and roughness linear", t => {
  const loader = t.mock.method(T.TextureLoader.prototype, "load", () => new T.Texture());
  for (const mixed of [false, true]) {
    const mat = new T.MeshLambertMaterial();
    if (!mixed) {
      mat.map = new T.Texture();
      shadeArchitecture(mat);
    }
    roofFinish(mat, mixed);
    const shader = { ...T.ShaderLib.lambert, uniforms: {} };
    mat.onBeforeCompile(shader);
    assert.equal(shader.uniforms.roofColorScan.value.colorSpace, T.SRGBColorSpace);
    assert.equal(shader.uniforms.roofNormalScan.value.colorSpace, T.NoColorSpace);
    assert.equal(shader.uniforms.roofRoughScan.value.colorSpace, T.NoColorSpace);
    assert.equal(shader.uniforms.roofNormalScan.value.wrapT, T.RepeatWrapping);
    assert.equal(shader.vertexShader.includes("attribute float roofCourse"), mixed);
    assert.match(shader.fragmentShader, /acrossRoof\*slope.x/);
    assert.doesNotMatch(shader.fragmentShader, /undefined/);
  }
  assert.equal(loader.mock.callCount(), 3);
});

async function street(t, row) {
  t.mock.method(T.TextureLoader.prototype, "load", () => new T.Texture());
  t.mock.method(globalThis, "fetch", async file =>
    new Response(readFileSync(new URL("../" + file.split("?")[0], import.meta.url))));
  const { B, streets } = await readCity();
  const b = B.find(b => b[4] === row);
  const [x, y] = b.box;
  assert.equal(await ensureTiles(x, y), 0);
  const mats = Object.fromEntries(["boards", "brick", "glass", "solid", "shingle", "walk", "pave", "grass"]
    .map(name => [name, { mat: new T.MeshLambertMaterial({ name, map: new T.Texture() }) }]));
  return { b, streets, mats, x, y };
}

test("Riverside roof relief stays on the pitched planes through a worker swap", async t => {
  const { b, streets, mats, x, y } = await street(t, 3751);
  function sample(d) {
    const group = new T.Group(), distant = new Map();
    const sites = districtSites([b], x - d, y, false, hasModel, null, distant);
    const layer = districtLayer({ sites, group, near: [b], x: x - d, y, streets, field: {} });
    const shells = d ? buildShells(shellInputs([b], x - d, y, undefined, walkDetail).houses) : null;
    if (d) assert.ok(shells.rows.has(3751));
    houses(group, [b], new Set(), mats, false, streets, x - d, y,
      null, null, shells, layer, walkDetail, new Map(), distant);
    const batches = group.children.filter(m => m.geometry.attributes.roofCourse);
    assert.equal(batches.length, 1);
    const shader = { ...T.ShaderLib.lambert, uniforms: {} };
    batches[0].material.onBeforeCompile(shader);
    assert.match(shader.vertexShader, /attribute float roofCourse/);
    assert.ok(batches[0].material.userData.shared);
    const { uv, normal, roofCourse } = batches[0].geometry.attributes;
    const marked = [];
    for (let i = 0; i < roofCourse.count; i++) if (roofCourse.getX(i)) {
      assert.ok(Math.abs(normal.getY(i)) < .988);
      marked.push(uv.getX(i), uv.getY(i));
    }
    assert.ok(marked.length && marked.every(Number.isFinite));
    return marked;
  }
  assert.deepEqual(sample(0), sample(510));
});

test("painted steps on Loomis Street never sample the roof scans", async t => {
  const { b, streets, mats, x, y } = await street(t, 18053);
  const group = new T.Group();
  houses(group, [b], new Set(), mats, false, streets, x, y,
    null, null, null, null, walkDetail, new Map());
  const trim = group.children.find(mesh => mesh.userData.measuredRow === 18053);
  assert.ok(trim);
  assert.ok(trim.geometry.attributes.color.count > 0);
  const shader = { ...T.ShaderLib.lambert, uniforms: {} };
  trim.material.onBeforeCompile(shader);
  assert.doesNotMatch(shader.vertexShader, /roofCourse/);
  assert.equal(shader.uniforms.roofColorScan, undefined);
});
