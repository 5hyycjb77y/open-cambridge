import colors from "./colors.json" with { type:"json" };
import * as T from "three";
import { shadeArchitecture } from "../architecture.js";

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

// Red tiled hips surround a white deck at 19–21 Agassiz. Use Walk's
// ten-by-eight-foot sloped UVs. The rounded channels, overlap and tile
// sizes are illustrative. Hue comes from the aerial reading separately.
let clay;
function clayTiles() {
  if (clay) return clay;
  const w=384, h=240, pixels=new Uint8Array(w*h*4);
  let seed=11232;
  const noise=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)-.5;
  for (let i=0;i<h;i+=40) for (let j=0;j<w;j+=32) {
    const value=222+noise()*19, warm=noise()*14;
    for (let x=0;x<32;x++) {
      // Round roll, narrow side shadow and a shallow concave pan.
      const roll=Math.max(0,1-((x-8)/8)**2);
      const shade=roll ? Math.sqrt(roll)*27-x*1.58 :
        x===0 || x===16 ? -54 : (x-21)*1.65;
      for (let y=0;y<40;y++) {
        const edge=y<2 ? 12 : y>37 ? -61 : y>32 ? -5*(y-32) : 0;
        const v=value+shade+edge+noise()*10;
        const k=4*((i+y)*w+j+x);
        pixels[k]=Math.min(255,v+warm);
        pixels[k+1]=Math.min(255,v);
        pixels[k+2]=Math.min(255,v-warm);
        pixels[k+3]=255;
      }
    }
  }
  const map=new T.DataTexture(pixels,w,h);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;
  map.anisotropy=4;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  clay=shadeArchitecture(new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true}));
  clay.name="Clay roof tiles";
  clay.userData.shared=true;
  return clay;
}

export function roofFinishes(b, base, upper) {
  const rec = colors[b[4]];
  if (!base || !rec || rec[0] !== b[0]) return;
  return {
    pitched: channel(rec[1],base,false),
    flat: channel(rec[2],base,true),
    cover: b[4]===11232 && upper?.lower && rec[1] && rec[2] ? clayTiles() : undefined,
    slope:rec[3] && bySlope(rec[3],base),
  };
}
