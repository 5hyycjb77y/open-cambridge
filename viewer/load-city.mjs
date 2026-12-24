// Three.js adapter for Open Cambridge tiles. Pass a custom reader for offline files.
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { tileStream } from "../layers/tiles.mjs";

async function readURL(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Unable to load ${url} (${response.status})`);
  return response.arrayBuffer();
}

export async function loadCity(parent, indexURL, read = readURL) {
  const index = JSON.parse(new TextDecoder().decode(await read(indexURL)));
  const loader = new GLTFLoader();
  const stream = tileStream(index, {
    async load(t) {
      const buffer = await read(new URL(t.glb.file, indexURL));
      const { scene } = await loader.parseAsync(buffer, "");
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
