import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import tech from "./study-sites/broadway-hampshire.mjs";
import portland from "./study-sites/broadway-portland.mjs";
import quincy from "./study-sites/kirkland-quincy.mjs";

const streets = JSON.parse(
  gunzipSync(readFileSync(new URL("../walk/streets.json.gz", import.meta.url))),
);

function inside([x, y], ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const a = ring[i + 1], b = ring[j + 1];
    if (a > y !== b > y && x < ring[i] + ((ring[j] - ring[i]) * (y - a)) / (b - a)) hit = !hit;
  }
  return hit;
}

function surface(polygons, [x, y]) {
  const nearby = polygons.filter(([ring]) =>
    ring.some(
      (a, i) => i % 2 === 0 && Math.abs(a - 10 * x) < 3000 && Math.abs(ring[i + 1] - 10 * y) < 3000,
    ),
  );
  return (p) => nearby.some(([shell, ...holes]) => inside(p, shell) && !holes.some((h) => inside(p, h)));
}

for (const [name, site, arms, signal] of [
  ["Broadway at Hampshire / Technology Square", tech, "NESW", 13],
  ["Broadway at Portland", portland, "NESW", 17],
  ["Kirkland at Quincy", quincy, "ESW", 497],
]) {
  test(name + " fits the mapped roads, sidewalks and studied approaches", () => {
    const road = surface(streets.roads, site.origin);
    const walk = surface(streets.walks, site.origin);
    const at = ([u, v], s, t) => [
      10 * (site.origin[0] + u * s - v * t),
      10 * (site.origin[1] + v * s + u * t),
    ];
    assert.ok(road(at(site.east, 0, 0)));
    for (const field of [site.reach, site.stops, site.crossings])
      assert.deepEqual(Object.keys(field).sort(), [...arms].sort());
    for (const flip of [1, -1])
      assert.ok(walk(at(site.east, flip * site.curb[0], flip * site.curb[1])));
    assert.ok(site.signals.length >= arms.length);
    for (const [, east, north, [id, x, y]] of site.signals) {
      assert.equal(id, signal);
      assert.ok(Math.hypot(east / 10 - site.origin[0], north / 10 - site.origin[1]) < 90);
      assert.ok(walk([x, y]));
    }
    for (const leg of arms) {
      const axis = "EW".includes(leg) ? site.east : site.north;
      const sign = "NE".includes(leg) ? 1 : -1;
      const [station, slope, half, first = 1.6, second = 1.6] = site.crossings[leg];
      assert.ok(Math.abs(Math.hypot(...axis) - 1) < 0.00001);
      assert.ok(sign * station > 0 && sign * station < site.stops[leg]);
      assert.ok(site.reach[leg] - site.stops[leg] >= 55);
      for (const t of [-half, half])
        for (const delta of [-sign * first, sign * second])
          assert.ok(walk(at(axis, station + slope * t + delta, t)), `${leg} crossing landing`);
      for (let r = site.stops[leg]; r <= site.reach[leg]; r++) {
        const lane = (inbound, bike, right = false) => {
          const t = site.offset(leg, sign * r, inbound, bike, right);
          assert.ok(road(at(axis, sign * r, t)), `${leg} lane at ${r} ft`);
          return sign * t;
        };
        const inbound = lane(true, false), outbound = lane(false, false);
        const edge = leg === site.rightPocket ? lane(true, false, true) : inbound;
        assert.ok(inbound - outbound > 8 && edge >= inbound);
        assert.ok(lane(true, true) > edge && lane(false, true) < outbound);
      }
    }
  });
}
