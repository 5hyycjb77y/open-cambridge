// Only the blocks currently on screen provide flight obstacles. Reuse
// the tree grid and the rendered instance transforms, including wire sag,
// sloping terrain and changes of block. No new survey or network requests.
import { flightStep } from "./flight-contact.mjs";
import { parkedPose, previousVehicle } from "./vehicle-sweep.mjs";
import { nearbyTrees } from "./walk-canopy.mjs";

const grids = new WeakMap(), sizes = new WeakMap(), CELL = 48;
function index(mesh, scale) {
  let reach = 0;
  const cells = new Map(), m = mesh.instanceMatrix.array;
  for (let i = 0; i < mesh.count; i++) {
    const j = i * 16, x = m[j + 12], y = -m[j + 14], z = m[j + 13];
    const dx = scale ? m[j + 4] : 0, dy = scale ? -m[j + 6] : 0, dz = scale ? m[j + 5] : 31;
    const radius = scale ? Math.hypot(m[j], m[j + 1], m[j + 2]) * scale : .41;
    const key = Math.floor(x / CELL) * 65536 + Math.floor(y / CELL);
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push({ x: x - dx / 2, y: y - dy / 2, z: scale ? z - dz / 2 : z, dx, dy, dz, radius });
    reach = Math.max(reach, Math.hypot(dx, dy) / 2 + radius);
  }
  const grid = { cells, reach };
  grids.set(mesh, grid);
  return grid;
}

export function flightContacts(d, dt, { points, dimensions, terrain, groups, cars, parked, still }) {
  const { x, y, z } = d;
  if (!(dt > 0) || z - terrain.elevationAt(x, y) > 300) return;
  const rods = [], vehicles = [];
  const reach = 2 + Math.max(80, Math.hypot(d.vx, d.vy, d.vz)) * dt;
  function add(rod) {
    const { dx, dy, dz, radius } = rod;
    if (Math.abs(x - rod.x - dx / 2) > reach + radius + Math.abs(dx) / 2 ||
        Math.abs(y - rod.y - dy / 2) > reach + radius + Math.abs(dy) / 2 ||
        Math.abs(z - rod.z - dz / 2) > reach + (rod.tall ?? radius) + Math.abs(dz) / 2) return;
    rods.push(rod);
  }
  for (const group of groups) {
    if (!group?.visible) continue;
    for (const mesh of group.children) {
      if (!mesh.visible || !mesh.isInstancedMesh) continue;
      const scale = mesh.userData.cables ? 1 : mesh.userData.flightRod;
      if (!scale && mesh.userData.items?.[0]?.kind !== "pole") continue;
      const grid = grids.get(mesh) ?? index(mesh, scale), r = reach + grid.reach;
      for (let i = Math.floor((x-r) / CELL); i <= (x+r) / CELL; i++)
        for (let j = Math.floor((y-r) / CELL); j <= (y+r) / CELL; j++)
          grid.cells.get(i * 65536 + j)?.forEach(add);
    }
    for (const [a, b, east, north, head] of group.userData.lampPosts ?? []) {
      if (Math.abs(x - a) > reach + 8 || Math.abs(y - b) > reach + 8) continue;
      const base = terrain.elevationAt(a, b);
      add({ x: a, y: b, z: base, dx: 0, dy: 0, dz: head < 20 ? 25.45 : 23, radius: .22 });
      add({ x: a, y: b, z: base + 22, dx: east-a, dy: north-b, dz: head < 20 ? .35 : 1.3, radius: .15 });
      add({ x: east, y: north, z: base + head + .4, dx: 0, dy: 0, dz: head < 20 ? 1.6 : 0, radius: .83 });
    }
  }
  if (points) nearbyTrees(points, x, y, reach + 48, tree => {
    const a = tree[0] / 10, b = tree[1] / 10;
    let size = sizes.get(tree);
    if (!size) sizes.set(tree, size = dimensions(tree));
    const { center, radius, tall } = size;
    if (Math.abs(x-a) > reach + radius || Math.abs(y-b) > reach + radius) return;
    const base = terrain.elevationAt(a, b);
    const trunk = Math.min(1.7, Math.max(.17, (tree[2] || 11) / 24));
    add({ x: a, y: b, z: base, dx: 0, dy: 0, dz: center, radius: trunk });
    // Let the sparse, outermost leaves brush past the propellers.
    add({ x: a, y: b, z: base + center, dx: 0, dy: 0, dz: 0, radius: radius * .8, tall: tall * .8 });
  });
  for (const list of [cars, parked]) for (const car of list) {
    const p = car.pose ?? car;
    if (car.age < .35 || car.away > .5 || Math.abs(x - p.x) > reach + 32 || Math.abs(y - p.y) > reach + 32) continue;
    const pose = car.pose ?? parkedPose(p, terrain);
    if (z < pose.z - reach || z > pose.z + 12 + reach) continue;
    const old = car.pose ? previousVehicle(car, dt, still) : pose;
    if (old) vehicles.push({ car, old, pose });
  }
  if (rods.length || vehicles.length) return (from, to, start, end) => flightStep(from, to, rods, vehicles, dt, start, end);
}
