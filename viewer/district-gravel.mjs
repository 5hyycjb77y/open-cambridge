// Loose gravel and worn earth beside a studied building. Each strip follows
// the wall it belongs to and shares the finish of the Memorial Drive paths.
import * as T from "three";
import { surface } from "./memorial-paths.mjs";
import { noise } from "./memorial-sky.mjs";

const step = 3;
let grain;
// Stations are [x, near edge, far edge] in feet along and out from the wall,
// with an optional height above the ground for a slope down to the river.
// Closed edges fade into turf: start, end, near and far.
export function stripVertices(stations, closed = [true, true, true, true]) {
  const rows = [];
  for (let i = 0; i + 1 < stations.length; i++) {
    const a = stations[i],
      b = stations[i + 1],
      n = Math.max(1, Math.ceil((b[0] - a[0]) / step));
    for (let k = i ? 1 : 0; k <= n; k++) rows.push(a.map((v, j) => v + ((b[j] - v) * k) / n));
  }
  const columns = Math.max(2, Math.ceil(Math.max(...rows.map((r) => r[2] - r[1])) / step)),
    points = [],
    index = [];
  const start = rows[0][0],
    end = rows.at(-1)[0];
  for (const [i, [x, near, far, height = 0.36]] of rows.entries())
    for (let j = 0; j <= columns; j++) {
      const z = near + ((far - near) * j) / columns;
      const gaps = [x - start, end - x, z - near, far - z].filter((_, k) => closed[k]);
      points.push([x, z, Math.min(9, ...gaps), height]);
      if (!i || !j) continue;
      const at = points.length - 1,
        back = at - columns - 1;
      index.push(back - 1, back, at, back - 1, at, at - 1);
    }
  return { points, index };
}

export function gravelLayer() {
  const position = [],
    color = [],
    uv = [],
    index = [],
    tone = new T.Color();
  return {
    writer:
      ({ X, Y, u, v }) =>
      (stations, tint, closed) => {
        const strip = stripVertices(stations, closed),
          first = position.length / 3;
        tone.setHex(tint);
        for (const [x, z, edge, height] of strip.points) {
          position.push(X + x * u + z * v, height, -(Y + x * v - z * u));
          color.push(tone.r, tone.g, tone.b);
          uv.push(2, edge);
        }
        for (const i of strip.index) index.push(first + i);
      },
    mount(ground) {
      if (!index.length) return;
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(position, 3));
      g.setAttribute("color", new T.Float32BufferAttribute(color, 3));
      g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      g.setIndex(index);
      g.computeVertexNormals();
      const mesh = new T.Mesh(g, surface((grain ??= noise())));
      mesh.name = "Illustrated gravel";
      mesh.receiveShadow = true;
      ground.add(mesh);
      return mesh;
    },
  };
}
