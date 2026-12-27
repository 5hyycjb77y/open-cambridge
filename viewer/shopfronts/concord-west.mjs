// The silhouettes and rooftop equipment already have City sources.
// These elevations stop at the coping. All measurements in wall feet.
import { door } from "../neighborhood-east-joinery.mjs";
import { band, flight, letters, light } from "./joinery.mjs";

const spans = { minW: 2.2, minH: 5 };
export const concordWest = {
  12231: { ...spans, bearing: 190, floors: 2, use: "office", kind: "metal", tone: 0x312f31, paint: curtain },
};

const aluminum = 0xd6d7d1, black = 0x272629, granite = 0x908e86;

// 701. The corner is a full-height white post. The two visible faces
// divide into 27 and 23 bays. A separate four-bay vestibule interrupts
// only the lower ribbon. Keep the dark infill between stories opaque.
function curtain(f, p) {
  const { w, h } = f;
  if (f.base || w < 14 || h < 27) {
    band(f, p, h - 0.46, 0.45, 0.36, aluminum);
    return true;
  }
  const n = Math.round((w - 2) / 4);
  const at = i => 1 + (w - 2) * i / n;
  const stiles = f.front ? [13,17] : null;
  const y = 4.96;
  band(f, p, 0, 0.87, 0.2, granite);
  band(f, p, 0.87, y - 0.87, 0.13, 0x342d2b);
  band(f, p, h - 0.49, 0.48, 0.72, aluminum);
  // A single reflection behind each uninterrupted run. The projecting
  // fins stay visible as the camera backs away down the car park.
  const ribbon = (a, b, bottom, height) => {
    const x = (at(a) + at(b)) / 2, width = at(b) - at(a);
    p.glass(x, bottom, 0.172, width, height, 1, 0.46);
    for (const v of [bottom, bottom + height])
      p.box(x, v - 0.058, 0.203, width, 0.116, 0.112, aluminum);
    if (f.fine) p.box(x, bottom + 1.44, 0.21, width, 0.092, 0.108, aluminum);
  };
  ribbon(0,n,17.22,7.24);
  if (stiles) {
    ribbon(0,stiles[0],y,6.37);
    ribbon(stiles[1],n,y,6.37);
    vestibule(f,p,at(13),at(17));
  } else ribbon(0,n,y,6.37);
  for (let i=0; i<=n; i++) {
    const start = stiles && i > stiles[0] && i < stiles[1] ? 14.24 : y;
    const edge = !i || i === n;
    p.box(at(i) + (edge ? i ? 0.36 : -0.36 : 0),start,0.27,edge ? 0.93 : 0.295,h - start - 0.49,0.54,aluminum);
  }
  return true;
}

function vestibule(f,p,left,right) {
  // The mapped porch runs 53.5–70.7. Returns above it reach 14.2 ft
  // high and extend a little over six feet out over the stair.
  const x = left + 10, floor = 3.13, landing = 3.55, width = right - left;
  const middle = (left + right) / 2;
  p.box(middle, -0.4, landing / 2, width, floor + 0.4, landing, granite);
  flight(f,p,middle,width,floor,7.65,4,granite,landing,[left + 0.5,x - 4.45,right - 0.5]);
  door(f,p,x,6.58,7.65,black,0.26,floor + 0.14);
  light(f,p,left + 3.05,floor + 0.39,5.56,7.53,{ frame: aluminum, cols: 2 });
  light(f,p,right - 1.36,floor + 0.39,2,7.53,{ frame: aluminum });
  light(f,p,middle,11.39,width - 0.53,1.75,{ frame: aluminum, cols: 4 });
  p.box(63.38,13.38,3.13,19.8,0.85,6.26,black);
  p.box(63.38,13.29,3.14,19.62,0.09,6.12,0x93948e);
  letters(f,p,63.38,13.78,6.31,3.87,0.72,"701",aluminum);
}
