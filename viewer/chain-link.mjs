import * as T from "three";

// Transparent diamond mesh for the chain-link fences.
const textures = new Map();
export function chain(n) {
  if (textures.has(n)) return textures.get(n);
  const period = n / 2,
    data = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) {
    const x = i % n,
      y = Math.floor(i / n),
      a = (x + y) % period,
      b = (x - y + n) % period,
      wire = Math.min(a, period - a, b, period - b) < 1.5;
    data.set([44, 47, 48, wire ? 255 : 0], i * 4);
  }
  const link = new T.DataTexture(data, n, n);
  link.wrapS = link.wrapT = T.RepeatWrapping;
  link.colorSpace = T.SRGBColorSpace;
  link.magFilter = T.LinearFilter;
  link.minFilter = T.LinearMipmapLinearFilter;
  link.generateMipmaps = true;
  link.needsUpdate = true;
  textures.set(n, link);
  return link;
}

export function fences(b, runs, { name = "Magazine Beach chain link", color = 0x26292a, fine = false } = {}) {
  // Two diamonds per repeat. Use thinner wire on a walk beside the mesh.
  const repeat = fine ? 0.461 : 0.75;
  const p = [],
    uv = [];
  for (const [line, height] of runs)
    for (let i = 1; i < line.length; i++) {
      const [x, y] = line[i - 1],
        [X, Y] = line[i],
        l = Math.hypot(X - x, Y - y),
        n = Math.max(1, Math.round(l / 9));
      b.bar([x, y, height], [X, Y, height], 0.16, 0.16, color);
      b.bar([x, y, 0.45], [X, Y, 0.45], 0.1, 0.1, color);
      if (height > 6) b.bar([x, y, height / 2], [X, Y, height / 2], 0.13, 0.13, color);
      for (let k = 0; k < n + (i === line.length - 1); k++)
        b.post([x + ((X - x) * k) / n, y + ((Y - y) * k) / n, -0.4], height + 0.6, 0.24, color);
      for (let k = 0; k < n; k++) {
        const c = (q, h) => [x + ((X - x) * q) / n, h, -(y + ((Y - y) * q) / n)],
          t = (q, h) => [(q * l) / n / repeat, h / repeat];
        for (const [q, h] of [
          [k, 0.45],
          [k + 1, 0.45],
          [k + 1, height],
          [k, 0.45],
          [k + 1, height],
          [k, height],
        ]) {
          p.push(...c(q, h));
          uv.push(...t(q, h));
        }
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  const m = new T.Mesh(
    g,
    new T.MeshLambertMaterial({
      map: chain(fine ? 128 : 32),
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  // Both fence resolutions reuse their texture across Walk blocks.
  m.material.userData.sharedMap = true;
  m.name = name;
  m.matrixAutoUpdate = false;
  return m;
}
