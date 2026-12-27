// Each row has a matching City solid, a supported steep roof, multiple
// distinct caps in the laser returns and an aerial review. The laser does
// not resolve the sash. The casing and lights remain illustrative.
import records from "./mansards.json" with { type:"json" };
import { windowGroup } from "./joinery.mjs";

// Walk normally treats near-vertical slopes as walls. On a known mansard
// or gambrel, keep the tile's high, sharply inclined lower roof in the
// roof material. Never reclassify a plumb wall or change its registration.
export function steepFace([a,b,c]) {
  const lo=Math.min(a[2],b[2],c[2]), h=Math.max(a[2],b[2],c[2])-lo;
  if (lo<7 || h<1.13 || h>15.2) return false;
  const x=b[0]-a[0], y=b[1]-a[1], z=b[2]-a[2];
  const X=c[0]-a[0], Y=c[1]-a[1], Z=c[2]-a[2];
  const den=Math.abs(x*Y-y*X);
  if (den<.001) return false;
  const k=Math.hypot(y*Z-z*Y,z*X-x*Z)/den;
  return k>4.19 && k<7;
}

export function steepRoof(b) {
  return b[8]?.[0]==="mansard" || b[8]?.[0]==="gambrel" || records[b[4]]?.[0]===b[0] ?
    steepFace : undefined;
}

export function mansardLights(b, style, batch, fine, frames) {
  const row=b[4], parts=records[row];
  if (!parts || parts[0]!==b[0] || parts[1]!==b[6]?.[3]) return 0;
  for (const [e,n,az,level,pitch,span,sill,ridge,offset,fall] of parts[2]) {
    const X=e/100, Y=n/100, u=Math.sin(az/10000), v=Math.cos(az/10000);
    const p={...style,row,fine,sash:style.sash??style.trim,...batch.at(row,{X,Y,u,v})};
    const {box,trim,wall}=p, low=(level+sill)/100, top=(level+ridge)/100;
    const face=offset/100, half=span/200, shoulder=top-fall/100;
    const back=-ridge*10/pitch-.17, depth=face-back, mid=(face+back)/2;
    // The cheek extends just through the upper roof plane. Its base
    // closes the overhang even on dormers projecting past the eave.
    box(0,low,mid,2*half,shoulder-low-.14,depth,wall);
    box(0,low-.042,mid+.048,2*half+.13,.18,depth+.134,trim);
    for (const s of [-1,1]) {
      box(s*(half-.093),low+.1,face,.186,shoulder-low-.286,.195,trim);
      if (fine) box(s*(half-.056),low+.15,face+.071,.125,shoulder-low-.36,.109,trim);
    }
    // Use the two measured pitches for a gable, or one shallow slab.
    // Sheared panels overlap the solid below. Keep the apex closed.
    for (const s of fall ? [-1,1] : [0]) {
      const slope=fall ? -s*fall/(100*half) : 0;
      const x=s*half/2, w=s ? half : 2*half, z=(top+shoulder)/2;
      const roof=style.kind==="brick" ? 0x4b4847 : 0x42474c;
      if (s) box(x,z-.23-fall/100,mid,w,.15+fall/100,depth,wall,slope);
      const reach=s ? .142 : .284, a=x+s*.068, h=z+.068*s*slope;
      box(a,h-.236,mid+.127,w+reach,.201,depth+.306,trim,slope);
      box(a,h-.061,mid+.147,w+reach+.014,.108,depth+.39,roof,slope);
      if (fine) box(a,h-.217,face+.278,w+reach,.105,.068,trim,slope);
    }
    const w=Math.min(3.73,half*2-.78), h=Math.min(5.42,shoulder-low-1.01);
    const y=shoulder-h-.504;
    if (!windowGroup(p,0,y,w,1,{h,sill:0,z:face})) continue;
    frames.push({x:X+u*face,y:Y+v*face,u,v,w,low:y,high:y+h});
  }
  return frames.length;
}
