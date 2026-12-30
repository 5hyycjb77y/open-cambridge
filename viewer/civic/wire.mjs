import { rail } from "../district-stonework.mjs";

// Each run of wire stops on the top rail, bottom tube or an upright.
export function weave(p, x, width, base, height, z, metal, slats, pitch = slats ? 0.368 : 0.36) {
  const slope = 1.14;
  for (const sense of [-1, 1]) {
    for (let v = -slope * width; v < height; v += pitch) {
      const l = Math.max(0, -v / slope),
        r = Math.min(width, (height - v) / slope);
      if (r - l < 0.068) continue;
      const a = sense > 0 ? l : width - r,
        b = sense > 0 ? r : width - l;
      const start = sense > 0 ? l : r,
        end = sense > 0 ? r : l;
      rail(
        p,
        x + a,
        base + v + slope * start,
        x + b,
        base + v + slope * end,
        z + (sense > 0 ? 0.033 : 0),
        slats ? (sense > 0 ? 0.167 : 0.069) : 0.022,
        slats ? 0.055 : 0.028,
        slats ? (sense > 0 ? slats[0] : slats[1]) : metal,
      );
    }
  }
}
