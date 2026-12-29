import * as T from "three";

// Each batch of figures shares a draw.
// The camera can only see one close-up in a set of disjoint view circles,
// so those figures can reuse the same part of the vertex buffer.
function reserve(actors) {
  const shared = [], slots = [];
  for (const actor of actors) {
    const owned = { size: 0, length: 0, car: actor.car };
    slots.push(owned);
    actor.parts = actor.parts.map(({ body, limit }) => {
      if (limit === Infinity) return { body, limit, slot: owned };
      let slot = shared.find(s => s.limit === limit && s.car === actor.car &&
        s.users.every(a => (a.east - actor.east)**2 + (a.north - actor.north)**2 >= 4 * limit));
      if (!slot) {
        slot = { size: 0, length: 0, limit, users: [], car: actor.car };
        shared.push(slot);
      }
      slot.users.push(actor);
      return { body, limit, slot };
    });
  }
  for (const slot of shared) if (slot.users.length > 1) slots.push(slot);
  // Keep unshared detail in the figure's own space. At most one of
  // its drawings is on screen at once.
  for (const actor of actors) {
    const own = actor.parts.at(-1).slot;
    for (const part of actor.parts) {
      if (part.slot.users?.length === 1) part.slot = own;
      const { slot, body } = part;
      slot.size = Math.max(slot.size, body.attributes.position.count);
      slot.length = Math.max(slot.length, body.index.count);
    }
  }
  let vertices = 0, capacity = 0;
  for (const slot of slots) {
    slot.users = null;
    slot.offset = vertices;
    vertices += slot.size;
    capacity += slot.length;
  }
  return { slots, vertices, capacity };
}

export function* streetBodies(actors, x, y) {
  const { slots, vertices, capacity } = reserve(actors);
  const geometry = new T.BufferGeometry();
  const position = new Float32Array(3 * vertices), normal = new Float32Array(3 * vertices);
  const color = new Float32Array(3 * vertices), automobile = new Uint8Array(vertices);
  const index = new (vertices >= 65535 ? Uint32Array : Uint16Array)(capacity);
  const first = actors.findIndex(actor => actor.parts.length > 1);
  const usage = first < 0 ? T.StaticDrawUsage : T.DynamicDrawUsage;
  const attribute = (buffer, n) => new T.BufferAttribute(buffer, n).setUsage(usage);
  const updates = [attribute(position, 3), attribute(normal, 3), attribute(color, 3)];
  geometry.setAttribute("position", updates[0]);
  geometry.setAttribute("normal", updates[1]);
  geometry.setAttribute("color", updates[2]);
  geometry.setAttribute("automobile", new T.BufferAttribute(automobile, 1));
  geometry.setIndex(attribute(index, 1));

  function choose(actor, east, north) {
    const d = (east - actor.east)**2 + (north - actor.north)**2;
    for (const part of actor.parts) if (d < part.limit) return part;
  }

  function write(actor, part, terrain) {
    const { body, slot } = part;
    actor.active = part;
    actor.offset = slot.offset;
    const { heading, east, north, height, offset } = actor;
    const c = Math.cos(heading), s = Math.sin(heading);
    const a = body.attributes, p = a.position.array, v = a.normal.array;
    color.set(a.color.array, 3 * offset);
    const bounds = geometry.boundingSphere;
    const center = bounds?.center;
    let r2 = bounds ? bounds.radius**2 : 0;
    const drape = terrain?.enabled;
    let lastX, lastZ, lift;
    // Preserve the original Float32 rounding between rotation, translation
    // and terrain seating. The normal follows the heading in both passes.
    for (let i = 0, k = offset * 3; i < p.length; i += 3, k += 3) {
      position[k] = Math.fround(c*p[i]+s*p[i+2])+east;
      position[k+1] = p[i+1]+height;
      position[k+2] = Math.fround(c*p[i+2]-s*p[i])-north;
      if (drape) {
        if (position[k] !== lastX || position[k+2] !== lastZ) {
          lastX = position[k];
          lastZ = position[k+2];
          lift = terrain.elevationAt(lastX, -lastZ);
        }
        position[k+1] += lift;
      }
      normal[k] = c*v[i]+s*v[i+2];
      normal[k+1] = v[i+1];
      normal[k+2] = c*v[i+2]-s*v[i];
      if (center) {
        const d2 = (position[k] - center.x)**2 + (position[k+1] - center.y)**2 + (position[k+2] - center.z)**2;
        r2 = Math.max(r2, d2);
      }
    }
    if (bounds) bounds.radius = Math.sqrt(r2);
  }

  function writeIndices(actor, at) {
    const indices = actor.active.body.index.array;
    for (let i = 0; i < indices.length; i++) index[at++] = actor.offset + indices[i];
    return at;
  }

  let count = 0, length = 0;
  for (const actor of actors) {
    const part = choose(actor, x, y);
    write(actor, part);
    length = writeIndices(actor, length);
    const { body } = part;
    part.slot.used = body.attributes.position.count;
    count += part.slot.used;
    if (count > 4096) {
      yield;
      count = 0;
    }
  }
  // Keep reserve vertices in the same block for culling and terrain.
  for (const { offset, size, car, used = 0 } of slots) {
    if (car) automobile.fill(1, offset, offset + size);
    for (let i = offset + used; i < offset + size; i++) {
      position[i * 3] = x;
      position[i * 3 + 2] = -y;
    }
  }
  geometry.setDrawRange(0, length);

  // Stationary drawings already have their final vertices and indices.
  // Skip their prefix on every frame.
  if (first < 0) return { geometry, focus() {} };
  let prefix = 0;
  for (let i = 0; i < first; i++) prefix += actors[i].active.body.index.count;

  function focus(east, north, terrain) {
    if (x === east && y === north) return;
    x = east;
    y = north;
    let start = prefix, change = -1, previous = 0, multiple = false;
    for (let i = first; i < actors.length; i++) {
      const actor = actors[i];
      const part = choose(actor, east, north);
      if (part === actor.active) {
        if (change < 0) start += part.body.index.count;
        continue;
      }
      if (change < 0) {
        change = i;
        previous = actor.active.body.index.count;
      } else multiple = true;
      write(actor, part, terrain);
      const from = actor.offset * 3, size = part.body.attributes.position.count * 3;
      for (const attr of updates) {
        const queued = attr.updateRanges.find(range => range.start === from);
        if (queued) queued.count = size;
        else attr.addUpdateRange(from, size);
        attr.needsUpdate = true;
      }
    }
    if (change < 0) return;
    if (multiple) {
      // A close-up can arrive before another leaves its shared space.
      // Intermediate layouts may not fit, so only write the final one.
      length = start;
      for (let i = change; i < actors.length; i++) length = writeIndices(actors[i], length);
    } else {
      const actor = actors[change], next = actor.active.body.index.count;
      index.copyWithin(start + next, start + previous, length);
      length += next - previous;
      writeIndices(actor, start);
    }
    geometry.setDrawRange(0, length);
    // A hidden block may have several camera changes waiting for one
    // upload. Cover every changed index still in the draw range.
    const pending = geometry.index.updateRanges;
    if (pending.length) start = Math.min(start, pending[0].start);
    geometry.index.clearUpdateRanges();
    geometry.index.addUpdateRange(start, length - start);
    geometry.index.needsUpdate = true;
    geometry.boundingBox = null;
  }
  return { geometry, focus };
}
