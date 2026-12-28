// Tall panes with a second surface of horizontal blinds behind the glass.
// The sill and header are real trim. The shader covers only the glazing.
export const screenedGlass = 11;
export const smokedBlinds = 12;
export const screenedGlassGLSL = `
  #ifdef SCREENED_GLASS
  vec3 screenedPane(bool tinted,vec3 n,vec3 reflected,vec3 ray,vec2 at,vec2 size,float id,float pixel) {
    // The coarse reflection map assigns the height of the pavilion to
    // the whole lot. Advance the ray past its lower terrace before tracing.
    vec3 r = normalize(reflected);
    vec3 startPoint = point-vec3(0.,floorY,0.)+r*(tinted?0.:13.2/max(.39,ray.z));
    vec3 view = cityMirror(startPoint,n,r,pixel);
    float glancing = 1.-clamp(ray.z,0.,1.);
    float bounce = mix(.218,.6,pow(glancing,2.82));
    // Project a ray onto the blind about four inches behind the pane.
    // Extend the bound beyond grazing angles to avoid whipping the pattern.
    vec2 screen = at+ray.xy*.105/max(.19,ray.z);
    float openness = fract(id*31.16+.59);
    float down = step(.25,openness);
    float y = screen.y/(tinted?.07:.054);
    float detail = 1.-smoothstep(.004,.041,pixel);
    float blade = smoothstep(.15,.31,fract(y))*(1.-smoothstep(.82,.96,fract(y)));
    if (tinted) {
      // The lower office has gray slats behind dark glass. Filter the
      // narrow gaps in the distance without drawing a mesh per blade.
      vec3 body = vec3(.033,.035,.032)*(.32+.68*(1.-dark));
      body *= .84+detail*(blade-.62)*1.19;
      return mix(body,view*vec3(.42,.44,.46),bounce);
    }
    float shade = .79+detail*(blade-.62)*.84;
    float depth = clamp((screen.y+size.y)/(2.*size.y),0.,1.);
    vec3 skyLight = vec3(.075,.113,.124)*(.55+.45*depth);
    skyLight *= mix(.52,.90+.25*openness,down);
    float warm = smoothstep(.09,.72,dark);
    vec3 glow = mix(vec3(.45,.304,.14),vec3(1.26,.873,.401),depth);
    glow *= .74+.3*openness+.1*down;
    vec3 inside = mix(skyLight,glow,warm)*mix(1.,shade,down);
    // Narrow shadow along the two vertical beads, softened in the distance.
    float edge = size.x-abs(at.x);
    inside *= .58+.42*smoothstep(.0,.047+pixel,edge);
    return mix(inside,view*vec3(.481,.681,.702),bounce);
  }
  #endif
`;
