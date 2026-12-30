# Walk with a neighbor

In [Walk](../walk.html?light=day#street=central), open **Views → Walk with a neighbor**. Pick a passer-by or select Ari’s day. Clicking a visible moving walker or runner in the scene also opens their schedule. Choose **Join here** to start where you clicked, or pick a leg to start from its beginning.

Your character walks alongside the neighbor in third person. You each keep your own clothes. Dogs come along too. On narrow paths you can fall in behind them. **V** switches to your own eyes and back. The bus legs of Ari’s day use the bus camera. Use **Day** to jump to a leg, **Next leg** to skip ahead or the speed button to change playback. **Esc** leaves the trip. Turn off simulated street activity to hide the ambient layer. Geometry and roof views omit it too.

## How many residents might be walking?

The US Census Bureau’s **2024 American Community Survey, one-year estimates** for Cambridge, Massachusetts, place 2511000, reports 121,203 residents. Table B08006 reports 15,844 workers who usually walk to work (21.48% of workers, margin of error about ±2.84 percentage points) and 14,143 who usually take transit (19.18% ±2.69 points). Source checked December 28, 2026 via [Census Reporter’s Cambridge profile](https://censusreporter.org/profiles/16000US2511000-cambridge-ma/) under Transportation to work. The worker universe is people aged 16 and over. Those mode shares cannot be applied to the entire population or treated as an instant outdoor count.

The [weekday model](../viewer/daily-life.mjs) assumes 80% of each worker group makes a round trip that day and an additional 45% of the resident count goes for a local visit or errand. It creates 12,675 walks to work, 11,314 walks to transit and 54,541 other outings, each with a return. Everyone has an invented name, occupation, origin, destination, purpose, departure time, stay and trip home. Start times cluster around eight in the morning with earlier and later shifts. Local trips favor lunch and late afternoon. Walks use 3.75–4.73 ft/s. These are explicit illustration assumptions. The fraction shown for each minute is the number of active walking itineraries divided by 121,203, before visibility limits.

| Cambridge time | On foot in this model | Share of population |
| --- | ---: | ---: |
| 3 am | 34 | 0.03% |
| 8 am | 1,416 | 1.17% |
| Noon | 1,785 | 1.47% |
| 5 pm | 2,646 | 2.18% |
| 11 pm | 201 | 0.17% |

Time Machine, live lighting and My commute provide local time. Other looks begin at an illustrative hour and advance with Walk’s street clock. The same synthetic weekday repeats. This estimate omits visitors, through trips, unmodeled modes, the far side of transit trips and people lingering outdoors. The estimate excludes the pre-existing hand-placed actors. The estimate cannot establish real block counts or who lives or works anywhere. Names, jobs, homes and visits have no connection to real individuals.

## Sidewalks and running paths

The existing 459 Mass Ave walkers and 129 Memorial Drive walkers and joggers in Walk also have fictional names, jobs and selectable outbound and return legs. The map labels their endpoints by the nearest street. They keep their original fitted routes, repeated timing, wardrobe, stride, easing and turns. The displayed itinerary captures one circuit at the moment you pick them. These short loops do not model a work shift or time inside buildings. Standing figures, spectators, cyclists, vehicle occupants and rowing crews have no pedestrian schedules. The standalone Circuit and Memorial pages keep their original behavior.

## Routes and lighting

The [offline builder](../viewer/build-daily-life.mjs) reuses [My commute](COMMUTE.md), the City's existing streets, sidewalks and building outlines, and the project's [MBTA route snapshot](../data/bus-routes.json). It fits 2,360 reusable lines from streets near randomly sampled buildings to local destinations, taller buildings as workplace proxies and actual stop areas. The seed is fixed. Coordinates are local tenths of a US survey foot from the project origin in EPSG 2249. Home and work labels are street names. Walkers may share lines or overlap, and some corners, yards, props and road crossings can clip.

Ari’s seven-leg story starts by a Huron Avenue porch. The 7:40 am 75 follows the route to Cambridge Common. Ari walks through Harvard Square and takes the 68 to Kendall, then walks to a lab. Later legs visit a Central Square bar and return home. Departure times, business purposes, stop choices, lane offsets and running speeds are fictional. The ride skips indoor time, stop waits and boarding. Only this featured day renders the bus legs. Other transit walkers leave and reappear near their stops. The bus is separate from live reports, uses the detailed coach and LED boards, reflects the scene’s sky and building silhouettes when available, and receives street lighting. People share the existing articulated rigs, level of detail, animated contact shadows and two-draw budget, up to six nearby moving figures on phones or twelve on desktop.

The compressed route file loads once on illustrated street views. A 512-foot spatial index keeps off-screen journeys out of frame work. Rebuild from the repository root using Node 24 and Python 3.13.

```sh
node viewer/build-daily-life.mjs
python3.13 street_build.py
node viewer/circuit-build.mjs
python3.13 memorial_build.py
node --test viewer/daily-life.test.mjs viewer/streetside-life.test.mjs viewer/commute*.test.mjs
```
