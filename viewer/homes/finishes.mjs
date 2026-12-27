import colors from "./colors.json" with { type:"json" };

// The aerials record illumination as well as reflectance. Use the paired
// sample to tint Walk's own lit texture. Compress the extremes and preserve
// a little of the existing cover tint. No image is shipped or requested.
export function channel(rgb, base, flat) {
  if (!rgb) return;
  const sample = parseInt(rgb,16);
  return base.map((v,i) => {
    const x = (sample >> (16-i*8)) & 255;
    const gain = .93 * Math.pow(x / (flat ? 148 : 126), 1.74);
    return .12*v + .88*Math.max(.27,Math.min(2.36,gain));
  });
}

// An observed cover can occupy just one pitch. Use the signed gradient
// of that face in local feet. A similar slope across the ridge must not
// inherit the same finish. Both render paths supply float32 vertices.
export function bySlope(slopes, base) {
  const entries=slopes.map(([east,north,rgb,smooth])=>
    ({east,north,smooth,tint:channel(rgb,base,false)}));
  return ([a,b,c])=>{
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
    const u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];
    const det=x*v-y*u;
    if (Math.abs(det)<.01) return;
    const e=(z*v-y*w)/det, n=(x*w-z*u)/det;
    return entries.find(p=>Math.hypot(p.east-e,p.north-n)<.017);
  };
}

export function roofFinishes(b, base) {
  const rec = colors[b[4]];
  if (!base || !rec || rec[0] !== b[0]) return;
  return {
    pitched: channel(rec[1],base,false),
    flat: channel(rec[2],base,true),
    slope:rec[3] && bySlope(rec[3],base),
  };
}
