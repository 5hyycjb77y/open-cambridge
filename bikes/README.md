# Bikes by time of day

This map shows about how many bikes use each street and path in Cambridge, for an average week in each month of 2026. You can choose a month, a day and a time, follow a bike from start to finish, and see Bluebikes and people's own bikes separately. Open `bikes/` on the site.

This is a simulation. Do not use it to plan a safe route.

## What is measured and what is estimated

| Part | Basis |
| --- | --- |
| Bluebikes trips | 3.2 million real trips, December 2025 to November 2026. The records give the start and end docks and times. The route between them is our guess |
| Bikes at 20 places | City sensors, raised to agree with people counting by hand. Estimates |
| Bikes at 25 more places | People counted on one day. The rest of the year is filled in from the sensors. Estimates |
| Own-bike trips | Simulated. They are weighted so that, with the Bluebikes, they add up to the estimates |
| Bikes on every other street | The sum of the trips that use it |
| Single bikes on the map | Simulated, at times drawn at random |

Sources: City of Cambridge [sensor counts](https://data.cambridgema.gov/d/jwtp-n65u), [bicycle counts](https://data.cambridgema.gov/d/ijm6-q7em), [Broadway bike counter](https://data.cambridgema.gov/d/q8v9-mcfg) and [bike facilities](https://data.cambridgema.gov/d/9aey-9g9p); contractors' turning counts for [Broadway](https://www.cambridgema.gov/-/media/Files/Traffic/2025projects/Broadway/240156cambridgeatrsandtmcs.pdf) and [Hampshire St](https://www.cambridgema.gov/-/media/Files/Traffic/2023/hampshirest/Counts/hampshirestreetcountsnovember2023.pdf); [Bluebikes system data](https://bluebikes.com/system-data); and the Census [2024 LODES primary jobs file](https://lehd.ces.census.gov/data/lodes/LODES8/ma/od/ma_od_main_JT01_2024.csv.gz).

Bluebikes does not allow its trips to be shared as a dataset. This folder holds only average rides on each route, never a single trip.

## Estimating the counts

`sanitize.py` makes `inputs/counts.json.gz`: bikes by movement at 45 places, for every quarter hour of an average week in each month.

The sensors miss many bikes, some far more than others, and nearly all of them after dark. The script finds each movement's good periods, scales them to hand counts, and rebuilds the dark hours from Bluebikes and the Broadway counter. One sensor, Garden St at Mass Ave, is left out because it stopped recording bikes in 2022.

At 25 places there is no sensor. There the script takes one day's hand count, adjusts it for how busy that day was, and spreads it over the year with the average curve of the sensors.

- Nine were counted by the City on September 17, 2024.
- Sixteen were counted on September 10, 2024, September 14, 2022 or November 10, 2022, by the City or a contractor. They weigh less in the fit, the 2022 ones least.
- Contractors count riders in crosswalks separately, without saying where they came from. Those riders are left out. At Broadway and Trowbridge St that is 304 of 987.

Nobody has counted by hand since 2024, so 2026 is assumed to have as many bikes as 2024.

## Giving every bike a trip

1. **Streets.** `network.py` uses the City's centerlines and the bike facilities that are built, with one-way rules. The City's file also lists planned ones, which `fetch.py` leaves out. Riders are assumed to prefer paths and separated lanes and to avoid highways. They are also assumed to get on and off the river path at every corner of Memorial Drive beside it, since the City's file does not say where they can.
2. **Bluebikes.** `bluebikes.py` gives each pair of docks its best route. These trips are counted once and never reweighted.
3. **First guess.** `demand.py` guesses where people ride their own bikes from Census homes, jobs and commutes, including trips to, from and through Cambridge. Students are missing from the Census file. Half of rides are assumed not to be commutes.
4. **Offers.** `trips.py` draws about 40,000 possible trips from that guess, with some variety in routes and a few trips for every street and counted turn.
5. **Fit.** Each trip is scaled only by the counted turns it makes, so trips passing the same counts change alike. A trip that passes no counted place keeps its first weight. Turns that were watched and never seen are held near zero.
6. **Fewer trips.** About 11,000 are kept, drawn by weight so that quiet streets do not lose bikes, and fitted again.

A year has 8,064 quarter hours in an average week for each month. Instead of storing a weight for each, every trip has 12, one for each of 12 time patterns that all trips share. The car map does this with five periods.

Where Bluebikes alone exceed an estimate, the estimate is raised to match and no own bikes are added. This adds 0.8% to the counts.

## How far off it can be

`python3 bikes/build.py --test` writes [accuracy.json](accuracy.json). At the counted places the fitted trips miss the estimated own bikes by 3.6% in a typical hour. That only shows the fit worked. These tests say more:

| Typical miss | Fitted trips | First guess, no fitting | Same number everywhere |
| --- | --- | --- | --- |
| Each of the 45 places, hidden in turn, weekday rush hours | 28% | 38% | 60% |
| Six counted places never used, all counted hours | 27% | 67% | 24% |

- The six places are five corners of Cambridge St and one of Kirkland St, counted by contractors in 2024. The five are alike, which is why one number suits them all. Six is too few to settle much.
- We ran the six-place test four times. The first run gave 32%. A check of the counted places then found a mistake in how riders were shared between similar turns, and fixing it gave 30%. Later we saw that some paths and lanes were only planned. Without them the test gave 24%. Last, we joined the river path to the corners of Memorial Drive, where riders could not get on or off before, and it gave 27%. The six places did not guide any fix or setting.
- `TRUST` was chosen with the hidden places, so the 28% is slightly flattering.
- The worst hidden places are off by more than a factor of two. Trust the map least far from a counted place.
- The number of own-bike rides in the whole city, about 39,000 a day, is weakly known. Another version of the fit matched the counts about as well with 59,000.
- Weekends at the 25 places with no sensor are borrowed from places with sensors.
- Many sets of trips could explain the same counts. These are plausible, not observed.
- Bikes ride at about 11 miles an hour and never stop. Traffic signals are left out.

## In Walk

[Walk](../walk.html) shows simulated bikes by default on today's illustrated streets. Turn off **Display > Simulated bike traffic** or open `walk.html?riders=0` to hide them. Use the bike clock in Display to open **Traffic**. Choose **Bikes** to see the list. You can type an exact time or adjust the slider, month and day. The panel lists nearby bikes, those in view first, since most are behind buildings. Bluebikes have blue frames. Geometry, underground, network and alternative street designs hide the bikes.

Fold **Traffic** at any time, including during a ride. Bikes keep moving and you can still select them on the street. Reopen it to see your ride controls or the list of bikes.

On foot, walk up to a simulated bike, a Memorial Drive path cyclist or a bike parked at an illustrated street rack. Press **F** or tap **Ride this bike** to start pedaling. Press **F** again to get off, including during a ride along or a bike commute.

Turn on **Display > Bike share stations** and walk up to a terminal or dock. If the station is renting and reports bikes available, press **F** or tap **Ride a Bluebike**. This is a simulated ride. No rental starts and the live counts stay unchanged. Borrowed bikes reappear at the station or rack when you get off.

Pick a bike from the list to ride along with it, or click or tap one on the street to see where it is going and choose **Ride along**. The bike keeps to its own trip in real time. You start in third person behind the rider. Drag to look around, choose **Rider's view** to see through their eyes, or press **V** to switch views. You can get off anywhere. **Steer myself** keeps your ride camera and hands you the controls. Dismount to return to your walking view. Bike also works without picking anyone. A bike trip in [My commute](../walk/COMMUTE.md) uses this network and these lanes too.

`walk.html?riders=9-tuesday-495` opens a September Tuesday at 8:15 AM. `?riders=1` uses Cambridge's current time. Bikes follow the Time Machine, and disappear during fast sky playback. With simulated cars on too, both share one clock. If an older link supplies conflicting times, bikes use the car time. The bike month still applies, and cars use the weekday, Saturday or Sunday pattern for the chosen day.

`lanes.py` measures where bikes ride and writes `lanes.json.gz`:

- **Bike lanes.** Riders follow the City's painted bike symbols and lane lines, the same ones Walk draws. These cover about 80% of the miles of bike lanes. The rest are placed from the road outline, and go straight on where a side street opens.
- **Other streets.** Riders keep right, beside the curb or the parked cars.
- **Paths.** Riders keep to the right of the middle of the path that Walk draws. The City's own bike line can be yards beside it.

To test this, `lanes.py --test` hides each painted symbol. The other evidence comes within 0.4 feet of it in a typical case, and within 6 feet nine times in ten. Where there is no lane line the typical miss is about 2 feet.

`ride.mjs` moves the bikes. They pass slower riders, steer around parked cars and brake for cars. A bike that has waited six seconds for a car goes on, so that no corner locks up. Cars slow down behind a bike in their lane. Bikes still ignore traffic signals. Where a turn would cut across a sidewalk corner, `offCurb` moves it back onto the road. Lanes at sidewalk level and places with no mapped road are left alone, so a few corners beside them are still cut.

## Rebuilding

```
python3 bikes/fetch.py        # downloads. Bluebikes trips stay outside the repository
python3 bikes/sanitize.py     # inputs/counts.json.gz
python3 bikes/build.py --test # accuracy.json
python3 bikes/build.py        # data.json.gz
python3 bikes/lanes.py        # lanes.json.gz, always after build.py
```

This needs `requirements.txt`, SciPy and pyproj. `sanitize.py --fetch` also downloads the count totals again. Tests: `python3 bikes/test_fetch.py`, `python3 bikes/test_sanitize.py` and `node --test bikes/bikes.test.mjs viewer/walk-riders.test.mjs`.
