import { BufferAttribute, BufferGeometry, Sphere } from "three";

export function serializeGround(g) {
  const attributes = {};
  for (const [name, a] of Object.entries(g.attributes))
    attributes[name] = { array: a.array, itemSize: a.itemSize, normalized: a.normalized };
  return { attributes, index: g.index?.array };
}

export function groundGeometry({ attributes, index, sphere }) {
  const g = new BufferGeometry();
  for (const [name, a] of Object.entries(attributes))
    g.setAttribute(name, new BufferAttribute(a.array, a.itemSize, a.normalized));
  if (index) g.setIndex(new BufferAttribute(index, 1));
  if (sphere) {
    g.boundingSphere = new Sphere();
    g.boundingSphere.center.fromArray(sphere);
    g.boundingSphere.radius = sphere[3];
  }
  return g;
}

export function validGround(result, input) {
  return Array.isArray(result) && input.meshes.length === result.length &&
    result.every(({ attributes, index, sphere }, i) => {
      if (!Array.isArray(sphere) || sphere.length !== 4 || sphere[3] < 0 || !sphere.every(Number.isFinite)) return false;
      if (!(index instanceof Uint16Array || index instanceof Uint32Array) || index.length % 3) return false;
      const source = input.meshes[i].attributes;
      const count = attributes.position.array.length / 3;
      if (!Number.isInteger(count) || !(attributes.normal?.array instanceof Float32Array) ||
          attributes.normal.itemSize !== 3 || attributes.normal.array.length !== count * 3) return false;
      return Object.keys(source).every(key => {
        const a = attributes[key];
        return a.array instanceof Float32Array && a.itemSize === source[key].itemSize &&
          a.array.length === count * a.itemSize;
      });
    });
}
