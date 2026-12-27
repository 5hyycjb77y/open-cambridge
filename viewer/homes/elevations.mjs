// Details for ordinary, unstudied housing. The long side of a house often
// has less glass and more uninterrupted siding than the principal facade.
// Work in the original wall registrations. The standard layout still owns
// every fragment, passage, shared entry and uncertain run.
import { nearestStreet } from "../entry.js";
import { belt } from "../details.js";
import { planes, point, supported, wallFrame } from "./frame.mjs";
import { fits, windowGroup } from "./joinery.mjs";

const leaderColors = [0xa7a49a, 0x766f64, 0x625f56, 0xbcb5a6];
const oldWood = /VICTORIAN|OLD STYLE|DECKER|CONVENTIONAL|DUPLEX|MULT-RESDNCE/;

// The normal roof batch supplies the fascia and the drip. Add a wider
// frieze immediately below those pieces on a documented gambrel. Trace
// the four actual edges, with a different bevel above each spring point.
export function gambrel(f,p) {
  const points = new Map(), {cut,hi} = f.reg;
  for (const [pts,s] of f.tris) for (let j=0;j<3;j++) {
    const y = pts[j][2], x = (f.start-s[j])*f.sign;
    if (y>=cut-.025) points.set(x,Math.max(points.get(x)??0,y));
  }
  const path = [...points].sort(([a],[b])=>a-b);
  if (path.length!==5 || path[2][1]!==hi || Math.abs(path[0][0])>.05 ||
      Math.abs(f.width-path.at(-1)[0])>.05) return false;
  for (let i=1; i<5; i++) {
    const [a,y]=path[i-1], [b,t]=path[i], w=b-a, slope=(t-y)/w;
    if (w<.5 || Math.abs(slope)>4 || (i<=2 ? slope<.18 : slope>-.18)) return false;
    const mid=(a+b)/2, depth=Math.hypot(1,slope)*.49, z=(y+t)/2-.43;
    p.box(mid,z-depth,.151,w+.022,depth,.346,p.trim,slope);
    if (p.fine) p.box(mid,z-depth-.038,.188,w+.024,.12,.413,p.trim,slope);
  }
  for (const x of [.61,f.width-.61]) {
    p.box(x,cut-.31,.27,3.72,.37,.73,p.trim);
    p.box(x,cut-.56,.22,3.39,.29,.56,p.trim);
    for (let j=-1; j<=1; j++) p.box(x+j*.73,cut-1.16,.23,.31,.63,.53,p.trim);
  }
  return true;
}

function footing(p, x, w, top, vents) {
  const { box, trim, fine } = p;
  p.footing(x,w,top);
  box(x,top-.04,.09,w,.16,.2,trim);
  if (!fine) return;
  box(x,top-.115,.106,w-.03,.077,.147,0x695344);
  if (top < 1.72) return;
  for (const at of vents) {
    box(at,top-1.39,.126,2.52,.975,.085,0xc5bcb0);
    box(at,top-1.287,.174,2.272,.773,.045,0x374146);
    box(at,top-1.3,.197,.087,.811,.085,trim);
    box(at,top-1.465,.19,2.76,.122,.233,0xc3bbae);
  }
}

// One side run keeps its rhythm through a detail transition. Windows
// cluster in pairs at a parlour or at the rear. A shorter centre light
// occasionally breaks up an otherwise identical row of tall openings.
export function sideLayout(w, rise, style, end, seed) {
  const period = oldWood.test(style.style) || (style.year > 0 && style.year < 1940);
  const classical = /COLONIAL|GARRISON|CAPE/.test(style.style);
  const margin = Math.max(.86, Math.min(2.13, w*.047));
  const available = w - margin*2;
  const slots = Math.min(9,Math.max(2,Math.round(available/(period ? 9.18 : 10.6))));
  if (rise < 7.65 || !fits(available,slots,3.84,2.5)) return;
  const step = available/slots;
  const bays = [];
  for (let i = 0; i < slots; i++) {
    const atFront = end > 0 ? i === slots-1 : i === 0;
    const pair = step >= 8.14 && !classical && (atFront ? (seed&3) === 1 :
      (seed&4) && i === (end > 0 ? 0 : slots-1));
    const small = !classical && slots >= 4 && i === Math.floor(slots/2) && (seed&8);
    const x = margin + (i+.5)*step;
    const w = pair ? 6.12 : small ? 2.75 : classical ? 3.44 : 3.28 + .12*((seed>>>6)%3);
    // Align the heads even where the sill is raised.
    const head = Math.min(rise-1.19, 7.99+(rise-10)*.45);
    const h = Math.min(head-1.97,small ? 3.66 : period ? 6.44 : 5.77);
    const sill = head-h;
    bays.push({ x,w,count:pair ? 2 : 1,h,sill });
  }
  return bays;
}

function side(f, p, frontage, floors, adjoining, mask) {
  const w = f.width, h = f.reg.cut, wood = p.kind === "wood";
  if (!wood || w < 24.5 || w > 91 || h < 14.7 || h > 40.5 ||
      f.reg.lo > .43 || f.reg.lo < -2.1) return;
  const levels = floors?.length ?? Math.round((h-.65)/f.reg.band);
  if (levels < 1 || levels > 3) return;
  const base = floors?.[0] ?? 1.75;
  const rise = (h-base-.05)/levels;
  const orientation = f.u*frontage.dy - f.v*frontage.dx;
  const seed = p.seed >>> (orientation>0 ? 9 : 17);
  const bays = sideLayout(w,rise,p,orientation,seed);
  // A gabled wall can carry this layout below the eave. The separate
  // attic renderer keeps the peak. Verify the entire rectangle first.
  if (!bays || rise > 13.64 || !supported(f,w/2,w-.19,.54,h-.17)) return;
  if (floors?.some((floor,i) => (floors[i+1] ?? h)-floor < 7.71)) return;
  const { box, trim } = p;
  const vents=[bays[0].x,bays.at(-1).x].filter(x=>
    !adjoining?.blocked(...point(f,x),f.u,f.v,2.78,base-1.43,.34));
  footing(p,w/2,w,base,vents);
  for (const x of [.178,w-.178]) box(x,base,.063,.36,h-base-.13,.164,trim);
  // Continue the front frieze, belt and drip cap around the corner.
  if (p.fine) {
    const x = orientation > 0 ? w-.662 : .662;
    const metal = leaderColors[(p.seed>>>2)%4];
    box(x,.234,.224,.21,h-.792,.228,metal);
    box(x,h-.64,.402,.25,.26,.553,metal);
    box(x,.264,.402,.218,.246,.54,metal,0,-.48);
    for (let y=2.52; y<h-1; y+=8.71) box(x,y,.201,.306,.101,.341,metal);
  }
  let count = 0;
  for (let j=0; j<levels; j++) {
    const y = floors?.[j] ?? base + j*rise;
    const next = floors?.[j+1] ?? (j===levels-1 ? h-.05 : y+rise);
    belt({ ...p, width:w, height:next-y, levels, story:j }, (x,z,d,width,height,depth,color) =>
      box(x+w/2, y+z-height/2, d, width, height, depth, color));
    for (const bay of bays) {
      const height = Math.min(bay.h,next-y-bay.sill-1.16);
      if (adjoining?.blocked(...point(f,bay.x),f.u,f.v,bay.w+.28,y+bay.sill)) continue;
      if (mask?.blocked(...point(f,bay.x),f.u,f.v,bay.w/2,y+bay.sill,y+bay.sill+height,f.reg)) continue;
      const pattern = oldWood.test(p.style) && (p.seed & 2) ? "three" : undefined;
      if (windowGroup(p,bay.x,y,bay.w,bay.count,{sill:bay.sill,h:height,pattern})) count++;
    }
  }
  return count;
}

// The horizontal cornice already belongs to the normal window renderer.
// At a gable, turn it into the rake instead of repeating it up the slope.
// The short brackets and any pierced work stop outside the attic opening.
function gable(f, p) {
  const { cut, hi } = f.reg, w = f.width;
  if (w<15 || w>51 || cut<8.4 || hi-cut<5.1 || hi-cut>18.5) return;
  const { box, trim, fine } = p;
  let done = false;
  for (const sign of [1,-1]) {
    const start = sign>0 ? 0 : w;
    const project = dx => start+sign*dx;
    const reach = Math.min(w*.149,4.28);
    if (!supported(f,project(reach/2+.09),reach-.09,cut-.75,cut+.024)) continue;
    box(project(reach*.5-.06),cut-.242,.377,reach+.61,.245,.92,trim);
    box(project(reach*.5-.036),cut-.387,.363,reach+.38,.146,.717,trim);
    box(project(.45),cut-.762,.283,.452,.391,.597,trim);
    done = true;
    if (!fine || !p.year || p.year>=1920 || !oldWood.test(p.style)) continue;
    // Derive the usable height from the triangles instead of assuming a
    // centred roof. A skewed gable can carry just one of the two fans.
    const rise = Math.min(3.61,(hi-cut)*.375);
    const outer = Math.min(w*.301,8.39);
    if (!supported(f,project(outer-.39),.78,cut+.046,cut+rise+.17) ||
        !supported(f,project((outer+1.91)*.5),outer-1.91,cut+.024,cut+.51)) continue;
    const ink = p.style === "VICTORIAN" ? p.accent : trim;
    for (let i=0;i<=5;i++) {
      const d = 1.91 + (outer-1.91)*i/5;
      const y = .27 + (rise-.27)*i/5;
      if (supported(f,project(d),.16,cut+.04,cut+y))
        box(project(d),cut-.04,.098,.151,y+.034,.184,ink);
    }
    box(project((outer+1.91)*.5),cut+.005,.14,outer-1.81,.136,.241,trim);
  }
  return done;
}

function corbels(f, p) {
  const { cut, hi } = f.reg, w = f.width;
  if (hi-cut > .16 || w < 8.22 || w > 45 || cut < 15.85 ||
      !/DECKER|OLD STYLE THREE FAM|VICTORIAN/.test(p.style) ||
      !supported(f,w/2,w-.28,cut-1.38,cut-.13)) return;
  const n = Math.max(2,Math.floor(w/5.44));
  if (!fits(w-1,n,.48,2.8)) return;
  const { box, trim } = p;
  for (let i=0; i<n; i++) {
    const x = .934 + (w-1.868)*i/(n-1);
    box(x,cut-1.126,.172,.243,.79,.41,trim);
    box(x,cut-.65,.343,.351,.32,.704,trim);
    if (p.fine) box(x,cut-.85,.415,.241,.27,.405,trim,0,.85);
  }
  return true;
}

export function elevations(b, faces, style, site, streets, batch, fine, spec, adjoining, mask) {
  if (style.kind !== "wood") return;
  const [w,s,e,n] = b.box;
  const a = spec && spec.bearing*Math.PI/180;
  const street = spec ? { dx:Math.sin(a), dy:Math.cos(a), named:true } :
    nearestStreet(streets,(w+e)/2,(s+n)/2,b.address);
  if (!street?.named) return;
  const claimed = new Set();
  let windows = 0, gables = 0, cornices = 0;
  for (const plane of planes(faces)) {
    const { reg } = plane;
    if (reg.lo > .45 || reg.max-reg.min < 8 || reg.cut < 8.4) continue;
    const dot = Math.abs(reg.nx*street.dx + reg.ny*street.dy);
    if (dot > .38 && dot < .79) continue;
    const f = wallFrame(b,plane);
    if (!f) continue;
    const p = { ...style, fine, row:b[4], sash:style.sash ?? style.trim, ...batch.at(b[4],f) };
    if (dot <= .38) {
      if (reg === site?.reg || site?.bays?.some(t=>t.reg===reg || t.edges.some(e=>e.reg===reg))) continue;
      // A corner lot can have another public face. Keep its full layout.
      const other = nearestStreet(streets, ...point(f,f.width/2));
      if (other && other.d < 49 && other.dx*f.u + other.dy*f.v > .8) continue;
      const count = side(f,p,street,spec?.floors,adjoining,mask);
      if (count != null) {
        claimed.add(reg);
        windows += count;
      }
    } else if (f.u*street.dx + f.v*street.dy > .78) {
      if (gable(f,p)) gables++;
      else if (corbels(f,p)) cornices++;
    }
  }
  if (claimed.size || gables || cornices) return {
    relief:claimed.size ? faces.filter(t => !claimed.has(t[2])) : faces,
    sides:claimed.size, windows, gables, cornices,
  };
}
