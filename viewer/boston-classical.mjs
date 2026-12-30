import { front } from "./boston-fronts.mjs";
import { site } from "./boston-site.mjs";

// Both modes need the real colonnades, arches and sash patterns. The
// plain base shell alone would have blank openings in Light.
const stone = 0xeae3d3, white = 0xf8f4e9, ash = 0xaaa8a3, slate = 0x64676c;
const glass = 0x33404b, shadow = 0x28282e, gold = 0xeaba48;
const brick = { style: front.brick, bay: 12.5, floor: 16 };
const plain = { windows: false };

// The two forecourts face opposite directions. +1 is the library lawn, -1 Beacon Street.
function classical(h, side) {
  function facade(points, v, color) {
    const p = points.map(([u, z]) => [u, v, z]);
    h.surface(side > 0 ? p.reverse() : p, color);
  }
  function panel(u, v, width, lo, hi, paint) {
    const a = side*width/2;
    h.strip([u+a,v], [u-a,v], lo, hi, paint);
  }
  function arch(u, v, radius, foot, spring, color) {
    panel(u, v, 2*radius, foot, spring, color);
    const p = (i) => [u + radius*Math.cos(i*Math.PI/6), spring + radius*Math.sin(i*Math.PI/6)];
    for (let i = 0; i < 6; i += 2) facade([[u,spring], p(i), p(i+1), p(i+2)], v, color);
  }
  function columns(centers, v, radius, lo, hi) {
    for (const u of centers) {
      h.k.turned(...h.xy(u,v), [[radius,lo],[.85*radius,hi]], white, h.detailed ? 8 : 5);
      const w = 2.7*radius;
      h.trim(u, v, w, w, hi-1.5, hi, stone);
      h.trim(u, v, w, w, lo, lo+1.6, stone);
    }
  }
  function pediment(width, v, back, lo, ridge, color) {
    const edge = width/2, lip = v + side*.35;
    facade([[-edge,lo],[edge,lo],[0,ridge]], v, stone);
    facade([[-edge+6,lo+1.4],[edge-6,lo+1.4],[0,ridge-2]], lip, color);
    for (const s of [-1,1]) {
      const points = [[s*edge,v,lo],[0,v,ridge],[0,back,ridge],[s*edge,back,lo]];
      h.surface(s*side === 1 ? points : points.reverse(), slate);
      h.k.bar(h.at(s*edge,lip,lo+.3), h.at(0,lip,ridge+.3), 1.2, white);
    }
  }
  function sash(u, v, width, lo, hi, frame = stone) {
    panel(u, v, width, lo, hi, frame);
    panel(u, v+side*.16, width-.85, lo+.5, hi-.5, glass);
    const outside = v+side*.29;
    panel(u, outside, .21, lo+.5, hi-.5, frame);
    for (const f of [.33,.66]) {
      const z = lo+f*(hi-lo);
      panel(u, outside, width-.85, z, z+.21, frame);
    }
  }
  function steps(v, width, lo, hi, count) {
    const depth = 1.14, edge = v+count*side*depth, rise = (hi-lo)/count;
    // Only the tread and the riser show. Continuous side walls close the
    // stringers to the terrain without any buried faces between steps.
    const half = width/2;
    for (let i=0; i<count; i++) {
      const a = edge-i*side*depth, b = a-side*depth;
      const z = lo+(i+1)*rise;
      panel(0, a, width, i ? z-rise : lo-1, z, 0x87878a);
      const x = side*half;
      h.surface([[x,a,z],[-x,a,z],[-x,b,z],[x,b,z]],0xc8c4bd);
    }
    for (const dir of [-1,1]) {
      const x = dir*half;
      const wall = [[x,edge,lo-1],[x,v,lo-1],[x,v,hi],[x,edge,lo+rise]];
      h.surface(dir*side < 0 ? wall : wall.reverse(), 0x87878a);
    }
    for (const x of [-width/2,0,width/2]) {
      const at = i => h.at(x,edge-i*depth*side,lo+rise*(i+1));
      const rail = i => h.at(x,edge-i*depth*side,lo+rise*(i+1)+3.2);
      h.k.bar(rail(0),rail(count-1),.34,shadow);
      for (let i=0; i<count; i+=4) h.k.bar(at(i),rail(i),.32,shadow);
      h.k.bar(at(count-1),rail(count-1),.32,shadow);
    }
  }
  return { panel, arch, columns, pediment, sash, steps };
}

// Baker Library | Bloomberg Center. The ridge, tower and north entrance share an axis.
// The wide, shallow raised area behind the ridge is part of the 2005 addition.
export function baker(context) {
  const h = site(context, -2886.9, -4188.8, -.2564);
  const { slab, trim, k, xy, tops } = h;
  const north = classical(h, 1), south = classical(h, -1);
  const red = 0xa05441;
  slab(0, -39.5, 244, 131, 6, 19, 0xbba99a, plain);
  slab(0, -39.5, 244, 131, 19, 63.6, red, { ...brick, floor: 20, bay: 13 });
  trim(0, -39.5, 248, 134, 62, 65.2, stone);
  h.hip(0, -39.5, 248, 132, 65.2, 79.6, 26, slate);
  slab(0, 32, 73, 12, 10, 19.2, ash, plain);
  north.steps(38, 46, 13.8, 19.2, 9);
  north.columns([-33,-19.8,-6.6,6.6,19.8,33], 35.5, 1.65, 19.2, 60);
  trim(0, 32, 75, 14, 60, 65.2, white);
  north.pediment(76, 39, 0, 65.2, 79.6, 0x87929e);
  // South pavilion steps forward, with three round attic lights above the entrance.
  slab(0, -106, 76, 4, 9, 62, red, brick);
  slab(0, -111.5, 45, 7, 10, 62, red, plain);
  trim(0, -106, 78, 6, 62, 65.2, stone);
  trim(0, -112, 47, 9, 61, 66, white, slate);
  south.steps(-115, 18, 14, 18, 7);
  {
    north.panel(0, 26.2, 74, 19.2, 60, 0x7f483a);
    trim(0, 33, 77, 15, 59.4, 60.5, stone);
    trim(0, -39.5, 246, 133, 18.4, 19.4, stone);
    // The windows facing the lawn have broad white surrounds. The
    // five bays in the shadow of the portico have carved panels.
    for (const u of [-26.4,-13.2,0,13.2,26.4]) {
      north.sash(u, 26.42, 7.8, 19.2, 35);
      north.sash(u, 26.42, 7.8, 42, 56);
      if (u) {
        north.panel(u, 26.42, 7.8, 36, 40.7, stone);
        north.panel(u, 26.6, 6.6, 36.55, 40.1, 0xc4b9a5);
        north.panel(u, 26.8, 5.8, 37.15, 39.5, stone);
      }
    }
    north.arch(0, 26.8, 5.2, 34, 35, stone);
    north.arch(0, 27, 4, 34, 35, 0xd1c6b2);
    north.panel(0, 27.2, 8, 19.2, 34, 0x1e302d);
    for (const u of [-2,2]) for (const z of [21,25,29]) {
      north.panel(u, 27.4, 2.8, z, z+2.8, 0x6b7877);
    }
    for (const dir of [-1,1]) {
      north.panel(dir*80, 26.3, 83.5, 19.6, 61.9, red);
      south.panel(dir*80, -105.3, 83.5, 19.6, 61.9, red);
    }
    for (const dir of [-1,1]) for (let j=0; j<6; j++) {
      const u = dir*(45.5+13*j);
      for (const wall of [north, south]) {
        const v = wall === north ? 26.3 : -105.3;
        const offset = wall === north ? .2 : -.2;
        wall.sash(u, v+offset, 6.8, 22, 36.5);
        wall.sash(u, v+offset, 6.8, 44, 56.5);
      }
    }
    // A continuous frieze and a short parapet above the rear entrance.
    trim(0,-110,47,12,65.3,69,stone,white);
    for (let i=-10; i<=10; i++) south.panel(2*i,-116.3,1.2,65.6,68.2,glass);
    for (const sign of [-1,1]) {
      south.panel(30.25*sign,-108.3,15.4,18,62,red);
      south.sash(30.25*sign,-108.55,6.8,22,36.5);
      south.sash(30.25*sign,-108.55,6.8,44,56.5);
    }
    for (const u of [-21,-7,7,21]) south.panel(u, -115.2, 3, 17, 62, stone);
    for (const u of [-14,0,14]) {
      south.sash(u, -115.3, 8.5, 18, 35);
      south.sash(u, -115.3, 7, 41, 51);
      if (u) south.panel(u,-115.3,8.2,36,39.4,stone);
      else {
        south.arch(0,-115.7,5.4,34,35,stone);
        south.panel(0,-115.9,6.9,18,31,0x21332c);
        south.panel(0,-116.2,6,27,30,glass);
      }
      for (const [radius, v, paint] of [[3,-115.3,white],[2.3,-115.5,glass]]) {
        for (let i = 0; i < 8; i += 2) h.surface([[u,v,56], ...[i,i+1,i+2].map(j =>
          [u+radius*Math.cos(j*Math.PI/4),v,56+radius*Math.sin(j*Math.PI/4)])], paint);
      }
    }
  }
  const center = xy(0,0);
  const tier = (profile, color) => k.turned(...center, profile, color, 8);
  tier([[13.4,78],[13.4,91.9],[9.5,91.9]], white);
  tier([[9.5,91.9],[9.5,113]], 0x73787d);
  {
    tier([[13.8,88.4],[13.8,90.1],[14.4,90.1],[14.4,92.4],[9,92.4]], stone);
    tier([[9.7,92.4],[9.7,94.6]], white);
    tier([[9.7,110.1],[9.7,113]], white);
    for (let z=96; z<110; z+=2) tier([[9.58,z],[9.58,z+.52]], 0xa9a9a4);
    tier([[6.4,126.7],[6.4,128],[5,128.5]], stone);
  }
  tier([[10,113],[10,115],[6,116.5]], white);
  tier([[6,116.5],[6,127.9]], glass);
  {
    for (let j = 0; j < 8; j++) {
      const a = Math.PI*j/4;
      for (const [r,lo,hi,w] of [[9.5,92,113,2.2],[6,116.5,128,1.35]]) {
        const p = z => h.at(r*Math.cos(a),r*Math.sin(a),z);
        k.bar(p(lo),p(hi),w,white);
      }
    }
  }
  tier([[6.7,127.9],[4,133],[0,134.5]], 0xc7ac73);
  tops.push([k.round(...center,13.4,8),134.5]);
}

// State House. The two setback wings, their south returns, and the northern
// extension surround the much smaller red Bulfinch front.
export function stateHouse(context) {
  const h = site(context, 13093.6, -7155.6, .2089);
  const { k, xy, slab, trim, hip, detailed, tops } = h;
  const { columns, panel, arch, pediment, steps, sash } = classical(h, -1);
  const marble = 0xe4dfd2, red = 0xab5036, roof = 0x888787;
  const wings = { bay: 12, floor: 16, style: front.stone };
  slab(0, 245, 170, 340, 69, 165, 0xc2b7a4, wings);
  slab(0, 423, 98, 17, 68, 165, marble, wings);
  slab(89, 197, 10, 98, 71, 165, marble, wings);
  const bow = xy(-80,198);
  context.block(k.round(...bow,42,14), 72, 179, marble, wings);
  k.turned(...bow, [[43,179],[32,185],[0,188.4]], roof, 14);
  hip(0, 245, 172, 340, 165, 178, 24, roof);
  hip(0, 116, 76, 118, 177, 188, 34, slate);
  hip(0, 282, 74, 146, 177, 190, 36, slate);
  for (const s of [-1,1]) {
    slab(s*133.5, 50.5, 97, 47, 71, 165, marble, wings);
    slab(s*200, 13, 36, 150, 71, 165, marble, wings);
    trim(s*133.5, 50.5, 98, 49, 162, 166, white);
    trim(s*200, 13, 39, 152, 162, 166, white);
    hip(s*133.5, 50.5, 96, 45, 166, 176, 22, roof);
    hip(s*200, 13, 35, 148, 166, 175, 17.5, roof);
    {
      trim(s*200, 13, 37, 151, 136, 137.6, stone);
      for (const u of [-16,-5,5,16]) panel(s*200+u, -62.5, 2.2, 137.6, 162, white);
      trim(s*22, 251, 12, 20, 180, 193.6, 0xa49f92);
    }
  }

  slab(0, 23, 170, 106, 70, 103, 0xada9a1, { ...wings, floor: 23 });
  slab(0, 23, 170, 106, 103, 160, red, { ...brick, floor: 27 });
  trim(0, 23, 171, 107, 125.8, 127.2, stone);
  trim(0, 23, 174, 110, 159, 164.9, stone);
  hip(0, 23, 171, 107, 164.9, 178, 21, roof);
  slab(0, -37, 92, 14, 78, 103, ash, plain);
  slab(0, -37, 92, 14, 103, 128, red, plain);
  trim(0, -37, 94, 15, 127, 129.5, stone);
  columns([-43,-40,-29,-26,-16,-5.3,5.3,16,26,29,40,43], -41, 1.4, 129.5, 157);
  trim(0, -36, 96, 18, 157, 163.8, stone);
  trim(0, -36, 98, 19, 163.8, 165, white);
  slab(0, 0, 56, 65, 165, 182.7, red, { ...brick, bay: 11.2 });
  pediment(59, -33, 0, 182.7, 191.2, red);
  slab(0, -47, 93, 6, 81, 103, 0x8e8984, plain);
  trim(0,-47,94,7,101.6,103.1,stone);
  steps(-50, 36, 84.8, 103, 29);
  {
    panel(0,-32.8,56,165,182.7,red);
    for (const u of [-21,-10.5,0,10.5,21]) {
      panel(u,-33.1,9.4,167,180,stone);
      if (Math.abs(u)===21) arch(u,-33.35,3.4,168,174,glass);
      else sash(u,-33.35,7.5,168.5,178,0xcdc4ab);
    }
    trim(0,-35,60,4,164.8,168.4,stone);
    for (let i=-12; i<=12; i++) panel(i*2.25,-37.2,1.2,165.4,167.9,shadow);
    for (const sign of [-1,1]) {
      for (const x of [23,33,43]) {
        panel(x*sign, -50.2, 6, 89, 98, 0x656364);
        panel(x*sign, -50.5, 4.8, 89, 97, glass);
      }
      trim(30*sign,-50,21,1.8,103.1,106.6,0x545457);
      for (const x of [19,30,41]) trim(x*sign,-50,2,2,103,107,stone);
    }
    // Seven arcade openings. The two end pairs of columns stand closer together.
    panel(0, -30.3, 92, 128, 158, 0x834332);
    for (const u of [-35.6,-21.4,-10.7,0,10.7,21.4,35.6]) {
      arch(u, -44.2, 3.9, 103, 118, 0x612f28);
      arch(u, -44.4, 3.25, 103, 117.5, shadow);
      arch(u, -44.6, 2.6, 103.2, 115.7, 0x38404a);
      panel(u, -44.8, 5.2, 113, 113.4, shadow);
      panel(u, -44.8, .36, 103.2, 115.7, shadow);
      panel(u, -44.6, 1.45, 121, 123.3, stone);
      sash(u, -30.6, 6.5, 130, 147);
      panel(u, -30.9, 6.9, 147.4, 148, stone);
      panel(u, -30.7, 4.5, 150.3, 153.4, 0x693827);
    }
    for (const s of [-1,1]) {
      panel(65*s, -30.2, 39, 127.3, 159, red);
      for (const u of [52.5,65,77.5]) {
        arch(s*u, -30.5, 4, 129, 147, stone);
        arch(s*u, -30.8, 3.2, 130, 147, glass);
        panel(s*u,-31,.25,130,149.8,stone);
        for (const z of [135,140,145]) panel(s*u,-31,6.6,z,z+.26,stone);
        sash(s*u, -30.5, 6.9, 106, 120);
      }
    }
    trim(0,-36,99,20,161,162.3,0xafa28f);
    for (let i=-16; i<=16; i++) panel(i*2.8,-45.6,1.1,159,160,0x9b8f7b);
  }

  const center = xy(0,0);
  const drum = (profile, paint, n = detailed ? 24 : 16) => k.turned(...center, profile, paint, n);
  drum([[26,182],[26,189.2],[27,191]], white);
  const dome = [[26.5,191],[26.2,199],[24.3,203],[21.3,208],[16,213],[9,216],[8,218]];
  drum(dome, gold);
  if (detailed) {
    for (let j = 0; j < 12; j++) {
      const a = Math.PI*j/6;
      const seam = (i, d) => {
        const [r,z] = dome[i];
        return h.at((r+.2)*Math.cos(a+d), (r+.2)*Math.sin(a+d), z);
      };
      for (let i = 0; i < dome.length-1; i++)
        k.face([seam(i,-.009),seam(i,.009),seam(i+1,.009),seam(i+1,-.009)], 0xffdb83);
    }
  }
  drum([[9,217],[9,219],[7,219]], stone, 12);
  drum([[6.7,219],[6.7,229]], shadow, 12);
  for (let j = 0; j < 8; j++) {
    const p = z => h.at(7.3*Math.cos(j*Math.PI/4), 7.3*Math.sin(j*Math.PI/4), z);
    k.bar(p(219), p(229), 1.4, white);
  }
  drum([[9,229],[9,231],[5,233]], white, 12);
  drum([[5.8,233],[2,236],[1.8,240],[0,241.74]], gold, 12);
  tops.push([k.round(...center,26.5,16),241.74]);
}
