import { districtPhotos } from "./summer-photos.mjs";
// One wall material per block. The finish index and a row-specific offset
// travel in the unused UV pair on solid faces, leaving picking and the
// positions of the original triangles intact.
import * as T from "three";
import { shaded } from "./avenue-light.mjs";

export const finishes = ["brick", "stone", "concrete", "metal", "wood", "glass", "stucco", "drum", "shingle", "banded block", "vertical siding", "painted block", "exposed aggregate", "painted brick", "plywood"];

const finish = `
  vec3 grid = cameraPosition - vViewPosition * mat3(viewMatrix);
  grid.y -= districtBase;
  vec3 N = vNormal * mat3(viewMatrix);
  vec2 axis = vec2(-N.z, N.x) * (gl_FrontFacing ? 1. : -1.);
  vec2 ft = vec2(dot(grid.xz, axis/max(length(axis),.001)), grid.y);
  ft.x += vUv.y;
  float kind = vUv.x;
  bool paving = kind>11.5 && kind<12.5 && abs(N.y)>.95;
  if(paving) ft = grid.xz;
  float px = max(.001,length(fwidth(ft))*.52);
  float fine = 1.-smoothstep(.025,.17,px);
  float course = 1.-smoothstep(.04,.165,px);
  float relief = 1.-smoothstep(.45,1.65,px);
  vec3 color = diffuseColor.rgb;
  float pore = aveGrain(floor(ft*24.))-.5;
  float streak = aveGrain(floor(ft*vec2(4.,.13)))-.5;
  float mottling = aveGrain(floor(ft*vec2(.46,.79)))-.5;
  bool paintedBrick = abs(kind-${finishes.indexOf("painted brick")}.0)<.5;
  if (kind<.5 || paintedBrick) {
    // Running bond, slight differences between firings and recessed mortar.
    vec2 q=ft/vec2(.68,.222);
    q.x+=.5*mod(floor(q.y),2.);
    float fired=aveGrain(floor(q));
    vec2 edge=(.5-abs(fract(q)-.5))*vec2(.68,.222);
    // Fade the narrow horizontal joints first. A 2.66-inch course
    // cannot be resolved when a pixel begins to span half a brick.
    vec2 footprint=fwidth(ft);
    vec2 mortar=(1.-smoothstep(vec2(0.),.019+footprint*.43,edge))
        * (1.-smoothstep(vec2(.089,.043),vec2(.224,.136),footprint));
    float joint=max(mortar.x,mortar.y);
    // On the shop at 896 the same blue paint covers the brick and
    // the mortar. Only the shallow relief shows through the paint.
    if (paintedBrick) {
      color*=1.+course*(fired-.5)*.092+fine*(pore*.143+streak*.044)-.236*joint;
    } else {
      color*=1.+course*(fired-.5)*.43+fine*(pore*.25+streak*.052);
      color=mix(color,vec3(.36,.304,.248),.49*joint+.055*(1.-course));
    }
    color*=1.-.15*fine*(1.-smoothstep(.01,.036,fract(q.y)*.222));
  } else if(kind<2.5 || (kind>4.5 && kind<5.5)) {
    // Alternating block joints or a regular grid of precast / enamel panels.
    bool stone=kind<1.5;
    vec2 size=stone?vec2(3.82,1.65):vec2(5.16,3.74);
    vec2 q=ft/size;
    if(stone) q.x+=.5*mod(floor(q.y),2.);
    vec2 edge=(.5-abs(fract(q)-.5))*size;
    float joint=1.-smoothstep(.008,.036+px*.7,min(edge.x,edge.y));
    float lot=aveGrain(floor(q))-.5;
    color*=1.+relief*(lot*(stone?.154:.07)-.31*joint)+fine*(pore*.13+streak*.08);
    color*=1.-.103*course*(1.-smoothstep(.0,.072,fract(q.y)*size.y));
    if(kind>4.5) color*=vec3(.82,.94,1.07);
  } else if(kind<4.5) {
    bool boards=kind>3.5;
    float q=boards?ft.y/.41:ft.x/.59;
    float lap=fract(q);
    float rib=1.-smoothstep(.04,.14+px*.83,min(lap,1.-lap));
    color*=1.+course*(.105*(lap-.5)-rib*.39)+fine*(pore*.076+streak*.086);
  } else if(abs(kind-${finishes.indexOf("plywood")}.0)<.5) {
    // Full-height sheets at XS House. The long cut through each veneer
    // opens into broad arches. Resolve the fine grain only at close range.
    float sheet=floor(ft.x*.25);
    float seed=aveGrain(vec2(sheet,vUv.y));
    float x=ft.x-4.*sheet;
    float y=ft.y+seed*13.;
    float bend=.107*sin(y*.72+seed*5.)+.043*sin(y*1.23+x*2.);
    float cut=length(vec2(x-1.-seed*2.+bend,1.95*sin(y*.174+seed*2.)));
    float wave=cut*17.+1.34*sin(cut*5.+y*.41)+.51*sin(5.*x-y);
    float ring=sin(wave)*.072-.09*smoothstep(.54,1.,sin(wave*1.68));
    float fiber=aveGrain(vec2(floor((ft.x+bend)*39.),sheet))-.5;
    float across=fwidth(ft.x);
    float seam=(1.-smoothstep(.004,.019+across*.49,min(x,4.-x)))
        *(1.-smoothstep(.058,.24,across));
    color*=1.+.235*(seed-.5)*relief-.55*seam+course*ring
        +fine*(.135*fiber+.072*pore+.038*streak);
  } else if(kind>11.5) {
    // Exposed aggregate at Prison Point. Break the rows of fine chips
    // across the casting streaks, fading them before they start to alias.
    vec2 chips=mat2(.83,.557,-.557,.83)*ft*13.2;
    chips.x+=aveGrain(vec2(1.,floor(chips.y)));
    vec2 cell=floor(chips);
    float piece=aveGrain(cell)-.5;
    float grain=1.-smoothstep(.017,.093,px);
    vec2 center=.32+.36*vec2(aveGrain(cell+26.),aveGrain(cell-15.));
    vec2 delta=(fract(chips)-center)*vec2(.91,1.14);
    float speck=1.-smoothstep(.17,.41+1.78*px,length(delta)+pore*.105);
    float casting=aveGrain(floor(ft*vec2(7.6,.073)))-.5;
    if(paving){
      color*=1.+.27*fine*pore+.043*relief*mottling+.28*grain*piece;
    }else{
      color*=1.+.104*relief*casting+.165*course*streak+.31*fine*pore;
      color*=1.+grain*(.22*piece+speck*(1.56*piece-.08));
      color+=grain*speck*max(0.,piece-.27)*vec3(.46,.52,.59);
    }
  } else if(kind>10.5) {
    // Painted 8 x 16 concrete units on the classroom returns. Keep the
    // shallow joints under the same coat of paint. Fade the two
    // directions independently on a wall seen at a grazing angle.
    vec2 size=vec2(4./3.,2./3.);
    vec2 q=ft/size;
    q.x+=.5*mod(floor(q.y),2.);
    vec2 edge=(.5-abs(fract(q)-.5))*size;
    vec2 span=fwidth(ft);
    vec2 groove=(1.-smoothstep(vec2(.003),.017+.37*span,edge))
        *(1.-smoothstep(vec2(.066),vec2(.233),span));
    color*=1.-.19*max(groove.x,groove.y)+.045*course*(aveGrain(floor(q))-.5)+.11*fine*pore;
  } else if(kind>9.5) {
    // The Beehive has narrow vertical siding with a small recessed
    // joint. Fade its grooves as they approach the width of a pixel.
    float board=ft.x/.442;
    float edge=(.5-abs(fract(board)-.5))*.442;
    float across=fwidth(ft.x);
    float joint=(1.-smoothstep(.004,.013+.41*across,edge))
      *(1.-smoothstep(.025,.131,across));
    float value=aveGrain(vec2(floor(board),7.))-.5;
    color*=1.+course*.078*value-joint*.43+fine*(pore*.104+streak*.051);
  } else if(kind>8.5) {
    // The fieldhouse has three courses of split-face concrete masonry
    // between the narrower, light bands. Offset each second bed joint.
    float lift=mod(ft.y-.316,7./3.);
    vec2 q=vec2(ft.x*.75,lift*1.5);
    q.x+=.5*mod(floor(q.y),2.);
    float band=smoothstep(2.-px,2.+px,lift)*(1.-smoothstep(2.333-px,2.333+px,lift));
    float along=(.5-abs(fract(q.x)-.5))*(4./3.);
    float bed=min((.5-abs(fract(q.y)-.5))*(2./3.),7./3.-lift);
    float joint=1.-smoothstep(.004,.026+.54*px,min(along,bed));
    float unitTone=aveGrain(floor(q)+vec2(0.,floor(ft.y*3./7.)*4.))-.5;
    color*=1.+course*unitTone*.21+fine*(pore*.63+streak*.087);
    color=mix(color,vec3(.46,.408,.335),.77*mix(.143,band,relief));
    color=mix(color,vec3(.39,.35,.31),.56*joint*course);
  } else if(kind>7.5) {
    // Cedar shingles in half-foot courses with uneven widths and butts.
    float row=floor(ft.y/.46), lap=fract(ft.y/.46);
    float along=ft.x/.52+aveGrain(vec2(row,3.))*7.;
    float cedar=aveGrain(vec2(floor(along),row))-.5;
    float gap=(.5-abs(fract(along)-.5))*.52;
    float butt=1.-smoothstep(.05,.15+px*.83,lap);
    float slit=1.-smoothstep(.008,.022+px*.6,gap);
    color*=1.+course*(.17*cedar+.07*(lap-.5)-.36*butt)-fine*.3*slit+fine*(pore*.07+streak*.08);
  } else if(kind>6.5) {
    // Horizontal casting lifts continue around the concrete parking ramps.
    float lift=mod(ft.y,11.94);
    float joint=min(abs(lift-3.83),min(lift,11.94-lift));
    float stripe=aveGrain(floor(vec2(ft.x*2.,ft.y/11.94)))-.5;
    color*=1.+.084*streak+.064*stripe+.19*fine*pore;
    color*=1.-relief*.48*(1.-smoothstep(.025,.086+px*.7,joint));
    color*=.86+.14*smoothstep(.0,1.98,11.94-lift);
  } else {
    color*=1.+pore*.184*fine+.045*streak*course;
  }
  float rain=aveGrain(floor(vec2(ft.x*1.58,vUv.y)))-.5;
  color*=1.+.036*mottling*course+.038*rain*relief;
  color*=.82+.18*smoothstep(.0,2.15+.39*rain,grid.y);
  diffuseColor.rgb=color;
`;

export function districtWall(field, mobile, photographs=false) {
  const wall = shaded(
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
    field,
    mobile,
    "district",
  );
  wall.defines = { USE_UV: "", DISTRICT_WALL: 1 };
  wall.userData.architecture = true;
  wall.defaultAttributeValues = { wallBase: [0] };
  if (photographs) wall.defines.SITE_PHOTOS = 1;
  const light = wall.onBeforeCompile;
  wall.onBeforeCompile = (shader) => {
    light(shader);
    shader.vertexShader =
      "attribute float wallBase; varying float districtBase;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n districtBase=wallBase;",
      );
    shader.fragmentShader = "varying float districtBase;\n" + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <color_fragment>",
      "#include <color_fragment>\n{" + finish + "}",
    );
    if (photographs) districtPhotos(shader);
  };
  return wall;
}
