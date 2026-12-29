// Extra detail for the existing drawings in boston-landmarks and neighbors.
// All locations, envelopes and axes come from those drawings. The details
// below are visual approximations at river distance, not survey features.

// The two sign faces are nearly edge-on from parts of the river. Close the
// cabinet and catch the light along both rims and the supports below it.
export function kenmoreFrame(k, x, y, nx, ny, base, roof) {
  const p = (a, d, h) => [x - ny*a + nx*d, h, -y - nx*a - ny*d];
  const steel = 0x656971;
  for (const side of [-1,1]) {
    const a = 30 * side;
    const wall = [p(a,-2,base+2), p(a,2,base+2), p(a,2,base+62), p(a,-2,base+62)];
    k.face(side===1 ? wall.reverse() : wall, steel);
    for (const edge of [-2,2]) {
      k.bar(p(a,edge,base+2),p(a,edge,base+62),1.1,0x9ba1a4);
      k.bar(p(-30,edge,base+32+a),p(30,edge,base+32+a),1.1,steel);
    }
    const rail = side===1 ? roof : base+1;
    k.bar(p(-29,0,rail),p(29,0,rail),1.8,steel);
  }
  k.face([p(-30,-2,base+62),p(-30,2,base+62),p(30,2,base+62),p(30,-2,base+62)],0xb4b7b9);
  k.face([p(-30,-2,base+2),p(30,-2,base+2),p(30,2,base+2),p(-30,2,base+2)],0x525960);
  for (let a=-28.5; a<28; a+=9.5)
    k.bar(p(a+9.5,0,roof),p(a,0,base),.8,steel);
}

// Retain the authored horseshoe. At this range each pair of contrasting
// planes represents several rows of seats. Shade the vaulted openings
// directly on the outer wall to avoid a second mesh of interior structure.
export function stadiumBay(k, put, p, q, first, last) {
  const at = (t,r,h) => {
    const a=put(p,r,h), b=put(q,r,h);
    return a.map((v,i)=>v+(b[i]-v)*t);
  };
  const ribbon = (r,h,s,j,color,t=1) =>
    k.face([put(p,r,h),put(p,s,j),at(t,s,j),at(t,r,h)],color);
  ribbon(0,-1,0,6,0x8e887c);
  for (let i=0;i<12;i++) {
    const r=i*7, h=6+i*3.5;
    ribbon(r,h,r+7,h,i%2 ? 0xbab1a1 : 0xcac3b3,.90);
    ribbon(r+7,h,r+7,h+3.5,0x807a70,.90);
    // Side returns below the sloping aisle at the edge of each bay.
    k.face([at(.9,r,h),at(.9,r+7,h),at(.9,r+7,h+3.5)],0x938b7b);
    k.face([put(p,r,h),put(p,r+7,h+3.5),put(p,r+7,h)],0x938b7b);
  }
  k.face([at(.9,0,6),at(.9,84,48),put(q,84,48),put(q,0,6)],0xaaa395);
  // The parapet and outside faces wind in the opposite direction.
  ribbon(84,48,70,48,0x918b7e);
  ribbon(70,48,70,54,0xaaa292);
  ribbon(70,54,86,54,0xd3ccbd);
  ribbon(86,54,86,50,0xb4aa96);
  ribbon(86,50,84,50,0x726a60);
  // Cut openings into the masonry color instead of laying a second
  // near-coplanar surface over it. Depth precision is low across the river.
  const stone=0xbab19e;
  const panel=(a,b,h,j,color) =>
    k.face([at(a,84,h),at(b,84,h),at(b,84,j),at(a,84,j)],color);
  for (const mid of [.25,.75]) {
    const side = mid-.165, end = mid+.165;
    panel(mid-.25,side,-1,50,stone);
    panel(end,mid+.25,-1,50,stone);
    const recess = (a,b,h,j) => {
      k.face([at(a,84,-1),at(b,84,-1),at(b,84,j),at(a,84,h)],0x484641);
      k.face([at(a,84,h),at(b,84,j),at(b,84,37),at(a,84,37)],stone);
    };
    recess(side,mid-.112,23,30);
    recess(mid-.112,mid+.112,30,30);
    recess(mid+.112,end,30,23);
    panel(side,end,37,47,0x666157);
    panel(side,end,47,50,stone);
  }
  k.bar(put(p,84,34),put(q,84,34),2.2,0xd0c7b7);
  k.bar(put(p,84,0),put(p,84,50),3,0xcac1ae);
  // Close the cut ends facing Cambridge. The old shell left a gap here.
  if (first || last) {
    const end = first ? p : q;
    const cap = [put(end,0,-1),put(end,84,-1),put(end,84,48),put(end,0,6)];
    k.face(first ? cap : cap.reverse(),0xb0a693);
    const rim = [put(end,70,48),put(end,86,48),put(end,86,54),put(end,70,54)];
    k.face(first ? rim : rim.reverse(),0xc5bdaa);
  }
}

export function stadiumField(k, f) {
  const panel = (a,b,c,d,color) => k.face([f(a,c),f(b,c),f(b,d),f(a,d)],color);
  const line = 0xefece1;
  for (let a=-180;a<180;a+=15) {
    const width = a%30 ? .35 : .55, nextWidth = a%30 ? .55 : .35;
    panel(a-width,a+width,-80,80,line);
    panel(a+width,a+15-nextWidth,-80,80,Math.floor(a/30)%2 ? 0x52794a : 0x4b7345);
  }
  panel(179.45,180.55,-80,80,line);
  panel(-180.55,180.55,-81.6,-80,line);
  panel(-180.55,180.55,80,81.6,line);
  for (const side of [-1,1]) {
    const goal=(d,h)=>{ const v=f(side*180,d); v[1]+=h; return v; };
    k.bar(goal(0,0),goal(0,10),.8,0xeec752);
    k.bar(goal(-9.25,10),goal(9.25,10),.75,0xeec752);
    for (const d of [-9.25,9.25]) k.bar(goal(d,10),goal(d,30),.65,0xeec752);
  }
}

// A single flat-shaded batch replaces the two solid primitives. Preserve
// the original 221 ft silhouette, square taper, and height of the cap.
export function bunkerHill(k, x, y, base, top, wide, slim) {
  const shoulder=top-slim;
  const radius = h => (wide + (slim-wide)*(h-base)/(shoulder-base))/2;
  const stones = [0xbeb7a9,0xc3beb3,0xbcb6ac,0xc7c1b7,0xbfbcb3];
  for (let i=0;i<4;i++) {
    const nx=Math.cos(i*Math.PI/2), ny=Math.sin(i*Math.PI/2);
    const point=(u,h) => {
      const r=radius(h);
      return [x+nx*r-ny*u*r,h,-y-ny*r-nx*u*r];
    };
    const face=(u,v,h,j,color) =>
      k.face([point(u,h),point(v,h),point(v,j),point(u,j)],color);
    for (let row=0;row<40;row++) {
      const h=base+(shoulder-base)*row/40, j=base+(shoulder-base)*(row+1)/40;
      const stone=stones[(row*3+i+Math.floor(row/3))%stones.length];
      if (row===38) {
        face(-1,-.26,h,j,stone);
        face(-.26,.26,h,j,0x373732);
        face(.26,1,h,j,stone);
      } else face(-1,1,h,j,row ? stone : 0x948d80);
    }
    k.face([point(-1,shoulder),point(1,shoulder),[x,top,-y]],0xada99d);
  }
}
