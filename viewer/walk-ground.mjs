import { geometryJobs } from "./geometry-jobs.mjs";
import { belowDeck, drapeGroundSteps } from "./terrain.js";
import { groundGeometry, serializeGround, validGround } from "./ground-buffers.mjs";

const layers = new Set(["Roads, parking and driveways",
  "Sidewalks and footpaths", "Curbs, paint and water"]);

export function groundJobs(createWorker) {
  const request = geometryJobs(createWorker, validGround);
  return (seq, pavement, terrain, x, y) => {
    if (!terrain.enabled) return;
    const targets = [], other = [];
    for (const mesh of pavement.children) {
      if (!mesh.isInstancedMesh && (belowDeck(mesh.name) || layers.has(mesh.name))) targets.push(mesh);
      else other.push(mesh);
    }
    if (!targets.length) return;

    // Structured clone leaves the originals attached for an inline retry.
    // Only the result buffers cross back by transfer.
    const pending = request(seq, {
      center: [x, y], raised: terrain.raised,
      tile: terrain.window(x, y),
      meshes: targets.map(mesh => ({
        ...serializeGround(mesh.geometry), name: mesh.name, low: belowDeck(mesh.name),
      })),
    });
    if (!pending) return;
    return {
      other: { children: other, userData: pavement.userData },
      *finish() {
        const output = yield pending;
        if (!output) {
          yield* drapeGroundSteps({ children: targets, userData: {} }, terrain, x, y);
          return;
        }
        for (const [i, mesh] of targets.entries()) {
          mesh.geometry.dispose();
          mesh.geometry = groundGeometry(output[i]);
        }
      },
    };
  };
}
