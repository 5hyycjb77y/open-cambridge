// Keep the original Walk rates (in local feet/second) at 1×. The shared pace
// applies to automatic travel and held keys, never to the discrete ±28 ft steps.
export function readPace(query) {
  return query === "stroll" ? "stroll" : query === "2" || query === "4" ? Number(query) : 1;
}

export function faster(pace) {
  return pace === 1 || pace === 2 ? pace * 2 : 1;
}

export function walkRate({ pace, light, plain }, drive) {
  if (pace === "stroll") return 4.2 * (drive || 1);
  const speed = drive ? 19 * drive : light === "rain" && !plain ? 5.1 : 10;
  return speed * pace;
}

export function turnLabel({ name, angle }) {
  const direction = angle < -22 ? "↰ Left" : angle > 22 ? "↱ Right" : "↑ Ahead";
  return direction + " · " + (name || "Unnamed road");
}

// Split the step at the chosen node even if the current frame spans it.
// The residual distance belongs to the outgoing street, including when its
// source geometry runs in reverse. Stepping backward clears the old plan.
export function followTurn(nav, pos, feet, turn) {
  if (turn && feet >= turn.distance) {
    return { pos: nav.advance(turn.pos, feet - turn.distance), turn: null };
  }
  return {
    pos: nav.advance(pos, feet),
    turn: turn && feet >= 0 ? { ...turn, distance: turn.distance - feet } : null,
  };
}
