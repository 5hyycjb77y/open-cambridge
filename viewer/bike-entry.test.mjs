import test from "node:test";
import assert from "node:assert/strict";
import { bikeExit, nearbyBike } from "./bike-entry.mjs";
import { vehicleKey } from "./vehicle-key.mjs";

const point = (x, y, heading = 0) => ({ x, y, heading });
const open = () => true;

test("F works once per press and leaves editing and shortcuts alone", () => {
  for (const key of ["f", "F"]) assert.equal(vehicleKey({ key }), true);
  for (const other of ["repeat", "ctrlKey", "metaKey", "altKey", "isComposing", "defaultPrevented"])
    assert.equal(vehicleKey({ key: "f", [other]: true }), false);
  assert.equal(vehicleKey({ key: "f", target: { closest: () => ({}) } }), false);
  assert.equal(vehicleKey({ key: "v" }), false);
});

test("F dismounts a free bike, ride along or bike commute only", () => {
  assert.equal(bikeExit(null, true), "bike");
  assert.equal(bikeExit({ car: true, rider: { mode: "bike" } }, false), "passenger");
  assert.equal(bikeExit({ car: true, trip: { mode: "bike" } }, false), "passenger");
  for (const ride of [null, { car: true }, { boat: true }, { drone: true },
    { trip: { mode: "drive" } }, { trip: { mode: "walk" } }, { rail: true }])
    assert.equal(bikeExit(ride, false), undefined);
});

test("a five-foot reach follows the frame and never passes through walls", () => {
  const find = (bike, clear = open) => nearbyBike(point(20, 10), 0, [], [bike], [], clear);
  assert.equal(find(point(20, 18)).gap, 5);
  assert.equal(find(point(20, 18.01)), undefined);
  assert.equal(find(point(20, 18, Math.PI / 2)), undefined);
  assert.equal(find(point(20, 13), (x, y, dx, dy) => {
    assert.deepEqual([x, y, dx, dy], [20, 10, 0, 3]);
    return false;
  }), undefined);
});

test("the closest reachable rack, station or moving bike wins, favoring the direction of view", () => {
  const rack = point(0, -6), dock = point(0, 6), rider = { pose: point(0, 4), fade: 1 };
  const find = yaw => nearbyBike(point(0, 0), yaw, [rider], [rack], [dock], open);
  assert.equal(find(0).rider, rider);
  assert.equal(find(0).score, 1 - 1.8);
  assert.equal(find(Math.PI).point, rack);
  rider.fade = 0;
  assert.equal(find(0).point, dock);
  assert.equal(find(0).source, "station");
});

test("the Memorial path bike is available on the same level only", () => {
  const bike = { ...point(2, 1), ground: 28 };
  const at = height => nearbyBike(point(0, 0), 0, [], [], [],
    (x, y, dx, dy, ground) => Math.abs(height - ground) < 5, [bike]);
  assert.equal(at(0), undefined);
  assert.equal(at(28).source, "path");
  assert.equal(at(28).point, bike);
});
