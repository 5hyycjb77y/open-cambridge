# Hampshire Street at Prospect Street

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
