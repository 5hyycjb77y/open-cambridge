# What the Cambridge map can tell us

[Illustrated review](index.html) · [Utility review list](utility-review.csv) · [Streets and trees](streets.md) · [Traffic and transit](mobility.md) · [Buildings already studied](landmarks.md)

Checked December 27, 2026. This review covers the mapped infrastructure and street inventories, selected site and historical records, and buildings with earlier individual treatments. The base parcel and footprint snapshot is December 23 and the street grid is December 25. Source dates vary. The live services can change after a check.

**High confidence** means that the specified bytes, geometry or attributes matched a cited source, or that a source explicitly supports a particular fact. **Moderate confidence** means there is an inference, such as estimating a pipe center from a diameter and two elevations. **Unknown** includes gaps, conflicts and generic dimensions used only to draw a scene. These are judgments about individual claims. They are not calibrated probabilities.

## Do the sewers line up?

[City gravity inventory](https://gisserver.cambridgema.gov/arcgis/rest/services/AxisGIS/DPW/MapServer/22) · [Manholes](https://gisserver.cambridgema.gov/arcgis/rest/services/AxisGIS/DPW/MapServer/13) · [Pipe sections and endpoint IDs](https://gisserver.cambridgema.gov/arcgis/rest/services/AxisGIS/DPW/MapServer/24) · [Interactive depth map](../../grid/#0,0~mains~depth~wet_gravity-128)

Of the **5,823 sanitary and combined gravity mains**, 3,396 line up with an in-service manhole in the inventory at both ends. Only **578** also support a center depth estimate at both ends. Adding storm drains brings those totals to 11,223 mains, 6,555 paired matches and 1,062 paired depth estimates. The three systems do different jobs. A combined main carries both sanitary flow and runoff. Counting segments says little about the area served, capacity or the frequency of overflows. See the [City’s illustrated explanation, May 2026, p. 7](https://www.cambridgema.gov/-/media/files/publicworksdepartment/engineering/cityprojects/135shermanstmultiusefacility/shermantankvirtualpublicmeetingmay2026_final.pdf#page=7).

| In-service gravity records | Total | Manhole matches at both ends | Depth at both ends | At one end | Neither |
| --- | ---: | ---: | ---: | ---: | ---: |
| Sanitary | 4,094 | 2,675 | 553 | 960 | 2,581 |
| Combined | 1,729 | 721 | 25 | 98 | 1,606 |
| Storm | 5,400 | 3,159 | 484 | 919 | 3,997 |
| All | 11,223 | 6,555 | 1,062 | 1,977 | 8,184 |

**Horizontal checks.** The manhole check compares both original path endpoints with the structure labels in the main’s facility ID. It requires one in-service manhole with that ID, the same network code and identical XY coordinates rounded to 0.1 US survey foot. Of 22,446 ends, 16,470 pass. Another 5,261 lack a matching active manhole ID, 485 have a different system code at the same point, 167 match elsewhere, 53 have repeated IDs and 10 match the opposite end. A fitting, an outlet, a common structure or a change of system can explain a miss. The test cannot establish that a physical connection is broken.

**Vertical checks.** The DPW field domains specify inches for diameter, height and width. Surface and invert fields lack explicit vertical units and a datum in the layer definition. The River Street comparisons support interpreting the values as feet. We assume a common reference level for each pair. The invert is the inside bottom of the pipe. Subtract the invert and half the nominal diameter in feet from the manhole surface. Require a circular section, consistent endpoint fields, agreement of main and manhole inverts within 0.05 ft, at least 0.2 ft above the pipe crown and at most 50 ft to center. These are conservative screening choices. Discard clipped ends, zero elevations, sentinels and conflicting profiles. Unknown depth still needs a drawing position in Walk. [Display defaults and limits](../../grid/README.md#accuracy-and-limits) document those choices.

The December 27 DPW section overlay matched all 11,357 source lines by object ID, all shared selected attributes and entire rounded path. It is another view of the same inventory. Of the in-service records inside Cambridge, 9,634 have a circular code, 882 a different shape, 155 a missing code and 552 no overlay match. The overlay provides no independent survey. Of the 207 mains that lost estimates, 137 lacked a supported shape, 53 had a downstream rise, nine had inconsistent endpoint labels, six had noncircular codes and two had inconsistent dimensions. **275 endpoint estimates were withdrawn**, leaving 4,101. Thirteen clipped records also had stale estimate text removed. Original paths and identifiers were preserved.

**Review queue.** [261 distinct records](utility-review.csv) include 234 in-service gravity mains, 21 retired mains, three manholes and three catch basins. Reasons overlap. There are 93 endpoint label differences, 89 downstream rises over 0.05 ft, 47 nominal diameters on noncircular sections, 20 dimension conflicts, nine records matching a manhole at the opposite end and six inverts at or above the surface. These are requests for a profile or a dated drawing, not findings of defective infrastructure. Unknowns without a conflict remain visible in the depth map. Walk now puts 97 combined and one sanitary outfall under their recorded network instead of showing all 341 as storm.

- [Main 1534](../../grid/#5,6~mains~depth~wet_gravity-1534) has a [32-inch diameter field and a 51 by 40 inch elliptical section](../../evidence/records/gravity-1534-section.json). Using a 16-inch radius would assign unsupported depths.
- [Main 1747](../../grid/#2,10~mains~depth~wet_gravity-1747) has its two named manholes at the opposite ends of the drawn path. [Main 141](../../grid/#6,7~mains~depth~wet_gravity-141) has a 0.30 ft downstream rise. Neither direction was automatically reversed.
- [William Street](../../evidence/records/river-william-sewer.json) and [Kinnaird Street](../../evidence/records/river-kinnaird-sewer.json) appear in the April 15, 2022 River Street drawing. The rim elevations differ from GIS surface elevations by 0.54 and 0.43 ft. The [June 24, 2024 revision](../../evidence/records/river-drain-installation.json) dates drain work to June through August 2023. The permanent sewer configuration needs a dated record of completed work and a vertical reference.

**Dates.** A populated installation field was present for 6,156 in-service gravity records during this check. Years may represent a batch entry or a later change. Other layers include January 1, 1753 and even year 9999. An explicit request in the inspector checks one live record’s identifiers, rounded path, and applicable system and status before offering a year. Dates before 1800, January 1, 1900 and future dates are withheld. The [seven River Street images](index.html#images) request the same area from Cambridge GIS only when selected. A layer year can differ from the flight or survey date.

**Never use this map to locate utilities, plan excavation, determine drainage capacity or establish a safe clearance.** No field surveys were made. Private service laterals are excluded. The 198 retained force mains have unreported status and the 673 abandoned gravity lines are outside the depth table.

## Coverage beyond gravity mains

| Area | What was checked | What remains open |
| --- | --- | --- |
| [Street grid](../../grid/sources.csv) | All 43 street input checks and 19 original wet-network extracts matched. The wet sources held 80,759 rows before clipping, exclusions and duplicate overlays. 78,981 wet records remain. Adding the DPW section overlay brings the source catalogue to 64. The three base packs contain 333,051 records across 347 cells. | Records can describe the same asset. A map line can cross multiple cells. Current service, surface condition and completeness need other evidence. |
| [DPW projects](https://gisserver.cambridgema.gov/arcgis/rest/services/DPWAGOLLayers/MapServer/0) and [drawing references](../../grid/drawing-review.csv) | 1,653 IDs, paths rounded to seven decimal degrees and seven selected project attributes matched. The map retains 1,652. All 82 referenced City CAD archives and selected DWG members matched their hashes. 161 other distinct plan and image URLs returned the expected content types. | A link check cannot validate the sheet contents. A project, petition or drawing reference cannot establish installation. |
| [Electricity, gas, telecom](../../layers/plan_routes/README.md) and [overhead wires](../../grid/wire-coverage.csv) | The plan and overhead packs reproduced, including 3,820 traces, five proposals, 16 additional archive traces and 420 overhead spans. | 136 cells lack qualifying route traces. Burial is inferred for 1,087 traces. Depth, wire height, sag and current service are unverified. |
| [Streets, cycling, lights, trees and parking](streets.md) | Rebuilt source matches, 31,355 tree records, 3,938 block faces, eight parking comparisons and dated imagery. The corrected Cambridge Street benchmark is 173 spaces. | The parking model gives 179 there. Surface materials and signs can be illustrative. Verify current restrictions locally. |
| [Transit, traffic, tunnels and vehicles](mobility.md) | The City traffic replay matches 24,420 movement records. Rail and bus paths, history and grades were checked against schedules, maps and reports. | Three traffic intervals are missing. Exact underground dimensions, some fleet details and live positions remain uncertain. |
| [Ground elevations](../../data/terrain.json) | A fresh [USGS 3DEP](https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer) response for the March–April 2021 Massachusetts project reproduced all 32,499 samples. | The 125 ft grid averages terrain and fills 577 low samples. The utility scene uses flat ground. These surfaces cannot resolve curb drainage or local flooding. |
| [Flood and site records](../../lots/site_rules.py) | The [November 4, 2025 FloodViewer table](https://www.cambridgema.gov/-/media/files/publicworksdepartment/stormwatermanagement/floodviewerupdate2025/fv2025_parcels_final20251104.pdf) and project sources reproduced 12,492 parcel rows and 5,219 project leads. Seven site overlays reproduced 3,423 entries. Ten ordinance PDFs matched [the pinned editions](../../envelopes.py). | These are source and extraction checks. They do not establish present law, entitlement, building compliance or a flood prediction for a property. |
| [Earlier individual building work](landmarks.md) | 2,715 building footprints and 82 other structures were checked by snapshot, ID and parcel overlap. Online comparisons covered 591 assessment profiles and 109 case records. | 425 missing meshes and 418 height differences remain flagged. Five example aerials were opened. Most façades and heights have no independent visual or survey check. |

Simulated weather, traffic movement between observations, hypothetical streets, shadows and zoning scenarios remain illustrations or model outputs. The checks above do not establish every individual feature, date or historical scene.

## Places and permits

The [food](https://data.cambridgema.gov/d/iect-ma2e) and [food truck](https://data.cambridgema.gov/d/qweb-m8r8) feeds changed after the December 25 cutoff. Applying the cutoff before choosing the latest filing prevents a newer renewal from erasing the older record. A fresh comparison matched the retained City fields for 717 places and all 44 truck records including stops. The map preserves the original OpenStreetMap attribution and snapshot. The 145 listings sourced only from OpenStreetMap, business hours, current openings and precise entrances were not independently confirmed.

Four institutional permits had been presented as ordinary food storefronts. We excluded [Y2Y Harvard Square](https://www.y2ynetwork.org/harvard-square), a shelter, [Neville Center](https://www.nevillecenter.org/our-center), a nursing facility, the [Harvard Faculty Club](https://www.hfc.harvard.edu/membership), a membership club, and [Samberg Conference Center](https://scheduling.mit.edu/Pages/Organization/RoomUseGuidelines.aspx%3BorganizationId%3D19593), an event venue. This display filter makes no determination about who may enter a venue or whether it holds a valid permit.

## Recheck the evidence

Use the [project setup](../../README.md#rebuild-the-snapshot) and [grid dependencies](../../grid/README.md#rebuild-and-verify). Offline checks include the exception ledger, depth graphic, report table, traffic graphic, selected footprint ledger and viewer tests. Run from the repository root.

```sh
python3 check_project.py --viewer
python3 journey/build.py --check
python3 checksums.py
```

For an online comparison use a fresh directory. Changes in the public sources require review. None of these checks replaces the map or publishes data.

```sh
python3 -m layers.fetch_grid_streets ../new-inputs
python3 -m layers.fetch_grid_water ../new-inputs/city-wet
python3 docs/audit/grid_review.py --inputs ../new-inputs --projects --drawings
python3 docs/audit/surface_sources.py --fetch
python3 docs/audit/landmarks.py --online
python3 -m layers.storefronts --fetch ../new-inputs/permits --checked 2026-12-25
python3 docs/audit/permits.py ../new-inputs/permits
```

The [mobility guide](mobility.md) has feed-specific checks. To regenerate the exception CSV and map after reconciling source changes and the report table, run `python3 docs/audit/grid_review.py --write`. For the [landmark ledger](landmarks.csv), use `python3 docs/audit/landmarks.py --write`. Source terms vary, especially for City plan sheets. Review rights and privacy before sharing new material.
