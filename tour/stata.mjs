// Stata, from the amphitheatre terrace, in the local frame of the 2018 shell.
// All changes here apply to the cinematic copy only. See stata/README.md.
import {glazing} from './stata/rooms.mjs'
import {plant, visitors, lamps, entries} from './stata/plaza.mjs'
import { createStata } from "../viewer/campus/stata.mjs";

// Supplement the sky below roof height with an illustrated reflection of the
// neighboring labs. The same panorama lights glazing and stainless panels.
function surroundings(T, image) {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 1024;
  const g = c.getContext("2d");
  g.drawImage(image, 0, 0, c.width, c.height);
  let seed = 4401;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const floor = g.createLinearGradient(0, 512, 0, 870);
  floor.addColorStop(0, "#21170f");
  floor.addColorStop(.42, "#b18064");
  floor.addColorStop(1, "#594236");
  g.fillStyle = floor;
  g.fillRect(0, 510, 2048, 514);
  for (let x = -25; x < 2050;) {
    const w = 20 + rand() * 96, y = 423 + rand() * 83;
    g.fillStyle = ["#96593a","#6c4233","#303645","#bbb9b4","#925c47","#302d29"][Math.floor(rand()*6)];
    g.fillRect(x,y,w,563-y);
    g.fillRect(x + w * .12, y - 6, w * .54, 7);
    for(let i=x+3; i<x+w-4; i+=6) for(let j=y+4;j<555;j+=9) {
      g.fillStyle = rand() < .21 ? "#ffd991" : "#252f38";
      g.fillRect(i,j,4,6);
    }
    x += w;
  }
  for (let i=0; i<780; i++) {
    g.beginPath();
    g.arc(rand()*2048, 512+rand()*55, 3+rand()*10, 0, Math.PI*2);
    g.fillStyle = ["#454526","#403526","#664523","#2c2715"][i%4];
    g.fill();
  }
  const texture = new T.CanvasTexture(c);
  texture.mapping = T.EquirectangularReflectionMapping;
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

// Real sheet metal has a slight bow across each fastened panel. A few degrees
// of normal variation move the reflected horizon as the camera travels.
function rolledMetal(T) {
  const n = 512, pixels = new Uint8Array(n*n*4);
  for(let y=0; y<n; y++) for(let x=0; x<n; x++) {
    const i = 4*(x+y*n), u=x/128, v=y/256+.5*(Math.floor(u)%2);
    const a = u%1, b = v%1;
    const wave = Math.sin(17*x)*.5 + Math.sin(2.5*x)*.6;
    const seam = q => (q<.018 ? 18 : q>.982 ? -18 : 0);
    pixels[i] = 128 + seam(a) + 3.1*Math.sin(a*6.28) + 1.5*Math.sin(11*v+u) + wave;
    pixels[i+1] = 128 + seam(b) + 2.4*Math.sin(b*6.28) + Math.cos(5*u + v);
    pixels[i+2] = 255;
    pixels[i+3] = 255;
  }
  const map = new T.DataTexture(pixels, n,n);
  map.generateMipmaps=true;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  return map;
}

function finishes(T, model, brick, relief) {
  const roll = rolledMetal(T);
  for (const mesh of model.children) {
    const m=mesh.material;
    const intensity = (x) => { m.color.setScalar(x); };
    switch(m.name) {
      case "Ochre brick":
      case "Terrace pavers": {
        const paving=m.name==="Terrace pavers";
        m.map.dispose();
        m.map=brick;
        m.normalMap=relief;
        m.normalScale.setScalar(.52);
        m.color.setRGB(...(paving ? [1.8,2.04,2.12] : [2.22,2.41,2.39]));
        m.roughness=.74;
        break;
      }
      case "Polished steel":
      case "Brushed steel":
      case "White cladding":
      case "Yellow cladding": {
        const chrome=m.name==="Polished steel", steel=m.name==="Brushed steel";
        m.bumpMap=null;
        m.normalMap=roll;
        m.normalScale.setScalar(chrome ? 1.05 : steel ? .87 : .45);
        if(chrome || steel) {
          m.metalness=chrome ? .96 : .87;
          m.roughness=chrome ? .075 : .185;
          m.envMapIntensity=chrome ? 1.4 : 1.23;
          intensity(1);
        }
        if(m.name==="Yellow cladding") {
          m.color.setHex(0xffbd0c);
          m.metalness=.24;
          m.roughness=.29;
        }
        break;
      }
      case "Reflective glazing":
        glazing(T,mesh);
        break;
      case "Tree crowns":
      case "Court plantings":
        mesh.visible=false;
        break;
      case "Frames and flashings":
        m.color.setHex(0xbcbdb9);
        m.roughness=.27;
        break;
    }
  }
}

export async function create(T,renderer) {
  renderer.toneMapping=T.NoToneMapping;
  const loader = new T.TextureLoader();
  const [sky,brick,relief]=await Promise.all(
    ["sky","brick-diff","brick-nor_gl"].map(name=>loader.loadAsync(globalThis.OC_ASSETS?.[name] || "./stata/"+name+".jpg"))
  );
  sky.mapping=T.EquirectangularReflectionMapping;
  sky.colorSpace=brick.colorSpace=T.SRGBColorSpace;
  for(const tex of [brick,relief]) {
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.anisotropy=4;
  }
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(49,16/9,.18,520);
  scene.background=sky;
  scene.backgroundIntensity=1.17;
  scene.environment=surroundings(T,sky.image);
  scene.backgroundRotation.y=scene.environmentRotation.y=-1.68;
  scene.environmentIntensity=.78;
  scene.fog=new T.FogExp2(0xffcf9e,.0038);
  const model=createStata();
  finishes(T,model,brick,relief);
  await plant(T,model);
  scene.add(model);
  lamps(T,scene);
  entries(T,scene);
  const {crowd,walk}=await visitors(T,scene);
  const sun = new T.DirectionalLight(0xffc77d,3.65);
  sun.position.set(-100,58,-61);
  sun.target.position.set(-11,16,-16);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera, {left:-61,right:61,bottom:-48,top:48,near:12,far:235});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.normalBias=.047;
  sun.shadow.bias=-.00017;
  sun.shadow.autoUpdate=false;
  sun.shadow.needsUpdate=true;
  const ambient=new T.HemisphereLight(0xb7ceff,0xf3b485,1.21);
  scene.add(sun,sun.target,ambient);
  const ground = new T.Mesh(new T.PlaneGeometry(500,500), new T.MeshStandardMaterial({color:0x857569,roughness:.91}));
  ground.rotation.x=-Math.PI/2;
  ground.position.y=-.04;
  ground.receiveShadow=true;
  scene.add(ground);

  // Capture the actual court once so the steel facing the amphitheatre
  // reflects nearby glass, foliage and brickwork as the viewpoint changes.
  const probeMap=new T.WebGLCubeRenderTarget(innerWidth<750 ? 256 : 512, {
    type:renderer.extensions.has('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType,
    generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
  })
  const probe=new T.CubeCamera(.25,295,probeMap)
  probe.position.set(-14,11.75,-36)
  crowd.visible=false
  probe.update(renderer,scene)
  crowd.visible=true
  for(const layer of model.children){
    const m=layer.material
    if(m?.name==='Polished steel'||m?.name==='Brushed steel'){
      m.envMap=probeMap.texture
      m.envMapIntensity=m.name==='Polished steel'?1.19:1.07
      m.needsUpdate=true
    }
  }
  function frame(t) {
    walk(t);
    camera.position.set(-38.5+28.5*t,7.97+7.3*t,-65.3-2.4*Math.sin(t*Math.PI)+3.8*t);
    camera.lookAt(-15+5*t,16.9+.6*t,-11);
  }
  frame(0);
  return {scene,camera,frame,crowd,dispose:()=>probeMap.dispose()};
}
