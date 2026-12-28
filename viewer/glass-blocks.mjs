// Translucent glass masonry. One pane over the whole opening still has
// one survey owner. Compute the recessed mortar and curved edges in feet,
// with enough filtering to fade individual blocks at street distance.
export const glassBlock = 10;
export const glassBlockGLSL = `
  #ifdef BLOCK_GLASS
  vec3 blockLight(vec3 eye,vec3 n,vec3 tangent,float id,float pixel) {
    vec2 steps = max(vec2(1.),floor(pane.xy*1.5+.5));
    vec2 wall = localUV*steps;
    vec2 tile = floor(wall);
    vec2 q = fract(wall)-.5;
    float cell = oc_hash(tile+vec2(id*57.3,id*97.1));
    float edge = .5-max(abs(q.x),abs(q.y));
    float width = max(.004,pixel*2.53);
    float detail = 1.-smoothstep(.072,.36,width);
    float joint = 1.-smoothstep(.027-width,.027+width,edge);
    float groove = smoothstep(.018,.07,edge)*(1.-smoothstep(.06,.16,edge));
    float ripple = sin(q.x*17.+cell*4.)*cos(q.y*15.+cell*2.);
    vec2 tilt = (q*(.15+.77*groove)+vec2(cell-.5,ripple)*.051)*detail;
    vec3 normal = normalize(n+tangent*tilt.x+vec3(0.,tilt.y,0.));
    vec3 bounce = reflect(eye,normal);
    vec3 view = cityMirror(point-vec3(0.,floorY,0.),n,bounce,pixel);
    float daylight = (1.-dark*.89)*(.71+.29*max(0.,dot(normal,towardSun)));
    float watts = (.9+.1*id)*dark;
    vec3 body = vec3(.054,.083,.062)*daylight+vec3(.183,.156,.094)*watts;
    body *= 1.+detail*(.26*(cell-.5)+.084*ripple-.59*groove);
    float glancing = 1.-clamp(dot(-eye,normal),0.,1.);
    vec3 glass = body+view*vec3(.52,.66,.59)*(.17+.58*pow(glancing,3.));
    float shine = max(0.,dot(normal,normalize(vec3(-.44,.62,.35)+n)));
    glass += vec3(.24,.33,.29)*detail*groove*(.22+.78*shine)*(daylight+.18*watts);
    vec3 mortar = vec3(.276,.265,.212)*(daylight+.33*watts);
    return mix(glass,mortar,mix(.091,joint,detail));
  }
  #endif
`;
