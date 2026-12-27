import * as T from "three";
import { shadeArchitecture } from "../architecture.js";

// Staggered fish-scale shingles. Draw the curved lower edge and the
// shaded overlap of each course in a repeating eight-foot square. The
// same uncolored tile serves the different paints on a single house.
export function scales() {
  const size=384, step=32, pixels=new Uint8Array(size*size*4);
  for (let y=0; y<size; y++) for (let x=0; x<size; x++) {
    const row=Math.floor(y/step);
    // Which course covers this point? The exposed butt is circular,
    // with the narrow gap between shingles showing the layer below.
    const dx=(x+(row%2)*step/2)%step-step/2+.5;
    const edge=step/2-Math.sqrt(step*step/4-dx*dx);
    const h=y%step+.5-edge;
    const prev=h<0, k=prev ? row+11 : row;
    const u=prev ? (x+((row+1)%2)*step/2)%step-step/2+.5 : dx;
    const col=Math.floor((x+(k%2)*step/2)/step)%12;
    const grain=(Math.sin((col*7+k%12)*4.59)*7 + Math.sin(u*9.57)*3);
    const seam=Math.abs(u)>15.2;
    const light=seam ? .63 : prev ? .68+.01*Math.abs(h) :
      h<1.35 ? 1.1 : h<3.2 ? 1.035 : .99-h*.002;
    const c=Math.min(255,Math.round((227+grain)*light));
    pixels.set([c,c,c,255],(y*size+x)*4);
  }
  return {size,pixels};
}

let material;
export function fishScaleShingles() {
  if (material) return material;
  const {size,pixels}=scales();
  const map=new T.DataTexture(pixels,size,size);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;
  map.anisotropy=4;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  material=shadeArchitecture(new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true}));
  material.name="Painted fish-scale shingles";
  material.userData.shared=true;
  return material;
}
