# How the layers fit together

Start with a place and a date. A resident looking at Harvard Square should be able to hide a train, a proposed bus route, or the evening light and still inspect the same dated map. The [layer catalog](catalog.json) records what each part depends on. It is an index for contributors. The Central Square overlay uses a local snapshot. It works without contacting a live transit service.

- **Published** entries point to current files. The [source register](../data/source-dates.csv) and [model dates](../data/building-dates.csv) describe their evidence. Dates vary within the 2026 map.
- **Probe** means an offline experiment. The MBTA reader below keeps a separate station and stop graph.
- **Planned** entries are design notes. Surveyed tracks and tunnels, terrain, timetables, live positions and vehicle playback are future work.

[Use the city in another engine](SCENES.md). The optional scene exporter links each 3D volume to its footprint and parcel overlaps. The walk, a planning study and a game can each use a different rendering of the same records.

## Central Square at street level

[Inspect the corridor](../baseline.html#transit=1&air=0&lots=0) along Massachusetts Avenue from Pearl Street to Bigelow Street. Six road segments link seven intersections. Use the City node numbers to trace the route. The City left the direction code blank on `Massach_Ave_18`, between Essex Street and the Prospect Street junction.

The City mapped [six subway headhouses](https://www.cambridgema.gov/GIS/gisdatadictionary/Trans/TRANS_SubwayHeadhouses) and [six nearby bus shelters](https://www.cambridgema.gov/GIS/gisdatadictionary/Trans/TRANS_BusShelters) in this selection. Its basemap used aerial photography from April 12 and 22, 2018. Later layer edits give no capture date for each structure. Verify present conditions before modeling a roof or placing a doorway. Only two shelters have a City stop ID. The [MassGIS Red Line](https://www.mass.gov/info-details/massgis-data-mbta-rapid-transit) gives approximate underground alignment from the November 2025 edition. Depth and individual track positions remain unknown.

[Carl Barron Plaza reopened on October 2, 2026](https://csindie.com/a-party-reopens-carl-barron-plaza-in-central-square-after-three-years-of-construction/) at 632 Massachusetts Avenue. The City [reconfigured stops around the plaza](https://www.cambridgema.gov/news/2026/09/cambridgetocelebrateopeningofreimaginedcarlbarronplazaincentralsquar) with custom shelters and real-time bus information. The 2018 outlines remain on the map for comparison. We have no confirmed match between individual shelters then and now.

The [corridor geometry](../data/central-transit.json) is independent of the station graph. It includes each source URL, snapshot digest and date meaning. Each coordinate holds local east and north in US survey feet rounded to one decimal place. To recover EPSG:2249 coordinates, add 761000 to east and 2963000 to north. For an update, transform City longitude and latitude with longitude first, subtract that origin once, then round. Heights use the City's `TOP_GL` in feet above local ground. Areas use the unrounded rings in EPSG:26986. Check geometry and location before carrying an object ID between snapshots.

## A real test at Harvard

The MBTA schedule feed checked on December 23, 2026 Eastern was Winter 2027 version D, stamped December 22. Its stated coverage ran from December 15, 2026 through April 3, 2027. That interval describes the feed. It cannot date a tunnel survey or establish that a particular trip ran.

| Relative level | What the feed lists at Harvard |
| --- | --- |
| 0 | Four street entrances |
| −0.5 | Lobby nodes |
| −1 | Six upper bus berths, the Alewife platform, landings and other nodes |
| −1.5 | Lobby nodes |
| −2 | Three lower bus berths, the Ashmont/Braintree platform and other nodes |

Two places at −1 can have different level IDs. Neither an equal index nor coincident coordinates demonstrate a connection. Follow the recorded pathways and their direction flags. Keep the parent station, original level ID and even fractional indices. A level index gives relative order within that station. For a physical depth in feet we need a separate survey, datum and date.

The Cambridge selection returned six parent stations, 32 entrances and 259 bus boarding records, including individual berths. These are records, not a count of routes or buses in service. Twenty internal nodes at Central lacked complete coordinates. They still participate in the graph. A missing location stays unknown. Never place it at the station centroid or treat a missing pathway file as proof that no path exists. This experiment does not establish accessible routes.

## Reproduce the check

Run from the repository root with Python 3.13. The tests use the local corridor snapshot and synthetic schedule examples. They need no downloads or extra packages.

```sh
python3 layers/check.py
python3 -m unittest layers.test_layers layers.test_central
```

For a real feed, use the [MBTA schedule ZIP](https://cdn.mbta.com/MBTA_GTFS.zip) or consult the [archive index](https://cdn.mbta.com/archive/archived_feeds.txt). Keep inputs and generated records outside the repository. The reader prints a summary by default. The second command prints a graph for local inspection.

```sh
python3 layers/mbta.py /path/to/MBTA_GTFS.zip
python3 layers/mbta.py /path/to/MBTA_GTFS.zip --graph
```

The checked ZIP had SHA-256 `bee8924689aa0f81f77815fd9b16ffbd524f3a926d42748fa6d3310929fffa28`. The current URL changes. Compare the digest and the feed version before comparing counts. The reader uses the MBTA municipality tag and includes related station records. It retains separate boundary connections. This selection can miss untagged standalone stops. For cross-city service, keep complete trips across the municipal boundary and clip only the displayed view.

## Build the next layer

| Question | Evidence and implementation |
| --- | --- |
| Where is the ground? | The viewer uses a level surface. [City XY](../STREETS.md) uses EPSG:2249, with a local origin and US survey feet. Street files store tenths of a foot. [Building models](../walk/MESHES.md) retain ground elevations in NAVD88 feet. Keep a future terrain survey's datum, units and acquisition date explicit. Preserve heights above local ground separately. |
| Where is the infrastructure? | Save original WGS84 stop coordinates. Transform them to the common grid only at the boundary with the map. A crossing of a road and rail line need not be a junction. For the Longfellow Bridge, distinguish water, bridge deck, tracks, tunnel portals and adjacent streets. Use measured profiles for slopes and clearances. Leave unknown stretches unmeasured. |
| What runs here? | [GTFS Schedule](https://gtfs.org/documentation/schedule/reference/) provides routes, trips, calendars, stop sequences and service shapes. Retain each direction, branch, service date, agency time zone and times beyond 24:00. A service shape can guide a line drawing. It cannot establish a surveyed track centerline, elevation or bus lane. |
| Where was a vehicle? | Keep [GTFS Realtime](https://gtfs.org/documentation/realtime/reference/) vehicle measurements, predictions and alerts separate. Record vehicle measurement time, feed generation and retrieval independently. Handle missing or stale observations explicitly. Preserve the raw position separately from any route match. |
| What should people see? | Show the source time and distinguish measured, estimated, scheduled and hypothetical motion. A cab ride can interpolate for continuity. A reroute or new stop belongs to a scenario with a named base release. Hiding all of these must leave measured geometry and parcel totals unchanged. |

### One repository now

Keep raw provider IDs scoped to their provider, entity type and release. A station, an entrance, a street feature and a parcel can all occupy the same area. Link them through separate evidence-backed relationships. Keep unresolved matches and changes over time. Do not use a map label or a coordinate as an identity.

Use this repository for the catalog, reader, tests and documentation. If a live service later needs separate deployment, publish a versioned data file or feed with a schema version, source revision, timestamps, coordinate reference, units, coverage and checksum for each snapshot. Pin the release in the map. Keep the viewer independent of the producer's source tree. The base map should open even when the service is unavailable.

See the [MBTA field reference](https://github.com/mbta/gtfs-documentation/blob/master/reference/gtfs.md) for its stop, pathway and level conventions.
