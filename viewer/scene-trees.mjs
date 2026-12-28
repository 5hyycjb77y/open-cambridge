// Trees that Walk's scenes and its neighboring towns already set, as [east, north] from 761000, 2963000. The yard
// tree builder leaves these places alone, so no tree is drawn twice. Print with
//   node viewer/scene-trees.mjs
import { existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { gunzipSync } from "node:zlib";
import { campusCanopy } from "./avenue-campus.mjs";
import { brookTrees } from "./avenue-brook.mjs";
import { groves } from "./campus/west-site.mjs";
import { grove } from "./district-riverside.mjs";
import { squareTrees } from "./harvard-square.js";
import { parkTrees } from "./memorial-park.mjs";
import { courts } from "./neighborhood-gardens.mjs";
import { world as mitWorld } from "./campus/west-plan.mjs";
import west from "../walk/circuit-west.json" with { type: "json" };

// Boston and the towns past the city line. A few of their trees stand on this side of it.
function townTrees() {
  return ["boston", "neighbors/allston", "neighbors/charlestown", "neighbors/somerville"].flatMap((name) => {
    const file = new URL(`../walk/${name}.json.gz`, import.meta.url);
    if (!existsSync(file)) return [];
    const { trees } = JSON.parse(gunzipSync(readFileSync(file)));
    return Array.from({ length: trees.length / 3 }, (_, i) => [trees[3 * i], trees[3 * i + 1]]);
  });
}

export function sceneTrees() {
  const at = [];
  campusCanopy({ tree: (x, z) => at.push([x, -z]) }, 0, 0, false, Infinity);
  groves((u, v) => at.push(mitWorld(u, v)));
  for (const { trees = [] } of courts.values()) at.push(...trees);
  at.push(...brookTrees(), ...grove, ...squareTrees(), ...west.canopy);
  at.push(...parkTrees.map(([x, y]) => [x / 10, y / 10]));
  at.push(...townTrees());
  return at.map(([x, y]) => [+x.toFixed(1), +y.toFixed(1)]);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log(JSON.stringify(sceneTrees()));
