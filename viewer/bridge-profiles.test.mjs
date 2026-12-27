import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readCity } from "./context.js";
import { createTerrain } from "./terrain.js";
import * as harvard from "./harvard-deck.mjs";
import * as bu from "./bu-bridge.mjs";

const read = name => readFileSync(new URL("../"+name.split("?")[0],import.meta.url));
const real = globalThis.fetch;
globalThis.fetch = async name => new Response(read(name));
const { water } = await readCity();
globalThis.fetch = real;
const city = bu.overBridge(createTerrain(JSON.parse(read("data/terrain.json")),water));
city.raised = true;
city.setRoutes(true,true);
const samples = read("docs/audit/bridge-samples.csv").toString().trim().split("\n").slice(1).map(line=>line.split(","));

for (const [name,bridge] of Object.entries({bu,harvard})) {
  test(name+" road follows the held-out 2021 deck samples on the terrain centerline", () => {
    const residuals=[];
    for (const [label,position,use,nGround,nDeck,,height] of samples) {
      const t=Number(position);
      if (name!==label || use!=="check" || t<0) continue;
      assert.equal(t%50,25);
      assert.equal(Number(nGround),0);
      assert.ok(Number(nDeck)>200);
      const [x,y]=bridge.place(t,0);
      const [station,offset]=bridge.station(x,y);
      assert.ok(Math.abs(t-station)<1e-6 && Math.abs(offset)<1e-6);
      residuals.push(Math.abs(city.elevationAt(x,y)-Number(height)));
    }
    const average=residuals.reduce((a,b)=>a+b,0)/residuals.length;
    assert.equal(residuals.length,name==="bu"?14:42);
    assert.ok(Math.max(...residuals)<(name==="bu"?0.35:0.07));
    assert.ok(average<(name==="bu"?0.07:0.03));
  });
}

test("the BU transition is continuous across the former edge of the drawing",()=>{
  for(const d of [-25,0,25]) for(let t=-145;t<bu.END;t+=5){
    const at=s=>city.elevationAt(...bu.place(s,d));
    assert.ok(Math.abs(at(t+5)-at(t)) < 0.6,"step at "+t+", offset "+d);
  }
});
