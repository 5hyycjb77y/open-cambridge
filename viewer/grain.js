import * as T from "three";

const size = 256;
const at = (x, y) => (y & 255) * size + (x & 255);
function texture(bytes) {
  const map = new T.DataTexture(bytes, size, size);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}

// One repeat covers a five-foot sidewalk slab or eighteen feet of asphalt.
// Heights are in texels. Both noise and slope samples wrap at the boundaries.
export function grainMaps(pavement) {
  let seed = pavement ? 1217 : 6283;
  const noise = Float32Array.from({ length: size * size }, () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296 - 0.5;
  });
  function grain(x, y, step) {
    const i = x - (x % step),
      j = y - (y % step);
    const u = (x - i) / step,
      v = (y - j) / step;
    const row = (b) => noise[at(i, b)] * (1 - u) + noise[at(i + step, b)] * u;
    return row(j) * (1 - v) + row(j + step) * v;
  }

  const height = new Float32Array(noise.length);
  const rough = new Uint8Array(noise.length * 4),
    normal = new Uint8Array(rough.length);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = at(x, y);
      const edge = Math.min(x, y, size - 1 - x, size - 1 - y);
      const joint = pavement ? Math.exp(-0.52 * edge * edge) : 0;
      const stone = grain(x, y, 2),
        patch = grain(x, y, 32);
      height[i] = (pavement ? 0.085 : 0.17) * (noise[i] + stone) + 0.22 * patch - 0.4 * joint;
      const r = Math.round(255 * (0.8 + 0.17 * patch + 0.09 * stone + 0.06 * noise[i]));
      rough.fill(r, i * 4, i * 4 + 3);
      rough[i * 4 + 3] = 255;
    }
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (height[at(x - 1, y)] - height[at(x + 1, y)]) / 2;
      const dy = (height[at(x, y - 1)] - height[at(x, y + 1)]) / 2;
      const gain = 127.5 / Math.sqrt(1 + dx * dx + dy * dy);
      const k = at(x, y) * 4;
      normal[k] = Math.round(127.5 + dx * gain);
      normal[k + 1] = Math.round(127.5 + dy * gain);
      normal[k + 2] = Math.round(127.5 + gain);
      normal[k + 3] = 255;
    }
  }
  return { normalMap: texture(normal), roughnessMap: texture(rough) };
}
