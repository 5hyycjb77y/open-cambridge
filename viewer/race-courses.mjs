// Walk grid, feet east and north. Ground gates follow the active terrain layer.
// Start lines and bends follow streets.paths. The river course follows the
// rowing basin downstream, clearing the Harvard deck from above.
function course(id, title, mode, radius, points) {
  const [start, ...gates] = points.map(([x, y, z], i) => {
    const [a, b] = points[i ? i - 1 : 1];
    const yaw = i ? Math.atan2(x - a, y - b) : Math.atan2(a - x, b - y);
    return { x, y, z, yaw, mode };
  });
  return { id, title, mode, radius, start, gates };
}

export const courses = [
  course("mass-ave-bike", "Mass Ave Bike Sprint", "bike", 15, [
    [-1768, -1697], [-1582, -1780], [-1069, -1981], [-567, -2529],
    [-157, -2961], [485, -3270], [997, -3561], [1549.5, -3992.4], [2187.6, -4507],
  ]),
  course("charles-drone", "Charles River Drone Run", "drone", 26, [
    [643, -9241, 66], [753, -9242, 66], [1378, -9339, 54], [2169, -9150, 88],
    [3093, -9280, 60], [3877, -8823, 106], [4874, -8912, 72], [5433, -8465, 96], [5790, -8339, 96],
  ]),
  course("common-foot", "Cambridge Common Foot Loop", "walk", 10, [
    [-2747, -524], [-2827, -402], [-2931, -254], [-2334, -47],
    [-2203, -108], [-1997, -781], [-2747, -524],
  ]),
];

// Give the same roster the same starting grid in every tab. Keep the
// front row within the width of the first gate, even for a full room.
export function gridStart(course, ids, id) {
  const index = [...ids].sort().indexOf(id);
  const columns = Math.min(5, ids.length), row = Math.floor(index / columns);
  const { x, y, yaw } = course.start;
  const dx = Math.sin(yaw), dy = Math.cos(yaw);
  const side = (index % columns - (columns - 1) / 2) * (course.mode === "walk" ? 3 : 5);
  return { ...course.start, x: x + side * dy - row * 9 * dx, y: y - side * dx - row * 9 * dy };
}

export function standings(course, entries) {
  function remaining(p) {
    const next = course.gates[p.race.splits.length];
    return next ? distance(p, next) : p.race.splits.at(-1);
  }
  return [...entries].sort((a, b) => b.race.splits.length - a.race.splits.length ||
    remaining(a) - remaining(b) || a.id.localeCompare(b.id));
}

export const ordinal = n => n + (n > 10 && n < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th");

export const courseById = id => courses.find(c => c.id === id);
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, b.z === undefined ? 0 : a.z - b.z);

// Sweep the movement segment across the gate plane so a long frame cannot
// skip a ring. Accept either direction so riders can turn back after a miss.
export function crossed(a, b, gate, radius) {
  const dx = Math.sin(gate.yaw), dy = Math.cos(gate.yaw);
  const side = p => (p.x - gate.x) * dx + (p.y - gate.y) * dy;
  const from = side(a), to = side(b);
  if (from * to > 0 || from === to) return false;
  const t = from / (from - to);
  const x = a.x + (b.x - a.x) * t - gate.x, y = a.y + (b.y - a.y) * t - gate.y;
  const z = a.z + (b.z - a.z) * t;
  return Math.hypot(x, y, gate.z === undefined ? 0 : z - gate.z) <= radius;
}
