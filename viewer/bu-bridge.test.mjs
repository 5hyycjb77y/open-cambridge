import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as T from "three";
import { buBridge, deckLevel, nearBridge, onRailBridge, overBridge, place, railHeight, railLevel, seatTrack, shareRailway, station, track, END, START } from "./bu-bridge.mjs";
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

test("another layer can seat one or two tracks in the bays", () => {
  const [a, b] = [track[6], track[7]],
    len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    v = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const left = ([x, y]) => (y - a[1]) * v[0] - (x - a[0]) * v[1];
  const far = [[-1500, -8600], ...track, [1100, -8500]];
  for (const [side, bay, want] of [[0, 0, 0], [7, 0, 0], [-7, 1, 17]]) {
    // A plain sideways copy, positive to the right, as a two-track plan draws it.
    const moved = far.map(([x, y]) => [x + v[1] * side, y - v[0] * side]),
      seated = seatTrack(moved, bay);
    const on = seated.filter((p) => onRailBridge(...p));
    assert(on.length > 40);
    for (const p of on) assert(Math.abs(left(p) - want) < 0.2, `${side}: ${left(p)}`);
    assert.deepEqual(seated[0], moved[0]);
    assert.deepEqual(seated.at(-1), moved.at(-1));
    for (let i = 1; i < seated.length; i++)
      assert(Math.hypot(seated[i][0] - seated[i - 1][0], seated[i][1] - seated[i - 1][1]) > 0.5);
  }
  const middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  assert(Math.abs(railHeight(...middle, 40) - railLevel(len / 2)) < 1e-6);
  assert.equal(railHeight(-1500, -8600, 40), 40);
});

test("only one railway shows, and the structure stays", () => {
  const river = new T.Group();
  buBridge(river, terrain);
  const own = river.getObjectByName("Grand Junction track");
  assert.equal(shareRailway(river, false), true);
  assert.equal(own.visible, true);
  assert.equal(shareRailway(river, true), true);
  assert.equal(own.visible, false);
  for (const name of ["Grand Junction rail bridge", "Grand Junction approach banks"])
    assert.equal(river.getObjectByName(name).visible, true);
  river.visible = false;
  assert.equal(shareRailway(river, true), false);
  assert.equal(shareRailway(null, true), false);
});

test("mapped fences no longer cross the raised road", () => {
  const group = new T.Group();
  const fences = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 2);
  fences.name = "Mapped fences, hedges and walls";
  [place(300, 5), place(300, -150)].forEach(([x, y], i) =>
    fences.setMatrixAt(i, new T.Matrix4().makeScale(4, 3, 0.2).setPosition(x, 1.5, -y)));
  group.add(fences);
  const crossing = overBridge(bare);
  crossing.raised = true;
  for (const enabled of [true, false]) {
    crossing.enabled = enabled;
    const copy = group.clone();
    drapeProps(copy, crossing);
    assert.equal(copy.children[0].count, 1);
  }
  crossing.raised = false;
  drapeProps(group, crossing);
  assert.equal(fences.count, 2);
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
    // Only the bedding, soffits and end wall span the roadway. Check the
    // spring lines as well as the arch crowns in both elevation modes.
    const skin = bridge.getObjectByName("BU Bridge deck and walls").geometry.attributes.position;
    let spans = 0;
    for (let i = 0; i < skin.count; i += 3) {
      const vertices = [i, i + 1, i + 2], offsets = vertices.map(j => skin.getZ(j));
      if (Math.min(...offsets) > -20 || Math.max(...offsets) < 20) continue;
      spans++;
      for (const j of vertices) {
        const s = skin.getX(j);
        assert.ok(skin.getY(j) <= (enabled ? deckLevel(s) : 0) + 0.001, "deck pierced at " + s);
      }
    }
    assert.ok(spans > 100);
    assert.equal(!!bridge.getObjectByName("Grand Junction rail bridge"), enabled);
    assert(bridge.getObjectByName("BU Bridge rivets").count < 9000);
    assert(bridge.getObjectByName("BU Bridge tablet and state arms"));
    assert(triangles > 20000 && triangles < 235000, `${triangles} triangles`);
    console.log(enabled ? "with elevation" : "level", triangles);
  }
  terrain.enabled = true;
});
