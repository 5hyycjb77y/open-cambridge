import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { gunzipSync } from "node:zlib";
import { createNavigator } from "./navigation.mjs";
import warren from "./study-sites/cambridge-warren.mjs";
import lambert from "./study-sites/cambridge-lambert.mjs";
import webster from "./study-sites/cambridge-webster.mjs";
import windsor from "./study-sites/cambridge-windsor.mjs";

const { paths } = JSON.parse(gunzipSync(readFileSync(new URL("../walk/streets.json.gz", import.meta.url))));
const nav = createNavigator(paths);
const sites = [
  ["Warren", warren, "Warren St", "Cardinal Medeiros Ave",
    [[6425.2, -2080.7], [6432.5, -2109.1], [6363.3, -2126.3], [6341.9, -2097.6]]],
  ["Lambert", lambert, "Lambert St", "Fulkerson St",
    [[6762.4, -2126.6], [6801.9, -2170.8], [6794.1, -2202.9], null]],
  ["Webster", webster, "Columbia St", "Columbia St",
    [[4747.7, -1791.8], [4771.3, -1828.1], [4732.6, -1847.6], [4705.7, -1816.8]]],
  ["Windsor", windsor, "Windsor St", "Windsor St",
    [[5074.7, -1851], [5090.9, -1884.9], [5060, -1912.5], [5044.2, -1874.7]]],
];

for (const [name, site, north, south, stripeCenters] of sites) {
  test(`Cambridge & ${name}: approach axes follow the mapped streets and crossing bands`, () => {
    for (const [i, d] of [..."NESW"].entries()) {
      const sign = d === "N" || d === "E" ? 1 : -1;
      const [x, y] = site.arms?.[d]?.origin ?? site.origin;
      const [u, v] = site.arms?.[d]?.axis ?? (d === "N" || d === "S" ? site.north : site.east);
      const [station, slope, half] = site.crossings[d];
      assert.ok(Math.abs(Math.hypot(u, v) - 1) < 0.0001);
      assert.ok(sign * station > 0 && sign * station < site.stops[d]);
      assert.ok(site.reach[d] - site.stops[d] >= 55, `${d} must fit the longest waiting vehicle`);
      for (const r of [site.stops[d], site.reach[d]]) {
        const pos = nav.nearest(x + sign * r * u, y + sign * r * v, { maxDist: 4 });
        assert.ok(pos, `${d} at ${r} ft`);
        const road = nav.sample(pos);
        assert.equal(road.name, d === "N" ? north : d === "S" ? south : "Cambridge St");
        assert.ok(Math.abs(road.dx * u + road.dy * v) > 0.98);
        for (const bike of [false, true]) {
          const incoming = site.offset(d, sign * r, true, bike);
          const outgoing = site.offset(d, sign * r, false, bike);
          assert.ok(sign * (incoming - outgoing) > 6);
        }
      }
      if (stripeCenters[i]) {
        const dx = stripeCenters[i][0] - x, dy = stripeCenters[i][1] - y;
        const t = dy * u - dx * v;
        assert.ok(Math.abs(t) < half && Math.abs(dx * u + dy * v - station - slope * t) < 0.5, d);
      }
    }
  });
}
