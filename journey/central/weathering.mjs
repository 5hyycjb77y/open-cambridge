// OC178 subtle weathering for modern Central Square: asphalt variation and worn crosswalk paint.
// No imports; pass the THREE namespace as T. Deterministic.
// - weatherAsphalt(T, material, opts): world-space low-frequency tone variation on the existing street
//   material (paving.mjs 'now'), added in the fragment shader so the 8 m asphalt tile no longer
//   repeats visibly over the 400 m street box. Phone tier uses one noise octave, full uses three.
// - paintMap(T, opts): seamless worn-paint CanvasTexture for the merged markings ShapeGeometry.
//   ShapeGeometry UVs are shape coordinates (metres), so repeat = 1 / tileMetres keeps real scale,
//   and one shared map keeps every marking in a single merged mesh.
// - deviceTier(env): 'phone' or 'full'.

export function deviceTier(env = {}) {
  const width = env.width ?? (typeof innerWidth !== 'undefined' ? innerWidth : 1280);
  const memory = env.memory ?? (typeof navigator !== 'undefined' ? navigator.deviceMemory : undefined);
  const coarse = env.coarse ?? (typeof matchMedia !== 'undefined' ? matchMedia('(pointer: coarse)').matches : false);
  if (width < 700 || (memory !== undefined && memory <= 4) || (coarse && width < 1100)) return 'phone';
  return 'full';
}

const GLSL_NOISE = `
varying vec3 vOcWorld;
float ocHash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ocNoise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  float a = ocHash(i), b = ocHash(i + vec2(1.0, 0.0)), c = ocHash(i + vec2(0.0, 1.0)), d = ocHash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}`;

// Amplitudes: +-6% at 37 m, +-3% at 9 m, +-1.5% at 2.3 m (full tier only for the last two).
export const ASPHALT_OCTAVES = [{ scale: 37, amp: 0.12, offset: 0, full: false }, { scale: 9, amp: 0.06, offset: 17.3, full: true }, { scale: 2.3, amp: 0.03, offset: 3.1, full: true }];

export function weatherAsphalt(T, material, opts = {}) {
  const tier = opts.tier || deviceTier();
  const full = tier === 'full';
  const prev = material.onBeforeCompile;
  const terms = ASPHALT_OCTAVES.filter(o => full || !o.full)
    .map(o => `(ocNoise(vOcWorld.xz / ${o.scale.toFixed(1)} + ${o.offset.toFixed(1)}) - 0.5) * ${o.amp.toFixed(3)}`).join(' + ');
  material.onBeforeCompile = (shader, renderer) => {
    if (prev) prev(shader, renderer);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vOcWorld;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOcWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>' + GLSL_NOISE)
      .replace('#include <map_fragment>', `#include <map_fragment>\ndiffuseColor.rgb *= 1.0 + ${terms};`);
  };
  const prevKey = material.customProgramCacheKey ? material.customProgramCacheKey.bind(material) : () => '';
  material.customProgramCacheKey = () => prevKey() + '|oc178-asphalt-' + tier;
  material.userData.oc178 = { tier, octaves: full ? 3 : 1 };
  material.needsUpdate = true;
  return material;
}

// JS twin of the GLSL tone multiplier, for tests and offline checks.
export function asphaltTone(x, z, tier = 'full') {
  const fract = v => v - Math.floor(v);
  const hash = (px, py) => { let ax = fract(px * 123.34), ay = fract(py * 456.21); const d = ax * (ax + 45.32) + ay * (ay + 45.32); ax += d; ay += d; return fract(ax * ay); };
  const noise = (px, py) => { const ix = Math.floor(px), iy = Math.floor(py); let fx = px - ix, fy = py - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    return (a + (b - a) * fx) + ((c + (d - c) * fx) - (a + (b - a) * fx)) * fy; };
  let v = 0;
  for (const o of ASPHALT_OCTAVES) if (tier === 'full' || !o.full) v += (noise(x / o.scale + o.offset, z / o.scale + o.offset) - 0.5) * o.amp;
  return 1 + v;
}

// Worn paint: map values multiply the markings colour (0xf1e9d5). Near white = intact paint;
// worn patches fall toward the asphalt tone (about 0.27 of paint white) with speckled edges.
export function paintPixels(size, seed = 0x0C178) {
  if (!(size >= 64 && (size & (size - 1)) === 0)) throw new RangeError('size must be a power of two >= 64');
  const H = (x, y, k) => { let h = Math.imul(x, 0x27d4eb2d) ^ Math.imul(y, 0x165667b1) ^ Math.imul(k + seed, 0x9e3779b9);
    h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const noise = (x, y, cell, k) => { const n = size / cell, gx = x / cell, gy = y / cell, x0 = Math.floor(gx), y0 = Math.floor(gy);
    const fx = gx - x0, fy = gy - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), m = v => ((v % n) + n) % n;
    const a = H(m(x0), m(y0), k), b = H(m(x0 + 1), m(y0), k), c = H(m(x0), m(y0 + 1), k), d = H(m(x0 + 1), m(y0 + 1), k);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy; };
  const rgba = new Uint8ClampedArray(size * size * 4);
  let worn = 0;
  const sc = size / 512;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = (y * size + x) * 4;
    const field = noise(x, y, 128 * sc, 1) * 0.6 + noise(x, y, 32 * sc, 2) * 0.3 + noise(x, y, 8 * sc, 3) * 0.1;
    const grit = H(x, y, 4);
    // wear: 0 intact .. 1 bare asphalt; threshold band gives speckled, eroded edges
    let wear = Math.min(1, Math.max(0, (field - 0.62) / 0.14));
    if (wear > 0 && wear < 1) wear = grit < wear ? 1 : wear * 0.35;
    if (grit > 0.985) wear = Math.max(wear, 0.8);                      // isolated chips
    if (wear >= 0.8) worn++;
    const dirt = 0.94 + 0.06 * noise(x, y, 64 * sc, 5) - 0.03 * (grit > 0.9 ? 1 : 0);
    const v = (1 - wear) * 255 * dirt + wear * 70 * (0.9 + 0.2 * grit);
    rgba[i] = v; rgba[i + 1] = v; rgba[i + 2] = v * 0.99; rgba[i + 3] = 255;
  }
  return { rgba, size, wornFraction: worn / (size * size) };
}

export function paintMap(T, opts = {}) {
  const tier = opts.tier || deviceTier();
  const size = opts.size || (tier === 'phone' ? 256 : 512);
  const tileM = opts.tileMetres || 4;
  const px = paintPixels(size, opts.seed);
  const cv = typeof document !== 'undefined' ? document.createElement('canvas') : new OffscreenCanvas(size, size);
  cv.width = size; cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size); img.data.set(px.rgba); ctx.putImageData(img, 0, 0);
  const tex = new T.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(1 / tileM, 1 / tileM);                    // UVs are metres on ShapeGeometry
  if (T.SRGBColorSpace !== undefined) tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = tier === 'phone' ? 2 : 4;
  tex.needsUpdate = true;
  tex.userData.oc178 = { tier, size, tileM, wornFraction: px.wornFraction };
  return tex;
}
