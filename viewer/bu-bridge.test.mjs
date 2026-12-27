import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as T from "three";
import { buBridge, deckLevel, nearBridge, overBridge, place, railLevel, station, track, END, START } from "./bu-bridge.mjs";
import { createTerrain, drapeProps } from "./terrain.js";

const file = (name) => readFileSync(new URL("../" + name, import.meta.url));
const { paths } = JSON.parse(gunzipSync(file("walk/streets.json.gz")));
const bare = createTerrain(JSON.parse(file("data/terrain.json")));
const terrain = overBridge(bare);

test("the deck follows the City's BU Bridge path", () => {
  const [, path] = paths.find(([name]) => name === "BU Bridge");
  for (let i = 4; i < path.length; i += 2) {
    const [s, o] = station(path[i] / 10, path[i + 1] / 10);
    assert(Math.abs(o) < 0.5 && s > START && s < END, [s, o].join());
  }
  const [s, o] = station(...place(210, -14));
  assert(Math.abs(s - 210) < 1e-6 && Math.abs(o + 14) < 1e-6);
});

test("only the crossing is lifted, and only while the riverfront is drawn", () => {
  const middle = place(332, 0),
    beside = place(332, 60);
  terrain.raised = false;
  assert.equal(terrain.elevationAt(...middle), bare.elevationAt(...middle));
  terrain.raised = true;
  assert.equal(terrain.elevationAt(...middle), deckLevel(332));
  assert.equal(terrain.land.elevationAt(...middle), bare.elevationAt(...middle));
  assert.equal(terrain.elevationAt(...beside), bare.elevationAt(...beside));
  assert.equal(terrain.elevationAt(-1645, -1254), bare.elevationAt(-1645, -1254));
  terrain.enabled = false;
  assert.equal(terrain.elevationAt(...middle), 0);
  assert.equal(terrain.land.elevationAt(...middle), 0);
  terrain.enabled = true;
});

test("the road meets the measured ground and stays walkable", () => {
  for (let s = START - 30; s < END - 6; s += 5) {
    const a = terrain.elevationAt(...place(s, 0)),
      b = terrain.elevationAt(...place(s + 5, 0));
    assert(Math.abs(b - a) / 5 < 0.12, `grade at ${s}: ${(b - a) / 5}`);
  }
});

test("trains pass below the arch span with room to spare", () => {
  let crossings = 0;
  for (let i = 1; i < track.length; i++)
    for (let k = 0; k < 40; k++) {
      const x = track[i - 1][0] + ((track[i][0] - track[i - 1][0]) * k) / 40,
        y = track[i - 1][1] + ((track[i][1] - track[i - 1][1]) * k) / 40,
        [s, o] = station(x, y);
      if (Math.abs(o) > 31) continue;
      crossings++;
      assert(s > 185 && s < 479, `crosses at ${s}`);
      assert(deckLevel(s) - 5 - railLevel(200) > 15);
    }
  assert(crossings > 3);
});

test("mapped fences no longer cross the raised road", () => {
  const group = new T.Group();
  const fences = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 2);
  fences.name = "Mapped fences, hedges and walls";
  [place(300, 5), place(300, -150)].forEach(([x, y], i) =>
    fences.setMatrixAt(i, new T.Matrix4().makeScale(4, 3, 0.2).setPosition(x, 1.5, -y)));
  group.add(fences);
  drapeProps(group, terrain);
  assert.equal(fences.count, 1);
});

test("finite, bounded geometry with and without elevation", () => {
  assert(nearBridge(...place(600, 0)) && !nearBridge(-1645, -1254));
  for (const enabled of [true, false]) {
    terrain.enabled = enabled;
    const scene = new T.Group(),
      bridge = buBridge(scene, terrain);
    let triangles = 0;
    bridge.traverse((m) => {
      if (!m.isMesh) return;
      const p = m.geometry.attributes.position;
      assert(p.array.every(Number.isFinite), m.name);
      if (m.isInstancedMesh) assert(m.instanceMatrix.array.every(Number.isFinite), m.name);
      triangles += ((m.geometry.index?.count ?? p.count) * (m.count ?? 1)) / 3;
    });
    assert.equal(!!bridge.getObjectByName("Grand Junction rail bridge"), enabled);
    assert(bridge.getObjectByName("BU Bridge rivets").count < 9000);
    assert(bridge.getObjectByName("BU Bridge tablet and state arms"));
    assert(triangles > 20000 && triangles < 235000, `${triangles} triangles`);
    console.log(enabled ? "with elevation" : "level", triangles);
  }
  terrain.enabled = true;
});
