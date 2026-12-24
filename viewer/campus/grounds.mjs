// Keep survey geometry in the walk's local feet until it enters the metre scene.
import * as T from "three";
import earcut from "earcut";
import { drawGround } from "../ground.js";
import { greenery } from "../green.js";
import { materials } from "../finishes.js";
import { facadeCanvas } from "../facades.js";

export const foot = 1200 / 3937;
export function offset([east, north], [x0, y0]) {
  return new T.Vector3((east - x0) * foot, 0, (y0 - north) * foot);
}
export function grid(site) {
  const [e, n] = site.origin;
  return [e - 761000, n - 2963000];
}
export function rings(b, site) {
  const [u, v] = grid(site);
  return b.rings.map((poly) =>
    poly.map((r) => {
      const points = [];
      for (let i = 0; i < r.length; i += 2)
        points.push([(r[i] / 10 - u) * foot, (v - r[i + 1] / 10) * foot]);
      return points;
    }),
  );
}
function flatTop(b, site) {
  // Many unsolved MIT shapes share a parcel-wide peak. Use restrained
  // background volumes here, especially for the low roof beside the steps.
  const height = b.row === 16938 ? 8.1 : Math.min((b.peak || 45) * foot, 22);
  const vertices = [],
    indices = [];
  for (const poly of rings(b, site)) {
    const holes = [],
      xy = [],
      start = vertices.length / 3;
    for (const r of poly) {
      if (xy.length) holes.push(xy.length / 2);
      for (const [x, z] of r) {
        xy.push(x, z);
        vertices.push(x, height, z);
      }
    }
    for (let k of earcut(xy, holes)) indices.push(start + k);
    for (const r of poly)
      r.forEach(([x, z], i) => {
        const [X, Z] = r[(i + 1) % r.length],
          j = vertices.length / 3;
        vertices.push(x, 0, z, X, 0, Z, X, height, Z, x, height, z);
        indices.push(j, j + 1, j + 2, j + 2, j + 3, j);
      });
  }
  return { vertices, indices };
}

function backdrop(site, data, harvard) {
  const group = new T.Group(),
    [u, v] = grid(site),
    palette = {};
  const roof = new T.MeshLambertMaterial({ color: 0x918e88, side: T.DoubleSide });
  function finish(kind) {
    if (!palette[kind]) {
      const map = new T.CanvasTexture(facadeCanvas(kind, kind === "brick" ? 1 : 0, false));
      map.wrapS = map.wrapT = T.RepeatWrapping;
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = 4;
      palette[kind] = new T.MeshLambertMaterial({ map, side: T.DoubleSide, color: 0xf1f0e7 });
    }
    return palette[kind];
  }
  for (const b of data.buildings) {
    if (b.row === site.row) continue;
    const pos = [],
      uv = [],
      tops = [];
    const { vertices, indices } = b.vertices ? b : flatTop(b, site);
    function point(j) {
      const [x, y, z] = vertices.slice(j * 3, j * 3 + 3);
      return b.vertices ? new T.Vector3((x - u) * foot, z * foot, (v - y) * foot) : new T.Vector3(x, y, z);
    }
    for (let i = 0; i < indices.length; i += 3) {
      const a = point(indices[i]),
        c = point(indices[i + 1]),
        d = point(indices[i + 2]);
      const normal = new T.Triangle(a, c, d).getNormal(new T.Vector3());
      const span = Math.max(
        Math.hypot(a.x - c.x, a.z - c.z),
        Math.hypot(a.x - d.x, a.z - d.z),
        Math.hypot(c.x - d.x, c.z - d.z),
      );
      if (Math.abs(normal.y) > 0.3 || (Math.min(a.y, c.y, d.y) > 10 && span < 3.2)) {
        if (Math.max(a.y, c.y, d.y) > 0.25) for (let p of [a, c, d]) tops.push(...p);
      } else {
        const sx = Math.round(normal.z * 100) / 100,
          sz = -Math.round(normal.x * 100) / 100;
        for (const p of [a, c, d]) {
          pos.push(...p);
          uv.push((sx * p.x + sz * p.z) / (harvard ? 3.4 : 2.65), p.y / 4.05);
        }
      }
    }
    const building = new T.Group();
    const kind = harvard
      ? b.row === 7701
        ? "stone"
        : "brick"
      : [14074, 15496, 17906, 16924, 14028].includes(b.row)
        ? "glass"
        : b.row === 16938
          ? "brick"
          : "stone";
    for (const coords of [pos, tops]) {
      if (!coords.length) continue;
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
      if (coords === pos) g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      g.computeVertexNormals();
      const obj = new T.Mesh(g, coords === pos ? finish(kind) : roof);
      obj.receiveShadow = true;
      building.add(obj);
    }
    if (b.row === 16938) {
      // The low foreground roof in MIT's courtyard photograph. Keep this
      // dressing attached to the context so it hides with its parent.
      const bank = new T.Group(),
        axis = new T.Vector3(0, 1, 0);
      bank.rotation.y = site.yaw - 0.158;
      bank.position.set(-10, 8.1, -67.5).applyAxisAngle(axis, site.yaw);
      const supports = new T.MeshStandardMaterial({ color: 0x939a9f, roughness: 0.58 });
      const glass = new T.MeshStandardMaterial({ color: 0x354761, metalness: 0.54, roughness: 0.28 });
      const panels = new T.InstancedMesh(new T.BoxGeometry(1.54, 0.09, 1.72), glass, 20 * 6);
      const beams = new T.InstancedMesh(new T.BoxGeometry(1.6, 0.077, 1.79), supports, 20 * 6);
      for (let i = 0; i < 20; i++)
        for (let j = 0; j < 6; j++) {
          for (const layer of [panels, beams]) {
            const m = new T.Matrix4().makeRotationX(-0.1);
            m.setPosition((i - 9.5) * 1.6, layer === panels ? 0.39 : 0.311, (j - 2.5) * 2.24 - 1);
            layer.setMatrixAt(i * 6 + j, m);
          }
        }
      bank.add(panels, beams);
      building.add(bank);
    }
    building.userData.bounds = new T.Box3().setFromObject(building);
    group.add(building);
  }
  return group;
}

function details(group, site, harvard, mats) {
  const local = new T.Group();
  local.rotation.y = site.yaw;
  group.add(local);
  const box = (x, y, z, w, h, d, mat) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.receiveShadow = m.castShadow = true;
    local.add(m);
  };
  if (!harvard) {
    // The public roadway layer stops short of the private forecourt.
    const paving = mats.walk.mat.clone();
    paving.vertexColors = false;
    paving.map = paving.map.clone();
    paving.map.repeat.set(60, 13);
    paving.color.set(0xece8df);
    box(-9, 0.088, 37.8, 94, 0.04, 19.5, paving);
    const pole = new T.MeshStandardMaterial({ color: 0x444846, metalness: 0.55, roughness: 0.35 });
    const cuff = new T.MeshStandardMaterial({ color: 0xbec0bd, metalness: 0.7, roughness: 0.3 });
    const instances = new T.InstancedMesh(new T.CylinderGeometry(0.078, 0.09, 0.79, 10), pole, 19);
    const rings = new T.InstancedMesh(new T.CylinderGeometry(0.081, 0.081, 0.048, 10), cuff, 19);
    for (let i = 0; i < 19; i++) {
      const x = -37 + i * 3.7;
      instances.setMatrixAt(i, new T.Matrix4().makeTranslation(x, 0.505, 46.6));
      rings.setMatrixAt(i, new T.Matrix4().makeTranslation(x, 0.805, 46.6));
    }
    instances.castShadow = true;
    local.add(instances, rings);
    return;
  }
  // Low post-and-chain lawn edges flanking the Yard's central approach.
  const metal = new T.MeshStandardMaterial({ color: 0x343b37, metalness: 0.25, roughness: 0.55 });
  const poles = [],
    chains = [];
  for (const side of [-1, 1]) {
    for (const [x, z, X, Z, n] of [
      [1.95, 36, 2.05, 57, 9],
      [4.1, 28, 25, 28, 9],
      [4.5, 20, 16.9, 20, 6],
    ]) {
      for (let i = 0; i <= n; i++) {
        const a = side * (x + ((X - x) * i) / n),
          b = z + ((Z - z) * i) / n;
        poles.push([a, b]);
        if (i === n) continue;
        for (let j = 0; j < 9; j++)
          for (const f of [j / 9, (j + 1) / 9])
            chains.push(a + (side * (X - x) * f) / n, 0.69 - 0.19 * 4 * f * (1 - f), b + ((Z - z) * f) / n);
      }
    }
  }
  const posts = new T.InstancedMesh(new T.CylinderGeometry(0.028, 0.036, 0.65, 8), metal, poles.length);
  poles.forEach(([x, z], i) => posts.setMatrixAt(i, new T.Matrix4().makeTranslation(x, 0.42, z)));
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(chains, 3));
  group.name = "Tercentenary Theatre";
  local.add(
    posts,
    new T.LineSegments(g, new T.LineBasicMaterial({ color: 0x4d524a, transparent: true, opacity: 0.65 })),
  );
}

export function makeGrounds(site, data, harvard) {
  const [u, v] = grid(site),
    group = new T.Group(),
    ground = new T.Group(),
    trees = new T.Group();
  const mats = materials();
  mats.grass.mat.color.set(harvard ? 0xc4d8bc : 0xc6d4ba);
  if (harvard) mats.walk.mat.color.set(0xd9c0ac);
  drawGround(ground, data.streets, [], u, v, mats);
  for (const g of [ground, trees]) {
    g.scale.setScalar(foot);
    g.position.set(-u * foot, 0, v * foot);
    group.add(g);
  }
  const context = backdrop(site, data, harvard);
  group.add(context);
  const flora = greenery(T, trees, 0.36, { castShadows: true });
  const dist = ([x, y]) => Math.hypot(x / 10 - u, y / 10 - v);
  const pts = data.streets.trees.filter((p) => dist(p) < 470).sort((a, b) => dist(a) - dist(b));
  for (const [x, y, h] of pts.slice(0, harvard ? 94 : 58)) {
    const local = new T.Vector3((x / 10 - u) * foot, 0, (v - y / 10) * foot).applyAxisAngle(
      new T.Vector3(0, 1, 0),
      -site.yaw,
    );
    if (harvard && Math.abs(local.x) < 10 && local.z > 0 && local.z < 60) continue;
    if (!harvard && local.z > 43 && local.z < 70 && Math.abs(local.x) < 26) continue;
    flora.tree(x / 10, -y / 10, Math.min(h || 12, harvard ? 26 : 17));
  }
  if (!harvard) {
    // Campus plantings aren't in the street tree layer. Approximate the garden
    // around the outdoor theater and the screen beside the pool.
    for (const [x, z, d] of [
      [3, -49, 21],
      [-5, -48, 25],
      [-12, -49, 24],
      [-18, -50, 27],
      [-26, -52, 20],
      [-31, -54, 16],
      [-65, -42, 13],
      [-68, -38, 11],
      [-70, -32, 14],
      [-62, -58, 17],
      [-67, -62, 9],
      [27, -49, 18],
      [39, -44, 12],
      [50, -38, 15],
      [61, -34, 12],
      [65, -16, 12],
    ]) {
      const p = new T.Vector3(x, 0, z).applyAxisAngle(new T.Vector3(0, 1, 0), site.yaw);
      flora.tree(u + p.x / foot, -v + p.z / foot, d);
    }
  }
  flora.finish();
  details(group, site, harvard, mats);
  // A nearby contextual building should never hide the featured architecture
  // when the user orbits through it. Keep all solids in the city viewer.
  const ray = new T.Ray(),
    hit = new T.Vector3(),
    low = new T.Vector3();
  function occlusion(camera, pivot) {
    ray.origin.copy(camera.position);
    low.copy(pivot);
    low.y = Math.min(2, pivot.y);
    ray.direction.subVectors(low, camera.position).normalize();
    const length = camera.position.distanceTo(low);
    for (const house of context.children) {
      const box = house.userData.bounds;
      house.visible =
        !box.containsPoint(camera.position) &&
        !(ray.intersectBox(box, hit) && hit.distanceTo(camera.position) < length);
    }
  }
  return { group, trees, occlusion };
}
