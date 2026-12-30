// When to fetch and show the towns past the city line. neighbors.mjs draws them.
import { graphics } from "./summer-preview.mjs";

// Feet from a point to a town's outline, or 0 inside it. The outline is a flat ring of x, y.
export function away(ring, x, y) {
  let hit = false, best = Infinity;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const a = ring[i], b = ring[i + 1], c = ring[j] - a, d = ring[j + 1] - b;
    if (b > y !== b + d > y && x < a + ((y - b) * c) / d) hit = !hit;
    const t = Math.min(1, Math.max(0, ((x - a) * c + (y - b) * d) / (c * c + d * d || 1)));
    best = Math.min(best, Math.hypot(x - a - t * c, y - b - t * d));
  }
  return hit ? 0 : best;
}

// Loads each town the first time a visitor comes near it, and shows it only while they are.
export function neighborhood(list, load) {
  const towns = list.map((t) => ({ ...t, air: { value: 0.0009 }, made: null, loading: null }));
  const shown = () => towns.filter((t) => t.made?.group.parent).map((t) => t.made);
  return {
    shown,
    update({ x, y, reach, show, scene, density, river, leaves }) {
      let waiting = false;
      for (const t of towns) {
        // A town across the river shares its clear air. The rest fade like the streets in front of them.
        const charlestownBank = graphics === "full" && t.name === "Charlestown";
        t.air.value = (t.across || charlestownBank) ? river : density;
        const near = show && away(t.near, x, y) < reach;
        if (near && !t.loading) t.loading = load(t, t.air).then((made) => { t.made = made; }, (e) => console.warn(t.name + " is unavailable", e));
        waiting ||= near && !t.made;
        if (!t.made) continue;
        if (near) t.made.tint(leaves);
        if (near !== !!t.made.group.parent) near ? scene.add(t.made.group) : t.made.group.removeFromParent();
      }
      return waiting;
    },
    // Raise a drone's ground and roof heights where a town is drawn.
    survey(x, y, spot) {
      for (const t of shown()) {
        if (t.on(x, y)) {
          const ground = t.groundAt(x, y);
          spot = { land: ground, water: ground, top: Math.max(ground, spot.top) };
        }
        spot = { ...spot, top: Math.max(spot.top, t.roofAt(x, y)) };
      }
      return spot;
    },
  };
}
