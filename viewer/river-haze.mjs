// Haze over the Charles. Walk used to fade the far bank into mist, because nothing stood behind it.
// Once Boston is drawn (boston.mjs), `clear` goes to 1 and the river and its far trees stay visible.
export const clear = { value: 0 };
export const haze = { value: 0.000085 }; // per foot, for Boston itself

// A clear view should lose contrast in distance order. In particular Boston
// must not be darker than the Cambridge rooftops between it and the camera.
// Blend by height above terrain, not the position of the last street tile.
export function openAir(density, height, across, compact, wet) {
  const t = Math.min(1, Math.max(0, height / 900));
  const up = t*t*(3-2*t);
  const near = wet ? .0004 : compact ? .00015 : .000105;
  const high = wet ? .00024 : compact ? .000068 : .000042;
  const surface = density + (Math.min(density, near) - density) * across;
  return surface + (Math.min(surface, high) - surface) * up;
}
