// A small procedural environment for the stainless steel and glazing. The
// skyline is a reflection texture, not an extra layer of mapped buildings.
import * as T from "three";
export function environment() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const g = c.getContext("2d"),
    glow = g.createLinearGradient(0, 0, 0, 512);
  for (const [t, color] of [
    [0, "#77a5cf"],
    [0.32, "#bcd6ea"],
    [0.485, "#fbf4df"],
    [0.5, "#f5f6f4"],
    [0.51, "#71665a"],
    [0.61, "#a39d8d"],
    [1, "#4b4948"],
  ])
    glow.addColorStop(t, color);
  g.fillStyle = glow;
  g.fillRect(0, 0, 1024, 512);
  let seed = 411;
  function rng() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  for (let i = 0; i < 63; i++) {
    const x = rng() * 1024,
      y = 206 + rng() * 50,
      w = 12 + rng() * 55;
    g.fillStyle = ["#858684", "#5a5351", "#90786a", "#a9aaa7", "#444b4b"][i % 5];
    g.fillRect(x, y, w, 268 - y);
    g.fillStyle = i % 2 ? "#3d4647" : "#acb7b6";
    for (let a = x + 2; a < x + w - 2; a += 4) for (let k = y + 2; k < 260; k += 6) g.fillRect(a, k, 2, 4);
  }
  for (let i = 0; i < 160; i++) {
    g.beginPath();
    g.arc(rng() * 1024, 249 + rng() * 18, 2 + rng() * 12, 0, Math.PI * 2);
    g.fillStyle = i % 3 ? "#454d37" : "#2e3937";
    g.fill();
  }
  const texture = new T.CanvasTexture(c);
  texture.colorSpace = T.SRGBColorSpace;
  texture.mapping = T.EquirectangularReflectionMapping;
  return texture;
}
