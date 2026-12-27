# Intersection turning counts

Open the [intersection player](../streets.html). Hampshire & Prospect remains the default. Sixteen sites have dated turning studies. These observations are separate from the [21 sensor averages and five modeled scenarios](../traffic/scenarios/README.md) and the [historical traffic replay](../central-traffic.html). Neither the bars nor the animations represent live traffic.

`viewer/study-catalog.mjs` pairs each site with its observation date, source pages and contiguous windows. Data & limits opens the selected period's tables, by class. All times are Cambridge local. The viewer offers each measured quarter, complete clock hours, the largest rolling motor hour of each measured block and a few additional study-specific windows. A chart gap is uncounted time. Each selection is a total for that window, **not** a rate per hour. For a T junction, N/A means the report has no such column. For a reported approach with no entering motors, such as the south arm of Cambridge & Windsor, zero is a measurement.

## Study register

The City of Cambridge publishes the Precision Data Industries reports linked below. Dates are observation dates, not filenames. Pages refer to PDF page numbers, inclusive of the cover. See the per-class locators in `walk/studies/*.json` and `walk/counts.json`. Checked December 25, 2026.

| Study and date | Measured local time | Intersection · PDF section |
|---|---|---|
| [240156](https://www.cambridgema.gov/-/media/Files/Traffic/2025projects/Broadway/240156cambridgeatrsandtmcs.pdf#page=53) · Sep 10, 2024 | 07:00–19:00 | Broadway at Trowbridge 53–70, Ellery 71–88, Fayette / Lee 89–106, Inman 107–124, Prospect 125–142, Columbia 143–160, Windsor 161–178 |
| [249928](https://www.cambridgema.gov/-/media/Images/departmentoftransportation/2024projects/cambridgest/249928cambridgetmcs.pdf#page=2) · Apr 9 and 10, 2024 | 07:00–19:00 | Cambridge at Prospect 2–25, Warren / Cardinal Medeiros 26–49 **(Apr 10)**, Lambert / Fulkerson 50–73 |
| [249987](https://www.cambridgema.gov/-/media/images/departmentoftransportation/2024projects/cambridgest/249987cambridgeatrstmcs.pdf#page=26) · May 14, 2024 | 07:00–19:00 | Cambridge at Webster / Columbia 26–43 and Windsor 44–61 |
| [228967](https://www.cambridgema.gov/-/media/Files/Traffic/2023/hampshirest/Counts/hampshirestreetcountsnovember2023.pdf#page=34) · Nov 10, 2022 | 07:00–09:30, 16:00–19:30 | Broadway at Hampshire / Technology Square 34–49 and Portland 50–65 |
| [240365](https://www.cambridgema.gov/-/media/Files/Traffic/2025projects/quincykirkland/Data/240365cambridgetmc.pdf#page=2) · Dec 12, 2024 | 07:00–09:00, 16:00–18:00 | Kirkland at Quincy 2–17 |
| [239241](https://www.cambridgema.gov/-/media/files/traffic/2023/hampshirest/counts/hampshirestreetcountsapril2023.pdf#page=2) · Apr 26, 2023 | 07:00–09:00, 16:00–18:00 | Hampshire at Prospect 2–17 |

For 228967 the printed 15-minute rows add to 2,183 and 3,593 morning and afternoon motors at Hampshire, 2,784 and 4,339 at Portland. The report totals exceed those sums by 439, 185, 534 and 237 respectively. The viewer never distributes the excess or imports extra rows from rolling peak summaries. Broadway at Trowbridge and Kirkland at Quincy have no reported north arm. The car-turn slider is unavailable at both; the arithmetic also preserves missing through movements. The other Hampshire-specific comparisons and the people column apply only to Hampshire & Prospect.

**Geometry.** The [mapped street layers](../STREETS.md), [building models](MESHES.md) and [fixture sources](furniture-sources.json) span multiple years. Each scene draws its own block. Lane paths, realistic-looking finishes, posts, signs, queue positions and cycles are illustrative. Cycle endpoints in seconds are in each site's `phases` array. A signal head is not evidence of the displayed phase. Published count data do not establish turn legality, safety or delay.

**Animated approach cues.** The lights show simulated motor entry, not surveyed equipment. A missing point in the fixture layer does not establish street control. The City [reports activating Broadway/Ellery in July 2019](https://cambridgema.iqm2.com/Citizens/FileOpen.aspx?Type=4&ID=6911). In contrast, Cambridge Street at [Cardinal Medeiros/Warren and Windsor](https://www.cambridgema.gov/-/media/files/traffic/2026projects/intersectionsafetyprogram/roadwayaudit_reporttocouncil_dec2025.pdf#page=6) (City safety audit, December 2025, pp. 6–7) and [Lambert/Fulkerson](https://www.cambridgema.gov/-/media/files/cdd/zoningdevel/specialpermitsadvisory/sp367/sp367_appappendix1_2020812.pdf#page=108) (325 Binney, Fig. 1.b.7, November 2018 inventory) were unsignalized in the cited records. Here **Wait** and **Go** illustrate turn-taking only, not priority on the ground. Cambridge Street is the through street. Plans for new control do not establish activation. Sources checked December 27, 2026.

Do not infer one-way travel from a zero count. Motor lights exclude six outbound arms identified by [network directions](../transportation/CORRIDORS.md): Ellery south (`Ellery_St_4`), Fayette north (`Fayette_St_1`), Inman south (`Inman_St_6`), Warren north (`Warren_St_1`), Fulkerson south (`Fulkers_St_7`) and Windsor south at Cambridge (`Windsor_St_16`). The historical data, including conflicting motor entries (3 at Fayette, 1 at Inman, 4 at Warren and 5 at Fulkerson) and bicycle entries, remain in counts and playback. Only while one of those motor vehicles is present, a text badge shows its simulated wait or release. The counts do not establish permission to enter.

Fayette / Lee and the Warren and Lambert pairs are staggered; the side arms are individually anchored. The west crossings at Fayette and Lambert are estimates where no convincing painted match was found. At Lambert the simulated north bike queue starts 13 ft behind its curve entry so a modeled rigid bus can swing past it. The Webster approach is the report's name; the City calls the immediate throat Columbia before the fork. At Technology Square, the 2D pin is on the Broadway/Hampshire centerline node and the 3D view centers about 74 ft away on the marked junction. A large vehicle's body may still clip a curb or another drawing.

**Rebuild the studies.** Save the six linked PDFs outside the checkout using their filenames. With `D` pointing to that directory, use Python 3.13 and Poppler `pdftotext`. The readers check the PDF hashes. The four-quarter Cambridge sample below is a regression fixture, not a second runtime source.

```sh
python3 walk/extract_daytime_studies.py --pdf-dir "$D" --all
for site in broadway-hampshire broadway-portland; do
  python3 walk/extract_peak_studies.py "$site" "$D/hampshirestreetcountsnovember2023.pdf" --full -o "walk/studies/$site.json"
done
python3 walk/extract_peak_studies.py kirkland-quincy "$D/240365cambridgetmc.pdf" --full -o walk/studies/kirkland-quincy.json
python3 walk/extract_counts.py "$D/hampshirestreetcountsapril2023.pdf" -o walk/counts.json
python3 walk/extract_cambridge_prospect.py "$D/249928cambridgetmcs.pdf"
DAYTIME_PDF_DIR="$D" DAYTIME_PILOT_JSON=walk/cambridge-prospect.json python3 -m unittest discover -s walk -p 'test_extract_daytime_studies.py'
python3 -m unittest test_peak_studies
node --test viewer/studies.test.mjs viewer/study-catalog.test.mjs
```

Follow [the viewer rebuild instructions](../README.md#rebuild-the-snapshot) to refresh the generated pages.

## Hampshire Street at Prospect Street

The [City of Cambridge project page](https://www.cambridgema.gov/streetsandtransportation/projectsandprograms/hampshirestreetsafetyimprovementproject) links a [17-page movement count report](https://www.cambridgema.gov/-/media/files/traffic/2023/hampshirest/counts/hampshirestreetcountsapril2023.pdf) by Precision Data Industries for Toole Design, job 239241 A. The observations cover **Wednesday, April 26, 2023**, from 7 to 9 a.m. and 4 to 6 p.m., local time. They predate later street changes. The project page lists an earlier November survey covering different hours, which is excluded here.

## What was observed

| Local time | Motor vehicles | Heavy, included | Buses, included in heavy | Roadway bikes | Crosswalk bikes | All bikes | Pedestrian crossings |
|---|---:|---:|---:|---:|---:|---:|---:|
| 07–08 | 1,155 | 75 | 18 | 199 | 11 | 210 | 160 |
| 08–09 | 1,357 | 66 | 24 | 439 | 16 | 455 | 351 |
| 07–09 total | 2,512 | 141 | 42 | 638 | 27 | 665 | 511 |
| 16–17 | 1,293 | 35 | 14 | 199 | 35 | 234 | 223 |
| 17–18 | 1,363 | 35 | 13 | 420 | 18 | 438 | 481 |
| 16–18 total | 2,656 | 70 | 27 | 619 | 53 | 672 | 704 |

Through movements on Hampshire Street changed direction over the day. From 8 to 9 a.m., eastbound counts were 370 roadway bikes and 337 motor vehicles. From 5 to 6 p.m., westbound counts were 321 roadway bikes and 230 motor vehicles. These figures exclude turns and crosswalk movements. Passenger occupancy, individual itineraries and daily volumes cannot be inferred from this sample.

## Data layout

Each of the sixteen entries in `counts.json` → `intervals` gives the 15-minute interval's start time, four legs and intersection totals. `periods` gives each two-hour total and its 1-based PDF page numbers including the cover. The original PDI footer numbers are one less.

| Movement index | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| N · from north on Prospect | right | through | left | U-turn | cross east | cross west |
| E · from east on Hampshire | right | through | left | U-turn | cross south | cross north |
| S · from south on Prospect | right | through | left | U-turn | cross west | cross east |
| W · from west on Hampshire | right | through | left | U-turn | cross north | cross south |

Each leg has arrays for `motor`, `cars`, `heavy`, `buses`, `single`, `articulated`, `bikes` and `peds`. Motor equals cars plus heavy. Heavy equals buses plus single-unit and articulated trucks. Crosswalk headings describe the direction along the crossing on that leg. The two motor crosswalk cells are padding. All pedestrian entries are crossings. A person using two crossings may contribute two movements. Bike totals include both roadway and crosswalk movements. The intersection turn totals refer to motor vehicles.

## Compare demand

`viewer/scenario.mjs` exposes `compare(data, start, minutes, options)`. Use a local 24-hour start such as `'08:00'` and a contiguous 15–120 minute window in 15-minute steps. The result has `base`, `scenario` and `delta` with identical leg and total structures. Delta equals scenario minus base. All options default to zero and work within each quarter hour and leg.

1. `motorPct` scales all observed motor movements, including buses and trucks. `bikePct` separately scales observed roadway and crosswalk cycling.
2. `shiftPct` transfers a fraction of the scaled cars going right, through or left to roadway bikes making the same movement. Each removed car adds exactly one bike. Neither occupancy nor mode choice was measured. Both car U-turns remain car movements.
3. `turnPct` changes the remaining car left and right volumes by a relative percentage, preserving their ratio and adjusting through volume to keep car totals constant. The increase is capped at available through traffic. An approach without turns retains zero turns. Heavy turns remain unchanged by this control.

`shiftPct` accepts 0 to 100. Other percentages accept −100 to 100. Pedestrian demand stays fixed. The comparison retains fractional values until display. For example, adding 20% to cycling alone in the 08–09 hour takes the total from 455 to 546. Independently removing 10% of motor demand would take 1,357 to 1,221.3. Shifting 10% of cars alone would instead transfer 129.1 movements from motors to roadway bikes. These are user-defined arithmetic scenarios.

## Illustrative playback

`viewer/playback.mjs` exposes `createPlayback(result, {speed, seed})` for a base or scenario result. `advance(realSeconds)` returns elapsed simulated seconds, phase, time to the next phase, agents and visible stopped motor queues by leg. `setSpeed(x)` accepts 0 through 120. Zero pauses the clock. Coordinates are local feet east and north. Headings are unit vectors. A stable numeric ID follows an agent until it leaves view.

- `demandEvents(result)` reproduces every observed movement count in its source quarter hour at baseline. A fixed seed of 42 spreads and shuffles arrivals within lane groups. The display uses largest remainders within each vehicle class and quarter hour for fractional scenarios. The numerical comparison uses the full precision.
- The selected observation window repeats. The scene starts with one illustrative cycle of approaching traffic based on the first quarter hour. The display holds arrivals beyond the scene edge when a queue fills the visible lane. Counts describe requested arrivals. A viewer counting agents crossing the line during any specific simulated interval can see a different number.
- One hypothetical 102-second cycle serves Prospect for 32 seconds, clears for 8, serves Hampshire for 32, clears for 8, opens crossings for 14, then clears for 8. Roadway bikes follow their approach. Crosswalk bikes and pedestrians share the walk phase. Curve shapes, vehicle dimensions, lane positions, accelerations, yielding, stop locations, speeds and timings are drawing assumptions. Queues include visible stopped motors only.
- The view combines April 2023 demand with mapped street geometry and illustrative paths. It does not reproduce recorded trajectories or the signal controller. Vehicle shapes may clip at tight turns or under altered demand. The overlap checks only help space drawings. There is no calibration for capacity, delay, travel time, crash risk, safety benefits or behavior under a redesign.

## Reproduce and test

From the repository root with Python 3.9+, Poppler's `pdftotext` on PATH and Node 20+ installed, run

```sh
python3 walk/extract_counts.py -o walk/counts.json
node --test viewer/scenario.test.mjs viewer/playback.test.mjs
CHECK_ALL_FRAMES=1 node --test viewer/playback.test.mjs
```

For offline extraction, supply the saved report as a positional argument. The builder verifies the original PDF SHA-256 digest `cc9f47ad6c03a7f6930181fb1ab44c0b5e5b28e04990adb28532bfb8478388b3`. It checks headings, date, times, individual approach sums, intersection totals, both hours, grand totals, exiting legs and the reported rolling peak on all sixteen tables. It then checks class identities per movement and the eight motor, bus, bike and pedestrian totals on the project page.

The optional sweep checks 144,000 frames sampled at 10 Hz across the four baseline hours. It flags projected rectangle overlaps above 0.01 ft in the default rendering. It covers the default seed and four separate hour selections. It makes no claims about road safety.

## Estimated people in the scenario

Subtract buses from the motor total before rounding the scenario rows. Count one person per non-bus vehicle, bike or pedestrian crossing. This is a simplified assumption, not a local occupancy measurement. For context, [2022 NHTS table 5-2](https://www.fhwa.dot.gov/policyinformation/2022Summary_of_Travel_Trends_Report.pdf#page=48) gives an average of 1.08 for work travel. It is neither a median nor an estimate for this intersection.

For [MBTA bus ridership by trip and stop](https://www.arcgis.com/home/item.html?id=8daf4a33925a4df59183f860826d29ee), use fall 2023 weekdays on routes 83 and 91. Use stop 2449 for both routes, 2439 for the 83 and 12439 for the 91, immediately upstream in each direction. Pool the average departing loads (load_) by local trip start time. The 7 to 9 am window has 18 records with a median of 11.2 and the 4 to 6 pm window has 15 with a median of 15.1 (end times excluded). Round these to 11 and 15 passengers, then add a driver. Use these proxies for every counted bus, including buses whose route is unknown. Trip starts differ from intersection arrival times. The result estimates people passing through, not unique individuals.

## Cambridge Street at Prospect Street

[Open the morning peak](../streets.html#site=cambridge) or [inspect the second quarter](../streets.html#site=cambridge&at=08:30,15&view=plan). The [City report](https://www.cambridgema.gov/-/media/Images/departmentoftransportation/2024projects/cambridgest/249928cambridgetmcs.pdf#page=3) is Precision Data Industries for Toole, file **249928 A**, checked 2026-12-25. The location map on PDF p. 1 marks site A. The AM motor peak analysis on p. 3 (printed p. 2) starts at **08:15 on Tuesday, April 9, 2024**, Cambridge local time. This selection takes four consecutive 15-minute intervals from the 07:00–19:00 report, not each class's own peak. It says nothing about other days, weekends or recent traffic.

| Interval start (EDT) | Motors | Cars | Buses | Single-unit trucks | Articulated trucks | Roadway bikes | Crosswalk bikes | Pedestrian crossings |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 08:15 | 318 | 305 | 8 | 5 | 0 | 44 | 3 | 92 |
| 08:30 | 313 | 297 | 8 | 8 | 0 | 43 | 0 | 92 |
| 08:45 | 326 | 296 | 11 | 16 | 3 | 41 | 0 | 64 |
| 09:00 | 325 | 305 | 6 | 13 | 1 | 10 | 2 | 59 |
| **08:15–09:15** | **1,282** | **1,203** | **33** | **42** | **4** | **138** | **5** | **307** |

Motors already include the cars and all three heavy classes. These are entering movements, not unique vehicles, passenger estimates or hourly rates for the individual quarters. On PDF pp. **2, 5, 8, 11, 14, 17, 20, 23** respectively, read the combined motors, cars, heavy subtotal, buses, single-unit trucks, articulated trucks, bicycles and pedestrians. The [data](cambridge-prospect.json) follow the movement order and crosswalk directions above, replacing Hampshire with Cambridge. The motor peak by approach is:

| From | Heading into junction | Right | Through | Left | U | Entering |
|---|---|---:|---:|---:|---:|---:|
| Prospect N | southbound | 74 | 296 | 36 | 0 | 406 |
| Cambridge E | westbound | 18 | 200 | 64 | 0 | 282 |
| Prospect S | northbound | 115 | 196 | 33 | 0 | 344 |
| Cambridge W | eastbound | 11 | 197 | 42 | 0 | 250 |

**Mapped context.** In the City [street snapshot](street-sources.json), `TRANS_Centerlines` rows for both streets meet at Walk endpoint 996, `[37555,-16552]` in tenths of US survey feet relative to `[761000,2963000]` (EPSG:2249). This index applies only to that snapshot. The four adjacent vertices N/E/S/W are `[37753,-16159]`, `[37990,-16626]`, `[37328,-16987]`, `[36977,-16451]`. The axes approximate those bearings. Roads, walks and the 2025 pavement markings inform the illustrative lane offsets, crossing spans and stop locations, not a reconstruction of April 2024.

The six [City TRAFFIC_Signals](https://gis.cambridgema.gov/download/shp/TRAFFIC_Signals.shp.zip) points for ID 83, `Cambridge St. & Prospect St.`, come from 1-based rows 55, 56 and 241–244 in the 2020-06-10 layer checked 2026-12-25 against the [fixture digest](furniture-sources.json). Use `furniture.layer` to read these points, round to Walk tenths, then run `furniture.fixtures` on those six rows alone and the decoded `streets.json.gz` for approximate supports. The heads, facing directions, signs and supports are illustrative. There is **no observed signal plan** here. The display gives Prospect 38 seconds, Cambridge 30 and crossings 16, each followed by eight seconds of clearance (108 seconds total). It models one motor stream per leg. The same event scheduler, curves, visual overlap checks, warm-up and queue limits as Hampshire apply. The controls change demand only. No Hampshire bus loads, turn restriction, design markings or parklet apply.

**Reproduce.** Save the linked PDF as `249928cambridgetmcs.pdf` outside the checkout. With Poppler and Python 3.13, run `python3 walk/extract_cambridge_prospect.py /path/to/249928cambridgetmcs.pdf` then `node --test viewer/studies.test.mjs viewer/scenario.test.mjs viewer/playback.test.mjs`. The extractor pins the PDF digest, checks site, date, class, headings, approach and row sums, per-cell class identities and the published motor peak. Use [the normal rebuild](../README.md#rebuild-the-snapshot) to regenerate the viewer. A second person should check the study, geometry, reuse and interpretation before extending the sample.

`viewer/studies.mjs` pairs each site's data with available windows, Walk link and `viewer/junctions.mjs` geometry. Pass its `site` to `createPlayback(result, {site})`. Distances are local feet. `east` and `north` point along the **positive** axes; S and W use negative stations. Optional `arms[d].origin` and `arms[d].axis` override those independently for a staggered leg, keeping that convention. A crossing row is `[station, slope, halfWidth, offset1?, offset2?]` with station varying by slope times leftward offset. Cambridge `lanes` rows give the leftward offset for motor in/out and then bike in/out, measured relative to the positive axis. Phases are cumulative display end times in seconds, not controller records.
