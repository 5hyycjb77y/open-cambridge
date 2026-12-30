// Illustrated surfaces for the two Cambridge skyline batches. All four
// grayscale prints live in one texture so every tile can share a material.
import * as T from "three";
import { art } from "./architecture.js";

const SIDE = 256;
let sheet;

export function roofSheet() {
  if (sheet) return sheet;
  const pixels = new Uint8Array(SIDE * SIDE * 4);
  let state = 12612;
  const random = () => ((state = Math.imul(state, 1664525) + 1013904223 >>> 0) / 4294967296);
  // Broad damp patches survive a climb. The mip chain filters away mineral
  // grain, individual joints and grille slats as they become subpixel.
  const field = new Float32Array(SIDE * SIDE);
  for (let channel = 0; channel < 4; channel++) {
    field.fill(0);
    for (const [cell, strength] of [[64, 45], [16, 24], [4, 14]]) {
      const stride = SIDE / cell + 1;
      const noise = Float32Array.from({ length: stride * stride }, () => (random() - .5) * strength);
      for (let y = 0; y < SIDE; y++) {
        const j = Math.floor(y / cell) * stride, v = y % cell / cell;
        for (let x = 0; x < SIDE; x++) {
          const i = j + Math.floor(x / cell), u = x % cell / cell;
          field[y * SIDE + x] += (noise[i] * (1-u) + noise[i+1] * u) * (1-v)
            + (noise[i+stride] * (1-u) + noise[i+stride+1] * u) * v;
        }
      }
    }
    const pitch = [16, 32, 8, 64][channel];
    for (let y = 0; y < SIDE; y++) {
      const joint = y % pitch;
      const offset = (Math.floor(y / pitch) % 2) * 32;
      for (let x = 0; x < SIDE; x++) {
        const i = y * SIDE + x, edge = Math.min(x, y, SIDE-1-x, SIDE-1-y);
        let tone = 143 + field[i] + (random() - .5) * (channel === 3 ? 57 : 29);
        if (joint === 0) tone -= 34;
        if (joint === 1) tone += 12;
        if (channel !== 2 && (x + offset) % 64 === 0) tone -= 22;
        if (edge < 8) tone *= edge === 0 ? 1.38 : .44 + .07 * edge;
        pixels[4*i + channel] = Math.min(255, tone);
      }
    }
    // Tar repairs, access paths, raised metal curbs and vents. These are
    // painted suggestions only, never changes to surveyed heights.
    function patch(x, y, w, h, tone) {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++)
        pixels[4 * (j * SIDE + i) + channel] = tone + 12 * random();
    }
    for (let i = 0; i < 8; i++)
      patch(10 + Math.floor(random() * 202), 10 + Math.floor(random() * 214), 8 + i * 3, 5 + i, 105 + 56 * random());
    const banks = [[[54, 75, 3], [171, 127, 1]], [[98, 130, 4]], [[78, 54, 2], [121, 167, 2]], []];
    for (const [x, y, count] of banks[channel]) {
      patch(x - 5, y - 6, count * 27 + 8, 4, 105);
      for (let i = 0; i < count; i++) {
        const a = x + i * 27;
        patch(a + 5, y + 6, 23, 38, 59);
        patch(a, y, 23, 38, 87);
        patch(a + 1, y + 1, 20, 34, 216);
        for (let j = 23; j < 33; j += 2) patch(a + 3, y + j, 16, 1, 94);
        for (let j = -8; j <= 8; j++) for (let k = -8; k <= 8; k++) {
          const r = j*j + k*k;
          if (r <= 64) patch(a+10+k, y+11+j, 1, 1, r < 6 || r > 47 ? 138 : 50);
        }
      }
    }
  }
  sheet = new T.DataTexture(pixels, SIDE, SIDE);
  sheet.name = "Illustrated skyline roofs";
  sheet.wrapS = sheet.wrapT = T.RepeatWrapping;
  sheet.magFilter = T.LinearFilter;
  sheet.minFilter = T.LinearMipmapLinearFilter;
  sheet.generateMipmaps = true;
  sheet.needsUpdate = true;
  return sheet;
}

// Aerial colors vary from roof to roof, so the color can't choose the print.
// Carry the choice in whole repeats of the tile, where the sampler ignores
// it. A roof would need 64 repeats in one direction to reach its neighbor.
const PRINTS = [0, 1, 3, 2];
export const roofPrint = (row) => 64 + 128 * PRINTS[row % 4];

// The longest mapped edge sets the direction of the membrane rolls. Fit
// whole runs across the roof, repeating on long wings instead of stretching.
export function roofPlan(ring, row = 0) {
  let u = 1, v = 0, longest = 0;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const dx = ring[i] - ring[j], dy = ring[i+1] - ring[j+1], length = dx*dx + dy*dy;
    if (length > longest) {
      const side = (dx < 0 || (!dx && dy < 0) ? -1 : 1) / Math.sqrt(length);
      u = dx * side;
      v = dy * side;
      longest = length;
    }
  }
  let left = Infinity, right = -Infinity, low = Infinity, high = -Infinity;
  for (let i = 0; i < ring.length; i += 2) {
    const x = ring[i] / 10, y = ring[i+1] / 10, a = x*u + y*v, b = y*u - x*v;
    left = Math.min(left, a);
    right = Math.max(right, a);
    low = Math.min(low, b);
    high = Math.max(high, b);
  }
  const width = Math.max(1, right-left), depth = Math.max(1, high-low);
  const size = Math.max(48, Math.min(180, 1.25 * Math.min(width, depth)));
  const sx = Math.max(1, Math.round(width / size)) / width, sy = Math.max(1, Math.round(depth / size)) / depth;
  // Neighboring roofs of the same finish need not share a maintenance layout.
  const a = row & 4 ? -sx : sx, b = row & 8 ? -sy : sy, print = roofPrint(row);
  return (x, y) => [(x*u + y*v - left) * a + print, (y*u - x*v - low) * b];
}

// Both materials already use shadeArchitecture. Its ocOn switch follows
// Walk's illustrated surface setting, and vTurn.z is the world normal's up.
export function finishSkyline(shader) {
  shader.uniforms.ocRoofSheet = { value: roofSheet() };
  shader.uniforms.ocLamps = art.glow;
  shader.fragmentShader = `
    uniform sampler2D ocRoofSheet;
    uniform float ocLamps;
  ` + shader.fragmentShader.replace("#include <color_fragment>", `
    #include <color_fragment>
    vec2 uvDx = dFdx(vUv), uvDy = dFdy(vUv);
    vec2 pixel = abs(uvDx) + abs(uvDy);
    if (abs(vTurn.z) > .98) {
      if (ocOn > .5 && dot(vUv, vUv) > 0.) {
        vec4 prints = textureGrad(ocRoofSheet, vUv, uvDx, uvDy);
        int pattern = int(clamp(floor(vUv.x / 128.), 0., 3.));
        diffuseColor.rgb *= .12 + 1.6 * prints[pattern];
      }
    } else if (abs(vTurn.z) < .34) {
      vec2 cell = floor(vUv), p = fract(vUv);
      vec2 d = abs(p - .5);
      float blur = smoothstep(.33, .96, length(pixel));
      float tone = fract(sin(dot(cell, vec2(3.071, 1.13))) * 37.);
      vec3 glass = vec3(.056, .082, .107) * (.61 + .77 * tone);
      if (ocOn < .5) {
        float pane = 1. - smoothstep(.21, .37, max(d.x, d.y));
        diffuseColor.rgb = mix(diffuseColor.rgb, glass, mix(pane, .3, blur));
      } else {
        // A recessed head, side jambs, a light sill and the division between
        // floors. Crossfade to the average color before the bays alias.
        float aa = clamp(.5 * max(pixel.x, pixel.y), .012, .2);
        // Warmer masonry gets punched openings. Cooler office elevations
        // carry wider bays with narrower piers and a stronger spandrel.
        float offices = smoothstep(-.32, .04, (diffuseColor.b-diffuseColor.r) / (diffuseColor.b+diffuseColor.r+.01));
        float width = mix(.298, .446, offices);
        float opening = max(d.x - width, d.y - .323);
        float frame = 1. - smoothstep(-aa, aa, opening);
        float pane = 1. - smoothstep(-aa, aa, opening + .046);
        float sill = (1. - smoothstep(width-.02, width+.05, d.x)) * (1. - smoothstep(.016, .041 + aa, abs(p.y - .155)));
        float floorLine = 1. - smoothstep(.01, .064 + aa, p.y);
        vec3 wall = diffuseColor.rgb * (1. + .29 * sill - (.24+.18*offices) * floorLine);
        glass *= 1.2 - .58 * smoothstep(.49, .8, p.y);
        glass += vec3(.72, .41, .16) * ocLamps * smoothstep(.76, .93, tone);
        vec3 bay = mix(mix(wall, wall * .47, frame), glass, pane);
        vec3 farTone = mix(diffuseColor.rgb, vec3(.054, .079, .101), .35 + .16 * offices);
        diffuseColor.rgb = mix(bay, farTone, blur);
      }
    }
  `);
}
