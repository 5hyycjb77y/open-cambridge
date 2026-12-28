// Measured bus speeds under the live buses: the average weekday speed of each block, from buses/.
// Loaded only when someone turns the option on.
import { beside, INK, measure, shade, shape, SHOWS } from "../buses/map.mjs";

export const speedKey = INK.map((color, i) => [color, SHOWS.speed.legend[i]]);

export function speedLines(network) {
  const blocks = network.blocks.map(shape);
  for (const b of blocks) b.color = shade("speed", measure("speed", [b], [0], null, 3 * network.days[0]).value);
  return (ctx, screen, z, route) => {
    const width = Math.max(3, Math.min(12, 1.2 + z * 60));
    for (const casing of [true, false]) for (const b of blocks) {
      if (route && !b.routes.includes(route)) continue;
      ctx.beginPath();
      beside(b, width * 0.62 / z).forEach((p, i) => (i ? ctx.lineTo(...screen(p)) : ctx.moveTo(...screen(p))));
      ctx.lineWidth = casing ? width + 2.4 : width;
      ctx.strokeStyle = casing ? "#fffefa" : b.color;
      ctx.stroke();
    }
  };
}

export async function loadSpeeds() {
  const response = await fetch("buses/network.json");
  if (!response.ok) throw Error("Missing bus speeds");
  return speedLines(await response.json());
}
