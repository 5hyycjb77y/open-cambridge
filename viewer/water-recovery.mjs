// Street coordinates are in feet. Water outlines use tenths of a foot.
// Index the edges at each latitude so we don't walk all 7,800 vertices
// of the Charles on every step. Even-odd containment preserves islands.
import { riverCrossings } from "./walk-surface.mjs";
import { raisedAt } from "./harvard-deck.mjs";
import { START, END, HALF, station } from "./bu-bridge.mjs";
import { gangway, landingHeight, toStudy } from "./riverside-landing.mjs";

export function waterMask(polygons) {
  const rows = new Map();
  for (const polygon of polygons) {
    const bands = new Map();
    for (const ring of polygon) {
      for (let j = ring.length - 2, i = 0; i < ring.length; j = i, i += 2) {
        const a = ring[j] / 10, b = ring[j + 1] / 10, c = ring[i] / 10, d = ring[i + 1] / 10;
        if (b === d) continue;
        for (let k = Math.floor(Math.min(b, d) / 64); k <= Math.floor(Math.max(b, d) / 64); k++) {
          if (!bands.has(k)) bands.set(k, []);
          bands.get(k).push(a, b, c, d);
        }
      }
    }
    for (const [k, edges] of bands) {
      if (!rows.has(k)) rows.set(k, []);
      rows.get(k).push(edges);
    }
  }
  return (x, y) => {
    for (const row of rows.get(Math.floor(y / 64)) ?? []) {
      let odd = false;
      for (let i = 0; i < row.length; i += 4) {
        const b = row[i + 1], d = row[i + 3];
        if (b > y !== d > y && x < row[i] + (y - b) * (row[i + 2] - row[i]) / (d - b)) odd = !odd;
      }
      if (odd) return true;
    }
    return false;
  };
}

// The decks have the same footprint with terrain or illustration off.
export function crossingAt(x, y) {
  if (raisedAt(x, y)) return true;
  const [s, o] = station(x, y);
  if (s >= START && s <= END && Math.abs(o) <= HALF) return true;
  for (const [span] of riverCrossings) {
    const [u, v] = span.station(x, y);
    if (u < span.from || u > span.to) continue;
    const [a, b] = span.edges(u);
    if (v >= a && v <= b) return true;
  }
  return false;
}

// The inshore end of the timber approach overlaps the City water outline.
function landing(x, y) {
  if (landingHeight(x, y) !== null) return true;
  const [u, v] = toStudy(x, y);
  return Math.abs(u - gangway.x) < gangway.wide / 2 && v >= 0 && v <= gangway.line[0][0];
}

export function waterRecovery({ water, surfaces, blocked, supported = () => false }) {
  const wet = waterMask(water);
  function open(x, y, docks) {
    return wet(x, y) && !crossingAt(x, y) && !(docks && landing(x, y)) &&
      !surfaces.walk(x, y) && !surfaces.road(x, y) && !surfaces.island(x, y) && !supported(x, y);
  }

  // Check between endpoints too. A mouse wheel step can cross a brook
  // in a single frame. Never trace a map jump through intervening blocks.
  function entry(from, to, docks) {
    const d = from ? Math.hypot(to.x - from.x, to.y - from.y) : Infinity;
    const count = d > 32 ? 1 : Math.max(1, Math.ceil(d));
    for (let i = 1; i < count; i++) {
      const x = from.x + (to.x - from.x) * i / count, y = from.y + (to.y - from.y) * i / count;
      if (open(x, y, docks)) return { x, y };
    }
    return open(to.x, to.y, docks) ? { x: to.x, y: to.y } : null;
  }

  // Try back along the direction of approach first. A deep-water map
  // start may have no previous position. Search outward and refine the
  // first safe radius, keeping a body width clear of walls and the edge.
  function ashore({ x, y }, from) {
    const clear = (a, b) => !wet(a, b) && !blocked(a, b);
    const safe = (a, b) => clear(a, b) && clear(a - 2, b) && clear(a + 2, b) && clear(a, b - 2) && clear(a, b + 2);
    const angle = from ? Math.atan2(from.y - y, from.x - x) : Math.PI / 2;
    for (let r = 6; r < 6000; r *= 1.35) {
      for (let i = 0; i < 32; i++) {
        const t = angle + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * Math.PI / 16;
        const u = Math.cos(t), v = Math.sin(t);
        if (!safe(x + r * u, y + r * v)) continue;
        let low = r / 1.35, high = r;
        while (high - low > 2) {
          const m = (high + low) / 2;
          if (safe(x + m * u, y + m * v)) high = m;
          else low = m;
        }
        return [x + high * u, y + high * v];
      }
    }
    return null;
  }
  // Aircraft can reach water under a raised span. A road polygon on
  // the deck should still protect a walker or a landing on top of it.
  function flightWater(x, y, docks, raised) {
    return raised && wet(x, y) && crossingAt(x, y) || open(x, y, docks);
  }
  return { entry, ashore, open, flightWater };
}

// Wheel events can arrive in a burst before a frame. Snapshot the start
// before moving so every bounded segment is checked, even after a map jump.
export function wheelStep({ x, y }, feet, move, check) {
  move(feet);
  check({ x, y });
}
