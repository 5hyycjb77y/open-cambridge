// Three.js adapter for Open Cambridge tiles. Pass a custom reader for offline files.
import { Matrix4, Mesh } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { tileStream } from "../layers/tiles.mjs";

async function readURL(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Unable to load ${url} (${response.status})`);
  return response.arrayBuffer();
}

// The exporter writes static, untransformed building nodes in tile-local metres.
// Keep street surfaces and any future individually transformed objects separate.
function batchBuildings(scene) {
  const groups = new Map(), identity = new Matrix4();
  for (const obj of scene.children) {
    if (!obj.isMesh || !obj.userData.source_row || obj.children.length ||
        !obj.matrix.equals(identity) || Array.isArray(obj.material)) continue;
    if (!groups.has(obj.material)) groups.set(obj.material, []);
    groups.get(obj.material).push(obj);
  }
  for (const [material, items] of groups) {
    if (items.length < 2) continue;
    const geometry = mergeGeometries(items.map(obj => obj.geometry), false);
    if (!geometry) continue;
    const mesh = new Mesh(geometry, material);
    let end = 0;
    // mergeGeometries appends triangles in input order. End indices are exclusive.
    mesh.userData.buildingRanges = items.map(obj => {
      end += (obj.geometry.index ?? obj.geometry.attributes.position).count / 3;
      obj.removeFromParent();
      obj.geometry.dispose();
      return { end, record: obj.userData };
    });
    scene.add(mesh);
  }
}

// Pass a Three.js Raycaster intersection. Ground and street hits return null.
export function buildingAt(hit) {
  const data = hit?.object?.userData;
  if (data?.source_row) return data;
  if (!Number.isInteger(hit?.faceIndex) || hit.faceIndex < 0) return null;
  return data?.buildingRanges?.find(r => hit.faceIndex < r.end)?.record ?? null;
}

export async function loadCity(parent, indexURL, options = {}) {
  const read = typeof options === "function" ? options : (options.read ?? readURL);
  const index = JSON.parse(new TextDecoder().decode(await read(indexURL)));
  const loader = new GLTFLoader();
  const stream = tileStream(index, {
    async load(t) {
      const buffer = await read(new URL(t.glb.file, indexURL));
      const { scene } = await loader.parseAsync(buffer, "");
      if (options.batchBuildings) batchBuildings(scene);
      scene.position.fromArray(t.offset_m);
      return scene;
    },
    mount: scene => parent.add(scene),
    dispose(scene) {
      scene.removeFromParent();
      const materials = new Set();
      scene.traverse(child => {
        if (!child.isMesh) return;
        child.geometry.dispose();
        materials.add(child.material);
      });
      for (const mat of materials) mat.dispose();
    },
  });
  return { index, ...stream };
}
