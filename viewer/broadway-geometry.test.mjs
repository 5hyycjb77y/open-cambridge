import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { gunzipSync } from "node:zlib";
import { inWater as onSurface } from "./walk-trains.js";
import trowbridge from "./study-sites/broadway-trowbridge.mjs";
import ellery from "./study-sites/broadway-ellery.mjs";
import fayette from "./study-sites/broadway-fayette.mjs";
import inman from "./study-sites/broadway-inman.mjs";
import prospect from "./study-sites/broadway-prospect.mjs";
import columbia from "./study-sites/broadway-columbia.mjs";
import windsor from "./study-sites/broadway-windsor.mjs";

const streets = JSON.parse(gunzipSync(readFileSync(new URL("../walk/streets.json.gz", import.meta.url))));
const sites = [
  [trowbridge, null, "Trowbridge St"],
  [ellery, "Ellery St", "Ellery St"],
  [fayette, "Fayette St", "Lee St"],
  [inman, "Inman St", "Inman St"],
  [prospect, "Prospect St", "Prospect St"],
  [columbia, "Columbia St", "Columbia St"],
  [windsor, "Windsor St", "Windsor St"],
];

function connected(name, [x, y], [a, b]) {
  return streets.paths.some(([street, coords]) => {
    if (street !== name) return false;
    const dx = coords.at(-2) - coords[0], dy = coords.at(-1) - coords[1];
    const dot = (dx * a + dy * b) / Math.hypot(dx, dy);
    const i = dot > 0 ? 0 : coords.length - 2;
    return Math.abs(dot) > 0.999 && coords[i] === Math.round(10 * x) && coords[i + 1] === Math.round(10 * y);
  });
}

for (const [site, north, south] of sites) {
  test(`Broadway at ${south}: reported arms, paths, cameras and supports match the City street mesh`, () => {
    const directions = north ? ["E", "N", "S", "W"] : ["E", "S", "W"];
    for (const map of [site.reach, site.stops, site.crossings, site.lanes])
      assert.deepEqual(Object.keys(map).sort(), directions);
    for (const d of directions) {
      const [x, y] = site.arms?.[d]?.origin ?? site.origin;
      const [a, b] = site.arms?.[d]?.axis ?? ("EW".includes(d) ? site.east : site.north);
      const sign = "NE".includes(d) ? 1 : -1;
      const point = (s, t) => [x + a * s - b * t, y + b * s + a * t];
      assert.ok(Math.abs(Math.hypot(a, b) - 1) < 0.0001);
      if (d === "S" || d === "N") {
        assert.ok(connected(d === "S" ? south : north, [x, y], [a * sign, b * sign]));
        assert.ok(connected("Broadway", [x, y], site.east));
        assert.ok(connected("Broadway", [x, y], site.east.map((v) => -v)));
      }
      const [station, slope, half] = site.crossings[d];
      assert.ok(sign * station > 0 && sign * station < site.stops[d]);
      assert.ok(site.reach[d] > site.stops[d] + 55);
      for (const offset of [-1.6, 1.6]) {
        assert.ok(onSurface(...point(station + offset, 0), streets.roads));
        for (const t of [-half, half])
          assert.ok(onSurface(...point(station + slope * t + offset, t), streets.walks), `${d} crossing`);
      }
      for (const r of [site.stops[d], 44, 80, 110, site.reach[d]]) {
        for (const inbound of [true, false]) {
          for (const bike of [true, false]) {
            const s = sign * r, t = site.offset(d, s, inbound, bike);
            assert.ok(onSurface(...point(s, t), streets.roads), `${d} lane at ${r} ft`);
          }
        }
      }
      if (d === "E") {
        for (const side of [-1, 1])
          assert.ok(onSurface(...point(site.curb[0] * side, site.curb[1] * side), streets.walks));
      }
    }
    for (const [, x, y, [, sx, sy]] of site.signals) {
      assert.ok(onSurface(x / 10, y / 10, streets.roads));
      assert.ok(onSurface(sx / 10, sy / 10, streets.walks));
    }
  });
}
