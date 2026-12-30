import { terrainSurface, drapeGeometry } from "./terrain.js";
import { walkSurface } from "./walk-surface.mjs";
import { groundGeometry, serializeGround } from "./ground-buffers.mjs";
import { basinLevels } from "./river-level.mjs";

let basin;
self.onmessage = ({ data: { id, input, setup } }) => {
  if (setup) {
    basin = basinLevels(setup.water);
    return;
  }
  const terrain = walkSurface(terrainSurface(input.tile, basin));
  terrain.raised = input.raised;
  const transfer = [];
  const output = input.meshes.map(source => {
    const g = drapeGeometry(groundGeometry(source), source.low ? terrain.land : terrain, input.center, source.name);
    // Keep the final scan of every pavement vertex off the render thread.
    g.computeBoundingSphere();
    const result = serializeGround(g);
    result.sphere = [...g.boundingSphere.center.toArray(), g.boundingSphere.radius];
    transfer.push(result.index.buffer);
    for (const a of Object.values(result.attributes)) transfer.push(a.array.buffer);
    return result;
  });
  self.postMessage({ id, output }, transfer);
};
