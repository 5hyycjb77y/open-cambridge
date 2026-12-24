// Project the eye ray into a shallow room for each window. The original model
// supplies paired triangles on sashes, plus unpaired faces on the longer walls.
export function glazing(T,mesh) {
  const g=mesh.geometry, p=g.getAttribute('position')
  const rooms=new Float32Array(p.count*4)
  const v=i=>new T.Vector3().fromBufferAttribute(p,i)
  const uv=[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]
  for(let i=0;i+5<p.count;i+=3){
    const a=v(i),b=v(i+1),c=v(i+2),d=v(i+5)
    if(!a.equals(v(i+3))||!c.equals(v(i+4)))continue
    const width=a.distanceTo(b),height=d.y-a.y
    if(width<.5||width>3.6||height<.6||height>7.1||Math.abs(b.y-a.y)>.1)continue
    for(let j=0;j<6;j++)rooms.set([...uv[j],width,height],4*(i+j))
    i+=3
  }
  g.setAttribute('roomFace',new T.BufferAttribute(rooms,4))
  const m=mesh.material
  m.color.setHex(0x557893)
  m.metalness=.72
  m.roughness=.105
  m.envMapIntensity=1.25
  m.onBeforeCompile=shader=>{
    const vary='varying vec4 room; varying vec3 xyz; varying vec3 outward;\n'
    shader.vertexShader='attribute vec4 roomFace;\n'+vary+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nroom=roomFace;xyz=position;outward=normal;')
    shader.fragmentShader=vary+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      vec3 tangentRoom=normalize(vec3(outward.z,.0001,-outward.x));
      vec2 wall=vec2(dot(tangentRoom,xyz),xyz.y-5.7)/vec2(3.6,3.85);
      bool sash=room.z>.1;
      vec2 p=sash?room.xy:fract(wall);
      vec2 bay=sash?room.zw:vec2(3.6,3.85);
      float seed=sash?fract(vColor.r*17.37):fract(41.71*sin(dot(floor(wall),vec2(8.75,2.345))));
      float on=sash?smoothstep(.52,.57,vColor.r):smoothstep(.53,.66,seed);
      vec3 toRoom=normalize(xyz-cameraPosition);
      vec3 dir=vec3(dot(tangentRoom,toRoom),toRoom.y,abs(dot(outward,toRoom))) / vec3(bay,3.75);
      vec3 t=(step(vec3(0.),dir)-vec3(p,0.))/(dir+vec3(.00001));
      float hit=max(0.,min(t.z,min(t.x,t.y)));
      vec3 q=vec3(p,0.)+dir*hit;
      float ceiling=step(.998,q.y);
      float rear=step(.998,q.z);
      float lamp=(1.-smoothstep(.057,.083,abs(fract(q.z*2.30+.15)-.52)))
         *(1.-smoothstep(.30,.34,abs(q.x-.50)))*ceiling;
      float band=fract(q.x*6.+seed);
      float shelf=step(.095,band)*step(.09,fract(q.y*5.))*rear*step(q.y,.68);
      float corner=smoothstep(.0,.24,min(min(p.x,1.-p.x),min(p.y,1.-p.y)));
      float lum=.12+.42*q.y+.13*rear-.10*ceiling-.24*shelf;
      // At plaza level, suspended lights, desks and alternating shelves sit
      // behind the original curtain wall. Leave a cool reflection at its edge.
      float workroom=(1.-float(sash))*step(5.69,xyz.y)*(1.-step(12.9,xyz.y));
      float fixture=(1.-smoothstep(.018,.029,abs(q.y-.807)))*
        step(.15,fract(q.x*2.))*rear;
      float desk=step(.027,abs(q.y-.3))*step(q.y,.3)*rear;
      float bookcase=step(.62,q.x)*step(.23,q.y)*step(q.y,.67)*rear;
      float books=step(.32,fract(q.x*21.73))*step(.15,fract(q.y*11.));
      float tasklight=.32+.25*seed+.23*sin(6.28*q.x+seed*3.);
      on=mix(on,.55+.44*seed,workroom);
      lum=mix(lum,tasklight*(.48+.56*q.y)*(1.-.87*desk)*
        (1.-.63*bookcase*books)+1.14*fixture,workroom);
      float mullion=1.-smoothstep(.0,.008,min(p.x,1.-p.x));
      lum*=.68+.32*corner;
      vec3 glow=mix(vec3(1.16,.60,.255),vec3(.94,.76,.49),seed);
      totalEmissiveRadiance+=mix(vec3(.06,.093,.118)*(lum+.14*lamp),
        glow*(lum*(.58+seed*.58)+lamp*1.82),on)*(1.-.66*mullion);
    `)
  }
}
