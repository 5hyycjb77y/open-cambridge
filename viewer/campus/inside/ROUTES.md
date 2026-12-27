## MIT pedestrian drawings

The walk reconstructs circulation from MIT’s **November 2023 diagrams** plus one documented third-floor bridge. It covers selected passages in 38 buildings. It cannot establish public access, current openings, step-free travel or safe routes. The linework ends where the evidence ends. A dead end in the model may simply mean the map stopped there.

### Read the six drawings

[MIT Facilities’ Campus Accessibility Map, page 2](https://web.mit.edu/Facilities/maps/mit-accessibility-bw.pdf#page=2) shows paths through the Main and North groups. The two groups number floors differently. The drawing IDs follow MIT’s panels in reading order.

| Drawing | Main Group | North Group | Building stops |
| --- | --- | --- | ---: |
| `lower` | Basement | Basement | 33 |
| `main` | 1 | 1 | 31 |
| `north2` | — | 2 | 18 |
| `upper2` | 2 | 3 | 33 |
| `upper3` | 3 | 4 | 31 |
| `upper4` | 4 | 5 | 27 |

A stop is a representative point on a route in a building on that panel. Each panel can contain several separate runs. Building 24 and one North Group floor 3 segment in Building 33 remain separate even after modeled level changes. A [2015 MIT.nano update](https://mitnano.mit.edu/facility-updates/36-construction-update) reports demolition of the former bridge from 12 to 24. We left out the bridge still mentioned in [older directions](https://web.mit.edu/mitdlbc/www/directions/24.html).

### Trace a line back to the evidence

In `routes.json`, each node is `[east, south, drawing, building]` in local metres relative to the Stata study’s grid origin, (766800, 2957070) US survey feet in EPSG:2249. An empty building string marks a connector. Each undirected edge gives two node IDs and a source tag.

* **`tunnel`** follows the red pedestrian routes in [MIT Facility Information Systems’ Tunnel Map, sheet 2.8.11](https://web.mit.edu/facilities/maps/mit_Tunnel_map.pdf). The 141 runs join into one drawing spanning 28 building codes and roughly 3.35 km of centerlines. The alignment uses the four georeferenced viewport corners and an affine fit in State Plane coordinates. We joined coincident lines, snapped small gaps, simplified short spurs and rounded positions to 0.1 m. That rounding describes storage precision only.
* **`basement`** marks 13 additional runs drawn from the accessibility map's basement panel, including the south leg at Building 3 and separate sections for 12, 24, 33–35 and 37. Where the diagrams differ, the tunnel map takes priority. For example, the basement panel simplifies Building 18 and shows a further disconnected run in northern Stata that we omitted.
* **`main`** follows circulation in the five above-ground panels, with elevations flattened within each drawing. We matched the corridor axes at Buildings 7 and 8, then aligned the outlying panels using corresponding crossings in 2, 16, 26, 36, 56, 66 and 68. We used straight segments for curves and short offsets. The west approach to Lobby 7 is estimated. The short connection from 10 to 13 simplifies a fork and steps described in [MIT/DL Bridge Club directions](https://web.mit.edu/mitdlbc/www/directions/13.html).
* **`bridge`** is the short third-floor passage to 31. [MIT Capital Projects](https://capitalprojects.mit.edu/projects/aeroastro-and-meche-building-31) documents a new bridge to 37 on this level. The 2023 sheet does not trace it. We place the crossing at the narrow contact of the city footprints 668-37 and 668-31, rows 17059 and 17053, near the western end of the drawn corridor in 37. Its width, exact landing and finishes are estimates. The drawing ends just inside the building.
* **`link`** switches drawings within one building. These are illustrative transitions informed by stairs and elevator symbols. The endpoints can be horizontally offset by up to 20 m. They carry no evidence of a specific shaft, landing, door or elevator service.

The [public map directory](https://web.mit.edu/facilities/maps/maps.html) and both PDFs were checked December 27, 2026. The accessibility PDF was created November 13, 2023, SHA-256 `c06e8f2cb3fe068d77d1aaf2d1eb98ad752ece048d9baf9ef5e2f9b6acc92c30`. The tunnel PDF was created November 14, 2023, SHA-256 `bfb8c00fbb03eae1a08ddd985aa1375696fd9b0f2368a1261ff73c863e7a9994`.

### Changes and gaps

[MIT Facilities’ construction bulletin consulted December 27, 2026](https://web.mit.edu/facilities/construction/updates.shtml) reports closure of entrances to **39** from neighboring buildings during construction. The historical drawing retains those connections. MIT [announced reopening of 18](https://news.mit.edu/2026/archived-building-18-updates-0830) for August 31, 2026. Both diagrams support the 14–18 passage. [MIT’s description of 55](https://capitalprojects.mit.edu/projects/building-55) confirms its connection with 54. The stop at 55 represents only the tunnel alignment through its footprint. Current conditions on these passages remain unverified.

The diagrams establish approximate paths. Corridor width, height, sections, lighting and finishes are interpretations. The viewer ships original geometry and links to the source material.
