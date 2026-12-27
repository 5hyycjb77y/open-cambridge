// Canvas textures, lighting and scene ownership stay on the rendering thread.
import { Vector3 } from "three/src/math/Vector3.js";
import { generateTrees, treeTransfers } from "./green.js";

self.onmessage = ({ data: { id, input } }) => {
  if (input.patches) {
    const patches = input.patches.map(points => generateTrees({ Vector3 }, points, 0, true, true));
    self.postMessage({ id, output: { patches } }, patches.flatMap(treeTransfers));
    return;
  }
  const buffers = generateTrees({ Vector3 }, input, 0, true);
  self.postMessage({ id, output: buffers }, treeTransfers(buffers));
};
