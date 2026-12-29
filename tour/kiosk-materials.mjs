import * as T from 'three'

// A seeded tile in linear space. The shader samples it at different world
// scales so adjacent instances don't restart the grain at every joint.
function grain(){
  let state=317
  const data=new Uint8Array(512*512)
  for(let i=0;i<data.length;i++){
    state=(Math.imul(1664525,state)+1013904223)>>>0
    data[i]=state>>>24
  }
  const t=new T.DataTexture(data,512,512,T.RedFormat)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.generateMipmaps=true
  t.minFilter=T.LinearMipmapLinearFilter
  t.magFilter=T.LinearFilter
  t.needsUpdate=true
  return t
}

function weather(m,tile){
  m.onBeforeCompile=shader=>{
    shader.uniforms.grainTile={value:tile}
    shader.vertexShader='varying vec3 site;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      vec4 localSite=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        localSite=instanceMatrix*localSite;
      #endif
      site=(modelMatrix*localSite).xyz;
      #include <project_vertex>`)
    shader.fragmentShader='varying vec3 site; uniform sampler2D grainTile;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      vec2 p=site.xz+site.y*vec2(.72,-.93);
      float fleck=texture2D(grainTile,p*.74).r-.5;
      float stain=texture2D(grainTile,p*.008).r-.5;
      float wash=texture2D(grainTile,p*.0017).r-.5;
      float streak=texture2D(grainTile,site.xz*.043+site.y*.003).r-.5;
      float wet=smoothstep(-.17,.48,wash+.42*stain);
      float base=exp(-max(0.,site.y)*3.2);
      float road=1.-smoothstep(-.10,-.04,site.y);
      float paving=1.-smoothstep(.01,.03,abs(site.y));
      float grime=base*(1.-paving)*.25+wet*paving*.34;
      diffuseColor.rgb*=max(.24,1.+(.54+road*.75)*fleck+.22*stain+.18*wash+.12*streak-grime);
      roughnessFactor=clamp(roughnessFactor+.23*fleck+.09*stain-.39*wet*paving,.19,1.);
      // Dark painted metal extrusions and the cast-iron roof rim.
      float iron=(1.-smoothstep(.04,.085,max(diffuseColor.r,diffuseColor.g)))*smoothstep(.15,.32,site.y);
      roughnessFactor=mix(roughnessFactor,.39+.16*fleck,iron);
    `).replace('#include <metalnessmap_fragment>',`
      #include <metalnessmap_fragment>
      metalnessFactor=max(metalnessFactor,iron*.46);
    `)
  }
}

function glazing(street){
  return new T.ShaderMaterial({
    uniforms:{street:{value:street}},transparent:true,depthWrite:false,
    vertexShader:`varying vec3 vSite,vNormalW;
    void main(){
      mat4 m=modelMatrix*instanceMatrix;
      vSite=(m*vec4(position,1.)).xyz;
      vNormalW=normalize(mat3(m)*normal);
      gl_Position=projectionMatrix*viewMatrix*vec4(vSite,1.);
    }`,
    fragmentShader:`varying vec3 vSite,vNormalW;
    uniform sampler2D street;
    void main(){
      vec3 eye=normalize(cameraPosition-vSite);
      vec3 n=normalize(vNormalW+.003*vec3(sin(vSite.x*9.),sin(vSite.y*6.),0.));
      vec3 r=reflect(-eye,n);
      vec2 uv=vec2(.5+atan(r.z,r.x)/6.283185,.5+asin(clamp(r.y,-1.,1.))/3.141593);
      vec3 outside=texture2D(street,uv).rgb;
      float fresnel=.095+.86*pow(1.-abs(dot(n,eye)),5.);
      float canopy=smoothstep(.18,.43,r.y);
      vec3 reflected=mix(outside*2.25,vec3(.066,.054,.04),canopy);
      gl_FragColor=vec4(reflected*vec3(.87,1.,1.05)+vec3(.009,.018,.022),.31+fresnel*.69);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  })
}

export function finish(scene,sky,street){
  sky.mapping=T.EquirectangularReflectionMapping
  street.wrapS=T.RepeatWrapping
  scene.environment=scene.background=sky
  scene.backgroundIntensity=1.35
  scene.environmentIntensity=.49
  scene.fog=new T.FogExp2(0xb2bfc9,.005)
  const windows=street.clone()
  windows.mapping=T.EquirectangularReflectionMapping
  windows.needsUpdate=true
  const tile=grain(), glass=glazing(street)
  scene.traverse(o=>{
    if(o.isDirectionalLight){
      o.color.set(0xffe4c6)
      o.position.set(-21,14,15)
      o.intensity=3.1
      o.shadow.mapSize.set(4096,4096)
      Object.assign(o.shadow.camera,{left:-24,right:24,top:20,bottom:-18})
      o.shadow.camera.updateProjectionMatrix()
      o.shadow.normalBias=.009
      o.shadow.bias=-.00007
    }
    if(o.isHemisphereLight)o.intensity=.44
    if(o.isPointLight)o.intensity*=.72
    if(o.isSprite)o.material.opacity*=.38
    const m=o.material
    if(o.name.includes('leaf sprays')){
      // Preserve each contributor's branching and crown position.
      const c=o.geometry.attributes.color
      for(let i=0;i<c.count;i++){
        const y=c.getY(i)
        c.setXYZ(i,c.getX(i)*.51+y*.045,y*.46,c.getZ(i)*.83+y*.061)
      }
    }
    if(m?.isShaderMaterial && o.geometry.type==='SphereGeometry')o.visible=false
    if(m?.uniforms?.panorama)o.material=glass
    if(m?.isMeshStandardMaterial){
      if(m.map?.image?.width===256 && m.map.image.height===384){
        // Existing six blind patterns remain visible behind the sky reflection.
        m.envMap=windows
        m.roughness=.095
        m.metalness=.47
        m.envMapIntensity=1.65
      } else weather(m,tile)
    }
  })
}
