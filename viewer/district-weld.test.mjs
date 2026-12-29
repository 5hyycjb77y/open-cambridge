import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readCity } from "./context.js";
import { ensureTiles, shellInputs } from "./houses.js";
import { districtStudy } from "./districts.mjs";
import { studies, draw, gableEnds } from "./district-weld.mjs";

const root = new URL("../", import.meta.url);
globalThis.fetch = async (p) => new Response(readFileSync(new URL(String(p).split("?")[0], root)));
const { B } = await readCity();

const b = B.find((i) => i[4] === 5365);
await ensureTiles(...b.box.slice(0, 2));
const faces = shellInputs([b], 1e5, 1e5).houses[0].model;

function recorder() {
  const calls = [];
  const keep = (kind) => (...args) => calls.push([kind, ...args]);
  return { calls, p: Object.fromEntries(["box", "column", "glass", "sign", "form", "object", "apron", "gravel"].map((k) => [k, keep(k)])) };
}
const front = { row: 5365, front: true, base: 0, w: 33.5, h: 34.3, dist: 60, fine: true, mobile: false, X: -2708.5, Y: -3086.2, u: -0.9877, v: -0.1564, bearing: 351, roof: [], walls: [] };

test("the drawing belongs to one dated City building", () => {
  const study = studies[5365];
  assert.equal(study.id, b[0]);
  assert.equal(districtStudy(b), study);
  assert.ok(faces.vertices.length > 100);
  // A different survey of this building must not inherit the drawing.
  assert.equal(districtStudy(b.with(0, b[0] + "x")), undefined);
});

test("every wall is finite, and lighter from far away", () => {
  const near = recorder(),
    far = recorder();
  assert.ok(draw({ ...front }, near.p));
  draw({ ...front, dist: 620, fine: false }, far.p);
  assert.ok(near.calls.length > 60, String(near.calls.length));
  assert.ok(far.calls.length < near.calls.length, `${far.calls.length} of ${near.calls.length}`);
  // The other walls, from frames the City solid gives this building.
  for (const wall of [{ w: 25.5, X: -2683.8, Y: -3079.8 }, { w: 38.1, h: 21.7, X: -2645.7, Y: -3076.2 }, { w: 25.4, bearing: 171, X: -2750, Y: -3172, u: 0.9877, v: 0.1564 }, { w: 82.3, h: 21.7, bearing: 261, X: -2792, Y: -3100 }, { w: 5.6, h: 7.1, base: 35.5 }, { w: 34.1, h: 12.6, base: 21.6, bearing: 171 }, { w: 9, h: 11.4, base: 49 }]) assert.ok(draw({ ...front, front: false, ...wall }, near.p));
  for (const call of near.calls) assert.ok(call.flat(3).every((v) => typeof v !== "number" || Number.isFinite(v)), call[0]);
  assert.equal(draw({ ...front, row: 5366 }, near.p), false);
});

test("each end gable faces away from the building", () => {
  const middle = [-2719, -3129];
  for (const { at, out } of gableEnds) assert.ok((at[0] - middle[0]) * out[0] + (at[1] - middle[1]) * out[1] > 40);
});

test("Weld shares one registered photo sheet while leaving the existing solids and picking rows intact", async () => {
  const T = await import("three");
  const group = new T.Group(), requests = [];
  const sheet = new T.Texture();
  const texture = file => { requests.push(file); return sheet; };
  const add = f => {
    const standard = recorder(), summer = recorder();
    draw({...f},standard.p);
    studies[5365].photoDetails(f,group,texture);
    draw(f,summer.p);
    assert.deepEqual(summer.calls,standard.calls);
  };
  add({...front,fine:false});
  assert.equal(group.children.length,0);
  add({...front});
  const [mesh] = group.children;
  const n = mesh.geometry.index.count;
  add({...front,front:false,w:25.5,X:-2683.8,Y:-3079.8});
  add({...front,front:false,w:25.4,bearing:171,X:-2750,Y:-3172,u:-front.u,v:-front.v});
  assert.deepEqual(requests,["weld/details.webp"]);
  assert.equal(group.children.length,1);
  assert.equal(mesh.material.map,sheet);
  assert.ok(mesh.material.userData.sharedMap);
  assert.ok(mesh.geometry.index.count>n);
  const {position,normal,uv} = mesh.geometry.attributes;
  assert.equal(normal.count,position.count);
  assert.equal(uv.count,position.count);
  assert.ok(mesh.geometry.index.array.every(i=>i<normal.count));
  // The last wall faces back across the river. New vertices must have
  // their own lighting, including those beyond the first wall's buffer.
  const direction = new T.Vector3().fromBufferAttribute(normal,0);
  const opposite = new T.Vector3().fromBufferAttribute(normal,normal.count-1);
  assert.ok(direction.dot(opposite)<-.999);
  assert.equal(mesh.userData.rows.length,mesh.geometry.index.count/3);
  assert.ok(mesh.userData.rows.every(n=>n===5365));
  assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
  assert.ok(mesh.geometry.attributes.uv.array.every(c=>c>0&&c<1));
  const atlas = readFileSync(new URL("walk/summer-photos/weld/details.webp",root));
  assert.equal(atlas.toString("ascii",8,12),"WEBP");
});
