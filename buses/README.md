# How well the buses run

[Open the map and scorecard](https://burhanazeem.github.io/open-cambridge/buses/). It shows how fast buses move on each Cambridge block, how often they are on time at each stop, and where and when they bunch, for the 26 MBTA routes with a stop in the city.

Everything the page shows was worked out ahead of time. The browser only reads the files in this folder. They hold totals by block, stop, route, day type and hour. No bus positions, trips or vehicle numbers are kept.

## What it covers

- **Dates:** November 15 to December 19, 2026, without Thanksgiving and the day after. That is 23 weekdays, 5 Saturdays and 5 Sundays.
- **Place:** blocks inside the City line and stops the MBTA lists in Cambridge. Trips seen covers whole routes.
- **Hours:** 5 am to 2 am. The few trips outside those hours count in the nearest one.

## Sources

| Data | Publisher | Read from |
|---|---|---|
| Bus positions | MassDOT/MBTA, [VehiclePositions feed](https://cdn.mbta.com/realtime/VehiclePositions.pb) | [Transit Almanac archive](https://data.transitalmanac.app/compat/v1/), one reading about every 33 seconds |
| Timetables | MassDOT/MBTA, [GTFS](https://cdn.mbta.com/MBTA_GTFS.zip) | The same archive, 11 versions, each used on the days it was in force |
| City outline, water, street names | City of Cambridge GIS | [`trees/map.json.gz`](../trees/README.md) in this repository |

The MBTA data is used under the [MassDOT developers license](https://www.mass.gov/doc/developers-license-agreement-11132009/download). The archive follows the file layout of [gtfsrt.io](https://gtfsrt.io), which did not carry the MBTA when this was built.

[`sources.json`](sources.json) pins every position file by path, size, row count and SHA-256, and names the timetable version for each day.

## Rebuild it

You need Python 3.13, about 500 MB of disk and an internet connection. On a 4-core machine it takes about 5 minutes. Run these from the repository root:

```sh
python3 -m venv /tmp/buses-env
/tmp/buses-env/bin/pip install -r buses/requirements.txt
/tmp/buses-env/bin/python -m buses.fetch --work /tmp/buses     # DuckDB reads the pinned files remotely
/tmp/buses-env/bin/python -m buses.measure --work /tmp/buses   # match buses to routes, one day at a time
/tmp/buses-env/bin/python -m buses.build --work /tmp/buses     # add up and write the files here
```

The same inputs give the same files, byte for byte. To study other dates, pin them first with `python -m buses.fetch --pin 2027-01-10 2027-02-13`, then run the same three commands.

The checks need no packages and no network:

```sh
python3 -m unittest discover -s buses
python3 -m buses.report --check
node --test buses/map.test.mjs
```

For optional layout and keyboard checks, serve the repository with `python3 -m http.server 8000 --bind 127.0.0.1`. With `playwright-core` and its browser installed, run `node buses/ui.e2e.cjs` in another terminal. Set `BROWSER=webkit` to check WebKit or `BROWSER_PATH` to point to a local browser executable.

| File | What it does |
|---|---|
| `fetch.py` | Pins the dates, then reads the Cambridge routes from the archive with DuckDB 2.0.1 |
| `trace.py` | Matches each bus to its route line and finds when it passed each stop |
| `measure.py` | Runs that for one service day and saves movements and stop times to the work folder |
| `network.py` | Merges overlapping route shapes into one smooth line per street and direction |
| `build.py` | Adds everything up in SQL: `network.json`, `routes.json`, `stops.json` |
| `report.py` | Writes `summary.json`, `base.json` and the downloads from those three |

## How each figure is worked out

The method follows the [GTFS-realtime dashboard](https://github.com/MisterClean/gtfsrt-dashboard) this study grew out of. Differences are listed below.

**Following a bus.** Reports are placed on the trip's route line, moving forward only. Reports more than 120 m from the line are skipped. A pass at a stop is interpolated between the reports on either side.

**Speed** is total distance divided by total time, including stops, signals and traffic. It leaves out:

- time outside the passenger part of a trip
- time before the trip is due to start
- jumps faster than 80 mph
- gaps in reporting longer than 3 minutes
- standing still for 10 minutes or more

A block needs at least one bus per day of that type to get a color.

**On time** means leaving a stop no more than 1 minute early and less than 5 minutes late. At the last stop only lateness counts. Every Cambridge stop after a trip's first is included.

**First stops** are judged at the next stop. At Harvard and Lechmere, buses often pull ahead to wait, which looks like leaving 10 minutes early. A stop's report says when this applies.

**Bunching** uses departures where the timetable has a bus at least every 15 minutes on one route and direction.

- *Bunched:* the gap is under 25% of the planned gap.
- *Long gap:* the gap is over 150% of the planned gap.
- Gaps longer than both an hour and four planned gaps are dropped, because they usually mean missing data.
- A route gets a bunching score with at least 1,000 weekday gaps measured.

**Average wait** is for someone who arrives at random: the sum of squared gaps divided by twice the sum of gaps. *Extra wait* subtracts the same figure for the timetable.

**Time lost** compares each block with its own 85th-percentile hourly weekday speed. A slow stretch starts at the block losing the most time per foot and grows along the same street while the next block loses at least 35% as much, up to about 4,900 feet.

**Small samples.** Shares based on fewer than 20 events are left out. In stop reports, those based on fewer than 100 are marked.

**Line smoothing** changes only the drawing. Lines within 50 feet heading the same way are merged, cut into blocks of about 420 feet and rounded at corners. Distances and speeds use the original MBTA shapes. The two directions are drawn side by side.

## How it was checked

- **Against the dashboard's own engine, for all 26 routes on December 15, 2026.** This Python version and the dashboard's Rust version agreed on speed (9.45 mph over 1,615.5 bus hours), on-time share at timepoints (72.5%), trips observed (2,807 of 2,890) and headways (39,065, of which 8.14% were bunched). Stop times differed by a median of 0.25 seconds. That comparison used the dashboard's rules and whole routes, before the changes below.
- **On-time share at the MBTA's checkpoints only** is 60.9%, against 61.5% at every stop, across all days.
- **The same 26 routes** appear here and in [`data/bus-routes.json`](../data/bus-routes.json), which was built separately.

### Where this differs from the dashboard

| Here | Dashboard | Why |
|---|---|---|
| First stops judged at the next stop | First stops included | Waiting buses look like early departures |
| Time before the scheduled start dropped from speed | Kept | The same buses made Mt Auburn St look like 0.8 mph at 6 am |
| On time at every stop | At timepoints | In this timetable, nearly all Cambridge timepoints are first stops |
| Early arrival at the last stop is on time | Early | Nobody misses a bus that arrives early at its last stop |

## Limits

- This measures buses, not riders. A full bus and an empty one count the same.
- A trip missing from the archive may still have run. 97% of scheduled trips were seen for at least half their route.
- Most stop times in the timetable are estimates between checkpoints. Read one stop's on-time share as a guide.
- GPS is weak in the Harvard bus tunnel, so fewer buses are measured there.
- Five weeks in late fall can't show a full year, snow or summer.
- Slow does not explain why. Crowding, signals, traffic, stop spacing and timetable padding all look alike here.
- Speeds are averages for all buses on a block, even when one route is selected.

This is an independent study. The City of Cambridge and the MBTA have not reviewed it.
