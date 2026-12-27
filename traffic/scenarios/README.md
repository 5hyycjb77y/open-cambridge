# Intersection scenarios on selected Cambridge streets

The [intersection player](../../streets.html) uses [city.js](../../data/traffic/city.js) for its hourly profiles. These are rough figures for **vehicles entering each junction in an hour**, not live traffic, observed speed, delay, queue length, a traffic assignment, or a reconstruction of anyone's trip. A vehicle passing two counters contributes to both. Never sum junction totals to count unique cars.

The [citywide traffic simulation](../README.md), Walk, Ride and Drive use a different model and `traffic/data.json`. The [historical replay](../../central-traffic.html) uses its own dated counts. A shared intersection does not imply matching dates, vehicle classes, totals or signal timings. What-if edits affect only the scenario, not the original observations or those other views.

**Coverage.** The October 2026 street snapshot yields 1,095 drawn links and 189 candidate junction groups, not an official census of intersections. All 189 have figures in all 12 periods. There are 21 reporting sensors, 16 other study sites and 152 entirely estimated junctions. Of 2,268 junction-periods, 252 are `sensor`, 44 `study` and 1,972 `estimate`. Unsurveyed junction estimates include only selected external approaches, not necessarily every side road. Roads: 773 two-way, 310 one-way, 12 unknown. See [the network rules and exceptions](../../transportation/CORRIDORS.md).

Supplemental [direction evidence](../../transportation/CORRIDORS.md#supplemental-directions-for-blank-reporting-links) at 21 previously blank road links makes 15 additional junctions estimable. **None of those 180 hours is measured.** The other 12 unknown links touch no external reporting endpoint and still have null road volumes. Recheck the temporary eastbound-only Broadway segment from Galileo Galilei Way through Ames to Third after the detour, expected through spring 2027. This is not a model of all detours.

## Play an intersection in 3D

Choose an intersection in the [player](../../streets.html). There are 42 playable sites. Only the first group has measured quarter-hours:

- **16 dated studies** keep their original vehicle classes, dates, observation windows and deep links. The hourly profiles in `city.js` use `Cars`; the player includes the other reported classes. A weekend or evening estimate is not a dated observation.
- **21 sensor averages** use 252 one-hour `Light` profiles. For each site, the source's inventory ID selects a single sensor. Retained dates and raw entry → exit means are under **Data & limits**. Floor each mean, then add one to the largest fractional remainders (source order breaks ties) until the integer profile total is reached. Unreported movements aren't evidence of zero traffic.
- **5 model scenarios** cover Mt Auburn at Aberdeen, JFK, DeWolfe and Putnam, and Mass Ave at Trowbridge. All 60 hours are estimates. Use each mapped external road's incoming direction once. For each origin, distribute across other arms with positive outgoing estimates, with triple weight for same-street exits. Round within each origin by largest remainder. These are illustrative turns, not observed splits or a fit to downstream totals. The [McMahon memo, pp. 2–3](https://www.cambridgema.gov/-/media/Files/Traffic/2025projects/aberdeenave/trafficcounts/mcmahon_aberdeenmemo_20240513.pdf#page=2) and [Toole Design report, pp. 8, 10](https://www.cambridgema.gov/-/media/Files/Traffic/2019innermtauburnproject/mountauburnstreet_postimplementationanalysis.pdf#page=8) are context, not inputs to these volumes. Brattle joins the east Mt Auburn arm at the Aberdeen T. The Trowbridge connector and Putnam crossing are separate.

The latter two groups offer weekday, Saturday and Sunday at 8 AM, 1 PM, 5 PM and 8 PM Eastern. Arrivals are seeded over the **whole hour**, not assigned to measured quarters. The illustration primes one 80-second cycle (32 seconds per axis, 8 seconds clearance each) and opens 6–55 seconds into the hour to show a moving vehicle when possible. The loop, lighting, signal releases (even where no heads matched), lane paths, travel speeds, queues and hypothetical bikes are simulated. Multiple lanes or offset arms may share one path; counts describe entry demand, not how many actors clear the crossing in one loop. This is not signal timing, lane design, traffic assignment, a verified turn inventory or a trip forecast.

**Held out** means kept in the profile total, excluded from play and what-ifs, never reassigned. See the per-turn ledger and site notes in the player. Direction checks and illustration choices, reviewed December 26, 2026:

- Exclude westbound traffic against the [temporary Broadway detour](https://www.cambridgema.gov/departments/publicworks/news/2025/05/upcomingtrafficchangesonbroadway) and motor entries against the [Main connector](https://www.cambridgema.gov/news/detail?path=%2Fsitecore%2Fcontent%2Fhome%2Fcdd%2Fnews%2F2016%2F7%2Fnewkendallsquarebikelane). The scene does not reproduce temporary striping.
- At Inman Square, omit E→S and W→N at both crossings and S→E at Springfield per [City signing plans, pp. 77, 80–81](https://www.cambridgema.gov/-/media/Files/publicworksdepartment/Engineering/cityprojects/inmansquare/inmansq_ifb_compiledplans.pdf#page=77). Also omit the [left from Mass Ave to southwest Vassar](https://www.cambridgema.gov/departments/transportation/news/2022/05/installationofbuslanesandseparatedbikelanesonsouthmassave).
- Exclude the erratic adjacent Peabody entry at Garden/Mass, unmatched west entry at Porter and motor entries from east of [Huron on Garden, p. 21](https://www.cambridgema.gov/-/media/files/traffic/2022/gardenst/postinstallationdata/033023gardenstreetsafetyimprovementprojcetlocaltrafficanalysis.pdf#page=21). Garden/Mass N exits follow the turnaround. Huron's fourth sensor arm is illustrated as Garden; Sherman isn't separately resolved. Central Square's S arm enters on Magazine and leaves on Western.
- At Putnam, the street model's incoming direction for `Putnam_Ave_27` conflicts with the [City project boards, p. 6](https://www.cambridgema.gov/-/media/Files/Traffic/2019innermtauburnproject/20191212communitymeeting/20191212innermtauburnboards.pdf#page=6) and Toole p. 10. Omit those arrivals pending an authoritative current direction check.
- The flat scenes omit nine ancillary wall or fence runs that intersect illustrated paths at Cambridge/Antrim, Cambridge/First and Broadway/Galilei. This changes neither the municipal layers nor Walk, and is not evidence of physical removal.

## Rebuild offline

From the project root, use Python 3.13 with `requirements.txt` installed. The network builder, [Hampshire counts](../../walk/counts.json) and all 15 `walk/studies/*.json` datasets must be present. The player does not need these build tools at runtime.

```sh
python3 -m traffic.scenarios.build
python3 -m traffic.scenarios.build --check --holdouts
python3 -m unittest transportation.test_corridors traffic.scenarios.test_build test_peak_studies
python3 -m unittest discover -s walk -p 'test_extract_daytime_studies.py'
```

`--check` compares against the generated file without writing. `--holdouts` refits without each whole site and reports errors for all remaining supported totals. `--inputs`, `--studies` and `--out` allow separate scratch paths.

`globalThis.OC_TRAFFIC` version 1 contains `roads`, `junctions` and `sources`. Coordinates are local east/north US survey feet, EPSG:2249 minus `[761000,2963000]`. Arrays run **Tue–Thu proxy for weekday, Saturday, Sunday**, each at **08, 13, 17, 20** clock-hour starts in America/New_York. `v` is entering vehicles/hour. Road `f` follows the polyline; `r` goes against it. A prohibited direction is zero; an unknown one is `null`, not zero. Road figures are always estimates or unknown, even beside a sensor.

`basis` and `confidence` apply per period. `medium` is a directly reported sensor profile with at least three retained dates and no site/period flag. `low` covers estimates, single-day studies and flagged or thin readings; it is not an error bound. `unknown` means unsupported. Junction `n` counts dates actually used for a direct figure; zero means no direct support. `src` indexes relevant sources, including the underlying study when extrapolating from a dated observation. Source links are references, never fetched at runtime. `study` is a playback key or `null`; it does not imply the chosen period was observed in that study.

## Evidence and limits

Checked 2026-12-25. All inputs are aggregate public records.

- City of Cambridge [inventory](https://data.cambridgema.gov/d/2ngj-fgwd) and [Miovision volumes](https://data.cambridgema.gov/d/jwtp-n65u). [Snapshot](../inputs/observations.json) retains UUIDs, the bounded queries, UTC handling, date sets, exclusions, class, leg support, flags and turn counts. Sensor `Light` is not a verified passenger-car census. Nineteen sites use selected Nov 17–Dec 17, 2026 dates. Third/Binney uses Oct 3–Nov 8 during possible diversions; Antrim/Cambridge uses Aug 4–27. Not annual means or normal Mondays/Fridays. Weather, work zones, university schedules, sensor errors and individual missing movements remain uncontrolled.
- Each retained hour requires four actual quarters after conversion from UTC, no duplicate or invalid records, and coverage of persistent legs. Sort by total, trim `floor(n/5)` whole dates from each end, then average the retained dates. Use the same dates across movements, approaches and exits. Saturday and Sunday usually have only three dates each. Sunday 08 at Hampshire/Portland has two. Zero rows are not assumed for unreported turns. Two Hampshire/Prospect UUIDs and River/Green/Western have no `Light` support. [Garden/Mass northbound](../../examples/car-free-harvard-square/README.md) is erratic; its reported total remains flagged and is excluded from fitting other locations.
- Match sensor street names and projected position, not just nearest point. Homer/Mt Auburn is about 257 ft from the inventory pin; Mass/Somerville about 100 ft. Use the closer of the two Garden/Mass groups. Binney/Fulkerson includes the Galilei offset. Only unambiguous leg bearings feed directional estimates. The label names the **origin arm**, not a heading. Keep direct totals even when the graph lacks an arm.
- City-published Precision Data Industries [turning counts](../../walk/COUNTS.md), 2022–24. Each study source cites its observation date, class pages and original PDF. Sum only printed `Cars` right, through, left and U-turn cells from four successive quarter-hours, all origin legs. Exits are a second view of these movements, never additional entries. This is a proxy for, not identical to, `Light`. The daytime studies support 08/13/17; split peaks only 08/17. Do not allocate unexplained November 2022 summary excesses. Trowbridge and Kirkland have no counted north arm. Technology Square is counted but has no matching line. Example: Broadway/Prospect 2024-09-10 08, [p. 128](https://www.cambridgema.gov/-/media/Files/Traffic/2025projects/Broadway/240156cambridgeatrsandtmcs.pdf#page=128), 1,618 Cars vs 1,683 total motor vehicles.
- MassDOT [Traffic Inventory](https://gis.massdot.state.ma.us/arcgis/rest/services/Roads/TrafficInventoryYearEnd/FeatureServer/1), [Road Inventory](https://gis.massdot.state.ma.us/arcgis/rest/services/Roads/RoadInventoryYearEndFiles/FeatureServer/11) and [selected reaches](../inputs/traffic-priors.json) with OIDs, source URLs, vintage and derivation. Use 23 two-way annual daily motor-vehicle estimates (2021–25; 19 grown, four interpolated). Omit the one-way Western Ave observation from the comparison, all nine exclusions and unresolved mainlines including Memorial Drive. The Hawthorn connector is not the riverfront. Route suffixes are not directional counts.

## Estimation

1. Direct observations win. For missing periods, normalize observed profiles by mean weekday 08/17. Start with the city sensor median per period, blend same-street medians and nearby sensors within 2,600 ft. Give the city median two observations' weight; distance weights decrease linearly. Scale the resulting profile to supported local hours. No study hour becomes a measured weekend or evening.
2. For a directional fallback, use the median weekday peak of legal reported approaches in the same City road class. Blend up to five comparable approaches within 45° and 6,600 ft with decreasing distance weights against four median equivalents. This is partial pooling, not lane capacity. At a matched daily reach only, adjust the fallback by one quarter of its relative difference from the two-way daily median, clipping the ratio to 0.25–2. Match one same-name two-way link within 20 ft of the reach midpoint. Never sum serial records or treat a daily number as an hourly rate.
3. Match outward bearings to reported sensor codes within 35° and at least 10° better than the next label; require study road names and allow for their rotated report axes. Skip collisions, intermittent sensor legs and complexes with more than four arms. A street name plus coincident endpoints, not proximity, connects links. Stop at forks and incompatible directions. At the link midpoint interpolate the upstream exit and downstream entry by inverse distance. A lone anchor fades to the fallback by 1,600 ft; bracketed estimates begin fading at 650 ft and end by 2,400 ft. Gains and losses are allowed; no trips or delays are inferred.
4. Without site observations, sum the incoming direction once for each **external** link. Never add exits or internal connectors. If a required direction is unknown, leave the total unknown. Road midpoint estimates need not reproduce a separate observed stop-line count.

These distances and shrinkage weights are heuristics, not fitted physical constants.

## Diagnostic accuracy

Hold out the complete site including all its arms, periods and contributions to pooled profiles, then compare whole-junction estimates with supported direct totals. MAE is mean absolute error in vehicles/hour; WAPE is total absolute error divided by observed volume. These are **spatial development checks**, not an independent forecast test. Nearby sites share traffic; study dates, classes, road geometry and seasons differ. The model was developed with these corridors in view. Do not infer citywide accuracy from the dense Broadway samples.

| Held-out evidence | Scored profiles | MAE | WAPE | Signed bias |
| --- | ---: | ---: | ---: | ---: |
| Dated Cars studies | 44 / 44 | 105.8 | 10.2% | −0.8% |
| Recent Light sensors | 252 / 252 | 236.0 | 30.0% | +4.8% |

Sensor WAPE for 08 / 13 / 17 / 20: weekday 26.4 / 27.9 / 25.3 / 29.7%; Saturday 39.9 / 30.3 / 30.8 / 28.8%; Sunday 36.7 / 32.6 / 31.1 / 32.4%. Errors include **+227.0%** at Mt Auburn/Sparks and **−48.9%** at Broadway/Hampshire with the missing Technology Square arm. The reported sensor class, asymmetries, unmodeled turns and local conditions cannot be separated here.

With the two Broadway overrides fixed, removing the 21 direction fills gives study MAE 106.9/h and WAPE 10.3%. The original 204 scorable sensor profiles move from 261.5/h and 33.3% without the fills to 259.6/h and 33.0% with them. The 48 newly scorable profiles at Broadway/Third, Cambridge/Antrim, Cambridge/First and Mass/Prospect score 135.7/h and 17.2%. The change in sensor coverage accounts for most of the lower aggregate error. Within each test the network and direction evidence stay fixed; only volumes are withheld. The 15 newly estimated junctions themselves have no direct totals to validate against.

### Optional evidence refresh

Only to recheck the frozen inputs, run the following against the public portals. Review changes in scratch before replacing any records. Backfills or corrected inventory rows can change results. The source scripts are not part of the viewer or ordinary build.

```sh
python3 traffic/inputs/sensors.py --verify-only
python3 traffic/inputs/sensors.py --output /tmp/observations.json
python3 traffic/inputs/build_traffic_priors.py --output /tmp/traffic-priors.json
```

For example, the raw/grouped cross-check at Third/Cambridge Dec 1, 2026 08:00 EST gives 289 + 278 + 289 + 302 = 1,158 reported Light entries. That is one date, not the trimmed weekday profile (1,123).
