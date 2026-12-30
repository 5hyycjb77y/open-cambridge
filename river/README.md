# The living Charles

Wind and flow on the water, rowing crews and sailing dinghies in Walk. Everything that moves is **simulated**: no real boat, crew or person is tracked.

## Water

- `basin.json`, made by `build.py`, holds the direction and strength of the current on a 96-foot grid of the mapped river, and a centerline for the boats. The current follows from the shape of the river alone: water is neither lost nor gained between the banks. It assumes one depth, 10 feet, so speeds are approximate.
- `conditions.json` holds the usual flow by month and the usual wind by month and hour.
- `conditions.mjs` turns those into waves, shelter behind the banks, gusts and surface drift. The fixed lights use a typical October hour. The Time Machine uses its own month and hour. Live uses the weather already loaded by Walk and the current USGS reading, asked for only near the river.

In the illustrated Walk, broad wind patches bend the smaller ripples on the Charles and ponds. Morning and evening lights give smoother reflections, with more broken reflections near midday. Time Machine blends between these looks by local hour. This artistic adjustment leaves the wind and current used by the boats unchanged. Live Cambridge uses the wind response directly.

To rebuild the two files (needs numpy): `python river/build.py usgs.json boston-wind.csv`. The inputs are not in the repository.

## Rowing

- `crews.mjs` has the clubs, docks, lanes, bridge arches and outings. Newell launches Harvard men. Weld launches Radcliffe, Harvard's women, and recreational scullers.
- Crews passing another club's dock swing out around it and any boat waiting there.
- Before each outing the crew shoves off: everyone leans to starboard, puts a hand on the float and pushes. The motion is drawn by eye, not from a study.
- `timetable.mjs` fills a day so that no two boats come close, and writes `timetable.json`. Run `node river/timetable.mjs` after changing an outing, lane or dock. The number of crews at each hour is an estimate. The same timetable is used all year, though real crews leave the river in deep winter.
- `../viewer/rowing-stroke.mjs` works out each body from the oar: legs, then back, then arms on the drive, and the reverse on the way forward.
- In `../viewer/rowing-crews.mjs` the same portrait landmarks serve rowers and coxswains. Each crew member keeps a build, face and hair variation for the outing. Each knee and elbow has one continuous surface. A ring halfway through the bend follows the joint, and the hands turn with the handles. Sculling, sweep rowing and the push from the dock share the same 72 frames per movement at both detail levels.
- Blade colors are simple new drawings from written descriptions. No club's badge or artwork is used. Corrections and photographs are welcome.

## Row it yourself

Open `walk.html#district=riverside`, or pick Riverside Boat Club from the tour list. Walk down the drawbridge to the float and press F beside the quad to take its bow seat.

| Key | What it does |
| --- | --- |
| W | Row at 20 strokes a minute. Add Shift for 32 |
| S | Stop, then back up |
| A, D | Steer |
| V | Change between the outside view and the bow seat |
| F | Step out, when the boat is at Riverside's float |
| Esc | Finish anywhere and return to the float |

Phones show buttons for the same actions. `sculling.mjs` moves the boat: it surges on the drive, runs between strokes, slows with drag and turns wide, as a 44-foot hull does. `../viewer/quad-outing.mjs` stops it at the banks, floats and bridge piers. Other crews are not stopped by it, so it slides clear of them. The forces are tuned by feel to match ordinary speeds, not taken from a measured boat. The bow seat uses the visitor’s colors, build, face shape and a simplified hairstyle. Long hair is tied back. Hats, glasses and bags stay ashore.

## Sailing

`sailing.mjs` sails MIT's Tech Dinghies from the Sailing Pavilion. Each boat picks the heading that gains most on its next mark, so it tacks upwind by itself. Nobody sails in the dark, in a calm or above about 23 mph. The speed curve and fleet size are estimates. The larger boats lie at anchor, where they rock and swing slowly.

## Sources

| What | Source | Terms |
| --- | --- | --- |
| River flow | [USGS 01104500, Charles River at Waltham](https://waterdata.usgs.gov/monitoring-location/01104500/), daily values 2015 to 2025, and the live gauge | Public domain |
| Wind | Boston Logan hourly observations 2023 to 2025, from the [Iowa Environmental Mesonet](https://mesonet.agron.iastate.edu/request/download.phtml?network=MA_ASOS) | Public domain observations |
| Waves | JONSWAP growth with wind and open water (Hasselmann and others, 1973); surface slopes from Cox and Munk (1954) | Published formulas |
| Current drawn on water | The two-phase flow map method, as in [three.js Water2](https://threejs.org/examples/#webgl_water_flowmap). No code copied | Method only |
| Oar angles | [Holt and others, 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7739831/) | CC BY; numbers only |
| Knee and back angles | [2025 study in Int J Exerc Sci](https://pmc.ncbi.nlm.nih.gov/articles/PMC12289236/) and the [2024 review by Legge and others](https://pmc.ncbi.nlm.nih.gov/articles/PMC11436553/) | Facts only; CC BY |
| Lanes and arches | The Charles River Alliance of Boaters traffic pattern | Rules only, redrawn |
| Clubs and blades | [Harvard Crimson, October 2026](https://www.thecrimson.com/article/2026/10/15/blades-beasts-and-boathouses-of-boston/) and club descriptions | Facts only |
| Tech Dinghy size | [Tech Dinghy specifications](https://sailboat.guide/tech-dinghy) | Facts only |

Estimated by eye: boat speeds and stroke rates at a steady pace, time spent on the drive, kit colors, hull colors, and where each crew turns.
