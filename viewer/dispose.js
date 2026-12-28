// A block may be cancelled at any yield. Keep the live model in the
// previous block until the replacement and its terrain are both ready.
// Only the temporary stand-in can be disposed on cancellation.
const retained = new WeakMap();

export function stageReuse(staged, model) {
  retained.set(staged, model);
}

export function publishReused(group) {
  for (const staged of group.children.slice()) {
    const model = retained.get(staged);
    if (!model) continue;
    model.position.copy(staged.position);
    group.remove(staged);
    group.add(model);
    retained.delete(staged);
  }
}

export function dispose(group, deferred) {
  if (!group) return;
  group.removeFromParent();
  const materials = deferred ?? new Set();
  group.traverse((o) => {
    if (o.isInstancedMesh) o.dispose();
    o.geometry?.dispose();
    if (o.material && !o.material.userData.shared) materials.add(o.material);
  });
  if (!deferred) disposeMaterials(materials);
}

export function disposeMaterials(materials) {
  for (const m of materials) {
    if (!m.userData.sharedMap) m.map?.dispose();
    m.dispose();
  }
  materials.clear();
}

// Detach the complete block at publication. Keep its shader programs
// through the first draw, then free the GPU buffers outside that frame.
// Forced jumps and back-to-back swaps must never build a disposal queue.
export function blockRetirement() {
  let pending, timer;
  function flush() {
    if (!pending) return;
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
    const old = pending;
    pending = undefined;
    const materials = new Set();
    for (const group of old) dispose(group, materials);
    disposeMaterials(materials);
  }
  return {
    flush,
    detach(...groups) {
      flush();
      for (const group of groups) group?.removeFromParent();
      pending = groups;
    },
    afterDraw() {
      if (pending && timer === undefined) timer = setTimeout(flush, 0);
    },
  };
}
