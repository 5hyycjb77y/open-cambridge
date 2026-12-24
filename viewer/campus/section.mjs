// A cut through the ground, with the city's dated shell ghosted above the map.
// All axes are in metres east/up/south relative to the Stata anchor.
import * as T from "three";
import earcut from "earcut";
import shell from "./stata-shell.json" with { type: "json" };
import { offset, rings } from "./grounds.mjs";
import { createPassages, passageSite } from "./passages.mjs";

export function makeSection(site, data) {
  const group = new T.Group();
  const shift = offset(passageSite.origin, site.origin);
  const route = createPassages();
  route.position.add(shift);
  const base = passageSite.floor - 0.74;
  const plane = new T.Mesh(new T.PlaneGeometry(2000, 2000), new T.MeshBasicMaterial({ color: 0x0f2430 }));
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = base - 0.04;
  const grid = new T.GridHelper(900, 90, 0x183542, 0x183542);
  grid.position.y = base - 0.02;
  grid.rotation.y = 0.43;
  group.add(plane, grid, route);

  const outlines = [],
    floors = [],
    foreground = [];
  for (const b of data.buildings) {
    const dst = b.row === site.row ? foreground : floors;
    for (const poly of rings(b, site)) {
      const holes = [],
        coords = [];
      for (const r of poly) {
        if (coords.length) holes.push(coords.length / 2);
        r.forEach(([x, z], i) => {
          const [X, Z] = r[(i + 1) % r.length];
          outlines.push(x, base + 0.09, z, X, base + 0.09, Z);
          coords.push(x, z);
        });
      }
      for (const i of earcut(coords, holes))
        dst.push(coords[i * 2], base + (dst === floors ? 0.02 : 0.05), coords[i * 2 + 1]);
    }
  }
  function geometry(a) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(a, 3));
    return g;
  }
  for (const [points, color] of [
    [floors, 0x18323e],
    [foreground, 0x23505a],
  ])
    group.add(new T.Mesh(geometry(points), new T.MeshBasicMaterial({ color, side: T.DoubleSide })));
  group.add(new T.LineSegments(geometry(outlines), new T.LineBasicMaterial({ color: 0x416372 })));
  const ghost = new T.Group();
  ghost.rotation.y = site.yaw;
  group.add(ghost);
  const volume = geometry(shell.v.flat()).setIndex(shell.i);
  volume.computeVertexNormals();
  const wallMat = new T.MeshLambertMaterial({ color: 0x80c7ce, transparent: true, depthWrite: false });
  const wireMat = new T.LineBasicMaterial({ color: 0x8bc3cc, transparent: true, depthWrite: false });
  const edges = new T.EdgesGeometry(volume, 29);
  ghost.add(new T.Mesh(volume, wallMat), new T.LineSegments(edges, wireMat));
  const setGhost = (pct) => {
    ghost.visible = pct > 0;
    wallMat.opacity = 0.0024 * pct;
    wireMat.opacity = 0.0055 * pct;
  };
  const labels = passageSite.labels.map(({ text, x, z }) => ({
    text,
    point: new T.Vector3(x, passageSite.floor + 1, z).add(shift),
  }));
  return { group, labels, setGhost };
}
