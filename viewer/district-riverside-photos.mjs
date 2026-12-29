// Rectified paint samples from the two Memorial Drive entrances.
// See walk/summer-photos/riverside/README.md for the source photographs.
// districts.mjs enables this hook for the summer Walk. Let the existing
// entrance drawings pick the correct planes, including on the south wing.
import * as T from "three";
import { photoTexture } from "./summer-photos.mjs";

export function photoDetails(f, group) {
  if (!f.fine) return;
  f.doorFinish = (draw) => {
    const positions = [], uv = [], indices = [];
    const { X, Y, u, v, base, row } = f;
    // Atlas rectangles are in pixels from the upper left. All patches
    // on a given elevation share one draw and the original picking row.
    draw((x, y, z, w, h, left, top, right, bottom) => {
      const i = positions.length / 3;
      for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        const along = x + (a - 0.5) * w;
        positions.push(X + u * along + v * z, base + y + b * h, -Y - v * along + u * z);
        uv.push((a ? right : left) / 512, 1 - (b ? top : bottom) / 304);
      }
      indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
    });
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    // Three binds its transparent fallback until the JPEG arrives. Keep
    // all existing painted solids visible in the meantime or on failure.
    const material = new T.MeshLambertMaterial({
      map: photoTexture("riverside/doors.jpg"),
      alphaTest: 0.5,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    material.userData.sharedMap = true;
    const mesh = new T.Mesh(geometry, material);
    mesh.name = "District Riverside entrance paint";
    mesh.userData.rows = new Uint32Array(indices.length / 3).fill(row);
    mesh.receiveShadow = true;
    group.add(mesh);
  };
}
