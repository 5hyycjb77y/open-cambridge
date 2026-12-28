// Small, original color studies of the street art on two industrial
// buildings, in feet on the walls. No photographs or traced artwork.
// The titles and credits are in walk/SHOPFRONTS.md.
import { letters } from "./joinery.mjs";

const paper = 0xf6efd8, green = 0x0b797a, sky = 0x83c6c3,
  blue = 0x1b4767, ink = 0x25323a, rose = 0xe39e9c, ochre = 0xe4ae39, clay = 0xca6247;

function disk(p, x, y, r, paint, z = 0.08, n = 18) {
  const ring = [];
  for (let j = 0; j < n; j++) {
    const a = (Math.PI * 2 * j) / n;
    ring.push([x + r * Math.cos(a), y + r * Math.sin(a)]);
  }
  p.form(ring, z, paint);
}

function strip(p, a, b, y, h, color, z = 0.06) {
  p.form([[a,y],[b,y],[b,y+h],[a,y+h]], z, color);
}

// A spare arrangement of flat shapes leaves the fluted metal visible.
// Keep the two white rolling doors and the smaller pedestrian door clear.
export function alewife(f, p) {
  f.tone = sky;
  if (f.dist > 404) return;
  p.form([[1,0.83],[6.4,8.1],[14.1,0.83]],0.06,blue);
  p.form([[9.1,0.83],[16.9,11.4],[24.4,0.83]],0.07,ochre);
  p.form([[14.1,0.83],[19.13,7.73],[23.6,0.83]],0.1,paper);
  p.form([[2,20.06],[30.6,31.54],[23.2,22.74]],0.06,green);
  disk(p, 13.07, 14.42, 6.14, paper);
  letters(f, p, 13.02, 12.66, 0.16, 10.67, 5.28, "D12", blue);
  letters(f, p, 13.02, 11.4, 0.16, 7.88, 1.19, "ALEWIFE", clay);
  p.form([[40.28,0.86],[54,0.86],[43.29,15.04]],0.04,rose);
  p.form([[38.54,27.89],[59.58,19.84],[48.39,16.54]],0.061,ochre);
  p.form([[62.41,19.27],[85.87,26.82],[69.55,13.19]],0.065,green);
  for (let i = 0; i < 4; i++) {
    const x = 49 + 5.85 * i;
    for (let j = 0; j < 3; j++) {
      const color = [paper,rose,clay,green,blue,ochre][i + j];
      disk(p, x + j * 1.37, 3.22 + j * 4.62, 2.26, color);
    }
  }
  disk(p, 91.36, 22.79, 3.59, ochre);
  disk(p, 90.47, 23.31, 1.93, paper, 0.11);
  p.form([[102.45,0.9],[109.57,22.31],[121.9,0.9]],0.054,green);
  p.form([[115.63,0.93],[122.09,17.75],[122.09,0.93]],0.087,paper);
  for (let j = 0; j < 3; j++) strip(p, 101.63, 114.6 - 2.1 * j, 2.73 + j * 2.67, 1.05, [rose,ochre,paper][j], 0.11);
  if (!f.fine) return;
  for (const [x,y,r,c] of [[27,20,1.41,rose],[35,25,1.95,blue],[50,22.1,0.82,paper],
    [79,10,1.53,clay],[73.59,14.35,1.41,paper],[109.4,18.71,1.66,rose]]) disk(p,x,y,r,c,0.125);
}

export function yardPaint(f, p) {
  f.tone = sky;
  if (f.dist > 339) return;
  const palette = [paper,clay,rose,ochre,blue,green];
  for (let j = 0; j < 9; j++) {
    const x = 37 + 4.48 * j,
      y = 4.2 + 4.26 * Math.sin((j + 1) * 0.34) + (j % 2) * 2.31;
    const color = palette[(j * 5) % 6];
    strip(p, x - 1.84, x + 1.84, 0.82, y, color);
    disk(p, x, y + 0.82, 1.84, color);
  }
  for (let j = 0; j < 6; j++) {
    const a = 81 + j * 9.12;
    p.form([[a,0.86],[a + 5.01,j % 2 ? 14.21 : 9.55],[a + 9.17,0.86]],0.05,palette[j]);
    disk(p, a + 3.93, j % 2 ? 16.42 : 12.33, 1.96, palette[(j + 4) % 6]);
  }
  if (f.fine) for (const x of [41.37,51.4,60.97,89.61,97.79,122.8])
    disk(p, x, 17.2, 1.19, paper, 0.12);
}

// At 110 the fence ends roughly 88 feet along the wall. The later
// artwork occupies the uninterrupted metal beyond the service door.
export function cambridge(f, p) {
  if (f.dist > 399) return;
  const a = 88.48, b = f.w - 0.19,
    teal = 0x038e91, cobalt = 0x245ea4, mint = 0xc6ed64;
  strip(p, a, b, 0.39, 20.68, cobalt, 0.074);
  strip(p, a + 5, b - 5, 0.54, 20.31, ink, 0.111);
  strip(p, a + 7.4, b - 7.4, 2.83, 15.82, 0x7fc6e2, 0.155);
  for (let i = 0; i < 5; i++) {
    const left = a + 8.09 + i * 1.97, right = b - 8.13 - i * 1.95;
    for (const [x, y] of [[left, 5.66], [right, 15.42]]) {
      const shape = [];
      for (let j = 0; j < 15; j++) {
        const t = Math.PI * 2 * j / 15;
        shape.push([x + 0.79 * Math.cos(t), y + (1.92 + i * 0.24) * Math.sin(t)]);
      }
      p.form(shape, 0.199, i % 2 ? paper : cobalt);
    }
  }
  for (const [x,s] of [[a,1],[b,-1]]) {
    p.form([[x,0.49],[x + 5.2*s,10.58],[x,21.06]],0.218,teal);
    for (const y of [4.58,15.53]) disk(p,x + s*3.38,y,2.16, y === 4.58 ? mint : paper,0.249);
    for (let i = 0; i < 6; i++) {
      const u = x + s * (6.28 + i * 4.24);
      for (const h of [0.6,18.86]) p.form([[u,h],[u+3.79*s,h],[u+1.89*s,h+1.87]],0.205,paper);
    }
  }
  p.form([[104.37,3.29],[131.06,5.55],[134.33,17.81],[107.41,15.54]],0.228,0x983971);
  for (const [x,y,w,h,word] of [[105.09,8.16,17.78,9.38,"LOVE"],[132.71,2.96,19.64,10.46,"HERE"]]) {
    letters(f,p,x + 0.22,y - 0.28,0.291,w,h,word,ink);
    letters(f,p,x,y,0.344,w,h,word,mint);
  }
  letters(f,p,121.57,13.54,0.299,17.98,5.02,"CAMBRIDGE",ink);
  letters(f,p,115.97,6.19,0.364,16.19,4.3,"BROUGHT YOU",paper);
}
