# The living Charles

Wind and flow on the water in Walk.

## Water

- `basin.json`, made by `build.py`, holds the direction and strength of the current on a 96-foot grid of the mapped river, and a centerline for the boats. The current follows from the shape of the river alone: water is neither lost nor gained between the banks. It assumes one depth, 10 feet, so speeds are approximate.
- `conditions.json` holds the usual flow by month and the usual wind by month and hour.
- `conditions.mjs` turns those into waves, shelter behind the banks, gusts and surface drift. The fixed lights use a typical October hour. The Time Machine uses its own month and hour. Live uses the weather already loaded by Walk and the current USGS reading, asked for only near the river.

To rebuild the two files (needs numpy): `python river/build.py usgs.json boston-wind.csv`. The inputs are not in the repository.

## Sources

| What | Source | Terms |
| --- | --- | --- |
| River flow | [USGS 01104500, Charles River at Waltham](https://waterdata.usgs.gov/monitoring-location/01104500/), daily values 2015 to 2025, and the live gauge | Public domain |
| Wind | Boston Logan hourly observations 2023 to 2025, from the [Iowa Environmental Mesonet](https://mesonet.agron.iastate.edu/request/download.phtml?network=MA_ASOS) | Public domain observations |
| Waves | JONSWAP growth with wind and open water (Hasselmann and others, 1973); surface slopes from Cox and Munk (1954) | Published formulas |
| Current drawn on water | The two-phase flow map method, as in [three.js Water2](https://threejs.org/examples/#webgl_water_flowmap). No code copied | Method only |
