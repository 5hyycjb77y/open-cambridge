import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { localCity, separateBuildings } from "./homes/select.mjs";
import { match } from "./homes/index.mjs";
import reviewed from "./homes/evidence/neighbors.json" with { type: "json" };
import rows from "./homes/rows.json" with { type: "json" };

test("Independent roof and frontage checks apply only to the reviewed pair", async () => {
  const { B, P } = await localCity(),
    byRow = new Map(B.map((b) => [b[4], b]));
  const selected = new Set(rows);
  const parts = JSON.parse(readFileSync("building-models/walk-parts.json"));
  const digest = (n) =>
    createHash("sha256")
      .update(readFileSync("building-models/specs/" + n + ".json"))
      .digest("hex");
  for (const [key, [id, ...pairs]] of Object.entries(reviewed)) {
    const b = byRow.get(+key),
      other = new Set(pairs.map(([n]) => n));
    assert.equal(b[0], id);
    assert.equal(other.size, pairs.length);
    // A detached outbuilding has no residential drawing of its own.
    assert.ok((selected.has(+key) || b[2] === "OUTBLDG") && separateBuildings(b, other, digest, parts));
    assert.ok(!separateBuildings(b, other, () => "changed", parts));
    assert.ok(!separateBuildings(b, new Set([...other, -1]), digest, parts));
    assert.ok(!separateBuildings(b, new Set([b[4]]), digest, parts));
    assert.ok(!separateBuildings({ 0: id + "a", 4: +key }, other, digest, parts));
    for (const n of other) {
      assert.ok(!separateBuildings(b, other, digest, { [n]: [{ type: "dormer" }] }));
      assert.ok(!selected.has(n));
      assert.ok(byRow.get(n)[5].some(([i]) => b[5].some(([j]) => i === j)));
    }
  }
  // The rear wing at 15 Chalk crosses two other modeled parcels.
  assert.deepEqual(reviewed[252].slice(1).map(([n]) => n), [4309, 4382]);
  assert.ok(reviewed[252].slice(1).every(([, gap]) => gap >= 8));
  for (const n of [252, 368, 548, 1295, 3924, 4162, 4413, 4917, 5062, 5153, 5584, 8527, 8925, 9490, 11193, 11258, 14313, 14495, 14571, 15726, 16624]) {
    const finish = match(byRow.get(n), P);
    assert.ok(finish.wing && !finish.spec);
  }
  for (const n of [7062, 16836, 17585, 17611, 17616]) assert.ok(!selected.has(n));
});
