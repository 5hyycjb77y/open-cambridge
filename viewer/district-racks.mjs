// A small selection of City Bike Racks survey points on the walks
// outside these buildings. See walk/DISTRICT-SQUARES.md. Orientation,
// hardware, locks and occupancy are illustrations, not a parking service.
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { parkedCycle } from "./streetside-figure.mjs";

// Footprint row, feature in the pinned 2022 layer, east, north,
// clockwise axis and parked side (zero leaves the rack free).
export const racks = [
  [7651, 16, -2686.5, -1309.4, 147, -1],
  [7651, 2407, -2664.4, -1344.3, 147, 1],
  [14503, 82, 5515.2, -4207.7, 22, 1],
  [14503, 83, 5521.6, -4192.5, 23, 0],
  [17920, 1591, 6990.9, -5662.1, 97, 1],
  [17920, 1593, 7047, -5667.7, 8, 1],
  [17920, 1595, 7039.4, -5667.3, 8, -1],
  [17920, 1596, 7041.4, -5667.3, 8, 0],
  [17920, 1597, 7044, -5667.3, 8, 1],
  [14051, 1895, 6811.3, -5583.1, 95, -1],
  [14051, 1896, 6819, -5583.9, 95, 1],
  [16858, 1847, 6529.7, -5555, 111, 0],
  [6012, 1832, 8872.1, -2546.6, 100, 1],
  [7477, 1853, 3132.1, -1505.3, 10, -1],
  [7477, 1854, 3129.9, -1513.1, 10, 1],
  [7796, 1932, -127.5, -1471.8, 118, 1],
  [4853, 1944, 1835.1, -4613.2, 83, -1],
  [4853, 1945, 1823.8, -4615.1, 83, 1],
  [15197, 1988, 9367, -3228.5, 9, 0],
  [5855, 220, 2085.6, -2695, 118, -1],
  [5855, 241, 2075.4, -2689.4, 118, 0],
  [5832, 1908, 2311, -2759.7, 118, -1],
  [5832, 2310, 2275.1, -2745.2, 118, 1],
];

// Racks on civic property include school, recreation and library approaches.
// They use the same City source as the sidewalk racks above.
export const schoolRacks = [
  // Swissnex. Records 244–246 coincide, with three rings in the photo.
  [6865, 244, 683.7, -1952.9, 118, 0],
  // 356–363 share one point on the Windsor curb extension.
  [17483, 356, 4254.0, -4780.4, 16, 0],
  // Russell Field, alongside the bleachers east of the building.
  [13288, 1242, -6953.4, 6392.6, 88, 0],
  [13288, 1243, -6953.8, 6396.7, 88, -1],
  [13288, 1244, -6953.7, 6400.7, 88, 0],
  [13288, 1245, -6953.8, 6404.6, 88, 1],
  [13288, 1246, -6954.0, 6408.6, 88, 0],
  // The six clubhouse stands run across the short end of the lot.
  [9904, 2230, -11061.2, 1075.2, 17, 0],
  [9904, 2231, -11057.9, 1074.0, 17, -1],
  [9904, 2232, -11055.1, 1073.1, 17, 0],
  [9904, 2233, -11052.2, 1072.1, 17, 0],
  [9904, 2235, -11049.3, 1071.0, 17, 1],
  [9904, 2234, -11046.4, 1069.7, 17, 0],
  [9703, 1309, -11259.5, 898.9, 105, 1],
  [9703, 1310, -11258.6, 901.6, 105, 0],
  // Spring St has repeated addresses in each group. One stand at each point.
  [5478, 654, 6954.6, -2989.6, 100, -1],
  [5478, 975, 6925.0, -3031.3, 10, 0],
  [5478, 979, 6814.3, -3004.1, 10, 0],
  // Four distinct survey points by the Peabody canopy and four west
  // of O’Neill. Exclude the coincident markers at the road.
  [15899, 1217, -4392.7, 5254.6, 26, 0],
  [15899, 1218, -4390.8, 5253.8, 26, 1],
  [15899, 1219, -4387.9, 5251.8, 26, 0],
  [15899, 1220, -4385.8, 5250.6, 26, -1],
  [16945, 1223, -4550.7, 5376, 117, 1],
  [16945, 1224, -4549.7, 5378.3, 117, 0],
  [16945, 1225, -4548.3, 5381.1, 117, -1],
  [16945, 1226, -4547.1, 5383.2, 117, 0],
  // Hoyt Field. The five stands follow the angled Moore entrance bay.
  [4638, 1775, 187.0, -5101.8, 131, 0],
  [4638, 1776, 185.9, -5103.0, 131, -1],
  [4638, 1777, 184.6, -5104.5, 131, 0],
  [4638, 1778, 183.5, -5105.9, 131, 1],
  [4638, 1779, 182.4, -5107.1, 131, 0],
  [6162, 1714, 2171.3, -2671.5, 118, 0],
  [6162, 1715, 2173.2, -2667.7, 118, 0],
  [6162, 1716, 2174.8, -2664.8, 118, 0],
  [6162, 1717, 2176.4, -2661.7, 118, 0],
  [6162, 1718, 2100.8, -2634.9, 118, -1],
  [6162, 1719, 2102.9, -2631.6, 118, 0],
  [6162, 1720, 2104.2, -2627.8, 118, 1],
  [6162, 1721, 2105.4, -2626.1, 118, 0],
];

// Illustrated merchandise at Broadway Bicycle School. There is no
// surveyed rack or public parking claim at these positions.
export const displayBikes = [
  // Coordinates give the top hook projected to the ground.
  ...[2.41,4.63,6.85,9.07,17.31,19.53,21.75].map((u,i) =>
    [5832,i%6,2280.722+.888*u-.459*1.02,-2733.24-.459*u-.888*1.02,207.34]),
];

const placements = [...racks, ...schoolRacks, ...displayBikes];
const frames = [0x934233, 0x255970, 0x2f4644, 0xa87a2e, 0x476d74, 0x272931];
function rail(parts, shape, tint) {
  shape.deleteAttribute("uv");
  const color = new T.Color(tint);
  const arr = new Float32Array(shape.attributes.position.count * 3);
  for (let i = 0; i < arr.length; i += 3) color.toArray(arr, i);
  shape.setAttribute("color", new T.BufferAttribute(arr, 3));
  parts.push(shape);
}

function rack(parts, id, fine, side) {
  if (id === 244) {
    for (const z of [-2.58, 0, 2.58]) {
      rail(parts, new T.CylinderGeometry(.103, .103, 3.49, 8).translate(0, 1.49, z), 0x758183);
      rail(parts, new T.TorusGeometry(.98, .095, 5, 21).rotateY(Math.PI / 2).translate(0, 1.77, z), 0x929a98);
      if (fine) rail(parts, new T.CylinderGeometry(.205, .224, .096, 9).translate(0, .042, z), 0x53676c);
    }
    return;
  }
  const hitch = id === 2407 || (id >= 1714 && id <= 1721);
  const tint = id % 3 === 0 ? 0x677475 : 0x394846;
  const path = new T.CurvePath();
  const line = (y, z, Y, Z) => path.add(new T.LineCurve3(new T.Vector3(0, y, z), new T.Vector3(0, Y, Z)));
  if (hitch) {
    line(-0.22, 0, 3.09, 0);
    rail(parts, new T.TorusGeometry(0.98, 0.086, 5, 20).rotateY(Math.PI / 2).translate(0, 1.77, 0), tint);
  } else {
    line(-0.22, -1.29, 1.99, -1.29);
    path.add(
      new T.CubicBezierCurve3(
        new T.Vector3(0, 1.99, -1.29),
        new T.Vector3(0, 3.04, -1.29),
        new T.Vector3(0, 3.04, 1.29),
        new T.Vector3(0, 1.99, 1.29),
      ),
    );
    line(1.99, 1.29, -0.22, 1.29);
  }
  rail(parts, new T.TubeGeometry(path, hitch ? 1 : fine ? 24 : 14, 0.095, 6, false), tint);
  if (fine)
    for (const z of hitch ? [0] : [-1.29, 1.29])
      rail(parts, new T.CylinderGeometry(0.201, 0.224, 0.075, 9).translate(0, 0.035, z), tint);
  if (side) {
    const bike = parkedCycle(frames[id % frames.length], fine, id);
    // The same latch meets the rack from either side.
    if (side === 1) bike.rotateY(Math.PI);
    parts.push(bike.translate(0.34 * side, 0, 0));
    return bike;
  }
}

// Sample at both axles and pitch the whole bicycle to that line. Avoid
// draping each vertex, which would warp the frame on a sloped sidewalk.
export function cycleParking(sites, x, y, mobile, terrain, overlap = 0) {
  const pieces = [], parked = [];
  let offset = 0;
  for (const [row, id, east, north, axis, side] of placements) {
    if (!sites.has(row)) continue;
    // A curbside bike can be directly beside the walker even at the
    // far edge of the old block. Use the nearest eye in that block.
    const d = Math.max(0, Math.hypot(x - east, y - north) - overlap);
    if (d > (mobile ? 146 : 224)) continue;
    const angle = (axis * Math.PI) / 180;
    const u = Math.sin(angle),
      v = Math.cos(angle);
    const grade = (a) => (terrain?.enabled ? terrain.elevationAt(east + a * u, north + a * v) : 0);
    if (side == null) {
      // Turn the shop display upright about the wheels’ common axle
      // direction. Its support is attached to the facade, not the road.
      const bike = parkedCycle(frames[id], !mobile && d<92, id);
      bike.rotateX(-Math.PI/2).rotateY(-angle).translate(east,grade(0)+3.55,-north);
      pieces.push(bike);
      offset += bike.index.count;
      continue;
    }
    const a = grade(-1.8),
      b = grade(1.8);
    const pitch = Math.atan2(b - a, 3.6);
    const parts = [];
    const fine = !mobile && d < 95;
    const cycle = rack(parts, id, fine, side);
    for (const part of parts) {
      part
        .rotateX(pitch)
        .rotateY(-angle)
        .translate(east, (a + b) / 2 + 0.39, -north);
      if (part === cycle) parked.push({
        id, x: east + .34 * side * v, y: north - .34 * side * u,
        heading: angle + (side === 1 ? Math.PI : 0), color: frames[id % frames.length],
        offset, count: part.index.count,
      });
      offset += part.index.count;
      pieces.push(part);
    }
  }
  if (!pieces.length) return;
  const mesh = new T.Mesh(
    mergeGeometries(pieces),
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
  );
  mesh.name = "Illustrated bicycle parking";
  // Temporarily collapse just the borrowed frame's triangles. The rack,
  // shop displays and other bikes remain in this one existing draw call.
  const index = mesh.geometry.index;
  let hidden, saved;
  mesh.userData.parkedBikes = parked;
  mesh.userData.borrowBike = id => {
    if (hidden?.id === id) return false;
    const restore = !!hidden;
    if (hidden) index.array.set(saved, hidden.offset);
    hidden = parked.find(p => p.id === id);
    if (hidden) {
      const {offset, count} = hidden;
      saved = index.array.slice(offset, offset + count);
      index.array.fill(saved[0], offset, offset + count);
    }
    if (!restore && !hidden) return false;
    index.needsUpdate = true;
    return true;
  };
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
