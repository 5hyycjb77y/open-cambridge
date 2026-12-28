// Trees that Walk's scenes set by hand, as [east, north] from 761000, 2963000. The yard
// tree builder leaves these places alone, so no tree is drawn twice. Print with
//   node viewer/scene-trees.mjs
import { pathToFileURL } from "node:url";
import { campusCanopy } from "./avenue-campus.mjs";
import { brookTrees } from "./avenue-brook.mjs";
import { groves } from "./campus/west-site.mjs";
import { grove } from "./district-riverside.mjs";
import { squareTrees } from "./harvard-square.js";
import { parkTrees } from "./memorial-park.mjs";
import { courts } from "./neighborhood-gardens.mjs";
import { world as mitWorld } from "./campus/west-plan.mjs";
import west from "../walk/circuit-west.json" with { type: "json" };

export function sceneTrees() {
  const at = [];
  campusCanopy({ tree: (x, z) => at.push([x, -z]) }, 0, 0, false, Infinity);
  groves((u, v) => at.push(mitWorld(u, v)));
  for (const { trees = [] } of courts.values()) at.push(...trees);
  at.push(...brookTrees(), ...grove, ...squareTrees(), ...west.canopy);
  at.push(...parkTrees.map(([x, y]) => [x / 10, y / 10]));
  return at.map(([x, y]) => [+x.toFixed(1), +y.toFixed(1)]);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log(JSON.stringify(sceneTrees()));
