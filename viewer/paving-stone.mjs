// Survey units here are local feet. Only the projected UVs rotate. The
// corners, holes, slope and picking triangles remain those of the walk.
import { pavingGLSL, pavingGrain } from "./paving-grain.mjs";
import covers from "../walk/paving-covers.json" with { type: "json" };
import surveyed from "../walk/sidewalk-grates.json" with { type: "json" };

const directions = new WeakMap();
export function slabAxis(ring) {
  if (directions.has(ring)) return directions.get(ring);
  // Vote for the dominant pair of perpendicular directions using a
  // fourth-angle mean. Opposite edges and the short returns reinforce
  // the long edges. A rounded corner cannot steer an entire slab field.
  let a = 0,
    b = 0;
  for (let i = 0; i < ring.length; i += 2) {
    const j = (i + 2) % ring.length;
    const x = ring[j] - ring[i],
      y = ring[j + 1] - ring[i + 1];
    const l2 = x * x + y * y;
    if (!l2) continue;
    const s = x * x - y * y,
      t = 2 * x * y;
    a += (s * s - t * t) / l2;
    b += (2 * s * t) / l2;
  }
  const angle = Math.atan2(b, a) / 4;
  const axis = [Math.cos(angle), Math.sin(angle)];
  directions.set(ring, axis);
  return axis;
}

// A lid is a 32-sided fan. This preserves the round silhouette even in a
// cutaway mode that replaces the detailed materials with transparent ones.
// The grid records only the center, not the ironwork or its dimensions.
export function roadCovers(append, x, y, radius = 445) {
  for (const [a, b, , river] of covers) {
    const east = a / 10,
      north = b / 10;
    if (x == null ? !river : (x - east) ** 2 + (y - north) ** 2 > radius ** 2) continue;
    append(east, north);
  }
}
export function coverFan(x, y, emit, indices) {
  const start = emit(x, y, 0, 0);
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16;
    const u = Math.cos(a),
      v = Math.sin(a);
    emit(x + 1.38 * u, y + 1.38 * v, u, v);
    indices.push(start, start + i + 1, start + ((i + 1) % 32) + 1);
  }
}

// Street drains sit flush in the road. The City supplies the center and ID.
// The bearing follows the curb and a few feet at most separate the drawing
// from the mapped point. Half a grate is a foot, plus the edge of its frame.
const drainHalf = 1.12;
export function streetDrains(append, drains, x, y, radius = 350) {
  for (const [a, b, , bearing, shift] of drains) {
    if ((a / 10 - x) ** 2 + (b / 10 - y) ** 2 > radius ** 2) continue;
    const u = Math.cos(bearing / 1e5),
      v = Math.sin(bearing / 1e5);
    append((a - v * shift) / 10, (b + u * shift) / 10, u, v);
  }
}
export function drainPlate(x, y, u, v, emit, indices) {
  const [a, b, c, d] = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) =>
    emit(x + drainHalf * (u * s - v * t), y + drainHalf * (v * s + u * t), s, t));
  indices.push(a, b, c, a, c, d);
}

// Outlines from City survey drawings, mostly vents above the Red Line. The
// frame is flat iron and the bars inside it use their own surface tag.
export function sidewalkGrates(quad, x, y, radius = 350) {
  for (const [a, b, length, width, bearing] of surveyed.grates) {
    const east = a / 10,
      north = b / 10;
    if ((east - x) ** 2 + (north - y) ** 2 > radius ** 2) continue;
    const u = Math.cos(bearing / 1e5),
      v = Math.sin(bearing / 1e5);
    for (const [inset, bars] of [[0, false], [0.16, true]]) {
      const s = length / 20 - inset,
        t = width / 20 - inset;
      quad([[-s, -t], [s, -t], [s, t], [-s, t]].map(([p, q]) =>
        [east + u * p - v * q, north + v * p + u * q, p, q]), bars);
    }
  }
}

// The same outlines as flat rings, for paving laid over the City sidewalk.
export const grateRings = surveyed.grates.map(([a, b, length, width, bearing]) => {
  const u = Math.cos(bearing / 1e5) / 2,
    v = Math.sin(bearing / 1e5) / 2;
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([s, t]) =>
    [a + u * s * length - v * t * width, b + v * s * length + u * t * width]);
});

export const stoneGLSL = `
vec3 pvConcrete(vec2 p, vec2 grid) {
  vec2 f = fract(grid);
  vec2 dist = min(f,1.-f)*5.;
  float joint = min(dist.x,dist.y);
  float aa = clamp(length(fwidth(p))*.39,.007,.19);
  float near = 1.-smoothstep(.07,.51,length(fwidth(p)));
  vec4 sand = texture2D(pvBed,p*.109);
  vec4 haze = texture2D(pvBed,p*.019);
  vec4 bloom = texture2D(pvBed,p*.0037);
  float slab = pvHash(floor(grid));
  vec3 tone = mix(vec3(.439,.428,.400),vec3(.604,.555,.474),.16+.73*slab);
  float age = .34*(bloom.b-.5) + .28*(haze.b-.5);
  float broom = texture2D(pvBed,grid*vec2(.016,.39)).g-.5;
  joint += .018*(sand.g-.5) + .008*(haze.g-.5);
  float edge = 1.-smoothstep(.105,.155+aa,joint);
  float cut = 1.-smoothstep(.011,.024+aa,joint);
  float lip = smoothstep(.015,.038+aa,joint)*(1.-smoothstep(.049,.078+aa,joint));
  float cracks = haze.a*smoothstep(.53,.93,bloom.b+slab*.27);
  tone *= 1.+age+.31*(sand.r-.475)+near*(broom*.124 - cracks*.54);
  tone *= 1. + near*(edge*.061 + lip*.126 - cut*.75);
  return tone;
}
vec3 pvClay(vec2 p,vec2 feet) {
  // Running bond. A small dark recess, a lightly rolled lip and slightly
  // rounded corners keep individual pavers readable in grazing light.
  vec2 q=feet*vec2(1.5,3.);
  q.x+=.5*floor(q.y);
  vec2 side=(.5-abs(fract(q)-.5))*vec2(.667,.333);
  float gap = min(side.x,side.y);
  float aa = clamp(length(fwidth(p))*.36,.002,.067);
  vec4 grit = texture2D(pvBed,p*.07);
  float brick=pvHash(floor(q));
  float stain = texture2D(pvBed,p*.0062).b-.5;
  gap -= .008*grit.g + .008*(1.-smoothstep(.0,.031,max(side.x,side.y)));
  float mortar=1.-smoothstep(.001,.013+aa,gap);
  float roll=1.-smoothstep(.003,.035+aa,gap);
  vec3 tone = mix(vec3(.222,.071,.046),vec3(.445,.186,.099),brick);
  tone = mix(tone*(1.+.165*roll),vec3(.106,.074,.059),mortar);
  tone = mix(tone,vec3(.314,.119,.074),smoothstep(.08,.42,length(fwidth(p))));
  return tone*(1.+.39*(grit.r-.47)+.51*stain);
}
vec3 pvGranite(vec3 base,vec2 p,float s,float height) {
  float aa = clamp(fwidth(s)*.48,.006,.36);
  vec4 mineral=texture2D(pvBed,p*.13+vec2(.0,height*.19));
  float edge = abs(fract(s/6.85)-.5)*6.85;
  float joint = 1.-smoothstep(.012,.051+aa,edge + .018*(mineral.g-.5));
  float stain = texture2D(pvBed,p*.029).b;
  float tone = pvHash(vec2(floor(s/6.85+.5),71.));
  float runoff = 1.-smoothstep(.03,.31,height);
  return base * (1.+.72*(mineral.r-.47)+.23*(mineral.g-.5)+.22*(tone-.5)+.24*(stain-.5))
              * (1.-.53*runoff) * (1.-.69*joint*(1.-smoothstep(.1,.42,aa)));
}
vec3 pvIron(vec2 p,vec2 q) {
  float r = length(q), aa = clamp(fwidth(r)*.61,.004,.15);
  vec4 grit = texture2D(pvBed,p*.112);
  float rot = pvHash(floor(p-q*1.38+.01));
  vec2 tile = mat2(.8,-.6,.6,.8)*q*9.;
  vec2 f = abs(fract(tile)-.5);
  float waffle = smoothstep(.225,.36+aa,max(f.x,f.y));
  float band = 1.-smoothstep(.026,.036+aa,abs(r-.59));
  float keyhole = 1.-smoothstep(.037,.049+aa,length(vec2(abs(q.x)-.51,q.y)));
  float fine = 1.-smoothstep(.017,.105,length(fwidth(q)));
  vec3 iron = mix(vec3(.063,.064,.064),vec3(.089,.065,.049),rot);
  iron *= 1.+fine*(.59*waffle-.33+band*.79-keyhole*.81)+.29*(grit.g-.5);
  float seat=1.-smoothstep(.014,.028+aa,abs(r-.726));
  float rim=1.-smoothstep(.018,.025+aa,abs(r-.78));
  iron *= 1.+rim*.77 - seat*.93;
  vec3 seal=mix(vec3(.044,.038,.034),vec3(.090,.083,.078),smoothstep(.88,1.,r))*(.59+grit.r);
  return mix(iron,seal,smoothstep(.827,.864+aa,r+.056*(grit.g-.5)));
}
vec3 pvDrain(vec2 p,vec2 q) {
  // Five by five hooded openings, as in DPW details 2604.2 and 2604.6.
  vec2 ft = q*1.12, cell = (ft+.94)/.376, f = fract(cell);
  float aa = clamp(length(fwidth(ft))*.6,.004,.3);
  vec4 grit = texture2D(pvBed,p*.112);
  float rot = pvHash(floor(p-ft+.01));
  float reach = max(abs(ft.x),abs(ft.y));
  vec2 bar = min(f,1.-f)*.376;
  float slot = smoothstep(.034,.040+aa,bar.x)*smoothstep(.030,.036+aa,bar.y)*(1.-smoothstep(.93,.94+aa,reach));
  // Each hood slopes from its lip into the dark opening behind it.
  float hood = smoothstep(.52,.60+aa,f.y);
  vec3 iron = mix(vec3(.105,.104,.101),vec3(.135,.094,.066),rot)*(.78+.62*grit.g);
  vec3 tone = mix(iron*1.22,mix(vec3(.007,.008,.009),iron*.62,hood),slot);
  // Blend to an even gray before the openings alias in the distance.
  tone = mix(tone,iron*.62,smoothstep(.10,.30,length(fwidth(ft)))*(1.-smoothstep(.93,.97,reach)));
  float seat = 1.-smoothstep(.012,.022+aa,abs(reach-.985));
  tone *= 1.-.82*seat;
  vec3 seal = mix(vec3(.044,.038,.034),vec3(.090,.083,.078),grit.b)*(.59+grit.r);
  return mix(tone,seal,smoothstep(1.055,1.075+aa,reach+.03*(grit.g-.5)));
}
`;

// Bearing bars span the short side, tied by cross rods and split into panels.
const grateGLSL = `
vec3 pvGrating(vec2 p,vec2 ft) {
  vec4 grit = texture2D(pvBed,p*.112);
  float pixel = length(fwidth(ft)), aa = clamp(pixel*.6,.002,.1);
  float bar = abs(fract(ft.x/.12)-.5)*.12;
  float rod = abs(fract(ft.y/.5)-.5)*.5;
  float panel = abs(fract(ft.x/3.+.5)-.5)*3.;
  float metal = max(1.-smoothstep(.016,.018+aa,bar),.8*(1.-smoothstep(.014,.016+aa,rod)));
  vec3 iron = mix(vec3(.150,.152,.150),vec3(.172,.135,.104),texture2D(pvBed,p*.021).b)*(.70+.62*grit.g);
  // The open share takes over once single bars are finer than a pixel.
  metal = mix(metal,.32,smoothstep(.022,.07,pixel));
  metal = max(metal,1.-smoothstep(.045,.05+aa,panel));
  return mix(vec3(.010,.011,.012),iron,metal);
}
`;

// Surface tags in the otherwise unused UVs of the solid batch keep paint,
// granite and iron in one draw call. Water uses the untagged path.
export function streetStone(shader) {
  shader.uniforms.pvBed = { value: pavingGrain() };
  shader.vertexShader =
    "varying vec2 pvTag;\n" +
    shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\npvTag=uv;");
  shader.fragmentShader =
    "varying vec2 pvTag;\n" +
    pavingGLSL +
    stoneGLSL +
    grateGLSL +
    shader.fragmentShader.replace(
      "#include <color_fragment>",
      `
      #include <color_fragment>
      vec3 surface = cameraPosition - vViewPosition * mat3(viewMatrix);
      if(pvTag.y>=2.9 && pvTag.y<=5.1)
        diffuseColor.rgb = pvIron(surface.xz,vec2(pvTag.x,4.-pvTag.y));
      else if(pvTag.y>=6.9 && pvTag.y<=9.1)
        diffuseColor.rgb = pvDrain(surface.xz,vec2(pvTag.x,pvTag.y-8.));
      else if(pvTag.y>=11. && pvTag.y<=13.)
        diffuseColor.rgb = pvGrating(surface.xz,vec2(pvTag.x,(pvTag.y-12.)*8.));
      else if(pvTag.y<-.5) diffuseColor.rgb = pvGranite(diffuseColor.rgb,surface.xz,pvTag.x,pvTag.y+1.);
      else if(abs(pvTag.y-1.)<.08) diffuseColor.rgb = pvGranite(diffuseColor.rgb,surface.xz,pvTag.x,surface.y);
      else if(abs(pvTag.y-2.)<.08 || (surface.y>.012 && surface.y<.04)) diffuseColor.rgb = pvPaint(diffuseColor.rgb,surface.xz);
    `,
    );
}

export function sidewalkStone(shader) {
  shader.uniforms.pvBed = { value: pavingGrain() };
  // A constant tag per polygon survives the cut along the terrain lattice.
  // Untagged paths and other studies use the previous finish.
  shader.vertexShader = "attribute float pavingType; varying float pvKind;\n" +
    shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\npvKind=pavingType;");
  shader.fragmentShader =
    "varying float pvKind;\n" + pavingGLSL +
    stoneGLSL +
    shader.fragmentShader.replace(
      "#include <color_fragment>",
      `
      #include <color_fragment>
      vec3 pAve = cameraPosition - vViewPosition * mat3(viewMatrix);
      vec2 ave = pAve.xz - vec2(2187.6,4507.);
      vec2 st = mat2(-.782,.623,-.623,-.782) * ave;
      float clay = (1.-smoothstep(56.,91.,abs(st.y))) *
          smoothstep(-1110.,-920.,st.x)*(1.-smoothstep(510.,590.,st.x));
      // The MIT study has a thin band of red clay, except across Lobby 7.
      vec2 mit = pAve.xz - vec2(5008.,6873.);
      vec2 campus = mat2(.41,.912,.912,-.41) * mit;
      if (abs(campus.x)<255. && abs(campus.y)<62.) {
        float border = abs(abs(campus.y)-35.8);
        clay = (1.-smoothstep(2.84,2.96,border)) * smoothstep(22.,23.,abs(campus.x));
        st = campus;
      }
      // Mapped concrete and brick take precedence over the old corridor
      // estimate, except for the narrow hand-drawn Lobby 7 edging.
      if(pvKind>.5 && !(abs(campus.x)<255. && abs(campus.y)<62. && clay>0.)) {
        clay = float(pvKind>1.5 && pvKind<2.5);
        st = vMapUv*5.;
      }
      if(pvKind>2.5) {
        vec4 grit = texture2D(pvBed,pAve.xz*.092);
        vec4 dust = texture2D(pvBed,pAve.xz*.017);
        if(pvKind>4.5) {
          // Granular playground surfaces have no expansion joints.
          // The path, loose fill and colored inlays share a material.
          vec4 bits=texture2D(pvBed,pAve.xz*.182);
          vec3 pigment=diffuseColor.rgb;
          #ifdef USE_COLOR
            pigment=vColor.rgb;
          #endif
          float grain=.31+.36*grit.g+.71*bits.r+.19*dust.b;
          diffuseColor.rgb=pigment*grain*(1.-.31*bits.a);
        } else if(pvKind>3.5) {
          // Open planting beds sit just above the grass infill.
          vec3 earth=mix(vec3(.061,.032,.017),vec3(.18,.108,.052),dust.b);
          diffuseColor.rgb=pvDebris(earth*(.24+grit.r+grit.g*.64),pAve.xz,1.,length(fwidth(pAve.xz)));
        } else {
          vec3 asphalt=mix(vec3(.083,.084,.085),vec3(.196,.179,.157),dust.b);
          diffuseColor.rgb=asphalt*(.42+grit.r+grit.g*.24)*(1.-.56*dust.a);
        }
      } else {
        vec3 concrete = pvConcrete(pAve.xz,vMapUv);
        diffuseColor.rgb = mix(concrete,pvClay(pAve.xz,st),clay);
        #ifdef USE_COLOR
          // Painted school courts retain the surface grain and their own pigment.
          if (pvKind < -.5) diffuseColor.rgb = vColor.rgb * (.66 + .68 * concrete);
        #endif
      }
    `,
    );
}
