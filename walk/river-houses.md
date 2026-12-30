# Harvard river houses and Rivermark

Looking up the Charles toward Harvard, a single height applied to a whole footprint made the wings of Lowell and Dunster House as tall as their towers. Walk’s illustrated skyline now follows the pitched roofs around their open courtyards. Farther downriver, the two Rivermark blocks step down separately. Their three prominent river-facing end walls have vertical glazing and diagonal orange cladding.

## Model and parcel checks

These are [Walk snapshot](sites.dat) **cambridge-2026-12-23** rows. The [City of Cambridge GIS](https://www.cambridgema.gov/gis/3d/3ddata/3ddatadownloadmap) model catalog dates all five forms to **14 April 2010**. Tile E-3 credits CyberCity 3D with Harvard Planning modifications. E-4 credits CyberCity 3D and 2010 aerial imagery by Infotech. See [3D source terms](MESHES.md), the [registered tile index](tiles/models.csv) and the [historical waterfront studies](memorial-buildings-studies.csv).

All dimensions are in US survey feet. Horizontal coordinates below use Walk’s EPSG 2249 offsets of 761000 east and 2963000 north. Heights measure from the locally level ground used by the illustration. The overlap column compares the projected model with the footprint by intersection over union.

| Walk row | Building ID | Tile and model | Overlap | Footprint peak | Illustrated peak |
| --- | --- | --- | ---: | ---: | ---: |
| [Lowell House, 17923](../walk.html#F_759282_2960384~roof~row-17923) | 424-3 | E-3 CAM_KU4PS-0G4DL-D04M6 | 95.50% | 55.7 | 174.98 |
| [Dunster House, 5275](../walk.html#F_759880_2959580~roof~row-5275) | 513-1 | E-3 CAM_BCTCU-JPW4F-L0UI9 | 94.91% | 150.6 | 135.25 |
| [Dunster south bay, 17148](../walk.html#F_759880_2959580~roof~row-17148) | 513-2 | E-3 CAM_RRH4B-P0BG0-HC6C3 | 79.04% | 150.6 | 43.80 |
| [Rivermark, 16589](../walk.html#F_760176_2956838~roof~row-16589) | 681-3 | E-4 CAM_BFI8O-RHWEU-U9FZJ | 92.95% | 215.1 | 218.41 |
| [Rivermark, 4155](../walk.html#F_760176_2956838~roof~row-4155) | 681-6 | E-4 CAM_7N105-1V38S-QDLEG | 93.86% | 121.7 | 120.61 |

* Lowell overlaps the parcel at 18 Holyoke Place, F_759282_2960384. The much taller historical model fails the registry peak check. Its existing waterfront study supplies the illustrated belfry near (−1667.6, −2503.3) when that study is active. The separate Faculty Dean residence keeps its own drawing.
* Dunster’s primary parcel at 933 Memorial Drive is F_759880_2959580. Both rows also overlap F_760117_2959450. Row 5275 has a further 0.013% overlap with F_759968_2959708. The registered lantern near (−1047.1, −3383.1) belongs to 5275 alone. The south bay shares a footprint peak with the larger building.
* Both Rivermark rows fall wholly on F_760176_2956838, listed at 808 Memorial Drive. The lower block’s lowest vertex stands 0.689 feet above the catalog ground. Walk levels this block at its lowest vertex, bringing the catalog height of 121.298 feet to 120.609 feet. The address numbers visible on the cladding do not identify the individual Walk rows.

## Exterior references

Checked 30 December 2026. The photos guided the illustrations. No photo pixels are shipped.

| Reference | What guided the rendering |
| --- | --- |
| Ekonomikzz, [Lowell House belltower](https://commons.wikimedia.org/wiki/File:Lowell_House_belltower.JPG), October 2008, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | Three arched openings on each visible square belfry face, white cornices and corner finials, dark octagonal openings, blue cap and slender gilded vane |
| Nick Allen, [Lowell House Harvard aerial](https://commons.wikimedia.org/wiki/File:Lowell_House_Harvard_aerial.JPG), 21 November 2015, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | Brick wings around the courtyard and light dormers on pitched dark roofs. The bell tower rises from one wing. |
| Margaret Maloney, [Dunster House](https://commons.wikimedia.org/wiki/File:Dunster_House.jpg), original upload 19 December 2006, [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/) | Five arched lights over the pale base of the courtyard hall, a pediment, white balustrade, red clock dial and cap. Existing clock trim follows the municipal drum. |
| [Homeowner’s Rehab, Inc., Rivermark](https://www.homeownersrehab.org/properties/rivermark), [river view](https://images.squarespace-cdn.com/content/v1/6654dec96a3cb20d52247d4d/15f214dc-9096-4ef8-8eeb-78f2967d446b/2-220421-4077fret+copy.png) and [street view](https://images.squarespace-cdn.com/content/v1/6654dec96a3cb20d52247d4d/5baa924e-d698-4e20-8d1e-f28cfbfb2484/Memorial1.png). Photographer and capture dates unconfirmed. | The end walls marked 810, 812 and 808 in the river view show orange bands rising to the right and narrow vertical strips of dark glazing. Adjacent faces retain their existing finish. |

The archive views can predate renovations. Colors, sash divisions, panel spacing, corner details and ornament are estimates. Matching sides of the belfries repeat the visible pattern. The pediment decoration and vane are simplified. Lettering, sculptures and individual balconies are omitted. Newer dated exterior views and a new survey would help resolve current conditions.

## How to check

The [Walk builder](../viewer/walk-build.mjs) derives five compact profiles from the [existing waterfront cache](memorial-buildings.json). The [profile builder](../viewer/river-profiles-build.mjs) drops undersides and small, separate low roof fixtures with all spans under 13 feet and peaks at or below 76 feet. It retains the tower stages. Vertices round to a quarter foot, with the peak restored separately. This adds about 26 kB of compressed data to the illustration pack and requires no new requests.

[Both skyline distances](../viewer/river-houses.mjs) retain the building row for hiding the distant copy when the close model arrives. A loaded survey takes priority. [Waterfront trim](../viewer/river-house-trim.mjs) shares the existing material and batches in Walk, Memorial Drive and Charles Circuit. All changes are visual. Geometry mode, surveys, parcel records, collision and clearance rules remain unchanged.

Run the following commands at the repository root with the viewer dependencies installed.

```sh
node viewer/walk-build.mjs
python3 memorial_build.py
node viewer/circuit-build.mjs
node --test viewer/river-houses.test.mjs viewer/roof-levels.test.mjs viewer/memorial-buildings.test.mjs
```

In Illustrated mode, compare the long view upriver from the Magazine Beach reach with the individual roof links above. Look for sky around each isolated tower, low rooflines around the two open courts and separately stepped volumes at Rivermark. The mapped height on the site card can still differ from the illustrated roof.
