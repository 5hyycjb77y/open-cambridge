import * as T from 'three'

// Project wear in metres, including across the many individually sized boxes
// in the existing studies. Preserve the original paint and trim colours.
export async function detail(scene){
  const [paint,bark]=await Promise.all(['wood_peeling_paint_weathered','bark_willow'].map(async name=>{
    const t=await new T.TextureLoader().loadAsync('./light/'+name+'_diff.webp')
    t.wrapS=t.wrapT=T.RepeatWrapping
    t.anisotropy=4
    return t
  }))
  const seen=new Set()
  scene.traverseVisible(o=>{
    const m=o.material
    const trunk=o.name.includes('trunks and branches')
    if(!trunk&&(!m?.isMeshStandardMaterial||m.map||o.geometry.type!=='BoxGeometry'))return
    if(seen.has(m))return
    seen.add(m)
    const previous=m.onBeforeCompile,key=m.customProgramCacheKey()
    m.customProgramCacheKey=()=>key+(trunk?'|tree':'|paint')
    m.onBeforeCompile=function(shader,r){
      previous.call(this,shader,r)
      shader.uniforms.patina={value:trunk?bark:paint}
      const fragment=trunk?`
        vec3 pos=trunkSite;
        vec2 uvWood=vec2(pos.x+pos.z*.84,pos.y*.64);
        diffuseColor.rgb*=clamp(3.3*texture2D(patina,uvWood).rgb,.32,2.1);
      `:`
        vec2 uvWood=vec2(site.x+.87*site.z,site.y+.36*(site.x-site.z));
        vec3 fibre=texture2D(patina,uvWood*.93).rgb;
        float peeling=smoothstep(.415,.65,fibre.r);
        float dryFade=smoothstep(.08,.37,texture2D(patina,uvWood.yx*.22).g);
        float dust=.36+.64*dryFade;
        diffuseColor.rgb*=max(.52,.89+fibre.g*.44-dust*peeling*.27);
        diffuseColor.rgb+=vec3(.045,.024,.011)*peeling*dust;
        roughnessFactor=mix(roughnessFactor,.89,peeling*.53);
      `
      // Lambert derives vViewPosition via the normal chunks. For bark use a
      // separate varying so the shader also works without a normal map.
      if(trunk){
        shader.vertexShader='varying vec3 trunkSite;\n'+shader.vertexShader.replace('#include <project_vertex>',
          '#include <project_vertex>\n trunkSite=(modelMatrix*vec4(transformed,1.)).xyz;')
      }
      const chunk=trunk?'#include <color_fragment>':'#include <metalnessmap_fragment>'
      shader.fragmentShader=(trunk?'varying vec3 trunkSite;\n':'')+'uniform sampler2D patina;\n'+shader.fragmentShader.replace(chunk,
        chunk+fragment)
    }
  })
}
