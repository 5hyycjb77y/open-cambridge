// Central Square, modern tour only. Positions are the City's street-tree points.
// Height, branch form, crown spread, foliage and ground contact are illustrations.
// One cutout texture, three draw calls. Each twig exists in world space, so the
// foliage holds its shape as the camera moves and in the reflected street view.

function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// Paint one small branch in silhouette. Deliberate gaps between leaf clusters
// carry through the mip chain, with finer leaves on the outline than the centre.
function twigMap(T) {
  const rng = random(5380);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const c = canvas.getContext('2d');
  c.lineCap = 'round';
  function stem(x, y, X, Y, width) {
    c.strokeStyle = '#624631';
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.stroke();
  }
  function leaf(x, y, a, length) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    const w = length * (.18 + .18 * rng());
    const lum = Math.round(161 + 94 * rng());
    c.fillStyle = 'rgb(' + lum + ',' + Math.min(255,lum + 11) + ',' + Math.round(lum * .88) + ')';
    c.beginPath();
    c.moveTo(0,0);
    c.bezierCurveTo(.28*length,-w,.61*length,-w,length,0);
    c.bezierCurveTo(.75*length,w,.25*length,w,0,0);
    c.fill();
    c.fillStyle = 'rgba(32,40,12,.18)';
    c.beginPath();
    c.moveTo(0,0);
    c.bezierCurveTo(.28*length,-w,.61*length,-w,length,0);
    c.fill();
    c.restore();
  }
  // Splayed branchlets and paired leaves.
  for(let i=0;i<17;i++){
    const a = (i+.27*rng()) * 2.39996;
    const d = 68 + 140 * Math.sqrt((i+.5)/17);
    let x=248, y=268;
    for(let j=1;j<=5;j++) {
      const X = 248+Math.cos(a)*d*j/5+13*(rng()-.5);
      const Y = 268+Math.sin(a)*d*j/5+11*(rng()-.5)-10;
      stem(x,y,X,Y,4.8-j*.72);
      x=X; y=Y;
      for(let side of [-1,1]) {
        const b=a+side*(.48+rng()*.85), len=9+rng()*24;
        const u=x+len*Math.cos(b), v=y+len*Math.sin(b);
        stem(x,y,u,v,2);
        for (let k=0;k<3;k++) leaf(u,v,b+(k-1)*1.2+rng()*.35,19+26*rng());
      }
    }
    leaf(x,y,a,24+16*rng());
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  map.name = 'Central Square • leaf sprays';
  return map;
}

export async function canopies(T, g, locations) {
  const vector = (x,y,z)=>new T.Vector3(x,y,z);
  const bark = {pos:[],col:[],normal:[],indices:[]};
  const sprays = {pos:[],col:[],normal:[],indices:[],uv:[]};
  const shade = {pos:[],col:[],indices:[]};
  const up = vector(0,1,0), east = vector(1,0,0);
  const light = vector(-68,25,16).normalize();
  const palettes = [
    [0x4a721f,0x93ad36,0xe6ce55],
    [0x305c22,0x69a046,0xc3cb63],
    [0x566627,0x9c9b35,0xe7ba45],
    [0x315424,0x698936,0xc1bc50],
    [0x354e1d,0x789039,0xd0b949]
  ].map(p=>p.map(c=>new T.Color(c)));
  const mobile = typeof innerWidth !== 'undefined' && innerWidth < 700;
  const TAU = Math.PI * 2;
  const offset = (a, r, y) => vector(r*Math.cos(a),y,r*Math.sin(a));

  // Open tapered segments overlap slightly at each fork, softening joints.
  function limb(a,b,r1,r2,base,n) {
    const axis = b.clone().sub(a).normalize();
    const u = vector(0,0,0).crossVectors(axis,Math.abs(axis.y)>.95?east:up).normalize();
    const v = vector(0,0,0).crossVectors(axis,u);
    const first = bark.pos.length/3;
    for(let i=0; i<n; i++) {
      const theta = TAU*i/n;
      const norm = u.clone().multiplyScalar(Math.cos(theta)).addScaledVector(v,Math.sin(theta));
      const color = base.clone().multiplyScalar(.88+.21*Math.sin(i*39.33));
      const start = a.clone().addScaledVector(norm,r1).addScaledVector(axis,-r1*.2);
      const end = b.clone().addScaledVector(norm,r2).addScaledVector(axis,r2*.4);
      bark.pos.push(...start.toArray(), ...end.toArray());
      bark.normal.push(...norm.toArray(), ...norm.toArray());
      bark.col.push(...color.toArray(), ...color.toArray());
      const j = first+i*2, k = first+((i+1)%n)*2;
      bark.indices.push(j,k,k+1, j,k+1,j+1);
    }
  }
  function root(x,z,r) {
    const start=shade.pos.length/3;
    shade.pos.push(x,.018,z);
    shade.col.push(.63,.63,.63);
    for(let i=0;i<12;i++) {
      const a=TAU*i/12;
      shade.pos.push(x+Math.cos(a)*r,.018,z+Math.sin(a)*r);
      shade.col.push(0,0,0);
      shade.indices.push(start,start+1+((i+1)%12),start+1+i);
    }
  }
  // Cards inherit the outward normals of the crown and its smaller lobes,
  // so lighting remains continuous where adjacent branchlets cross.
  function cluster(tip, centre, radius, spread, palette, rng, count) {
    const outer = tip.clone().sub(centre).normalize();
    const phase = rng()*TAU;
    for(let j=0;j<count;j++) {
      const p = (j+.5)/count;
      const height = 2*p-1;
      const direction = offset(phase+j*2.4,Math.sqrt(1-height*height),height);
      const at = tip.clone().addScaledVector(direction,spread*(.21+.57*rng()));
      const w = spread*(1.12+.51*rng());
      const h = spread*(.85+.5*rng());
      const yaw = phase + j*1.92 + .38*rng();
      const pitch = .25+rng()*.96;
      const axis = offset(yaw,1,0);
      const along = offset(yaw+Math.PI/2,Math.cos(pitch),Math.sin(pitch));
      const crownNormal = outer.clone().multiplyScalar(.76).addScaledVector(direction,.54)
                                .addScaledVector(up,.32).normalize();
      const depth = T.MathUtils.clamp(at.distanceTo(centre)/radius,.12,1);
      const fill = T.MathUtils.clamp(.34+.26*crownNormal.y+.25*crownNormal.dot(light)
                 +.34*(rng()-.5)+.34*(depth-.6),0,1);
      const col = palette[0].clone().lerp(palette[1],Math.min(1,fill*1.45));
      if (fill>.56) col.lerp(palette[2],(fill-.56)*1.7);
      col.multiplyScalar((.73+depth*.83)*(.97+.55*rng()));
      const first = sprays.pos.length/3;
      for(let k=0;k<4;k++) {
        const u = k===1||k===2?1:0, v = k>=2?1:0;
        const point = at.clone().addScaledVector(axis,(u-.5)*w).addScaledVector(along,(v-.5)*h);
        const normal = crownNormal.clone().addScaledVector(axis,(u-.5)*.45)
                                  .addScaledVector(along,(v-.5)*.51).normalize();
        sprays.pos.push(...point.toArray());
        sprays.normal.push(...normal.toArray());
        sprays.col.push(...col.clone().multiplyScalar(.79+.42*v).toArray());
        sprays.uv.push(u,v);
      }
      sprays.indices.push(first,first+1,first+2,first,first+2,first+3);
    }
  }
  for(const [x,z,estimate] of locations) {
    const rng=random(Math.imul(Math.round(100*x),43807)^Math.imul(Math.round(100*z),3761));
    const radius=estimate*(.86+.26*rng());
    const far=Math.hypot(x-4,z-17)>58;
    const width=.058+.034*radius;
    const trunk=new T.Color(0x564838).multiplyScalar(.82+.36*rng());
    const palette=palettes[Math.floor(palettes.length*rng())];
    const base=vector(x,0,z);
    const split=base.clone().add(offset(rng()*TAU,.045*radius,2.18+radius*(.15+.25*rng())));
    const middle=split.clone().add(offset(rng()*TAU,.09*radius,1.02*radius));
    const foot=base.clone().lerp(split,.1);
    root(x,z,width*6.2);
    limb(base,foot,width*1.49,width,trunk,9);
    const arms = far?6:9;
    const phase=rng()*TAU;
    // Offset the main leader twice and attach each scaffold branch along
    // its length. The high and low limbs leave from different trunk nodes.
    const shoulder=split.clone().add(offset(phase+.2,width*.83,radius*.32));
    const leader=split.clone().add(offset(phase+1.3,width*1.5,radius*.76));
    limb(foot,split,width,width*.82,trunk,9);
    limb(split,shoulder,width*.84,width*.62,trunk,8);
    limb(shoulder,leader,width*.65,width*.38,trunk,6);
    const branchRng=random(Math.floor(rng()*1e8));
    for(let i=0;i<arms;i++) {
      const a=phase+i*2.4+.21*rng(), v=i/(arms-1);
      const spread=radius*(.33+.41*Math.sqrt(1-v*v))*(.7+.42*rng());
      const branch=v<.18 ? split.clone().lerp(foot,(.18-v)*.6) :
        v<.55 ? split.clone().lerp(shoulder,(v-.18)/.37) :
                shoulder.clone().lerp(leader,(v-.55)/.45);
      const elbow=branch.clone().add(offset(a-.25,spread*(.4+.3*branchRng()),radius*(.23+.31*v)));
      const end=split.clone().add(offset(a,spread,radius*(.5+1.12*v+.38*rng())));
      const bend=elbow.clone().lerp(end,.54).add(offset(a+.95,spread*.16,.09));
      const w=width*(.81+.19*branchRng());
      limb(branch,elbow,w*.49,w*.29,trunk,6);
      if(far) limb(elbow,end,w*.31,w*.13,trunk,5);
      else {
        limb(elbow,bend,w*.31,w*.21,trunk,5);
        limb(bend,end,w*.23,w*.09,trunk,4);
        const fork=elbow.clone().add(offset(a-.97,radius*(.24+.19*branchRng()),radius*.21));
        const bud=fork.clone().add(offset(a-.53,radius*.18,radius*.22));
        limb(elbow,fork,w*.21,w*.11,trunk,4);
        limb(fork,bud,w*.12,w*.03,trunk,4);
        cluster(bud,middle,radius,radius*.22,palette,branchRng,5);
      }
      const fingers=far?2:3;
      for(let j=0;j<fingers;j++) {
        const az=a+2.12*j+.53*rng();
        const finger = end.clone().add(offset(az,radius*(.13+.17*rng()),radius*(.02+.25*rng())));
        limb(end,finger,width*.14,width*.034,trunk,4);
        cluster(finger,middle,radius,radius*(.29+.14*rng()),palette,rng,far?6:mobile?7:10);
      }
    }
  }
  function mesh(data,material,name) {
    const geo = new T.BufferGeometry();
    for(const [attr,values,stride] of [['position',data.pos,3],['normal',data.normal,3],
                                      ['uv',data.uv,2],['color',data.col,3]]) {
      if(values) geo.setAttribute(attr,new T.Float32BufferAttribute(values,stride));
    }
    geo.setIndex(data.indices);
    const obj = new T.Mesh(geo,material);
    obj.name=name;
    obj.castShadow=obj.receiveShadow=data!==shade;
    g.add(obj);
    return obj;
  }
  mesh(bark,new T.MeshLambertMaterial({vertexColors:true}),'Central Square • trunks and branches');
  const fol = new T.MeshLambertMaterial({
    map:twigMap(T),vertexColors:true,side:T.DoubleSide,alphaTest:.42,
    emissive:0x101500,emissiveIntensity:.7
  });
  // Illuminate both sides of each spray with its lobe normal.
  fol.onBeforeCompile = program=>{
    program.fragmentShader=program.fragmentShader.replace('#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\nif (!gl_FrontFacing) normal = -normal;');
  };
  mesh(sprays,fol,'Central Square • leaf sprays');
  const contact = new T.MeshBasicMaterial({
    vertexColors:true,transparent:true,depthWrite:false,premultipliedAlpha:true,blending:T.MultiplyBlending
  });
  // Fade a white multiply pass toward the trunk, retaining pavement colour.
  for(let i=0;i<shade.col.length;i++)shade.col[i]=1-shade.col[i];
  mesh(shade,contact,'Central Square • tree contact');
}
