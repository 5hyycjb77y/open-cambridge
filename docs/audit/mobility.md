# Cambridge traffic, transit and tunnels

Checked December 27, 2026. The City’s traffic records match the replay. Rail history now shows both 2022 extensions from Lechmere. **The map has no surveyed underground depths.** A reliable service date, an approximate path and an illustrative depth can all belong to the same train.

## Traffic replay

![Traffic volumes at 19 intersections across the 96 quarter hours of December 16, with three gaps in orange.](traffic.svg)

**High confidence in the transcription.** The [City movement table](https://data.cambridgema.gov/d/jwtp-n65u) and [sensor locations](https://data.cambridgema.gov/d/2ngj-fgwd) matched every field of the 24,420 source rows for December 16 and all 24 sensor IDs in the registry. The [replay](../../central-traffic.html) represents 321,390 motor vehicle movements and 5,541 bicycle movements at the 19 reporting locations. The chart uses a common scale and counts a vehicle each time it passes a counter.

**Three missing intervals** appear in orange. First and Thorndike and Garden and Huron both lack an 08:45 interval. Garden and Huron also lacks 09:30. A populated interval can still lack an entire approach or class. Garden and Mass Ave records just one bicycle all day. Check sensor configuration before interpreting that as low demand. The [site totals and data notes](../traffic-counts.md) explain exclusions. Twelve pedestrian rows are outside the replay. At Central the [City’s separate pedestrian series](https://data.cambridgema.gov/resource/7zcp-kyfg.json?date=2026-12-16&intersection=Prospect%20Street%20and%20Massachusetts%20Avenue) reports 12,297 for the day with no quarter-hour breakdown.

**Published clock.** The replay keeps the [original timestamps](../central-counts.md#reading-the-clock). The [fall comparison](#reading-the-sensor-clock) supports interpreting them as UTC. Movement timing within each interval, vehicle paths and the illustrated signals are simulations. The [Harvard Square alternatives](../../examples/car-free-harvard-square/README.md) are separate scenarios. These counts cannot validate their predictions.

## Typical traffic

The [traffic map](../../traffic/) estimates a typical fall day across part of Cambridge. The [December 16 replay](../../central-traffic.html) preserves counts for one published day. The two clocks and the units differ. Counts describe crossings. Simulated starts describe whole trips that can pass several counters.

![Expected trip starts around 7 AM and 7 PM before and after correcting the rate calculation. The revised line connects the fitted rates without a sudden jump.](traffic-rates.svg)

**Two simulation errors corrected.** The old calculation blended scale factors for groups of routes with different totals. This made the expected number of weekday departures fall from 25,377 per hour at 6:58 pm to 7,807 at 7 pm. The [corrected calculation](../../traffic/model.mjs) blends actual rates and draws trips from both groups. Those two readings now give 13,032 and 12,921. Integrating all 720 two-minute intervals gives the fitted expectation of **232,384 weekday starts** instead of 235,412. Saturday and Sunday retain 187,405 and 161,348. All figures are rounded model expectations. No one counted that many journeys.

Crash labels previously drew from three of eight reported categories. That left 2,382 reports out of the type distribution. The corrected model gives the 984 unknowns their own label. The change preserved the location, minute, duration and affected streets of every event compared across 50 seeds per day type. A crash label is an independent draw from the citywide mix. It says nothing about the vehicles shown next to it.

### Reading the sensor clock

A fresh [City query](https://data.cambridgema.gov/d/jwtp-n65u) reproduced **all 42,048 averages** from 28,778,436 motor vehicle movements, including buses and trucks. Entrance and exit totals were checked separately. The local calendar includes 69 weekdays, 12 Saturdays and 12 Sundays between September 8 and December 18, 2026. The [builder](../../traffic/fetch.py) skips October 12, October 31–November 1, November 11 and November 25–29.

**Strong evidence for UTC.** All 20 reporting counters showed their best alignment when the second period’s weekday profile was shifted one hour earlier. For each site we compared 96 quarter-hour means before and after the [November 1 clock change](https://www.nist.gov/pml/time-and-frequency-division/popular-links/daylight-saving-time-dst), testing shifts of up to three hours either way. The median correlation rose from 0.924 to 0.998. The model uses [Eastern time offsets](https://www.nist.gov/pml/time-and-frequency-division/local-time-faqs) of four hours before that date and five hours after. The identifier’s UTC suffix is consistent with this result. The City time field itself has no offset. Retain the published clock when comparing with the replay.

**Uneven coverage.** Of 178,560 possible quarter hours at these 20 sites, 174,509 contained at least one row. Third and Binney had 6,090 out of 8,928. Only [one movement citywide](../../evidence/records/miovision-october-gap.json) appeared at 00:15 on October 12 by the published clock. That is 8:15 pm October 11 under the UTC interpretation. Missing or partially recorded intervals cannot establish free-flowing streets. See the [per-site interval counts, clock comparisons and validation errors](traffic-sensors.csv).

### How well do the estimates travel?

The fit uses 19 sensors. Homer and Mount Auburn is omitted. Within the displayed area, 13 sensors inform 80 street directions. Two directions on Galilei Way have counters at both ends. Of the other directions, 23 use a recent traffic study, 247 use an older City count and 1,914 have no count assigned directly. The City’s [historical table](https://data.cambridgema.gov/d/v43b-kqeq) has 313 sites. The latest positive daily total, street name and coordinates matched at all 312 sites in the input. Those totals date from 1989 through 2016.

**High confidence in the transcription, limited confidence on unmeasured streets.** Rerunning [the test that withholds each sensor in turn](../../traffic/accuracy.json) reproduced 20% median absolute error as a percentage of whole weekday counts, 24% at 8 AM and 25% at 5 PM. The sample covers 122 directed observations on 120 distinct directed street segments. The test omits zero counts from percentage errors. Garden at Mass Ave reaches a 91% local median error for the day. Even with that sensor included, 8–9 AM traffic from the west averages about 919 vehicles against the modeled 527.

All 50 morning and evening inputs for the [25 study directions](../../examples/car-free-harvard-square/counts.csv) agree with six City PDFs after combining turns or averaging dates. **Four morning and ten evening values use different time windows** from the model’s 8–9 AM and 5–6 PM. The published numbers remain intact. Using them for the model hours is an approximation.

| Field study | What the original sheets show |
| --- | --- |
| [Mount Auburn at JFK and DeWolfe, PDF p. 10](https://www.cambridgema.gov/-/media/files/traffic/2019innermtauburnproject/mountauburnstreet_postimplementationanalysis.pdf#page=10) | Seven directions. The [JFK peak hours](../../evidence/records/mount-auburn-jfk-peak-hours.json) are 7:45–8:45 AM and 5:45–6:45 PM. DeWolfe uses the model hours. The memo gives October 20, 2022 for collection. The diagram carries November 19 without explaining its date. |
| [Quincy and Kirkland, PDF pp. 2 and 10](https://www.cambridgema.gov/-/media/files/traffic/2025projects/quincykirkland/data/240365cambridgetmc.pdf#page=10) | Six directions on December 12, 2024. The morning peak begins at 8 AM. The evening peak begins at 4:45 PM. On the eastern approach the latter gives 279 vehicles against 285 in the 5–6 PM rows. |
| [Concord west of Buckingham, PDF pp. 1–4](https://www.cambridgema.gov/-/media/files/traffic/2022/gardenst/postinstallationdata/march2023/concordbuckingham2023mar89.pdf#page=1) | March 8–9, 2023. Subtract bicycles, average the two dates and round half up. Eastbound gives 534 and 436, westbound 416 and 620. |
| [Broadway at Trowbridge and Ellery, PDF pp. 53 and 71](https://www.cambridgema.gov/-/media/files/traffic/2025projects/broadway/240156cambridgeatrsandtmcs.pdf#page=53) | Six directions on September 10, 2024. The morning westbound exit at Trowbridge combines 292 through vehicles and 111 left turns. |
| [Oxford and Kirkland, PDF p. 1](https://www.cambridgema.gov/-/media/files/traffic/2025projects/quincykirkland/data/25430155001oxfordstkirklandst.pdf#page=1) | Two directions on October 7, 2025. The four 5 PM rows give 215 southbound approaches and 132 northbound exits. |
| [Cambridge at Prospect, PDF pp. 2–3](https://www.cambridgema.gov/-/media/images/departmentoftransportation/2024projects/cambridgest/249928cambridgetmcs.pdf#page=2) | Two directions on April 9, 2024. West of the intersection, eastbound entries total 244 and 275. Westbound exits total 316 and 323. |

### Crash, vehicle and commuting records

- The [City crash categories](../../evidence/records/cambridge-crash-categories.json) and 72 day-type and hour totals match the 7,477 reports from 2021 through 2025. The [placement rules](../../traffic/build.py) reproduced 6,393 assigned reports and 1,084 unplaced. Locations can be approximate. The 963 events per year in view are an estimate after smoothing and scaling. These counts include incidents involving cyclists and pedestrians.
- A fresh [vehicle aggregation](../../traffic/vehicles.py) reproduced 6,574 selected entries since 2023, 5,578 plausible model-year matches and 5,566 retained across 218 models. The [tow log](https://data.cambridgema.gov/d/aa6j-h24p) supplied 95,606 recognized color entries. Crashes and tows can overrepresent some vehicles.
- The [Census 2024 primary-job file](https://lehd.ces.census.gov/data/lodes/LODES8/ma/od/ma_od_main_JT01_2024.csv.gz) and [Massachusetts block crosswalk](https://lehd.ces.census.gov/data/lodes/LODES8/ma/ma_xwalk.csv.gz) reproduced all 4,339 retained home–work pairs. These are jobs across a larger region. Commuting mode, route, departure time and car ownership remain unknown.

## Service and station records

| Check | Finding | Confidence and limits |
| --- | --- | --- |
| [MBTA schedule](https://cdn.mbta.com/MBTA_GTFS.zip) · Winter 2027 D, stamped December 24, 2026 | The downloaded archive’s SHA-256 matches the source digest recorded for [rail paths](../../data/service-shapes.json) and [bus paths](../../data/bus-routes.json). The feed spans December 17, 2026 through April 3, 2027. Rail uses the December 23 service calendar. | High for the published schedule. The five rail routes have 15 shapes and six stations in Cambridge. The 26 bus routes have 70 variants and 247 stops. Bus weekdays omit one-off exceptions. Actual trips require separate observations. |
| [City boundary](https://raw.githubusercontent.com/cambridgegis/cambridgegis_data/main/Boundary/City_Boundary/BOUNDARY_CityBoundary.geojson) | All 247 bus stops match the rebuilt list. Sixteen variants on routes 70, 83, 86, 87 and 88 leave the 800 ft buffer between visits. The Red Line also does this near Davis. | High for the stored paths. The buffer controls the selection of endpoints. Keeping the intervening path avoids a false straight line across a gap. |
| [Station graph](../../layers/mbta.py) | The current feed still yields 32 entrances and 259 bus boarding records, including berths. Twenty internal nodes at Central lack complete coordinates. | High for graph counts. A boarding record need not be in the mapped route selection. Missing locations and step-free continuity remain unresolved. |
| [Central Square geometry and source queries](../../data/central-transit.json) | Both City queries underlying the six headhouses and six shelters matched the saved hashes. The 64 street records and 32 intersection records in the two other queries matched after ignoring feature order. | High for the exported data. The basemap flights were April 12 and 22, 2018. [Plaza reconstruction](https://www.cambridgema.gov/news/2026/09/cambridgetocelebrateopeningofreimaginedcarlbarronplazaincentralsquar) limits confidence in current shelter locations. |
| [MBTA vehicles](https://api-v3.mbta.com/vehicles) and [Bluebikes](https://bluebikes.com/system-data) | One live check passed both route requests through the map parser. The bike feed’s [region list](https://gbfs.lyft.com/gbfs/1.1/bos/en/system_regions.json) still assigns Cambridge ID 8. Station information and status each returned 600 rows systemwide. Of 102 Cambridge stations retained, 99 met the display freshness rule. | A spot check only. Live totals change. No individual vehicle reports were saved. Positions adjusted to a lane, modeled cars and dock layouts are illustrations. |

**Train cards.** The [DPU 2023 audit, appendix B, printed pp. 44–45](https://www.mass.gov/doc/appendix-b-mbta-system-description/download#page=3) confirms the four Red Line manufacturers, the planned order of 252 CRRC cars and the four Green Line fleet groups. The number delivered in December 2026 is unconfirmed. In [NTSB docket RRD25FR007](https://www.ntsb.gov/investigations/Pages/RRD25FR007.aspx), item 25, the MBTA’s March 21, 2025 memo explains why a Type 7 runs with a low-floor Type 8. Item 28, the mechanical report, includes a photo and car diagrams on pp. 4–6. Use the investigation page’s Docket link. Legacy attachment links now redirect to search. Equipment reports differ on dimensions and seats. Use the [fleet data](../../data/train-fleet.json) for approximate identification. Neither a car-number range nor a single live report establishes the size of the operating fleet. The commuter rail specifications and unofficial roster remain unverified.

## How far underground?

The downloaded [MassGIS rapid transit layer](https://www.mass.gov/info-details/massgis-data-mbta-rapid-transit) matched the November 2025 source digest. Its grade code distinguishes underground subway (7) and elevated (4). Code 3 allows both street running and a tunnel. The builder now keeps that ambiguity and rejects service shapes and station pathways from different versions of the MBTA feed.

Across 563 Red and Green Line service-shape vertices, **529 received a grade** within the 150 ft search radius. There were 288 underground, 236 elevated and five on an above-ground private right of way. The remaining 34 retain null values. These are repeated vertices across directions and variants, so the share does not measure track mileage. Commuter rail lies outside this grade source. A surface drawing does not establish an at-grade crossing.

**Moderate confidence in broad grade, low in exact depth.** The [17 platform estimates](../../data/rail-depth.json) use signed stair counts, a 7-inch riser and assumed platform heights. For example, Porter’s 178 and 200 steps yield about 108 and 121 ft down to the rails. A [September 1978 construction account](https://www.thecrimson.com/article/1978/9/1/a-not-so-rapid-transit-extension-according-to/) anticipated over 100 ft below Porter Square. This supports the general scale only. A dated survey with a vertical datum is still needed. See the [interpolation assumptions](../../layers/README.md#trains-on-the-map).

**How deep is Porter?** The [1984 construction case history](../../evidence/records/porter-station-vault.json) gives 64–82 ft of ground above the top of the station chamber. That chamber is 45 ft 7 in high. These figures refer to the excavation. Neither provides a rail elevation. The stair method gives a difference of about 13 ft between the two tracks, consistent with a split-level chamber in principle. The survey would need to reference the same point on the surface and indicate both rail elevations.

| Red Line section | Construction period in the 1984 National Research Council case histories | Cover above the tunnel crown |
| --- | --- | --- |
| [Harvard to Porter, contract 091-105](https://nap.nationalacademies.org/resource/919/NI000102.pdf#page=30) | September 1979 to December 4, 1981 | 28–105 ft |
| [Porter station, contract 091-303](https://nap.nationalacademies.org/resource/919/NI000102.pdf#page=34) | March 11, 1980 to June 30, 1981 | 64–82 ft |
| [Porter to Davis, contract 091-106](https://nap.nationalacademies.org/resource/919/NI000102.pdf#page=32) | April 4, 1979 to October 9, 1980 | 32–100 ft |

The reports describe [two separate tubes](../../evidence/records/harvard-porter-tubes.json). The [USGS 1989 geological account, PDF p. 6](https://pubs.usgs.gov/of/1989/0293/report.pdf#page=6) also describes the twin excavations. The extrema have no street-level locations. For a different construction method, see [Alewife station from the west during construction](https://www.bscesjournal.org/wp-content/uploads/CEP-Vol-26-27-08.pdf#page=23), figure 6-14, [credit and date limits](../../evidence/records/alewife-station-construction.json).

**MIT pedestrian passages.** The [MIT map, sheet 2.8.11](https://web.mit.edu/Facilities/maps/mit_Tunnel_map.pdf) carries a 2023 basemap and a November 14, 2023 PDF creation date. The fetched file matched the [saved digest](../../viewer/campus/passages.md). Visual comparison supports the two loops and diagonal around Building 32 and the links toward 26, 36 and 76. The [model](../../viewer/campus/passages.mjs) uses 17 points and 18 segments. Its 5 m floor depth and 4.08 m clear width are illustrative. Current access and closures remain unknown.

**Stormwater beside rail.** The [City crossing study and Sherman Street photograph](https://www.cambridgema.gov/departments/communitydevelopment/fitchburgcommuterraillinecrossingstudy) identify a 9 ft by 6 ft stormwater culvert north of the Fitchburg tracks in the study area. The description alone gives no surveyed alignment or invert elevation.

## Rail history

The [record-by-record notes](../../layers/RAIL-HISTORY.md) identify dated sources, disputed details and estimated locations. At least one source was checked for each of 18 line or station records and 21 events. Confidence varies by claim. Other citations retain their original check dates or remain leads.

| Place and date | What changed |
| --- | --- |
| Boston and Lowell, June 1835 | The [1849 directory, p. 43](https://tile.loc.gov/storage-services/public/gdcmassbookdig/bostondirectory00bost/bostondirectory00bost_bw.pdf#page=51) supports the month. The day remains disputed. |
| [Watertown Branch, 1849](../../baseline.html#place=city&rail=history&ry=1849&air=0) | High confidence in advertised service **by** 1849. The table below lists Fresh Pond, Mount Auburn and Watertown. The [Cambridge Historical Commission](https://www.cambridgema.gov/-/media/files/historicalcommission/pdf/chcmeetingfiles/d1374_memo.pdf#page=4) dates Mount Auburn Station to 1846. The [National Park Service](https://home.nps.gov/articles/mount-auburn-cemetery-a-new-american-landscape-teaching-with-historic-places.htm) gives 1847. |
| Harvard and Lechmere, 1912 | The [operator’s October 31 report](https://archive.org/details/annualreporto18981917bost) confirms March 23 for the subway and June 1 for the viaduct. These dates describe passenger openings. Historical track positions remain approximate. |
| [Stadium, November 18, 1967](../../baseline.html#place=city&rail=history&ry=1967&air=0) | Moderate confidence. A [retrospective chronology, PDF p. 345](https://northreadingma.gov/DocumentCenter/View/412/article#page=345) gives this as the last known use. The marker now stays active in 1967. Formal retirement is unresolved. |
| Harvard, 1979–83 | A [temporary station map](https://www.thecrimson.com/column/the-harvard-beneath-our-feet/article/2023/3/10/aleksic-harvard-subway-stations/) distinguishes Brattle and Holyoke. The [1983 report](https://www.thecrimson.com/article/1983/9/15/a-new-look-pbhbarvard-square-became/) dates the last car at Holyoke to September 1. The [chronology](https://northreadingma.gov/DocumentCenter/View/412/article#page=347) places both closures on September 2. Brattle now carries month precision. |
| Longfellow Bridge, 2013–18 | The [traffic plan and maps](https://www.cambridgema.gov/-/media/Files/publicworksdepartment/News/2013/lfb_trafficmbta_infopkg.pdf) document planned Red Line diversions. [MassDOT](https://www.mass.gov/info-details/massachusetts-department-of-transportation-completed-projects) confirms completion in 2018. The unsupported final cost and precise finish month were removed. |
| [Lechmere, 2022](../../baseline.html#place=city&rail=history&ry=2022&air=0) | Both missing extensions now appear north of the relocated station. [MassDOT, PDF pp. 6 and 8](https://www.mass.gov/doc/2022-state-implementation-plan-documents/download#page=6) confirms Union Square on March 21 and Medford on December 12. See the [former terminal plan](https://www.cambridgema.gov/-/media/files/cdd/transportation/projects/obrienhwy/finaldesignplans.pdf#page=13) and [Medford opening photographs](https://now.tufts.edu/2022/12/12/green-line-makes-debut-medfordtufts-stop). The year view counts sections that share track. |
| [Red Bridge, October 1, 2024](../../baseline.html#place=city&rail=history&ry=2024&air=0) | High confidence. The [NTSB report, photo and track diagram](https://www.ntsb.gov/investigations/AccidentReports/Reports/RIR2514.pdf#page=1) locate the derailment in Somerville after the train left Lechmere in Cambridge. |

[![The 1849 Boston Directory’s Fitchburg Railroad page, with Porter’s on the main line and three Watertown Branch fares.](fitchburg-1849.png)](https://tile.loc.gov/storage-services/public/gdcmassbookdig/bostondirectory00bost/bostondirectory00bost_bw.pdf#page=55)

*The Boston Directory*, George Adams, 1849, printed p. 47. Image courtesy of the Library of Congress. [Rights and Access](https://www.loc.gov/resource/gdcmassbookdig.bostondirectory00bost/?st=brief) lists the collection as public domain. The image is a rendering of the full page.

## Repeat the checks

Run from the project root. The first three commands use only the checkout. The fourth compares both traffic tables with the City APIs. The final command takes three local downloads and fails on changed input hashes before rebuilding the four transit records in memory. Retrieve the [MBTA ZIP](https://cdn.mbta.com/MBTA_GTFS.zip), [City GeoJSON](https://raw.githubusercontent.com/cambridgegis/cambridgegis_data/main/Boundary/City_Boundary/BOUNDARY_CityBoundary.geojson) and [MassGIS ZIP](https://s3.us-east-1.amazonaws.com/download.massgis.digital.mass.gov/shapefiles/state/mbta_rapid_transit.zip) outside the checkout. Use the [MBTA archive](https://cdn.mbta.com/archive/archived_feeds.txt) if the current file has changed.

```sh
python3 central_counts.py --check
python3 docs/audit/traffic_chart.py --check
python3 -m unittest layers.test_shapes layers.test_underground layers.test_bus layers.test_central layers.test_layers test_central_counts
python3 central_counts.py --check --verify-city
python3 docs/audit/check_mobility.py /path/to/MBTA_GTFS.zip /path/to/BOUNDARY_CityBoundary.geojson /path/to/mbta_rapid_transit.zip
```


For the typical traffic model, run `python3 docs/audit/traffic_inputs.py` and `node docs/audit/traffic-rates.mjs` offline. Add `--city` to the Python command for fresh City sensor, historic count and crash category and time comparisons. Add `--fit` with [the traffic dependencies](../../traffic/README.md#rebuild) to rerun all 19 tests that hold out a sensor. These checks leave the inputs unchanged. The separate vehicle, crash placement and Census comparisons used the [original aggregation code](../../traffic/fetch.py) with a temporary output directory. The tow and crash sources can change. Use `node docs/audit/traffic-rates.mjs --write` to regenerate the illustration after reviewing model changes.
