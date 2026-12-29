// Historical service requests inform the finish only. The roads and their
// collision geometry are unchanged. See walk/pavement-311.md.
import * as T from "three";
import marks from "./pavement-311.json" with { type: "json" };

let material;
export function pavementWear(x, y, mobile, source = marks) {
  const position = [], uv = [], nearby = [];
  for (const row of source) {
    const d2 = (row[0] / 10 - x) ** 2 + (row[1] / 10 - y) ** 2;
    if (d2 < 570 ** 2) nearby.push({ row, d2 });
  }
  nearby.sort((a, b) => a.d2 - b.d2);
  for (const { row: [e, n, kind, id] } of nearby.slice(0, mobile ? 36 : 90)) {
    const a = id * 2.39996, radius = .94 + (id % 37) / 65;
    const u = Math.cos(a) * radius, v = Math.sin(a) * radius;
    // Atlas artwork is inset inside a disc, with a transparent gutter.
    for (const [s, t] of [[-1,-1], [1,-1], [1,1], [-1,-1], [1,1], [-1,1]]) {
      position.push(e / 10 + s*u - t*v, (kind & 1 ? .39 : 0) + .009, -n / 10 - s*v - t*u);
      uv.push(((id % 4) + .5 + s*.495) / 4, (3 - kind + .5 + t*.495) / 4);
    }
  }
  if (!position.length) return;
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(position, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

export function serviceFinish(group, x, y, mobile, redraw) {
  const geometry = pavementWear(x, y, mobile);
  if (!geometry) return;
  if (!material) {
    const map = new T.TextureLoader().load("walk/pavement-311.webp", () => { material.opacity = 1; redraw(); });
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    material = new T.MeshStandardMaterial({ map, opacity: 0, roughness: .96, transparent: true, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    material.userData.shared = true;
  }
  const mesh = new T.Mesh(geometry, material);
  mesh.receiveShadow = true;
  mesh.name = "Illustrative street repairs and wear";
  group.add(mesh);
}
