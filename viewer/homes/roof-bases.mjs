// Offline. Supply the same seated bases that Walk uses for each roof.
// Keep the terrain calculation in one place and the laser work in Python.
import { readFileSync } from "node:fs";
import { createTerrain, buildingSite } from "../terrain.js";
import { localCity, select } from "./select.mjs";
import { links } from "./identity.mjs";

const { B,P,streets,water } = await localCity();
const city = new Map(select(B,P).map(b=>[b[4],b]));
const terrain = createTerrain(JSON.parse(readFileSync("data/terrain.json")),water);
terrain.enabled = true;
const output = {};
for (const key of process.argv.slice(2)) {
  const b = city.get(+key);
  if (!b) throw new Error("Review the roof selection at "+key);
  output[key] = [buildingSite(b,terrain,streets).base,links(b,P)];
}
console.log(JSON.stringify(output));
