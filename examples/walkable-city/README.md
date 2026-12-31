# The Walkable City · a crossing evidence pilot

An experimental, standalone example for [#82](https://github.com/burhanazeem/open-cambridge/issues/82). The first step toward an evidence-aware pedestrian network: show the difference between an attractive, playable crossing and a continuous, sourced route. Reuses the earlier [May & Lawn crossing study](../may-lawn-curb/) without changing that study, Walk, the citywide graph, source archives or generated atlas.

## Try it

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1` and open `http://127.0.0.1:8000/examples/walkable-city/`. No dependencies, network service, tracking, accounts or personal data. Input is local JSON.

**Public record** overlays a deliberately chosen test line on the mapped sidewalk and crossing polygons. **Assume connector*** and **Crossing closed*** are explicitly hypothetical controls; neither writes or changes the source or claims an actual facility is closed or accessible. Both cite no City record, because their state is invented. Purple dots are City ramp points. An unknown interval tells us what evidence to seek, not that a real sidewalk or ramp is absent.

## Source evidence

| Input | Date / scope | What it supports |
|---|---|---|
| [City sidewalk polygons](https://www.cambridgema.gov/GIS/gisdatadictionary/basemap/basemap_sidewalks) | layer revision 2026-02-13 | Horizontal mapped concrete/brick; separate tree wells |
| [City public footpaths](https://www.cambridgema.gov/GIS/gisdatadictionary/basemap/basemap_publicfootpaths) | layer revision 2025-08-05 | No features intersect the selected bounding-box crop |
| [City pavement markings](https://www.cambridgema.gov/GIS/gisdatadictionary/traffic/traffic_pavementmarkings) | layer revision 2025-08-25 | Six previously extracted crosswalk stripes 24527–24532 |
| [City pedestrian ramps](https://www.cambridgema.gov/GIS/gisdatadictionary/DPW/DPW_PedestrianRamps), read from [the grid](../../grid/README.md) | layer revision 2026-01-05 | A ramp point near each end: 4068 west, 4069 east. Position only, to 0.1 ft. The grid carries no slope, width, lip or condition; see [the ramp records](#the-two-ramp-records) |
| [May & Lawn](../may-lawn-curb/README.md) | existing read-only road/curb crop | Existing 8.563451 m paved crossing span; not field-measured pedestrian distance |

Snapshot `cambridge-2026-12-23`, upstream pin `8b19567e653365eb095b179f1287dae10a1a3f4f`. All six exact Git input blobs and SHA-256 digests in `crossing.json`. Public City GIS data PDDL 1.0; note layer revision is not observation at this crossing. The existing May & Lawn map establishes EPSG:2249, origin (749680.6299999952, 2963004.3900000006) US survey ft. Subtract once and convert with 1200/3937 m per US survey ft. No vertical model. Retain the complete source rings from intersecting feature bounding boxes, with source record IDs. No new raw citywide data committed. The displayed line extends 1.5 m from each paved edge along the existing crossing axis, so both ends stop inside the mapped sidewalk (2.05 m deep on the west along this line, 1.60 m on the east). A longer line would run off the back of the sidewalk and report a gap that is not in the data. It is not an authored or surveyed walk. The source files are read-only.

## First result

The line is 11.563451 m long: two 1.5 m approaches and the existing 8.563451 m paved span.

- 3.0 m of approach, all on the interior of mapped sidewalk polygons: west record 599, east record 4043.
- 8.563451 m for the marked crossing. The City lists ramp point 4068 2.60 m from the west paved edge and 4069 1.83 m from the east one. Slope, width, lip, surface continuity and condition are not established.
- Ramp points are matched to an end by distance (within 3 m), not by a City link to this crossing. Four other ramp points in view are drawn but not matched.
- Current accessibility stays **Not assessed** in every mode. Neither the hypothetical connector (8.563451 m) nor hypothetical closure is a current observation.

A mapped sidewalk polygon is not a field measurement or proof of a sufficient width. Missing shape, boundary-only contact or tree well is Unknown; do not silently treat it as traversable or as a real obstruction. Intersection parameters subdivide each straight segment and classify each interval by its midpoint *after* splitting at polygon edges (not fixed-step sampling). Ring membership is even-odd, retaining holes; numeric tolerance 1e-8 m is not survey accuracy. This is a horizontal line test, not a corridor/clearance proof. Raw polygon topology remains subject to source review.

## The two ramp records

The grid keeps only ramp positions. The City's own [ramp file](https://gis.cambridgema.gov/download/shp/DPW_PedestrianRamps.shp.zip) (PDDL 1.0, layer revision 2026-01-05, [data dictionary](https://www.cambridgema.gov/gis/gisdatadictionary/dpw/dpw_pedestrianramps)) has more fields. `ramp-inventory.json` holds the two rows nearest this crossing.

| Field | 4068 west and 4069 east |
|---|---|
| SLOPE_COMP, CONDITION, PUDDLING | `YES`, `E`, `NO` |
| SW_WIDTH, TOTAL_RAMP, OPENING_WI, LIP | `0.0`, shown as Unknown |
| DATE, CONTRACT | `20171109`, `Ch 90 Contract 21` |

- The dictionary doesn't explain the codes, DATE or the size units.
- The City lists 26 ramps under that contract. All give the same three answers, and 24 have no sizes at all. So `YES` is weak evidence about the slope at this corner.
- The rows match the grid points to within 0.017 m, inside the grid's rounding. They are still matched to the crossing by distance, not by a City link.
- Slope, width, lip, condition and accessibility stay unknown, and the line test is unchanged.

The City file is not committed. To check the two rows, download it and run:

```sh
python3 examples/walkable-city/ramp-inventory.py /path/to/DPW_PedestrianRamps.shp.zip --check
```

The script accepts only the reviewed file, SHA-256 `f7b24e75c48670e9d82a8cf1d398cb1fc05a308cfcafe22c40cc757063cfd98c`. If the City updates it, review the new rows before changing the hash.

## Checks and reproduction

```sh
python3 examples/walkable-city/extract.py --check
node --test examples/walkable-city/core.test.mjs
```

Extraction uses the Python standard library and verifies the exact six source blobs before generating. Run without --check only when intentionally regenerating. `check_project.py --viewer` runs the tests. If the grid is rebuilt, `extract.py` stops until someone reviews the ramp points and updates the pin. Thirteen test groups: continuous/gapped/absent surfaces, holes and tree wells, 2 mm gap, tangency and boundary-only cases, overlapping polygons, reversed/translated/order controls, malformed/ambiguous fixture rejection, 300 independently computed rectangle-union controls, actual pilot and scenario invariants, both approaches ending inside mapped sidewalk, and the ramp records staying separate from the line test. Local read-only example; no generated citywide bundle to update. After changing the page, check desktop and narrow viewports, the three scenario buttons, and that there is no horizontal overflow or script error.

## Next issue: make a real network

1. Add additional intersection and side-specific connectors with stable source identities; distinguish level-separated paths.
2. Add dated ramp slope, width and condition records, horizontal traversable corridor and measured widths or grades only where sound evidence exists; otherwise leave Unknown.
3. Add an optional evidence-aware route mode and scenario comparison without replacing the existing illustrative commute. Mark unsupported segments and segregate scenario values from observed data.
4. Make the receipt portable to other city projects, with coverage and performance benchmarks. Invite contributors who know a crossing to provide a dated public record.

No public safety, legal access, navigation, disability compliance, excavation or design approval claims. Existing ordinary Walk remains unchanged.
