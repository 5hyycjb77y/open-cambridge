// Optional illustrated colors only. No observations or dimensions for a particular building.
// Work in the existing sRGB canvases. Courses fit a full wall repeat, which the viewer
// stretches to the actual story height. Coloring stays independent of all city records.
export function trialTextures(search) {
  return (new URLSearchParams(search).get("textures") ?? "1") === "1";
}

function generator(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const clay = [
  [154, 63, 44], [126, 47, 34], [176, 82, 54], [185, 104, 76],
  [94, 42, 32], [139, 58, 42], [192, 122, 90],
];
const mix = [0.3, 0.48, 0.66, 0.78, 0.86, 0.93, 1];

// Twelve stretchers to a row, thirty-six staggered courses. Paint a whole unit,
// including mortar, across the horizontal wrap. A bed joint closes the vertical seam.
export function brickPixels(pixels) {
  const size = 576, random = generator(0x0c30a11e);
  let top = 0;
  for (let row = 0; row < 36; row++) {
    const shift = (row % 2) * 24 + Math.floor(random() * 7) - 3;
    const bottom = (row + 1) * 16 + (row % 2 ? 0 : Math.floor(random() * 3) - 1);
    const height = bottom - top;
    const soot = random() * 12;
    for (let col = 0; col < 12; col++) {
      const sample = random(), index = mix.findIndex((edge) => sample < edge);
      const [r, g, b] = clay[index];
      const face = 46 - (random() < 0.25 ? 1 : 0);
      const warmth = 7 + random() * 13, flipped = random() < 0.5;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < 48; x++) {
          const u = (shift + col * 48 + x + size) % size;
          const p = ((top + y) * size + u) * 4;
          const edge = Math.min(x, y, face - x - 1, height - y - 3);
          const grain = (random() - random()) * 22;
          if (edge < 0 || (edge === 0 && random() < 0.09)) {
            // Buff lime mortar in shallow shadow under the brick above.
            const shade = grain - soot - (y === height - 2 ? 24 : 0);
            pixels[p] = 201 + shade;
            pixels[p + 1] = 180 + shade;
            pixels[p + 2] = 142 + shade;
          } else {
            // A few dark fired ends and bright mineral flecks soften the color blocks.
            const fire = index === 5 ? Math.max(0, (flipped ? x : face - x) - 26) * 1.8 : 0;
            const bevel = y === 0 || x === 0 ? 13 : edge === 0 ? -21 : 0;
            const fleck = random();
            const variation = grain + warmth + bevel - fire + (fleck < 0.013 ? 43 : fleck > 0.98 ? -32 : 0);
            pixels[p] = r + variation;
            pixels[p + 1] = g + variation;
            pixels[p + 2] = b + variation;
          }
          pixels[p + 3] = 255;
        }
      }
    }
    top = bottom;
  }
}

// Use neutral paint values so the existing per-building vertex colors remain visible.
// Horizontal grain, narrow shadow lines and an occasional end joint repeat together.
export function boardPixels(pixels) {
  const size = 512, random = generator(0x0c30a11e + 1);
  for (let board = 0; board < 24; board++) {
    const top = Math.round((board * size) / 24);
    const height = Math.round(((board + 1) * size) / 24) - top;
    const joint = board % 3 === 1 ? 4 + Math.floor(random() * 504) : -5;
    const value = random() * 9 - 4;
    for (let y = 0; y < height; y++) {
      const v = y / (height - 1);
      const paint = y === 0 ? 125 : y === 1 ? 177 : y === height - 1 ? 254 : 210 + 37 * Math.sqrt(v);
      const shift = Math.floor(random() * size);
      let grain = 0;
      for (let j = 0; j < size; j++) {
        const x = (j + shift) % size;
        if (j % 32 === 0) grain = (random() - 0.5) * 7;
        const join = x === joint ? -62 : x === joint + 1 ? 12 : 0;
        const nail = y === height - 4 && (x + 16) % 64 === 0 ? -52 : 0;
        const light = paint + value + grain + (random() - 0.5) * 9 + join + nail;
        const p = ((top + y) * size + x) * 4;
        pixels[p] = light;
        pixels[p + 1] = light;
        pixels[p + 2] = light - 3;
        pixels[p + 3] = 255;
      }
    }
  }
}

// Save original texels only during the trial. Restoring the exact canvas avoids
// re-running the shared procedural random sequence or moving any wall details.
const neutral = new WeakMap();
// Wall and window-mask materials share the original canvas. Keep their
// normal response aligned when the visitor switches the painted finish.
const laps = new WeakMap();
export function boardCourses(texture) {
  if (!laps.has(texture)) laps.set(texture, { value: 0 });
  return laps.get(texture);
}
export const wallDetail = { value: true };
export function setWallFinish(mats, enabled) {
  wallDetail.value = enabled;
  for (const [name, paint] of [["brick", brickPixels], ["boards", boardPixels]]) {
    const texture = mats[name].mat.map;
    if (name === "boards") boardCourses(texture).value = enabled ? 24 : 16;
    if (enabled === neutral.has(texture)) continue;
    const canvas = texture.image, ctx = canvas.getContext("2d");
    if (enabled) {
      const original = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const colored = ctx.createImageData(canvas.width, canvas.height);
      paint(colored.data);
      neutral.set(texture, original);
      ctx.putImageData(colored, 0, 0);
    } else {
      ctx.putImageData(neutral.get(texture), 0, 0);
      neutral.delete(texture);
    }
    texture.needsUpdate = true;
  }
}
