import { overBridge } from "./bu-bridge.mjs";
import { eliot, eliotBridge } from "./eliot-bridge.mjs";
import { weeks, weeksBridge } from "./weeks-bridge.mjs";
import { western, westernBridge } from "./western-bridge.mjs";
import { riverStreet, riverStreetBridge } from "./river-street-bridge.mjs";
import { anderson, andersonBridge } from "./anderson-bridge.mjs";
import { longfellow, longfellowBridge } from "./longfellow-bridge.mjs";

export const riverCrossings = [
  [eliot, eliotBridge],
  [weeks, weeksBridge],
  [western, westernBridge],
  [riverStreet, riverStreetBridge],
  [anderson, andersonBridge],
  [longfellow, longfellowBridge],
];

// Keep the camera, approach roads, sidewalks and paths below the bridges on
// the same height field whether the pavement worker runs or falls back.
export function walkSurface(surface) {
  const base = overBridge(surface);
  let decks = base;
  for (const [span] of riverCrossings) decks = span.over(decks);
  // Most vertices are nowhere near a crossing. Check the bounds before
  // sampling five height profiles, even in a block that reaches the river.
  const boxes = riverCrossings.map(([span]) => span.box);
  function at(x, y) {
    if (base.raised && base.enabled) {
      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i];
        if (x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]) return decks;
      }
    }
    return base;
  }
  const field = Object.create(decks);
  field.elevationAt = (x, y) => at(x, y).elevationAt(x, y);
  field.slopeAt = (x, y, target) => at(x, y).slopeAt(x, y, target);
  field.covers = (x, y) => at(x, y).covers(x, y);
  field.land = Object.create(decks.land, {
    elevationAt: { value: (x, y) => at(x, y).land.elevationAt(x, y) },
  });
  return field;
}
