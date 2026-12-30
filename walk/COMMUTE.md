# My commute

Open **Views → My commute** in [Walk Cambridge](../walk.html). Choose a start, an end, a way to travel and a time to leave, then press **Start**. Walk plays the trip from door to door.

This is a simulation, not directions. Do not navigate with it.

## Controls

- Before you start, drag the blue line on the small map to send the route down other streets. Each drag leaves a white dot that the route must pass. Drag a dot to move it, click it to remove it, or press **Undo changes**. A new address clears the dots.
- Pause, restart, change the view or end the trip from the panel. Drag to look around. Bike trips start in third person behind the cyclist, even if you walk in first person. V changes the view, Space pauses and Escape ends the trip.
- Walking and biking play at 1x, 2x, 5x or 10x. Driving stops at 5x so the city can load in time. If loading falls behind, the trip waits briefly and says so.
- Ending a trip leaves you on foot at that spot and restores your earlier light and traffic settings.

Routes are found in the browser. Addresses are not sent anywhere, stored or put in the page link.

## What is measured and what is estimated

| Part | Basis |
| --- | --- |
| Streets, one-way directions, footbridge | [City centerlines](https://www.cambridgema.gov/gis/gisdatadictionary/trans/trans_centerlines), revised October 29, 2026, with the repairs below |
| Bike lanes, paths and directions for bikes | The network of the [bike map](../bikes/README.md): the same centerlines with the City's bike facilities |
| Position on the street | Cars and walkers: estimated from the City's road, sidewalk and path outlines. Bikes: the line that [simulated bikes](../bikes/README.md#in-walk) ride, measured from the City's bike lane paint |
| Speeds | Assumed: walk 3 mph, bike 12 mph, drive 16, 22 or 25 mph by street type, slower at corners |
| Trip time | Follows from those speeds. No stops or delays, so driving times are short |
| Other cars | The [traffic simulation](../traffic/README.md) for that hour, on every City street in Cambridge |
| Light | Calculated sun position for the nearest matching weekday, Saturday or Sunday |

## How a route is chosen

`viewer/commute-route.mjs` runs Dijkstra's algorithm over streets and directions of travel. Walking looks for the shortest way and driving for the quickest. Biking looks for a short way that favors bike lanes, paths and quiet streets, with the same weights as the simulated bikes (`FEEL` in `bikes/network.py`). A small cost for each turn avoids zigzags. It affects the choice only, never the distance or time shown.

- A dot you dragged to moves to the nearest usable street, or to the corner if one is within 40 feet. The route passes the dots in order. Walkers and bikes can turn back at the corner they reach there, and cars drive on. Dots stay off dead ends. If another way to travel cannot pass the dots, they are dropped.
- Cars and bikes obey one-way streets. Walkers do not need to.
- Walkers and bikes never use Concord Turnpike (Route 2) or the Memorial Drive overpass. They avoid a few other highway-type roads when there is a reasonable alternative.
- `viewer/commute-path.mjs` then moves the line to a car lane or a sidewalk, and rounds the corners. A bike instead follows the line from `bikes/ride.mjs`, the same code and lane data that simulated bikes use, so it keeps to the bike lane where there is one. Where that line would run through a building and the mapped street is clear, the rider eases toward the street center and stays there through short gaps between buildings.

## Where the code is

| File | What it does |
| --- | --- |
| `commute_graph.py` | Writes the street network, `walk/commute-graph.json.gz`, from the City centerlines |
| `viewer/commute-route.mjs` | Finds the route |
| `viewer/commute-path.mjs` | Turns the route into a smooth trip with a position for every moment |
| `viewer/commute.mjs` | Keeps the trip's clock, speeds and block loading |
| `viewer/commute-map.mjs` | Draws the planned route on the small map and lets you drag it |
| `viewer/commute-panel.mjs` | The panel for the addresses, mode, time and playback |
| `viewer/walk.js`, `viewer/walk-traffic.js` | Draw the trip in Walk, and move simulated traffic with its clock |

Where Memorial Drive and the riverside path pass under the Longfellow Bridge, a trip goes below the deck and the camera ducks under it.

## Repairs to the street lines

`commute_graph.py` starts from the repaired network in `traffic/build.py` and changes three more things. The City file and the traffic simulation are untouched.

- About 15 corners had two numbers at one spot, which cut streets such as Beacon Street in half. They are joined.
- One piece of Monsignor O'Brien Highway started and ended at the same corner. It is reattached.
- Twelve one-way lines ran against their own street, on Highland Avenue, Pearl Street, River Street, Land Boulevard and Memorial Drive. They are reversed and listed in `REVERSED`. On December 28, 2026, all 65 one-way lines on those streets that could be matched agreed with OpenStreetMap. Four could not be matched.

## Limits

- No turn bans, closures, traffic lights, rush-hour delays or live traffic.
- A bike changes lanes and turns where simulated bikes do, so it can clip a corner, a narrow alley's wall or a building over a path. A few places at the edge of the city, by Acorn Park and Alewife station, are not on the bike map.
- The 51 one-way fields left blank by the City count as two-way.
- Trips stay on streets in the City file. An address starts from the nearest point on its street, not its door.
- The trip never waits for traffic. Cars behind you brake, and a car you would run into fades out.
- Walkers can cross a large junction diagonally. A car can turn almost on the spot where ramps double back.

Routes between six landmarks were compared with OpenStreetMap routing on December 28, 2026. Distances were within 10% for 30 of 30 walks, 23 of 30 bike rides and 22 of 30 drives.

## Rebuild and test

```sh
python3 commute_graph.py
python3 commute_graph.py --check
python3 street_build.py
node --test viewer/commute*.test.mjs
```

The first two commands need the packages in `requirements.txt`. The tests use the shipped graph.
