import { Color } from "three";
import { bySlope, channel } from "../homes/finishes.mjs";

// An existing pyramid at 1 Sargent is already made of four pitched
// triangles. Tint only those faces and keep the low roof around it.
export function roofColor({sample},tint) {
  if (!sample) return;
  const [rgb,flat,material]=sample;
  const colors={ [flat ? "flat" : "pitched"]:channel(rgb,tint,flat) };
  if (sample[4]) colors.slope=bySlope(sample[4],tint);
  else if (material==="folded") {
    // One continuous cover, even where the crown of the barrel passes
    // through the slope threshold for a low roof.
    const surface={smooth:true,tint:colors.flat};
    colors.slope=()=>surface;
  } else if (material==="sheet" || material==="pyramid" || material==="rim") {
    const cover=material==="pyramid" ? "8f9391" : material==="rim" ? "797a73" : null;
    const surface={smooth:true,tint:cover ? channel(cover,tint,false) : colors.pitched};
    colors.slope=()=>surface;
  }
  return colors;
}

// Each rectangle has to pass the full plane check in make_drawings.py.
// Draw on that face in local survey feet. Keep the walking and picking
// surfaces of the building and avoid introducing another lamp or room.
export function coverDetails(row,sample,batch,fine) {
  if (!sample?.[3]) return;
  const folded=new Color("#"+sample[0]).multiplyScalar(.56).getHex();
  for (const [kind,e,n,az,width,depth,gx,gz,level,count,amount,rgb] of sample[3]) {
    const u=Math.sin(az/1000), v=-Math.cos(az/1000);
    const {box,shaft}=batch.at(row,{X:e/10,Y:n/10,u,v});
    const w=width/10, d=depth/10, z=level/100, a=gx/10000, c=gz/10000;
    const h=amount/100;
    if (kind==="ribs" || kind==="seams") {
      if (!fine) continue;
      for (let i=0;i<count;i++) {
        const x=(i-(count-1)/2)*h;
        if (kind==="seams") {
          // The muted lines at 114 Reed have no bright raised cap.
          // One low fold keeps them readable across both pitches.
          box(x,z+a*x-.052,0,.166,.105,d,folded,a,c,true);
        } else {
          box(x,z+a*x-.072,0,.097,.18,d,folded,a,c);
          box(x,z+a*x+.105,0,.059,.025,d,0xabafa9,a,c,true);
        }
      }
    } else if (kind==="band") {
      // Read the two sides of a ridge independently. A single flat
      // strip through their intersection would sink into the roof.
      box(0,z-.04,0,w,h+.04,d,parseInt(rgb,16),a,c,true);
    } else if (kind==="hood" || kind==="boxcap") {
      // At Verdun and Norris each slope carries its own flashing.
      // Center one upright on the join. The silhouettes are estimates.
      box(0,z-.06,0,w,.15,d,parseInt(rgb,16),a,c,true);
      if (c<0) {
        const middle=-d/2, peak=z+c*middle;
        if (kind==="hood") {
          shaft(0,peak-.42,middle,w*.6,h+.25,0x4c5155);
          if (fine) shaft(0,peak+h-.39,middle,w*.69,.1,0x292e34);
          shaft(0,peak+h-.18,middle,w*.84,.18,0xb5b7ae);
        } else {
          box(0,peak-.53,middle,w*.72,h+.06,w*.72,0x7d807f);
          if (fine) box(0,peak+h-.67,middle,w*.8,.13,w*.8,0x515453);
          for (const side of [-1,1]) {
            const pitch=-side*.34;
            box(0,peak+h-.53-.085*w,middle+side*w/4,w,.53,w/2,0xd7d7ce,0,pitch,true);
          }
        }
      }
    } else if (kind==="spot") {
      // A round mark on a level roof. No inferred opening or light.
      shaft(0,z-.045,0,w,h+.045,0x343432);
    } else if (kind==="coping") {
      box(0,z-.086,0,w,h+.086,d,0xb9b3a4,a,c);
    } else if (kind==="stack") {
      // One measured protrusion just below a hip ridge. The cap is
      // level even though the flashing follows the fall of that face.
      const foot=z-(Math.abs(a)*w+Math.abs(c)*d)/2-.1;
      box(0,z-.106,0,w,.254,d,0x514b48,a,c);
      box(0,foot,0,w-.19,z+h-foot-.15,d-.19,0x795246);
      box(0,z+h-.163,0,w,.165,d,0x9b8f80);
      if (fine) box(0,z+h,0,w-.25,.044,d-.23,0x473f39);
    } else if (kind==="light") {
      box(0,z-.11,0,w-.1,h+.073,d-.1,0x524e49,a,c);
      box(0,z+h-.047,0,w,.093,d,0x999892,a,c);
      box(0,z+h+.043,0,w-.26,.051,d-.26,0x384348,a,c,true);
      if (fine) box(0,z+h+.093,0,w-.4,.034,d-.4,0x546269,a,c,true);
    }
  }
}
