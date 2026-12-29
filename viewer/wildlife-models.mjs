// Original illustrations in US survey feet. +X is forward. Build once per
// species and distance. Every feather in a wing shares its one draw call.
import * as T from "three";

const { sin, cos, PI } = Math;
const ink = 0x14171c, ivory = 0xf5eee1, brown = 0x755337, gold = 0xe0a247;

export function animal(kind, close) {
  const pieces = [];
  let part;
  const start = (joint, x = 0, y = 0, z = 0) => {
    if (!close && part) return;
    pieces.push(part = { joint, pivot: new T.Vector3(x, y, z), points: [], colors: [], indices: [] });
  };
  // Sweep an elliptical section along a line. Bake a soft underside
  // occlusion gradient into the albedo before the scene lights it.
  function form(a, b, height, width, color, profile = 0, small = false) {
    const ax = new T.Vector3(...a), dir = new T.Vector3(...b).sub(ax);
    const side = Math.abs(dir.z) > .95 * dir.length() ? new T.Vector3(1,0,0) : new T.Vector3(0,0,1);
    const up = new T.Vector3().crossVectors(side, dir).normalize();
    side.crossVectors(dir, up).normalize();
    const { points, colors, indices } = part;
    const origin = points.length / 3, tint = new T.Color(color);
    const count = small ? (close ? 6 : 4) : (close ? 12 : 7), steps = profile ? 1 : count / 2 | 0;
    for (let i = 0; i <= steps; i++) {
      const t = profile ? i : (1 - cos(PI * i / steps)) / 2;
      const r = profile ? (i ? profile : 1) : Math.max(.003, sin(PI * i / steps));
      for (let j = 0; j < count; j++) {
        const angle = j * PI * 2 / count;
        const v = ax.clone().addScaledVector(dir, t).addScaledVector(up, cos(angle) * height * r)
          .addScaledVector(side, sin(angle) * width * r);
        points.push(v.x, v.y, v.z);
        const light = (.81 + .19 * cos(angle) * r) * (.965 + .035 * sin(i * 37 + j * 79));
        colors.push(tint.r * light, tint.g * light, tint.b * light);
        if (i) {
          const p = origin + (i - 1) * count + j, q = origin + (i - 1) * count + (j + 1) % count;
          indices.push(p, q, p + count, p + count, q, q + count);
        }
      }
    }
  }
  const oval = (x, y, z, l, h, w, tint, small = false) =>
    form([x - l, y, z], [x + l, y, z], h, w, tint, 0, small);
  const rod = (a, b, r, tint, taper = 1) => form(a, b, r, r, tint, taper, true);
  const eye = (x, y, z, r, tint) => {
    if (!close) return;
    for (const s of [-1, 1]) {
      oval(x, y, z*s, r, r, .54*r, tint, true);
      oval(x + r*.12, y, (z + r*.32)*s, r*.71, r*.73, r*.39, 0x0c0907, true);
      oval(x + r*.3, y + r*.3, (z + r*.67)*s, r*.16, r*.16, r*.11, ivory, true);
    }
  };
  const turkey = kind === "turkey", heron = kind === "heron", goose = kind === "goose";
  start("body");
  if (turkey || goose || heron) {
    const y = turkey ? 1.27 : heron ? 1.58 : .29;
    const coat = turkey ? 0x45342d : heron ? 0x8694a0 : 0x837263;
    const top = turkey ? 0x24322e : heron ? 0x6d7c8a : 0x504136;
    const underside = turkey ? 0x342725 : heron ? 0xd9dada : 0xddd3be;
    oval(0,y,0,1.02, turkey ? .59 : .44, turkey ? .49 : .44, coat);
    oval(.12,y-.14,0,.9,turkey ? .47 : .36,.405,underside);
    form([-.96,y+.19,0],[.6,y+.15,0],.33,.41,top);
    if (turkey) {
      // Broad barred tail. A light terminal band and dark subterminal bar.
      const n = close ? 14 : 6;
      for (let j = -n; j <= n; j++) {
        const a = j / n * 1.08, x = -.72 - .83*cos(a), h = y+.2+.86*cos(a), z = .96*sin(a);
        form([-.47,y+.07,0],[x,h,z],.084,.095,brown,.94,true);
        if (close) {
          rod([x+.15,h-.14,z*.83],[x,h,z],.097,0x2b211e,.8);
          rod([x,h,z],[x-.046,h+.044,z*1.05],.081,0xb38659,.8);
        }
      }
      if (close) rod([.89,y+.03,0],[.98,y-.42,0],.065,ink,.44);
    } else form([-.75,y+.1,0],[-1.31,y+.21,0],.11,.18,ink,1.1,true);
    for (const s of [-1,1]) {
      form([-1.08,y-.01,.29*s],[.58,y+.13,.29*s],.31,.2,top);
      if (close) for (let j=0;j<12;j++) {
        const x = -.91+j*.1, v = .185*Math.sin(j*.26);
        form([x-.15,y-.15,.416*s],[x+.42,y+v,.47*s],.088,.047,
          turkey ? [0x785135,0x374740,0x46312a][j%3] : heron ? 0x677581 : 0x776251,0,true);
        rod([x-.13,y-.14,.43*s],[x+.09,y-.069,.486*s],.022,turkey ? 0xad865b : 0xb4a089,.4);
      }
    }
    start("neck", .55,y+.13);
    if (turkey) {
      form([.52,y+.05,0],[.81,y+.94,0],.27,.27,0x584137,.44);
      oval(.85,y+.91,0,.148,.38,.14,0xb65144);
      oval(.88,y+1.24,0,.212,.182,.155,0x769198);
      rod([1.03,y+1.22,0],[1.33,y+1.14,0],.085,0xd6b786,.035);
      form([.98,y+1.15,0],[1.06,y+.7,0],.089,.091,0xa72924);
      if (close) rod([1.02,y+1.33,0],[1.17,y+1.14,0],.037,0xb7392f,.51);
      eye(.97,y+1.27,.126,.039,0x855225);
    } else if (heron) {
      form([.49,y,0],[.87,y+.56,0],.23,.22,0xe5ded1,.58);
      rod([.86,y+.52,0],[.59,y+1.02,0],.134,0xd1c4ad,.79);
      form([.58,y+.98,0],[.86,y+1.48,0],.11,.108,0xd4cbbd,.93);
      oval(.95,y+1.44,0,.32,.129,.124,ivory);
      form([1.14,y+1.429,0],[1.92,y+1.398,0],.07,.07,gold,.018);
      for (const s of [-1,1]) {
        rod([.99,y+1.5,.092*s],[.33,y+1.44,.092*s],.048,ink,.08);
        if (close) rod([.73,y+.35,.122*s],[.6,y-.18,.174*s],.066,ivory,.05);
      }
      eye(1.06,y+1.46,.11,.039,gold);
    } else {
      form([.61,y+.09,0],[.83,y+1.36,0],.186,.193,ink,.61);
      oval(.88,y+1.35,0,.25,.18,.164,ink);
      form([1.06,y+1.32,0],[1.43,y+1.27,0],.082,.096,ink,.49);
      for (const s of [-1,1]) form([.79,y+1.2,.11*s],[1,y+1.32,.142*s],.072,.037,ivory);
      eye(1,y+1.4,.139,.03,0x604123);
    }
    if (!goose) for (const s of [-1,1]) {
      const z=.18*s, tint=turkey ? 0x9b6352 : 0x695c48;
      start("leg",0,y-.28,z);
      rod([.06,y-.31,z],[-.123,.52,z],.058,tint,.62);
      rod([-.123,.53,z],[.015,heron ? -.35 : .033,z],.038,tint,.76);
      if (turkey) for (const f of [-1,0,1]) rod([.012,.045,z],[.23,.023,z+.098*f],.028,tint,.27);
    }
  } else if (kind === "hawk") {
    oval(.04,0,0,.69,.184,.21,0x5c422c);
    oval(.14,-.068,0,.53,.139,.191,0xc7a476);
    oval(.58,.035,0,.185,.17,.166,brown);
    rod([.71,.043,0],[.86,-.012,0],.067,gold,.38);
    eye(.66,.063,.15,.032,gold);
    for (let j=-3;j<=3;j++) {
      form([-.35,0,0],[-1.16,.04,j*.11],.036,.086,0xac5532,0,true);
      rod([-1.08,.04,j*.1],[-1.17,.04,j*.11],.044,0x452f20,.5);
    }
    for (const s of [-1,1]) {
      start("wing",0,0,.115*s);
      form([.033,0,.06*s],[.126,.15,1.58*s],.085,.485,brown);
      for (let j=0;j<12;j++) {
        const f=j/11, tip=(1.23+1.04*f)*s;
        form([.29-f*.31,.088,(.22+f*.8)*s],[-.56+f*.96,.16+f*.066,tip],.044,.104,j<6 ? 0xbba285 : 0x392d28,0,true);
      }
    }
  } else {
    const bunny=kind==="rabbit", coat=bunny ? 0x8d765d : 0x594e45;
    const y=bunny ? .39 : .195;
    oval(-.05,y,0,bunny ? .56 : .38,y*.84,y*.76,coat);
    oval(.024,.66*y,0,bunny ? .46 : .3,.52*y,.67*y,bunny ? 0xcfb99c : 0x917c69);
    if (bunny) oval(-.557,.331,0,.128,.115,.119,ivory);
    else {
      rod([-.33,.17,0],[-.67,.068,.05],.036,0x946f60,.65);
      rod([-.67,.068,.05],[-.966,.041,.18],.024,0x946f60,.17);
    }
    for (const s of [-1,1]) {
      const z=y*.49*s;
      oval(-y,y*.78,z,y*.6,y*.69,y*.43,coat);
      oval(-.56*y,.047,z,y*.63,.046,y*.25,bunny ? 0x947f69 : 0xb78a7c);
      rod([.64*y,y,z],[.9*y,.034,z],y*.183,coat,.57);
      oval(y,.038,z,y*.29,.038,y*.145,bunny ? 0x947f69 : 0xb78a7c);
    }
    start("neck",y*.6,y);
    const x=bunny ? .427 : .342, h=bunny ? .586 : .234;
    oval(x,h,0,.61*y,.58*y,.47*y,coat);
    form([x,h,0],[x+.89*y,h-.19*y,0],y*.417,y*.41,bunny ? 0xb69d7d : coat,.34);
    oval(x+.89*y,h-.16*y,0,.075*y,.086*y,.126*y,0x56372f,true);
    eye(x+.29*y,h+.12*y,y*.414,.124*y,0x65422c);
    for(const s of [-1,1]) {
      const earY=h+(bunny ? .676 : .184);
      form([x-.2*y,h+.14*y,.226*y*s],[x-.79*y,earY,.56*y*s],.238*y,.157*y,coat);
      if(close) form([x-.1*y,h+.33*y,.265*y*s],[x-.57*y,earY-.115*y,.57*y*s],.116*y,.126*y,0xb68676);
      if(close) for(let j=0;j<3;j++) rod([x+.76*y,h-.21*y,.15*y*s],[x+.57*y,h-.18*y+j*.036,.78*y*s],.004,ivory,.21);
    }
  }
  return pieces.map(({ joint, pivot, points, colors, indices }) => {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.Float32BufferAttribute(points,3));
    geometry.setAttribute("color", new T.Float32BufferAttribute(colors,3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    return { joint, pivot, geometry };
  });
}
