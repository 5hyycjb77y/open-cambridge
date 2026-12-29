import * as T from "three";
const textures = new Map();
let invalidate = () => {};
export function onPhotoLoad(callback) { invalidate = callback; }
export function photoTexture(file) {
  if (textures.has(file)) return textures.get(file);
  const map = new T.TextureLoader().load("walk/summer-photos/"+file, () => invalidate());
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  textures.set(file,map);
  return map;
}

import sites from "./summer-sites.json" with { type:"json" };
export function sitePhotos(b) {
  const site=sites[b[4]];
  return site?.id===b[0] ? site : null;
}

// The existing facade UVs carry finish and seed. Preserve the seed, and
// encode a material photograph above the four bits used by the finish.
export function photoFinish(b,index) {
  const site=sitePhotos(b);
  return site?.slot ? index+16*site.slot : index;
}

const periods=Array(16).fill(1);
for (const site of Object.values(sites)) if(site.slot)periods[site.slot]=site.period;

export function districtPhotos(shader) {
  const atlas=photoTexture("walls.webp");
  shader.uniforms.siteWall={value:atlas};
  shader.uniforms.periods={value:periods};
  shader.fragmentShader="uniform sampler2D siteWall;\nuniform float periods[16];\n"+shader.fragmentShader
    .replace("float kind = vUv.x;", "float slot=floor((vUv.x+.5)/16.); float kind=vUv.x-slot*16.;")
    .replace("diffuseColor.rgb=color;",`
      if(slot>.5 && px<.24){
        float tile=slot-1.;
        vec2 page=vec2(mod(tile,4.),3.-floor(tile*.25));
        vec2 point=ft/periods[int(slot+.5)];
        vec2 sampleUV=(page+.005+.99*fract(point))*.25;
        vec4 sampleWall=textureLod(siteWall,sampleUV,clamp(log2(px*192./periods[int(slot+.5)]),0.,3.));
        // Alpha is zero while the local atlas is still decoding.
        float mask=sampleWall.a*(1.-smoothstep(.05,.24,px));
        vec3 relief=clamp(sampleWall.rgb/.397,vec3(.27),vec3(1.7));
        color=mix(color,mix(color,diffuseColor.rgb,.46)*relief,mask);
      }
      diffuseColor.rgb=color;`);
}

export function appendPhotos(panel,b) {
  const site=sitePhotos(b);
  if (!site)return;
  const list=document.createElement("details");
  const title=document.createElement("summary");
  title.textContent="Site photos ("+site.images.length+") · mterwiesch · CC BY 4.0";
  list.append(title);
  list.addEventListener("toggle",()=>{
    if (!list.open || list.childElementCount>1)return;
    for(const name of site.images){
      const link=document.createElement("a");
      link.href="evidence/photos/"+name+".jpg";
      link.target="_blank";
      link.rel="noopener";
      const img=document.createElement("img");
      img.alt=name.replaceAll("-"," ");
      img.loading="lazy";
      img.style.cssText="display:block;width:100%;height:auto;max-height:220px;object-fit:contain";
      img.src=link.href;
      link.append(img);
      list.append(link);
    }
    const license=document.createElement("a");
    license.href="https://creativecommons.org/licenses/by/4.0/";
    license.textContent="Photo license ↗";
    license.target="_blank"; license.rel="noopener";
    list.append(license);
  });
  panel.append(list);
}
