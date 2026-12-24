// Small depth-aware pass shared by the local browser player and the capture.
export function lens(T,r,scene,camera){
 const size=new T.Vector2()
 if(!r.extensions.has('EXT_color_buffer_float'))return ()=>r.render(scene,camera)
 const target=new T.WebGLRenderTarget(16,16,{type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(16,16)})
 const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,.1,4);ortho.position.z=1
 // Only explicitly focused close-ups compile the extra depth samples.
 const focused=camera.userData.focusDistance>0
 const m=new T.ShaderMaterial({defines:focused?{FOCUSED:1}:{},uniforms:{
  focusDistance:{value:0},
  img:{value:target.texture},depth:{value:target.depthTexture},size:{value:size},
  near:{value:camera.near},far:{value:camera.far}
 },vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 coord;
 uniform sampler2D img,depth;
 uniform vec2 size;
 uniform float near,far;
 #ifdef FOCUSED
 uniform float focusDistance;
 #endif
 float Z(vec2 p){return near*far/(far-texture2D(depth,p).x*(far-near));}
 vec3 soft(vec3 c){return c/(1.+max(vec3(0.),c-.62)*.97);}
 void main(){
  vec2 p=coord;
  float z=Z(p);
  vec3 c=texture2D(img,p).rgb;
  vec3 bloom=vec3(0.);
  float occ=0.;
  vec2 dir=vec2(.57,.82);
  const mat2 spin=mat2(-.737369,.67549,-.67549,-.737369);
  for(int i=0;i<14;i++) {
    float u=(float(i)+.4)/14.;
    dir=spin*dir;
    vec2 o=dir*(.08+.92*u)*min(size.y*.03,size.y*.52/z)/size;
    float d=z-Z(p+o);
    float e=z-Z(p-o);
    float k=smoothstep(.018,.19,min(d,e)+max(d,e)*.75);
    occ+=k*(1.-smoothstep(.52,1.2,max(d,e)))*(1.-.65*u);
    vec3 b=texture2D(img,p+dir*size.y*(.0012+u*u*.025)/size).rgb;
    bloom+=min(max(b-.69,vec3(0.)),vec3(1.8))*(1.-u*.47);
  }
  #ifdef FOCUSED
  // Defocus follows inverse eye distance. Preserve a small tolerance around
  // the focus plane so laptop lettering and hands stay readable together.
  float delta=1./focusDistance-1./z;
  float radius=size.y*min(.014,max(0.,abs(delta)-.185)*(delta>0.?.021:.006));
  if(radius>.45) {
    float total=1.;
    for(int i=0;i<24;i++){
      dir=spin*dir;
      vec2 q=p+dir*radius*sqrt((float(i)+.5)/24.)/size;
      float w=1.-smoothstep(.03,.22,(z-Z(q))/z);
      c+=w*texture2D(img,q).rgb;
      total+=w;
    }
    c/=total;
  }
  #endif
  c*=max(.53,1.-occ*.076);
  float l=dot(c,vec3(.2126,.7152,.0722));
  c=mix(vec3(l),c,1.135);
  vec2 edge=(p-.5)*vec2(1.42,1.07);
  c*=1.13-.415*dot(edge,edge);
  c=soft(c+.025*bloom);
  c=pow(max(c,vec3(0.)),vec3(1.17,1.125,1.086));
  c+=vec3(.0015,.002,.004);
  c*=1.+.08*smoothstep(.05,.34,l);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`})
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),m))
 const draw=(enabled=true)=>{
  if(!enabled){if(target.width>16)target.setSize(16,16);r.render(scene,camera);return}
  if(focused)m.uniforms.focusDistance.value=camera.userData.focusDistance
  r.getDrawingBufferSize(size);target.setSize(size.x,size.y)
  r.setRenderTarget(target);r.render(scene,camera);r.setRenderTarget(null);r.render(screen,ortho)
 }
 draw.dispose=()=>{target.dispose();m.dispose();screen.children[0].geometry.dispose()}
 return draw
}
