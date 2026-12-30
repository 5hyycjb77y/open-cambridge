# Air traffic above Cambridge

Look up in Walk or launch **Drone** and press **Spot flight** for a 14-second tracking shot. Use it again for the next airframe. **End flyby** or a flight control returns to the drone. In normal flight, hold **W** to climb and **Shift** to climb faster. The virtual ceiling is 5,200 ft over the ground. This is a game camera. It gives no real-world flight permissions or navigation guidance.

**Display → Simulated flights** turns the aircraft layer on or off. Geometry and underground views leave it out. The scene uses the selected light's approximate local hour, or the Cambridge clock for time and weather views. Each fixed light starts shortly before a movement in that half-hour. The sample camera can show all eight aircraft regardless of the selected time.

## Flying over water

Try [the Charles from Harvard Bridge](../walk.html?light=day#point=5746,-8468). Choose **Drone** and let it rise above the railing. Hold **↑** until the drone is about 120 ft from launch, then use **S** to descend. Look down as you approach the surface to see the drone and its rotors in the ripples. **V** switches between the outside view and the onboard camera. The mirror uses the same aircraft in both views.

Touching water ends the flight and returns you on foot to the original launch point, facing the launch direction. Landing on a roof or bridge deck is still possible. The water below a raised span can catch a drone flying under it. The simulation uses Walk’s mapped water outlines and the illustrated water level, with no allowance for tides or individual wave heights.

## Where the numbers come from

- The US Department of Transportation Bureau of Transportation Statistics [July 2025 Reporting Carrier On-Time Performance archive](https://transtats.bts.gov/PREZIP/On_Time_Reporting_Carrier_On_Time_Performance_1987_present_2025_7.zip), checked December 28, 2026, contains actual local wheels-off and wheels-on fields. After excluding cancelled and diverted flights, the July flight dates yield 12,379 BOS arrivals and 12,323 BOS departures with timing information. The [24 hourly pairs](air-traffic.json) represent totals across all 31 flight dates, grouped by local runway hour. Flights crossing midnight can land the next calendar day. This US federal dataset covers reporting carriers' domestic operations only. No passenger, carrier, tail or actual flight identifiers ship with the simulation.
- [OurAirports runway data](https://davidmegginson.github.io/ourairports-data/runways.csv), public domain, checked December 28, 2026, row 240224 for KBOS, gives the heading of runway 33L as 315° true and its far end at 42.3742981, −71.0178986. Its approximate extension starts the illustrated outbound paths. No measured traffic tracks or actual runway assignments are implied.

## Interpretation

The synthetic day samples 32% of mean departures and 18% of mean arrivals to illustrate a possible share visible from Cambridge. These fractions are assumptions. Outbound jets turn west on a circular arc while climbing. Inbound jets cross a higher vectoring leg. The renderer derives pitch and bank from position samples. A small number of daytime general aviation and helicopter passes, two late freight flights and one late helicopter are illustrative additions outside the domestic passenger totals. The fleet proportions, timings within an hour, speeds, routes, altitudes, colors and aircraft details are artistic estimates. It repeats daily without tracking individual flights or people. Real movements depend on wind, procedures, weather and demand.

Aircraft have procedural hulls, wings, glazing, animated blades and navigation lamps. They share Walk's sunlight, sky and ground fill with a view-dependent sheen and estimated aerial haze. Geometry is cached at two resolutions. At most three mobile or six desktop aircraft draw at a time. Distant craft retain their angular size within the current camera range. The overlay leaves traffic, buildings, ground shadows and collision shapes alone. The sky camera can see beyond the detailed street tiles, where the city is simplified.

## Rebuild

Download the BTS archive above locally. Its SHA-256 is `74309a3a734d5104b4c212390c06eb3acacff15124b9cea49ba7d69a609a0d19`. From the repository root, run the following commands.

```sh
python3.13 walk/air-traffic.py /path/to/archive.zip
python3.13 street_build.py
node --test viewer/aircraft.test.mjs viewer/drone.test.mjs viewer/links.test.mjs
```

## Drone crashes

Each launch starts at 100% health. Watch the Health readout beside Facing. The props can glance off a wall, a steep bank, a bridge pier or the underside of a deck. A head-on strike causes more damage than a scrape at the same speed. Release Shift before landing. Ordinary descents are safe and hard touchdowns on streets, bridge decks or roofs can break the drone.

At zero health the motors stop. The drone keeps its momentum, rolls and falls under gravity. The camera follows the fall from outside. After impact the walker returns to the launch point with the original heading. Leaving the drone during the fall also returns there.

The game uses impact energy above a safe speed and approximate collision surfaces from Walk's building heights, terrain and drawn bridge geometry. Damage thresholds and bounce are illustrative. Simulated aircraft and the airspace ceiling remain harmless.
