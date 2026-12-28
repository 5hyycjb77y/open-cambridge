// Site details observed in the Cambridge Arts reference photos. Feet in
// the panel's reading frame, x across, y up, z towards the first line.
// Furniture and planting extents are estimates, not inventory records.
import { site, studies, workshop } from "./public-art-models.mjs?v=20261228-portal";

const { sin, cos, PI } = Math;
const tau=2*PI;
const iron=0x202323, soil=0x453832;

// Site surfaces use true local feet so joints keep the same scale on hills.
function surface(T,key) {
  const mat = new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.89,
    vertexColors:key==="details", transparent:key==="shade",depthWrite:key!=="shade"});
  mat.customProgramCacheKey=()=>"site-"+key;
  if(key==="lamp") {
    mat.emissive.setRGB(.83,.254,.038);
    mat.emissiveIntensity=0;
    mat.metalness=.28;
  }
  const patterns={
    asphalt: `
      float grit=rand2(floor(q.xz*78.));
      float gravel=rand2(floor(q.xz*27.+.34*grit));
      float wear=rand2(floor(q.xz*4.+gravel*.34));
      diffuseColor.rgb=vec3(.081,.089,.103)*(.56+.41*grit+.29*gravel+.18*wear);
      diffuseColor.rgb+=vec3(.054)*smoothstep(.93,.99,gravel)*grit;
      roughnessFactor=.87+.12*grit;`,
    bricks: `
      // A horizontal pair and a vertical pair alternate on each diagonal.
      vec2 st=vec2(q.x+q.z,q.z-q.x)*2.12132;
      vec2 cell=floor(st), f=fract(st);
      float slot=mod(cell.x-cell.y,4.);
      vec2 size=slot<2.?vec2(2.,1.):vec2(1.,2.);
      vec2 shift=slot<2.?vec2(slot,0.):vec2(0.,3.-slot);
      vec2 edge=min(f+shift,size-f-shift);
      float bond=rand2(cell-shift), chip=rand2(floor(st*26.));
      float dist=min(edge.x,edge.y)+.018*chip;
      float joint=smoothstep(.011,.051,dist);
      vec3 clay=mix(vec3(.18,.058,.042),vec3(.46,.20,.14),bond);
      diffuseColor.rgb=mix(vec3(.095,.076,.061),clay,joint)*(.72+.45*chip);
      diffuseColor.rgb *= 1.-.29*exp(-19.*abs(dist-.056));
      roughnessFactor=.96-.15*bond;`,
    shade: `
      vec2 uv=2.*vSiteUV-1.;
      diffuseColor.rgb=vec3(.014,.009,.006);
      diffuseColor.a=.49*pow(1.-smoothstep(.06,1.,dot(uv,uv)),1.4);`,
    lamp: `
      // The O'Connell Library lanterns have a radial, petal-shaped grille.
      vec2 uv=vSiteUV-.5;
      float r=length(uv), a=atan(uv.y,uv.x);
      float ring=floor(7.*r);
      float rib=abs(sin(a*(4.+ring*3.)+ring*1.7+sin(21.*r)*1.3));
      float cuts=smoothstep(.21,.32,rib)*smoothstep(.05,.13,abs(fract(r*7.)-.5));
      float edge=max(abs(uv.x),abs(uv.y));
      float glow=cuts*(1.-smoothstep(.43,.48,edge))*(1.3-r);
      float oxide=rand2(floor(uv*83.));
      vec3 metal=vec3(.071,.04,.025)*(.64+.62*oxide);
      diffuseColor.rgb=mix(metal,vec3(.16,.103,.057),glow);
      roughnessFactor=.69+.21*oxide;
      totalEmissiveRadiance*=glow;`,
    details: `
      float grit=rand2(floor(vec2(q.x+q.z*.29,q.y+q.z*.86)*94.));
      float stain=rand2(floor(vec2(q.x+q.z,q.y)*17.));
      diffuseColor.rgb *= .73+.38*grit+.18*stain;
      if (grit<.06) diffuseColor.rgb*=.65;`,
  };
  mat.onBeforeCompile=shader=>{
    shader.vertexShader="varying vec3 q; varying vec2 vSiteUV;\n"+shader.vertexShader
      .replace("#include <begin_vertex>","#include <begin_vertex>\nq=position; vSiteUV=uv;");
    shader.fragmentShader=`varying vec3 q; varying vec2 vSiteUV;
      float rand2(vec2 xy) {
        vec3 p=fract(vec3(xy.xyx)*.1031);
        p+=dot(p,p.yzx+33.33);
        return fract((p.x+p.y)*p.z);
      }
    `+shader.fragmentShader.replace("#include <roughnessmap_fragment>",
      "#include <roughnessmap_fragment>\n"+patterns[key]);
  };
  return mat;
}

// Across the broad ground patches, sample the same terrain as the walk.
function patchFloor({patch},name,left,right,start,end,height) {
  patch(name,Math.ceil(right-left),Math.ceil(end-start),(u,v) =>
    [left+(right-left)*u,height,start+(end-start)*v,u,v]);
}

// The two runs meet halfway between the pins. At the street, meet the
// existing sidewalk. At the north end, stop at the return in fence 16062.
// Divide the paving at the apron edges so all three surfaces share a grade.
function sacramento(kit,item,random) {
  const {beam,patch}=kit, {halfPath}=studies[item.key];
  const south=item.key==="CAC.17.02.1";
  const left=south?-halfPath:-14.8, right=south?14.46:halfPath;
  const width=south?4.25:5.1, front=-1.24, rear=2.14;
  // Narrow beds of mulch extend right up to the ends of the apron.
  const beds=width+2.2;
  for(const [a,b,material] of [[left,-beds,"asphalt"],[-beds,-width,soil],
      [-width,width,0xb6b8b8],[width,beds,soil],[beds,right,"asphalt"]]) {
    patchFloor(kit,"asphalt",a,b,-7.95,front,0);
    patchFloor(kit,material,a,b,front,rear,0);
  }
  // The field's garden edge is a low stone curb by the first bench,
  // dropping to a flush edge along the fence by the second.
  const curb=south?.54:.14;
  for(let a=left;a<right;a+=4) {
    const b=Math.min(a+4,right);
    beam(0x85817d,[a,curb/2-.07,rear+.19],[b-.014,curb/2-.07,rear+.19],curb+.14,.38);
  }
  for(const x of [-2.1,2.1]) patchFloor(kit,"shade",x-1.6,x+1.6,-1.85,1.78,.008);
  patchFloor(kit,soil,-beds,beds,rear+.38,4,.015);
  // Fountain grass leans over the edges of the concrete.
  for(const side of [-1,1]) for(let i=0;i<15;i++) {
    const x=side*(width+.17+random()*1.7), z=front+.52+random()*2.38;
    for(let j=0;j<21;j++) {
      const a=j*2.4+i, r=.57+random()*.83, h=.93+random()*1.85;
      const color=[0x697232,0x596331,0xc0ad66,0x9c8c42,0x82853e][j%5];
      patch(color,4,1,(t,v)=>{
        const w=(v-.5)*.085*(1-t);
        return [x+r*t*t*cos(a)-w*sin(a),.02+h*t*(1.9-1.39*t),z+r*t*t*sin(a)+w*cos(a)];
      });
    }
  }
}

function broadway(kit) {
  const {beam,patch}=kit;
  patchFloor(kit,"bricks",3.06,10.48,-4.7,25,.016);
  // Narrow bent steel straps run from the rolled front lip to the back.
  for (const z of [8.9,16.9]) {
    const x=8.42;
    for(let i=0;i<36;i++) {
      const row=z+(i-17.5)*.19;
      patch(iron,10,1,(t,v)=>{
        const a=t*PI*.78;
        return [x+.99*sin(a-1.42),1.45+.53*(1-cos(a-1.21))+t**4*.99,row+(v-.5)*.123];
      });
    }
    for (const [a,h] of [[-.94,1.66],[0,1.43],[.84,2.7]])
      beam(iron,[x+a,h,z-3.42],[x+a,h,z+3.42],.105);
    for(const end of [-2.89,0,2.89]) {
      for(const side of [-1,1]) beam(iron,[x+side*.82,0,z+end],[x+side*.43,1.52,z+end],.153);
      beam(iron,[x-.92,.068,z+end],[x+.92,.068,z+end],.14);
      for(let j=0;j<10;j++) {
        const elbow=a=>[x-.79*cos(a),1.46+.76*sin(a),z+end];
        beam(iron,elbow(j*PI/10),elbow((j+1)*PI/10),.094,.14);
      }
    }
    patchFloor(kit,"shade",x-1.9,x+1.6,z-4.9,z+4.9,.024);
  }
}

function sixthStreet(kit,random) {
  const {beam,quad,patch}=kit;
  // The wall is at the left edge, opposite the curbside tree well.
  for (const z of [-3.6,.4,4.4,8.4,15.2,19.2]) {
    beam(0x887f73,[-3.38,.47,z-1.993],[-3.38,.47,z+1.993],1.16,.52);
    beam(0xbbb2a4,[-3.38,1.06,z-1.993],[-3.38,1.06,z+1.993],.08,.54);
  }
  patchFloor(kit,soil,-6.8,-3.6,-5.5,10.3,.77);
  // Fan out short sprays of leaves from each crown.
  const greens=[0x39521b,0x679332,0x628036,0x8eab35,0x354a27,0x4c6c38];
  for(let n=0;n<113;n++) {
    const x=-6.23+random()*2.13,z=-5+random()*14.8;
    const spread=.39+random()*.46;
    for(let i=0;i<12;i++) {
      const a=i*2.4+n, r=(.24+random()*.68)*spread;
      const h=spread*(.77+random()*.95);
      const width=(n%3===0?.146:.046)*spread;
      const green=greens[Math.floor(random()*greens.length)];
      patch(green,2,2,(t,v)=>{
        const across=(v-.5)*2*width*(.03+sin(t*PI));
        return [x+r*t*cos(a)-across*sin(a),.73+h*(1.72*t-.8*t*t)-Math.abs(across)*.53,z+r*t*sin(a)+across*cos(a)];
      });
    }
  }
  // Low hostas and pale flower spikes interspersed with the grasses.
  for(const z of [-4.1,-.28,3.3,5.1,7.8]) {
    const x=-4.57-random()*.9;
    for(let i=0;i<24;i++) {
      const a=i*2.4, r=.38+random()*.72, h=.81+random()*.88;
      patch(greens[i%greens.length],4,2,(t,v)=>{
        const w=(v-.5)*.49*sin(t*PI);
        return [x+r*t*cos(a)-w*sin(a),.8+h*(2.5*t-1.64*t*t)-Math.abs(w)*.57,z+r*t*sin(a)+w*cos(a)];
      });
    }
  }
  for(let i=0;i<35;i++) {
    const x=-4.04-random()*.89,z=-2+random()*5,h=1.41+random()*.64;
    beam(0x677e39,[x,.74,z],[x+.08,h,z],.017);
    beam(0xafb9cf,[x+.08,h,z],[x+.096,h+.16,z],.045);
  }
  for(const z of [-1.4,3.8]) {
    beam(iron,[-7.85,-.13,z],[-7.85,3.13,z],.116);
    beam(iron,[-6.3,-.13,z],[-6.3,1.56,z],.12);
  }
  for(let i=0;i<8;i++) {
    const wood=[0xa77048,0xa3683e,0x94613a,0xb47d50][i%4];
    const x=-7.76-.036*i, y=1.61+i*.21;
    beam(wood,[x,y,-2.2],[x,y,4.57],.183,.14);
    beam(wood,[-7.8+.21*i,1.53,-2.2],[-7.8+.21*i,1.53,4.57],.13,.185);
  }
  // Flush paving at the entrance between the two light boxes.
  patchFloor(kit,0xa69f94,-8.2,-3.69,10.36,13.55,.006);
  for(const z of [9.5,14.4]) {
    const x=-3.97;
    beam(0x847d72,[x,-.15,z],[x,1.74,z],1.67,1.67);
    beam(iron,[x,1.74,z],[x,1.93,z],1.2,1.2);
    for(let i=0;i<4;i++) {
      const face=(u,v)=>[x+.73*cos(i*PI/2)-(u-.5)*1.46*sin(i*PI/2),
        1.93+1.58*v,z+.73*sin(i*PI/2)+(u-.5)*1.46*cos(i*PI/2),u,v];
      quad("lamp",face(0,0),face(1,0),face(1,1),face(0,1));
    }
    beam(iron,[x,3.51,z],[x,3.57,z],1.49);
  }
}

// The stamp layout leaves at least .43 feet on each side clear of letters.
// Keep the curled leaves and grit inside that margin or outside the panel.
function litter({patch,beam},item,random) {
  const [width,length]=item.record.slab.size;
  const drift=item.key==="CAC.POEM.036";
  const leaves=[0x865332,0x6e492f,0xae7e47,0x875d37,0x9c774e,0x584332,0xab8b61];
  for(let n=0;n<(drift?83:7);n++) {
    const s=n%2?1:-1, x=s*(width*.5-.11+random()*(drift?.31:.12));
    const z=(drift ? (.3*(s===1?-1:1)+random()-.5)*.64 : (n%3===0?1:-1)*(.36+.12*random()))*length;
    const a=random()*tau, r=.067+random()*.101, y=.025+random()*.018;
    const point=(t,b,h)=>[x+r*(t*cos(a)-b*sin(a)),y+h,z+r*(t*sin(a)+b*cos(a))];
    const color=leaves[Math.floor(random()*leaves.length)];
    const lobes=[.04,.26,.38,.16,.28,.59,.56,.25,.19,.51,.5,.18,.27,.15,.02];
    patch(color,14,2,(u,v)=>{
      const t=2*u-1,b=lobes[Math.round(14*u)]*(v*2-1);
      return point(t,b,r*(t*t*.19+Math.abs(b)*.36+b*t*.19));
    });
    beam(0x5e3a23,point(-1.36,0,.01),point(.7,0,.006),.008);
    patchFloor({patch},"shade",x-r,x+r,z-r,z+r,.018);
  }
  for(let n=0;n<(drift?310:52);n++) {
    const x=(n%2?1:-1)*(width*.5-random()**2*.34), z=(random()-.5)*length;
    const r=.004+random()**2*.019;
    patch(0x584936,1,1,(u,v)=>[x+r*u,.018+r*u*v,z+r*v]);
  }
}

// Site details are a sibling of the artwork. They do not contribute to its
// dimensions or catch clicks intended for a poem or a sculpture.
export function makeSetting(T,item,level,seeded) {
  const {slab}=item.record, kit=workshop(true), random=seeded(item.key);
  let frame;
  if (slab) {
    const a=slab.up*PI/180;
    frame={x:slab.at[0],y:slab.at[1],u:cos(a),v:sin(a),yaw:a};
    litter(kit,item,random);
    if(item.key==="CAC.POEM.030") broadway(kit);
    if(item.key==="CAC.POEM.031") sixthStreet(kit,random);
  } else {
    frame=site(item);
    switch(item.key) {
      case "CAC.97.02.1":
        patchFloor(kit,"bricks",4.8,15.2,1.8,12.3,.018);
        patchFloor(kit,"shade",9.1,13.4,6.6,11.3,.026);
        break;
      case "CAC.15.03":
        patchFloor(kit,"shade",-14,10,-4.2,3.8,.038);
        for(const x of [-12.4,6.7]) patchFloor(kit,"shade",x-3.1,x+3.1,-4.8,4.8,.041);
        break;
      case "CAC.17.02.1":
      case "CAC.17.02.2":
        sacramento(kit,item,random);
        break;
      default:return null;
    }
  }
  const {x,y,u,v,yaw}=frame;
  const group=new T.Group();
  group.position.set(x,level([x,y])+.39,-y);
  group.rotation.y=-yaw;
  group.name="Setting "+item.key;
  const batches=new Map();
  for(const [color,{xyz,tri,uv}] of kit.parts) {
    const key=typeof color==="number"?"details":color;
    if(!batches.has(key)) batches.set(key,{positions:[],indices:[],coords:[],colors:[]});
    const {positions,indices,coords,colors}=batches.get(key);
    const start=positions.length/3;
    const rgb=key==="details" ? [16,8,0].map(k=>(((color>>k)&255)/255)**2.2) : null;
    for(let i=0;i<xyz.length;i+=3) {
      const across=xyz[i], forward=xyz[i+2];
      const ground=level([x+u*across+v*forward,y-v*across+u*forward]);
      positions.push(across,ground+.39-group.position.y+xyz[i+1],-forward);
      if(rgb) colors.push(...rgb);
    }
    for(const i of tri) indices.push(i+start);
    for(const q of uv) coords.push(q);
  }
  for(const [key,{positions,indices,coords,colors}] of batches) {
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(positions,3));
    g.setAttribute("uv",new T.Float32BufferAttribute(coords,2));
    if(colors.length) g.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    g.setIndex(indices);
    g.computeVertexNormals();
    const mesh=new T.Mesh(g,surface(T,key));
    mesh.name=key;
    mesh.receiveShadow=key!=="shade";
    mesh.castShadow=key==="details" && slab && (item.key==="CAC.POEM.030" || item.key==="CAC.POEM.031");
    group.add(mesh);
  }
  return group;
}
