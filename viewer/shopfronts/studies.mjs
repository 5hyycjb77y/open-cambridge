// snapshot.json stores [building ID, street label, footprint peak, mesh
// acquisition date, mesh peak, all [parcel index, overlap %] pairs, primary Lot ID,
// optional exact footprint]. A null date and peak require the exact footprint.
// These locks and the ordinary district checks keep a drawing off a new
// building at the same address. Source heights are comparisons only.
import snapshot from "./snapshot.json" with { type: "json" };
import { secondary } from "./joinery.mjs";

// Explicit row links only. A lot centre can point into the blank side
// of the showroom, or at the office in front of either storage shed.
// First pair on a mapped street, second just inside the selected solid.
// Coordinates in Walk east and north feet, checked by street picking.
const views = {
  // The lot centre points past both storefronts on a portrait screen.
  5134: [1025,-3579,1015,-3616],
  // The garage has its own door on Lincoln, beyond the shop at 403 Windsor.
  6063: [4827,-2503,4809,-2527],
  // 373-14 has its own two address points around the corner from
  // the shop in 373-16. Preserve the shop's Cambridge Street view.
  6850: [6444,-1996,6469,-1973],
  // Face the small gable on Webster. The first assessor image and
  // the centre of the parcel are both on the other building.
  663: [4965,-2535,4996,-2537],
  // The default view at 59 Moulton shows a service door at the back.
  12450: [-9698,4806,-9827,4898],
  // The intervening building hides 733 Concord from the avenue.
  12401: [-11324,4723,-11228,4768],
  12470: [-11251,5046,-11171,5028],
  12522: [-11238,5104,-11166,5088],
  12548: [-11235,5117,-11276,5126],
  // The two-tier canopy faces the courtyard on Hurley.
  15020: [9120,-3588,9121,-3525],
  // The City address point falls near the east shutter. Face the
  // red canopy and double door at the west end on Charles instead.
  14907: [6656,-3427,6648,-3458],
  // The parcel pin faces the side drive. Keep the post and the
  // timber entrance in view on the narrow portrait screen.
  5155: [775,-3629,756,-3610],
  // The Harvard parcel label aims at the side. Face 126 on Prospect.
  14799: [2758,-3573,2792,-3590],
  // The parcel pin opens on the back wall along Pleasant. The address
  // point on 641-1 is on River, in the recess under the long cornice.
  4588: [831,-5164,846,-5189],
  // The lot centre faces the garage. Follow the brick walk to 488.
  5006: [989,-3904,969,-3930],
  // The current entrance is under the right bay of the lower building.
  14155: [3627,-5308,3634,-5273],
  // Face the three rounded panes across the Main and Cherry intersection.
  14152: [3931,-5338,3969,-5305],
  // From Franklin, both canopied entrances face the camera across the lot.
  4767: [1652,-4718,1592,-4748],
  // The lot centre is behind the tree in the phone view.
  14374: [3675,-4384,3699,-4394],
  // Look back along Huron to see both returns and the hanging sign.
  10444: [-5060,1684,-5018,1691],
  // Look between the street trees toward the deep entrance at 221.
  10541: [-5306,1701,-5310,1733],
  // The cleaner's entrance sits on the small diagonal between the
  // Huron and Concord shops. The ordinary lot view centers a pole.
  16803: [-5166,1614,-5205,1602],
  // From Huron both leaves of the market entrance clear the utility pole.
  10288: [-5158,1582,-5136,1556],
  // Stay on Cambridge, clear of the club's street tree and the
  // residential end of the long shop at Norfolk.
  7140: [4245,-1738,4221,-1771],
  7282: [4263,-1741,4249,-1704],
  7290: [4359,-1758,4372,-1723],
  // The default camera centers neighboring shops on these narrow lots.
  6990: [5559,-1962,5556,-1927],
  16715: [6309,-2090,6313,-2054],
  // Across the intersection the rounded grocery corner clears both trees.
  17038: [3977,-3663,3930,-3679],
  12471: [-9239,4912,-9284,4889],
  12682: [-9350,5394,-9404,5378],
  12779: [-10396,5596,-10367,5565],
  12890: [-10183,5563,-10124,5652],
  12923: [-9822,5507,-9879,5559],
  12958: [-9965,5528,-9970,5737],
  12960: [-10389,5595,-10322,5619],
  12963: [-10162,5560,-10144,5760],
  16835: [-10035,5540,-10020,5507],
};

export function studies(...groups) {
  const sites = {};
  for (const group of groups)
    for (const [row, style] of Object.entries(group)) {
      if (sites[row]) throw Error("Duplicate shopfront on row " + row);
      const [id, name, sourceHeight, sourceDate, sourcePeak, links, , ring] = snapshot[row];
      sites[row] = {
        id,
        name,
        sourceHeight,
        sourceDate,
        sourcePeak,
        shopSources: name.slice(name.indexOf(" ") + 1).toLowerCase().replaceAll(" ", "-"),
        streetView: views[row],
        sourceParcels: JSON.stringify(links),
        ...(ring ? { ring: JSON.stringify(ring) } : {}),
        upper: true,
        section: true,
        blank: true,
        use: "shop",
        ...style,
      };
    }
  return sites;
}

export function draw(f, p, s) {
  if (!s.paint(f, p, s)) secondary(f, p, s);
  return true;
}
