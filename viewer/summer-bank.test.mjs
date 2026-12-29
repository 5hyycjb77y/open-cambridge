import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as T from "three";
import { summerBank } from "./summer-bank.mjs";
import { gangway, toStudy, toWorld } from "./riverside-landing.mjs";
import { ramps } from "./district-riverside.mjs";
import { addWaterfront } from "./memorial-waterfront.mjs";
import { drawGround } from "./ground.js";

function load(path) {
  return JSON.parse(gunzipSync(readFileSync(new URL("../walk/" + path, import.meta.url))));
}
const flat = { elevationAt: () => 0 };
const here = toWorld(26, 5);
const shore = new T.Group();
addWaterfront(shore, [], { flat: true });
const { water } = load("sites.dat");
const streets = load("streets.json.gz");

function budget(meshes) {
  assert.equal(meshes.length, 2);
  let triangles = 0;
  for (const mesh of meshes) {
    assert.ok(mesh.castShadow && mesh.receiveShadow);
    const { position, color, normal } = mesh.geometry.attributes;
    for (const a of [position, color, normal]) assert.ok(a.array.every(Number.isFinite));
    triangles += position.count / 3;
    assert.ok(position.count > 300);
  }
  assert.ok(triangles <= 35000);
}

test("Riverside stays clear of drawbridge, launch ramps and gravel landing", () => {
  const group = new T.Group();
  summerBank(group, flat, 0, 0, shore, water);
  assert.equal(group.children.length, 0);
  summerBank(group, flat, ...here, shore, water);
  summerBank(group, flat, ...here, shore, water);
  budget(group.children);
  let pileEnds = 0;
  for (const mesh of group.children) {
    const p = mesh.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const e = p.getX(i), n = -p.getZ(i);
      const [along, out] = toStudy(e, n);
      assert.ok(Math.abs(along - gangway.x) > gangway.wide / 2);
      if (along < -38 && out > 7 && p.getY(i) < -6) pileEnds++;
      if (mesh === group.children[1]) {
        assert.ok(Math.hypot(e + 1056, n + 7209) > 7);
        if (along > -30 && along < 80) assert.ok(ramps.every(([x,w]) => Math.abs(along-x) > w/2));
      }
    }
  }
  assert.ok(pileEnds > 0);
});

test("Riverbend, Magazine Beach and Fresh Pond use mapped shores within budget", () => {
  const m = { mat: new T.MeshLambertMaterial(), w: 1, h: 1 };
  for (const [x,y] of [[-1941,-3283],[-792,-8100],[-8200,2300],[-10125,655]]) {
    const group = new T.Group();
    drawGround(group, streets, water, x, y, { solid:m, grass:m, pave:m, walk:m });
    const start = group.children.length;
    summerBank(group, flat, x, y, y < 0 ? shore : null, water);
    const meshes = group.children.slice(start);
    budget(meshes);
    for (const mesh of meshes) {
      const p = mesh.geometry.attributes.position;
      for (let i = 0; i < p.count; i++)
        assert.ok(Math.hypot(x-p.getX(i), y+p.getZ(i)) < 330);
    }
  }
});

test("pond edges are repeatable at water grade and avoid hard surfaces", () => {
  const pond = [[[0,0,0,1000,1000,1000,1000,0]]];
  const a = new T.Group(), b = new T.Group();
  summerBank(a, flat, 50, 50, null, pond);
  summerBank(b, { land: { waterAt: () => 5, elevationAt: () => 9 } }, 50, 50, null, pond);
  budget(a.children);
  for (let m = 0; m < 2; m++) {
    const p = a.children[m].geometry.attributes.position;
    const q = b.children[m].geometry.attributes.position;
    assert.equal(p.count, q.count);
    for (let i = 0; i < p.count; i++) {
      assert.equal(p.getX(i), q.getX(i));
      assert.equal(p.getZ(i), q.getZ(i));
      assert.ok(Math.abs(q.getY(i)-p.getY(i)-5) < 1e-5);
    }
  }
  const c = new T.Group();
  const bridge = new T.Mesh(new T.PlaneGeometry(140,140).rotateX(-Math.PI/2).translate(50,0,-50));
  bridge.name = "Paths below bridges";
  c.add(bridge);
  summerBank(c, flat, 50, 50, null, pond);
  assert.equal(c.children.length, 1);
});

test("authored launches and Weeks bridge retain their approach gaps", () => {
  for (const [x,y,r] of [[-2711.3,-3171.5,96],[-5887.6,-2114.5,108],[-1545,-3347,25/2]]) {
    const group = new T.Group();
    summerBank(group, flat, x, y, shore, water);
    budget(group.children);
    for (const mesh of group.children) {
      const p = mesh.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        // Weeks is 25 ft wide. Check normal to its axis, from the
        // near-shore abutment in memorial-waterfront.mjs.
        const east = p.getX(i), north = -p.getZ(i);
        const offset = x === -1545 ?
          Math.abs((east+1430.3)*-.78752945 - (north+3200.7)*-.61627703) :
          Math.hypot(x-east, y-north);
        assert.ok(offset > r);
      }
    }
  }
});
