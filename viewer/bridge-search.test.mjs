import test from "node:test";
import assert from "node:assert/strict";
import { norm } from "./addresses.mjs";
import { avenueStops } from "./avenue-route.mjs";
import { bridgeAt, bridges, matchBridges, namesBridge } from "./bridge-search.mjs";

const hit = (text) => matchBridges(norm(text)).map((b) => b.id);

test("the Harvard Bridge comes up under each of its names", () => {
  for (const text of ["Harvard Bridge", "harvard bri", "Harvard", "Mass Ave Bridge", "mass ave br",
    "Massachusetts Avenue Bridge", "Mass. Ave. Bridge", "MIT Bridge", "smoot", "Smoots"])
    assert.deepEqual(hit(text), ["harvardbridge"], text);
});

test("streets and squares keep their own searches", () => {
  for (const text of ["", "ha", "Mass Ave", "Massachusetts Avenue", "77 Mass Ave", "Harvard St", "Harvard Sq", "MIT", "bridge st"])
    assert.deepEqual(hit(text), [], text);
  for (const name of ["mitb", "smoot", "smoots"]) assert.ok(namesBridge(name));
  assert(!namesBridge("har") && !namesBridge("harvard") && namesBridge("harvardb") && namesBridge("massavebridge"));
});

test("each bridge opens a stop on the Mass Ave route", () => {
  for (const b of bridges) {
    assert(avenueStops.some(([id]) => id === b.stop));
    assert.equal(bridgeAt([...b.point]), b);
  }
  assert.equal(bridgeAt(null), undefined);
  assert.equal(bridgeAt([0, 0]), undefined);
});
