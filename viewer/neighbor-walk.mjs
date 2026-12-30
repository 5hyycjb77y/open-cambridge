// The resident stays on the scheduled route, including when joining mid-stride.
// Keep the visitor a comfortable arm's length away. Angles are clockwise from
// the back of the resident, so a change of sides passes behind them.
const GAP = 3.3, SIDE = Math.PI / 2;
const turn = a => Math.atan2(Math.sin(a), Math.cos(a));
function beside({ x, y, heading }, angle) {
  return { x: x - GAP * Math.sin(heading + angle), y: y - GAP * Math.cos(heading + angle) };
}

export function walkBeside(trip, { clear, walk, road }) {
  let angle, heading, last = 0, position;
  function room(p, q) {
    if (!clear(p.x, p.y, q.x - p.x, q.y - p.y)) return -10;
    return walk(q.x, q.y) ? 2 : road(q.x, q.y) ? 0 : 1;
  }
  return () => {
    const p = trip.pose, dt = trip.elapsed - last;
    if (dt === 0 && position) return position;
    const starting = !position || dt < 0;
    // Allow time to fall in behind on a narrow stretch. Prefer the same side
    // through small breaks in the sidewalk and when going around corners.
    const ahead = trip.path.at(trip.elapsed + .8);
    let best = -Infinity, goal;
    for (const a of [SIDE, -SIDE, Math.PI / 3, -Math.PI / 3, 0]) {
      const here = room(p, beside(p, a));
      const later = room(ahead, beside(ahead, a));
      const change = starting ? 0 : Math.abs(a - angle) / SIDE;
      const score = here + Math.max(-2, later) * .65 + 1.8 * Math.abs(a) / SIDE - change;
      if (score > best) { goal = a; best = score; }
    }
    if (!starting) {
      // Ease in world space, including across the compass wrap at south.
      const from = turn(angle + heading - p.heading);
      const limit = Math.min(SIDE, 2 * dt);
      const step = Math.max(-limit, Math.min(limit, goal - from));
      // A trunk can interrupt a turn. Steer to whichever edge of the
      // reachable arc is clear instead of snapping to the opposite side.
      const choices = [from + step, from, from - limit, from + limit];
      goal = choices.find(a => room(p, beside(p, a)) >= 0) ?? from + step;
    }
    angle = goal;
    heading = p.heading;
    last = trip.elapsed;
    position = beside(p, angle);
    return position;
  };
}

// The same identity, stride and position as the clickable street figure.
// The visitor's chosen model and gait are drawn separately in the same batch.
export function addNeighbor(draws, resident, trip, height) {
  const p = trip.pose;
  const point = {
    resident, grip: [], x: p.x, y: p.y, ground: height(p.x, p.y), h: .39, yaw: -p.heading,
    role: resident.role ?? "walk", travel: p.travel ?? p.d, effort: trip.arrived ? 0 : p.effort ?? 1, fade: 1,
  };
  if (draws.add(point, resident.id, true)) return point;
}
