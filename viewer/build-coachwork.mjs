// Offline tool. Install meshoptimizer@1.3.0 with --no-save --package-lock=false
// in viewer/ after npm ci. Run node viewer/build-coachwork.mjs from the root.
import { readFileSync, writeFileSync } from "node:fs";
import { Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { MeshoptSimplifier } from "meshoptimizer";

const limit = { paint: 2400, dark: 570, interior: 320, roof: 100, glass: 300,
  rubber: 320, tail: 114, turn: 90, reverse: 60, chrome: 310, headlamp: 180, whitewall: 52 };
function pack(a) {
  const data = Buffer.alloc(a.length * 2);
  a.forEach((v, i) => data.writeInt16LE(v, 2 * i));
  return data.toString("base64");
}
const output = {};
await MeshoptSimplifier.ready;
for (const id of ["evsedan24", "suv90", "fastback24"]) {
  const bytes = new Uint8Array(readFileSync("tour/traffic/" + id + ".glb"));
  const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer, "");
  scene.updateMatrixWorld();
  const parts = output[id] = {};
  scene.traverse(o => {
    if (!o.isMesh || !limit[o.material.name]) return;
    for (let a = o; a; a = a.parent) if (a.name.includes("wheel")) return;
    const name = o.material.name;
    if (parts[name]) throw Error("Unexpected duplicate " + name);
    const g = o.geometry, p = g.attributes.position, v = new Vector3();
    const vertices = [], lookup = new Map(), map = [];
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
      const mm = v.toArray().map(n => Math.round(n * 1000));
      const key = mm.join(",");
      if (!lookup.has(key)) {
        lookup.set(key, vertices.length);
        vertices.push(mm);
      }
      map.push(lookup.get(key));
    }
    const ix = Uint32Array.from(g.index.array, i => map[i]);
    const [simplified] = MeshoptSimplifier.simplify(ix, new Float32Array(vertices.flat()), 3,
      Math.min(ix.length, 3 * limit[name]), .035, ["Permissive", "Prune"]);
    const unique = [...new Set(simplified)];
    const remap = new Map(unique.map((id, i) => [id, i]));
    parts[name] = [pack(unique.flatMap(i => vertices[i])), pack(Array.from(simplified, i => remap.get(i)))];
  });
}
writeFileSync("viewer/coachwork.json", JSON.stringify(output) + "\n");
