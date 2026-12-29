// Cambridge Arts illustrations. Each key points to the dimensional record and
// reference photograph in data/public-art.json. Inches, width / height / depth.
// Only the overall dimensions are recorded. The profiles, relief, orientation
// and concealed sides are estimates. Walk loads this with the optional layer.
const pi = Math.PI, turn = 2*pi, deg = pi/180;
const {sin, cos, sqrt, abs} = Math;
// The line between the two recorded points is the axis of the shared path.
const bench = { size:[71.25,35.75,40], angle:-Math.atan2(79.4,-1.4)/deg, forward:2.55,
  floor:.39, make:artesian, halfPath:Math.hypot(79.4,1.4)/2 };

// Long axis in degrees north of east. The Waverly path edges run at 51
// degrees and lie 3 and 8.8 feet from the pin. Center the opening between them.
// At Franklin St the path bends 32 degrees away from the street normal.
// Center the portal between walls 1173 and 6657, square to that path.
// Set the benches on the lane side of the tree line and bring the
// viewing circle up to the fence. The mapped points remain on the cards.
// The City gives no depth for the viewing circle. Estimate it from the band.
export const studies = {
  "CAC.15.03": { size:[456,194,83], angle:141, floor:.31, offset:2.9, make:quake },
  "CAC.97.02.1": { size:[326,31,237], angle:21, floor:.365, make:spiral },
  "CAC.17.02.1": bench,
  "CAC.17.02.2": bench,
  "CAC.02.01e": { size:[48.5,94,5], angle:49, forward:4.5, floor:.31, make:circle },
  "CAC.03.01a": { size:[96,120,36], angle:-3, offset:1.16, forward:-7.68, floor:.365, make:gate },
  "CAC.87.01": { size:[96,420,96], angle:-9, floor:.39, make:tree },
};

export function site(item) {
  const study = studies[item.key === "CAC.97.02" ? "CAC.97.02.1" : item.key];
  if (!study) return null;
  const { size, angle, floor, offset = 0, forward = 0 } = study;
  const yaw = -angle*deg, u = cos(yaw), v = sin(yaw);
  const x = item.at[0]+u*offset-v*forward, y = item.at[1]-v*offset-u*forward;
  const across = size[0]/24, back = size[2]/24;
  const post = across + (study === bench ? 4.5 : 2);
  return { x,y,u,v,yaw,across,back,floor,high:size[1]/12,
    stand:[x+post*u-v*back,y-post*v-u*back] };
}

export function approach(item, phone, clear) {
  const place = site(item);
  if (!place) return null;
  let {x,y,yaw,across,back,high} = place;
  // The City photograph crops tightly around the inlay on one corner.
  const inlay = item.key === "CAC.97.02.1" || item.key === "CAC.97.02";
  if (inlay) {
    const {u,v} = place;
    x += 10*u + 7.5*v;
    y += 7.5*u - 10*v;
    across = 3.65;
    back = 1.7;
  }
  const reach = back + Math.max(6,across*(phone?3.5:1.55),high*(phone?1.95:1.24));
  const angle = item.key==="CAC.87.01" ? -.55 : item.key==="CAC.15.03" ? -.04 : .19;
  // Approach the curl from the open side of the stone.
  const angles = inlay ? [-.52,-.72,-.92,-1.15] : [angle,-angle,0,.49,-.49,pi,pi+.36,pi-.36];
  for (const shift of angles) {
    const a = yaw+shift, from = [x-reach*sin(a),y-reach*cos(a)];
    if (clear(from,[x,y])) return {x:from[0], y:from[1], yaw:a, focus:[x,y],
      tilt:Math.atan2(.48*high-5.4,reach)-(phone?.32:0)};
  }
  return null;
}

// Object coordinates keep oxide streaks upright and mineral facets fixed
// as the viewer moves. Only the two benches need the transmission pass.
const finishes = {
  rust:[0x994324,.87,.09], seam:[0x542a1b,.9,.13],
  bronze:[0x594335,.36,.68], casting:[0x635140,.43,.65], patina:[0x468f89,.58,.42],
  granite:[0xbfbab4,.82,.02], iron:[0x303136,.51,.5],
  steel:[0xd8dfe8,.24,.84], blue:[0x1052cd,.19,0], edge:[0x1d63cb,.19,.18],
  silver:[0xe2edff,.17,.85],
};

// Mutate roughness and normal before Three evaluates the scene lights.
const surfaces = {
  granite: `
    vec3 chips = floor(p*vec3(6.,7.,6.) + noise3(p*2.)*1.6);
    float quartz = grain(chips);
    float mica = grain(floor(1.7*p+quartz*.3));
    float stone = noise3(p*.49);
    diffuseColor.rgb *= (.71+.52*quartz+.27*(stone-.5)) * (mica<.14?.5:1.) * (quartz<.09?.41:1.);
    diffuseColor.rgb += vec3(.12,.102,.09)*smoothstep(.76,.98,mica);
    diffuseColor.rgb *= .6+.4*smoothstep(-1.,8.,p.y);
    roughnessFactor = .92-.39*quartz*quartz;
    normal = normalize(normal + mat3(viewMatrix)*vec3(quartz-.5,grain(chips.yzx)-.5,mica-.5)*.37);`,
  rust: `
    float mill = noise3(p*.11);
    float streak = noise3(p*vec3(.78,.027,.45)+mill*.36);
    float runs = noise3(p*vec3(.31,.013,.21));
    float flake = grain(floor(p*5.));
    float oxide = clamp(.23*mill+.32*streak+.29*runs+.09*flake+.066,0.,1.);
    diffuseColor.rgb = mix(vec3(.098,.027,.014),vec3(.48,.131,.047),oxide*oxide);
    diffuseColor.rgb *= .66+.34*smoothstep(0.,13.,p.y);
    roughnessFactor = .72+.26*flake;
    normal = normalize(normal + mat3(viewMatrix)*vec3(flake-.5,mill-.5,streak-.5)*.13);`,
  steel: `
    float curl = length(p.xy-vec2(sign(p.x)*27.,9.))+p.z*.35;
    float brush = sin(curl*13.+2.7*sin(curl*3.)+3.*noise3(p*1.7));
    float grit = grain(floor(p*16.));
    roughnessFactor = .21+.044*brush+.092*grit;
    normal = normalize(normal+mat3(viewMatrix)*vec3(.009*brush,.013*(grit-.5),.012*sin(curl*15.)));`,
  iron: `
    float wear = noise3(p*.91);
    diffuseColor.rgb *= .68+.71*wear+.15*grain(floor(p*8.));
    diffuseColor.r += .031*smoothstep(.71,.91,wear);
    roughnessFactor += .18*(wear-.35);`,
  patina: `
    float verdigris = noise3(.45*p)*.71+.29*grain(floor(p*3.));
    diffuseColor.rgb=mix(vec3(.072,.048,.03),vec3(.082,.44,.38),smoothstep(.16,.76,verdigris));`,
};
const reflections = {
  casting: `
    float mottling = noise3(p*.32)*.65 + noise3(p*1.7)*.35;
    outgoingLight *= .61+.6*mottling+.2*grain(floor(p*9.));
    outgoingLight += mix(vec3(.048,.038,.023),vec3(.053,.065,.076),sky)*(.27+sky+rim);
    outgoingLight += vec3(.12,.092,.057)*pow(max(0.,dot(r,normalize(vec3(-.2,.39,.82)))),9.);`,
  bronze: `
    float rub = .44*noise3(p*.27)+.56*noise3(p*1.3);
    float gloss = pow(max(0.,dot(r,normalize(vec3(.4,.25,.8)))),13.);
    outgoingLight *= .58+.64*rub;
    outgoingLight += vec3(.15,.128,.097)*(.12+rim*.45+sky*.42+.61*gloss)*(.53+.74*rub);
    outgoingLight *= .54+.46*smoothstep(0.,12.,p.y);`,
  silver: `
    float glint = pow(max(0.,dot(r,normalize(vec3(.22,.6,-.62)))),10.);
    outgoingLight += mix(vec3(.035,.047,.034),vec3(.65,.78,1.),smoothstep(-.4,.28,r.y)) + 1.8*glint;`,
  steel: `
    float wave = r.y+.12*sin(14.*r.x+sin(7.*r.z))+.035*sin(28.*r.y);
    vec3 reflected = mix(vec3(.17,.135,.103),vec3(.58,.68,.9),smoothstep(-.09,.12,wave));
    reflected *= .73+.24*sin(wave*23.+r.x*7.)+.12*cos(wave*45.);
    float shine = pow(max(0.,1.-abs(wave-.12)),24.);
    outgoingLight += (reflected+.66*shine+.5*pow(abs(r.x),21.))*(.58+.42*smoothstep(0.,4.,p.y));`,
  iron: `outgoingLight += vec3(.047,.063,.071)*(.22+sky*.68+rim*.42);`,
  patina: `outgoingLight += vec3(.045,.15,.13)*(.4+sky+rim);`,
  blue: `
    float glow = pow(rim,2.);
    outgoingLight += vec3(.003,.051,.23)*(.51+glow*1.68+.21*sin(p.x*.31+p.y*.33));
    float light = noise3(p*.117)*.65+noise3(p*.32)*.35;
    outgoingLight *= .51+.71*light;
    outgoingLight += vec3(.043,.085,.18)*smoothstep(.4,.96,light)*(.29+sky);`,
};

function finish(T,name) {
  const [color,roughness,metalness]=finishes[name];
  const options={color,roughness,metalness,side:T.DoubleSide};
  const mat=name==="blue" ? new T.MeshPhysicalMaterial({...options,
    transmission:.58, thickness:.061, ior:1.58, attenuationColor:0x81b3ff,
    attenuationDistance:.16, clearcoat:1, clearcoatRoughness:.13}) : new T.MeshStandardMaterial(options);
  const surface=surfaces[name], shine=reflections[name];
  if (!surface && !shine) return mat;
  mat.customProgramCacheKey=()=>"art-"+name;
  mat.onBeforeCompile=shader=>{
    shader.vertexShader="attribute vec3 inches; varying vec3 p;\n"+shader.vertexShader
      .replace("#include <begin_vertex>", "#include <begin_vertex>\np = inches;");
    shader.fragmentShader=`varying vec3 p;
      float grain(vec3 q) {
        q = fract(q * .1031);
        q += dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float noise3(vec3 q) {
        vec3 a=floor(q), f=smoothstep(vec3(0.),vec3(1.),fract(q));
        vec3 x=vec3(1,0,0), y=x.zxy, z=x.yzx;
        return mix(mix(mix(grain(a),grain(a+x),f.x),mix(grain(a+y),grain(a+x+y),f.x),f.y),
          mix(mix(grain(a+z),grain(a+x+z),f.x),mix(grain(a+y+z),grain(a+1.),f.x),f.y),f.z);
      }
      `+shader.fragmentShader;
    if (surface) shader.fragmentShader=shader.fragmentShader.replace("#include <normal_fragment_maps>",
      "#include <normal_fragment_maps>\n"+surface);
    if (shine) shader.fragmentShader=shader.fragmentShader.replace("#include <opaque_fragment>",`
      vec3 r = inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      float rim = 1.-min(1.,abs(dot(normal,normalize(vViewPosition))));
      float sky = smoothstep(-.04,.68,r.y);
      ${shine}
      #include <opaque_fragment>`);
  };
  return mat;
}

// Indexed parametric patches, batched by finish. Each patch has its own
// normals so sheet edges stay sharp. The model stays in local coordinates.
export function workshop(withUV=false) {
  const parts = new Map();
  function patch(mat,n,m,point) {
    if (!parts.has(mat)) parts.set(mat,{xyz:[],tri:[],uv:[]});
    const {xyz,tri,uv} = parts.get(mat);
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++) {
      const k=xyz.length/3;
      const p=point(i/n,j/m);
      xyz.push(p[0],p[1],p[2]);
      if (withUV) uv.push(p[3]??i/n,p[4]??j/m);
      if (i && j) tri.push(k-n-2,k-n-1,k,k,k-1,k-n-2);
    }
  }
  const mix = (a,b,t) => a.map((v,i)=>v+(b[i]-v)*t);
  const quad = (mat,a,b,c,d) => patch(mat,1,1,(u,v)=>mix(mix(a,b,u),mix(d,c,u),v));
  // A rectangular beam with a stable section perpendicular to the run.
  function beam(mat,a,b,width,depth=width) {
    const dir = newVector(b.map((v,i)=>v-a[i]));
    const out = newVector(abs(dir[2])>.95 ? [0,-dir[2],dir[1]] : [-dir[1],dir[0],0]);
    const [x,y,z] = dir, [i,j,k] = out;
    const side = [y*k-z*j,z*i-x*k,x*j-y*i];
    const corners = (p) => [[1,1],[1,-1],[-1,-1],[-1,1]].map(([u,v])=>
      p.map((c,t)=>c+(out[t]*u*width+side[t]*v*depth)/2));
    const lo=corners(a), hi=corners(b);
    quad(mat,...lo);
    quad(mat,...hi);
    for(let n=0;n<4;n++) quad(mat,lo[n],lo[(n+1)%4],hi[(n+1)%4],hi[n]);
  }
  function newVector(a) { const length=Math.hypot(...a); return a.map(x=>x/length); }
  return {parts,patch,beam,quad};
}

export function makeSculpture(T,item,level) {
  const study=studies[item.key];
  if (!study) return null;
  const kit=workshop(), group=new T.Group();
  study.make(kit);
  const {x,y,u,v,yaw,floor}=site(item), base=level([x,y])+floor;
  group.name=item.name;
  group.position.set(x,base,-y);
  group.rotation.y=-yaw;
  const low=[Infinity,Infinity,Infinity], high=low.map(()=>-Infinity);
  for (const {xyz} of kit.parts.values()) xyz.forEach((value,i)=>{
    const axis=i%3;
    low[axis]=Math.min(low[axis],value);
    high[axis]=Math.max(high[axis],value);
  });
  const dimensions=study.size;
  const scale=dimensions.map((d,i)=>d/(high[i]-low[i]));
  for (const [name,{xyz,tri}] of kit.parts) {
    const g=new T.BufferGeometry(), positions=[];
    for (let i=0;i<xyz.length;i+=3) {
      const a=((xyz[i]-low[0])*scale[0]-dimensions[0]/2)/12;
      const b=(xyz[i+1]-low[1])*scale[1]/12;
      const c=((xyz[i+2]-low[2])*scale[2]-dimensions[2]/2)/12;
      // Seat the feet on the grade without bending the upper structure.
      const rise=level([x+u*a-v*c,y-v*a-u*c])+floor-base;
      positions.push(a,b+rise*Math.max(0,1-b/1.5),c);
    }
    g.setAttribute("position",new T.Float32BufferAttribute(positions,3));
    g.setAttribute("inches",new T.Float32BufferAttribute(xyz,3));
    g.setIndex(tri);
    g.computeVertexNormals();
    const mesh=new T.Mesh(g,finish(T,name));
    mesh.userData.item=item;
    mesh.receiveShadow=mesh.castShadow=true;
    group.add(mesh);
  }
  return group;
}

export function releaseSculpture(group) {
  group.removeFromParent();
  for(const mesh of group.children) {
    mesh.geometry.dispose();
    mesh.material.dispose();
  }
}

// Quake. Follow the front edge of the rolled weathering steel from the
// left foot over the opening to the returning tip. Parallel welds run
// along the underside. The little cylinders are open at both ends.
function quake({patch}) {
  const curves=[
    [[-145,0],[-203,76],[-136,118],[-52,153]],
    [[-52,153],[56,201],[165,160],[149,88]],
    [[149,88],[142,52],[103,14],[75,0]],
  ];
  function sheet(path,depth,shift,welds) {
    function edge(t,r,z) {
      const [x,y]=path(t), [a,b]=path(t+.0001);
      const k=r/Math.hypot(a-x,b-y);
      return [x+k*(b-y),y-k*(a-x),z*depth+shift];
    }
    for (const r of [-.54,.54]) patch("rust",56,1,(t,v)=>edge(t,r,v-.5));
    for (const z of [-.5,.5]) patch("rust",56,1,(t,v)=>edge(t,v-.5,z));
    for(let j=1;j<welds;j++) for(const r of [-.6,.6])
      patch("seam",48,1,(t,v)=>edge(t,r,j/welds-.5+(v-.5)*.006));
  }
  for(const p of curves) sheet(t=>p[0].map((x,i)=>x*(1-t)**3+3*p[1][i]*t*(1-t)**2+
    3*p[2][i]*t*t*(1-t)+p[3][i]*t**3),83,0,8);
  for (const [x,y,a,b,depth,shift] of [
    [-187,24,28,24,59,3],[-199,68,29,25,66,2],[-172,104,19,20,60,8],
    [120,175,19,18,46,3],[176,146,34,32,55,-7],[188,94,37,24,47,-12],[131,21,22,20,46,-7],
  ]) sheet(t=>[x+a*cos(turn*t),y+b*sin(turn*t)],depth,shift,0);
}

// Spiral. The brick courses beside the exposed bronze return suggest a
// much tighter coil than the full recorded width. Reconstruct the visible
// corner in inches. The rest of the granite extends out of the photo.
function spiral({patch}) {
  const rim = [[10,-9],[11,7],[8,22],[13,76],[-12,161],[-76,196],[-175,207],
    [-241,170],[-279,108],[-282,52],[-235,5],[-184,-21],[-103,-25],[-34,-19],[-5,-18]];
  patch("granite",120,24,(t,v)=>{
    const i=Math.floor(t*rim.length), f=t*rim.length-i;
    const [a,b]=rim[i%rim.length], [c,d]=rim[(i+1)%rim.length];
    const r=1-(1-v)**3, jitter=(sin(t*turn*19)+.68*sin(t*turn*31+v*6))*v;
    const x=-126+(126+a+(c-a)*f)*r+jitter, z=72+(b-72+(d-b)*f)*r+jitter;
    const grain=.8*sin(x*.13)+.7*cos(z*.16)+.4*cos(x*.31+z*.44);
    return [x,(21.5+grain)*(1-v**9),z];
  });
  const path=[
    [[-10,-5],[4,-9],[7,7],[-7,12]],
    [[-7,12],[-17,16],[-36,7],[-36,-5]],
    [[-36,-5],[-36,-17],[-17,-25],[2,-25]],
    [[2,-25],[17,-25],[31,-19],[42,-11]],
  ];
  for (const [a,b,c,d] of path) {
    function coil(t,off,y) {
      const [x,z]=a.map((v,i)=>v*(1-t)**3+3*b[i]*t*(1-t)**2+3*c[i]*t*t*(1-t)+d[i]*t**3);
      const [dx,dz]=a.map((v,i)=>(b[i]-v)*(1-t)**2+2*(c[i]-b[i])*t*(1-t)+(d[i]-c[i])*t*t);
      const k=off/Math.hypot(dx,dz);
      return [x+dz*k,y,z-dx*k];
    }
    for(const off of [-.68,.68]) patch("bronze",36,1,(t,v)=>coil(t,off,31*v));
    patch("bronze",36,1,(t,v)=>coil(t,1.36*v-.68,31));
    if(a===path[0][0]) patch("bronze",1,1,(u,v)=>coil(0,1.36*u-.68,31*v));
    if(d===path.at(-1)[3]) patch("bronze",1,1,(u,v)=>coil(1,1.36*u-.68,31*v));
  }
}

// Artesian Well. Two mirrored flared supports, blue saddle, scalloped
// back, stainless rim, arm and round through fasteners.
function artesian({patch,beam}) {
  function plate(shape,thickness) {
    for(const z of [-.5,.5]) patch("blue",80,8,(t,r)=>shape(t,r,z*thickness));
    patch("edge",80,1,(t,v)=>shape(t,1,(v-.5)*thickness));
  }
  const round=(a)=>Math.sign(a)*abs(a)**.67;
  const seat=(t,r,h)=>{
    const a=t*turn,x=35.6*r*round(cos(a));
    return [x,16.3+.75*(x/34)**2+h,6+10.2*r*round(sin(a))+1.7*cos(x*.11)];
  };
  const back=(t,r,h)=>{
    const a=t*turn, x=31*r*round(cos(a)), b=round(sin(a))*r;
    return [x,27+b*(8.4-1.95*cos(x*.17)), -9-3*b+4*(x/31)**2+h];
  };
  plate(seat,.74);
  plate(back,.7);
  for(const s of [-1,1]) {
    patch("steel",50,15,(t,v)=>{
      const a=t*turn,r=8.5+2.7*v**6-.92*sin(pi*v)+.25*sin(4*a+5*v);
      return [s*(26-2*v)+r*cos(a),16.6*v,4+10.1*sin(a)-6*v**4];
    });
    patch("steel",32,9,(t,v)=>{
      const a=t*turn;
      return [s*(26-5*v)+(1.9+3*v**4)*cos(a),10+13*v,-5-4*v+3*sin(a)];
    });
    beam("steel",[s*11,16,-6],[s*11,28,-14],.83,1.8);
  }
  patch("steel",40,12,(t,v)=>[30+3*cos(t*turn)*sin(pi*v),22+2*v+1.4*sin(t*turn)*sin(pi*v),7-21*v]);
  for(const x of [-30,-11,11,30]) for(const y of abs(x)>20 ? [27] : [21,33]) {
    const z=-9-3*(y-27)/8+4*(x/31)**2+.46;
    patch("silver",12,4,(t,v)=>[x+.51*cos(t*turn)*v,y+.51*sin(t*turn)*v,z+.29*sqrt(1-v*v)]);
    patch("silver",12,4,(t,v)=>[x+.42*cos(t*turn)*v,16.74+.75*(x/34)**2+.21*sqrt(1-v*v),5+(y-27)+.42*sin(t*turn)*v]);
  }
}

function circle({patch,beam}) {
  const rim=(a,r,z)=>[r*cos(a*turn),71+r*sin(a*turn),z];
  for(const r of [22.45,23]) patch(r<23?"patina":"bronze",96,1,(t,v)=>rim(t,r,5*v-2.5));
  for(const z of [-2.5,2.5]) patch("bronze",96,1,(t,v)=>rim(t,22.45+.55*v,z));
  for(const x of [-23.25,23.25]) beam("iron",[x,0,0],[x,71,0],2,2);
  for(const y of [5,38]) beam("iron",[-23,y,0],[23,y,0],1.7,1.5);
  for(let i=0;i<12;i++) {
    const x=(i-5.5)*3.65;
    beam("iron",[x,38,0],[x,71-sqrt(23**2-x*x),0],1.08,1.4);
  }
  // Chain link infill, clipped at both rails and the square jambs.
  for(let x=-54;x<22;x+=3.25) for(const side of [-1,1]) {
    const lo=Math.max(0,-22-x),hi=Math.min(33,22-x);
    beam("iron",[side*(x+lo),5+lo,side*.08],[side*(x+hi),5+hi,side*.08],.105);
  }
}

// The Late Flower Alphabet. The casting swells over each pier, with a
// shallow crown above and a much tighter, rounded cove over the passage.
function gate({patch,quad}) {
  for(const s of [-1,1]) {
    const point=(i,y)=>[s*(31+(i<2?1:-1)*(10-y*.014)),y,(i===1||i===2?1:-1)*(14-y*.02)];
    for(let i=0;i<4;i++) {
      const j=(i+1)%4;
      quad("granite",point(i,0),point(i,108),point(j,108),point(j,0));
    }
  }
  function section(t,h,d) {
    const s=2*t-1, r=abs(s);
    const top=120-4*r*r;
    const cove=9.1*Math.max(0,1-(r/.47)**2)**1.43;
    const bottom=103+cove+7.9*r**3;
    const depth=18-4*r**4;
    return [s*48,bottom+h*(top-bottom),d*depth];
  }
  // The eased lip turns underneath the casting and catches the skylight.
  const profile=[[0,-.76],[.021,-.86],[.067,-.94],[.15,-.987],[.3,-1],
    [.91,-1],[.98,-.987],[1,-.95]];
  for(const side of [-1,1]) {
    patch("casting",88,profile.length-1,(t,v)=>{
      const [h,d]=profile[Math.round(v*(profile.length-1))];
      return section(t,h,d*side);
    });
    patch("casting",88,1,(t,v)=>section(t,side>0?1:0,(2*v-1)*(side>0?.95:.76)));
    patch("casting",1,profile.length-1,(u,v)=>{
      const [h,d]=profile[Math.round(v*(profile.length-1))];
      return section(side>0?1:0,h,(2*u-1)*d);
    });
  }
}

function tree({beam,quad}) {
  // A square open truss with branching pairs of mirrored rectangular vanes.
  const pole=(j,h,r=21)=>[r*cos(j*pi/2+.6),h,r*sin(j*pi/2+.6)];
  for(let j=0;j<4;j++) {
    beam("iron",pole(j,0),pole(j,394-13*j),3);
    for(const h of [104,114]) beam("iron",pole(j,h),pole(j+1,h),2.6);
    for(let tier=0;tier<4;tier++) {
      const h=116+tier*61;
      beam("iron",pole(j,h),pole(j+1,h+56),2);
      for(let b=0;b<3;b++) {
        const a=j*pi/2+.9*b+tier*.67, root=pole(j,h+11*b);
        const point=(r,y)=>[root[0]+r*cos(a),root[1]+y,root[2]+r*sin(a)];
        beam("iron",root,point(26,52),1.75);
        for(let l=0;l<3;l++) {
          const y=30+l*11, r=y/2;
          for(const s of [-1,1]) {
            const end=point(r+s*9,y+8), angle=a+y*2.31+s*1.1;
            beam("iron",point(r,y),end,.7);
            const corner=(u,v)=>[end[0]+u*6*cos(angle),end[1]+v*4-u*1.7,end[2]+u*6*sin(angle)+v*3.3*cos(angle*.8)];
            quad("silver",corner(-1,-1),corner(1,-1),corner(1,1),corner(-1,1));
          }
        }
      }
    }
  }
}
