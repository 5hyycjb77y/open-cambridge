import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { readCity } from "./context.js";
import { stationWork, districtStudy } from "./districts.mjs";

const root = new URL("../", import.meta.url);
globalThis.fetch = async (p) => new Response(readFileSync(new URL(String(p).split("?")[0], root)));
const { B } = await readCity();

test("the rails replace two City fences only while the church is drawn", () => {
  const { fences } = JSON.parse(gunzipSync(readFileSync(new URL("walk/ancillaries.json.gz", root))));
  const study = districtStudy(B.find((b) => b[4] === 8513));
  assert.ok(study.railFence);
  const hidden = (sites) => fences.filter(([id, kind, , path]) => stationWork(sites, id, kind, path)).map((f) => f[0]).sort((a, c) => a - c);
  assert.deepEqual(hidden(new Map([[8513, study]])), [10156, 10157]);
  assert.deepEqual(hidden(new Map()), []);
});
