# Cambridge on old maps

[Open the map](https://burhanazeem.github.io/open-cambridge/topo/) · [Kendall in 1970](https://burhanazeem.github.io/open-cambridge/topo/#date=1970&at=82000,-46000,0.02) · [Alewife in 1978](https://burhanazeem.github.io/open-cambridge/topo/#building=1978-057) · [The Charles in 1886](https://burhanazeem.github.io/open-cambridge/topo/#date=1886)

Eleven maps from 1854 to 1978, lined up with today's City data. Eight are federal survey maps and photographs. The other three are H. F. Walling's map of 1854, the Sanborn insurance atlas of 1900 and the Bromley atlas of 1916. Each building drawn from 1943 to 1978 is outlined and compared with the City's current footprints. Select one, or any other spot, then choose **See this spot on every map** for a full-screen comparison. **Closer** and **Wider**, or plus and minus, change all eleven pictures together. Pick a picture to open that date. Search for a street or for a name printed on the maps, such as Clay pit or Drive-in Theater.

**Status:** provisional. The outlines were traced by computer and looked over against the scans by an AI coding agent. On December 27, 2026, [@crschmidt](https://github.com/crschmidt) checked a random sample of 10 against the maps, two from each date, and found all 10 right. A second person has not checked the rest. Please open the map before relying on any single building.

The sample covers buildings of 250 m² and up: 1943-170, 1943-234, 1949-015, 1949-036, 1956-375, 1956-484, 1970-117, 1970-631, 1978-248 and 1978-376. It does not cover smaller buildings, place names, the shoreline or the years to check.

The same maps are in **Compare years** on the [parcel map](https://burhanazeem.github.io/open-cambridge/baseline.html#place=kendall&year=usgs-1970), where a divider slides between an old map and 2026.

The rest of this page is about the USGS maps. [Maps from other sources](OTHER-MAPS.md) covers 1854, the 1900 Sanborn atlas and 1916, and how to add another map.

## The year in the title is not the year of the map

USGS sheets are often reprinted under new dates. We date each map by the survey, photographs or field check named in its margin.

| Here | On the sheet | What the margin says | Buildings traced |
| --- | --- | --- | --- |
| 1886 | 1893 | Surveyed 1885–86 | None. See below. |
| 1900 | 1903 | Surveyed 1898–1900 | None. See below. |
| 1943 | 1943, 1944 | Mapped 1943 | 246 |
| 1949 | 1946, 1949, 1954 | Revised 1949. Boston South and Newton give 1950 for road data. | 249 |
| 1956 | 1956 | Photographs 1955, field check 1956 | 570 |
| 1970 | 1970, 1971 | Photographs 1969, field check 1970–71. Boston South also cites 1971 charts. | 633 |
| 1977 | 1977 | Aerial photograph, April 1, 1977 | None |
| 1978 | 1985, 1987 | Photographs 1978, field check 1979. Both sheets use some 1982 water data. | 664 |

See the [original sheets and checked margin notes](../docs/audit/shoreline.md#map-dates-and-original-images) before assigning a date to a road or water feature.

[sheets.csv](sheets.csv) lists all 101 USGS sheets we found that cover Cambridge, the date group for each, a download link, and the shift applied to those shown here. US Topo sheets from 2012 on do not draw building footprints. Scales of 1:100,000 and smaller are too coarse.

## What the maps can and can't tell you

- **A building missing from a map may still have been there.** In the tinted, built-up areas, the 1943 to 1978 maps draw only landmark buildings: schools, churches, factories, civic buildings. Most houses are left out.
- **The 1886 and 1900 maps don't show building shapes.** Thick black bars mark street fronts that were built up. They are not building outlines, so no buildings are traced from these two maps.
- **"Similar outline today" is about shape.** The area shared with a current footprint is at least half their combined area at one of the tested shifts of up to 10 m. A replacement on the same foundation would match too.
- **"Little or no overlap today"** means City footprints cover less than 30% of the old outline at every tested shift. **"Possible overlap today"** means at least 30% coverage at some shift without a close match to any single footprint. The site could have changed or the map could be imprecise.
- **Links across historic dates** use the same shared-area test for each pair. Each outline links to at most one outline per other date, with the closest matches chosen first. A missing link leaves the history unresolved.
- **Small squares are symbols.** Below about 250 m² the maps mostly use a standard square, so size and shape mean little.
- **Hatched shapes can be several buildings.** Cross-hatching was used for large buildings, sometimes for a whole block of them.
- **A thin blank line** can appear where two sheets meet.

## Things worth a look

- **Where the survey showed water.** The 20 highlighted areas cover about 127 hectares. The largest are the MIT riverfront (about 53 ha), the riverfront from Kendall to East Cambridge (24 ha) and the rail yards along Miller’s River (16 ha). At Alewife the 11 ha highlight may include a narrow gap between a pond and a ditch. The alignment can be off by tens of metres. Canals and creeks narrower than about 30 m are left out. A [direct comparison with City GIS](../docs/audit/shoreline.md) also catches small patches and narrow strips. Neither method measures the total amount of landfill.
- **The Alewife giant.** A hatched building of about 29,600 m² beside the railroad is on the [1970](https://burhanazeem.github.io/open-cambridge/topo/#building=1970-052) and [1978](https://burhanazeem.github.io/open-cambridge/topo/#building=1978-057) maps.
- **The roundhouse.** The ring-shaped engine house of the Boston and Maine yards is on the maps of 1943, 1949 and 1956, and gone by 1970.
- **Names.** [places.csv](places.csv) has 152 readings of 64 places, spelled as printed: the Clay Pit, the City Sanatorium, the Drive-in Theater, schools before and after they were renamed. Each point marks the printed words, not the building.
- **Years to check.** [year-leads.csv](year-leads.csv) lists 16 current buildings whose assessed year built is later than a map that already shows a matching outline. Some will be replacements on the same spot. Treat each as a question for someone to answer with a dated photo or permit. No City record was changed.

## How the outlines were made

1. Dark ink was separated from the scans, and lettering, roads, railroads and symbols were removed. Shapes were squared to their main direction. Some shapes are drawn by hand. They are marked `drawn by hand` in [outlines.json](outlines.json).
2. Each sheet was shifted east or west and north or south as a whole, using large buildings that still stand. The two oldest maps are fitted to streets: 1900 with an even stretch, and 1886 with a stretch and a smooth warp through 20 street corners.
3. Every shape was viewed over its scan. Outlines that touch lettering, hatched buildings, buildings whose shape differs between dates and buildings on one date only were each checked separately.
4. [match.py](match.py) compares the dates with each other and with the City footprints from `walk/sites.dat`.

How well do large buildings (250 m² and up) with the same outline today line up?

| Date | Buildings | Half are within | Nine in ten are within |
| --- | --- | --- | --- |
| 1943 | 139 | 4.5 m | 10 m |
| 1949 | 127 | 6.0 m | 10 m |
| 1956 | 163 | 6.3 m | 12 m |
| 1970 | 252 | 6.0 m | 11 m |
| 1978 | 235 | 6.3 m | 13 m |

These buildings also helped set the shifts, so expect slightly larger errors elsewhere. USGS allowed about 12 m at this scale. What remains comes from how each building was drawn, so a finer local shift does not remove it. For the 1886 map, street corners left out of the fit were off by 13 m at the median and 31 m at the 90th percentile.

## Files

| File | Contents |
| --- | --- |
| [buildings.geojson](buildings.geojson) | Every traced building in longitude and latitude, for other map software |
| [outlines.json](outlines.json) | The source outlines. Edit this one. |
| [matches.csv](matches.csv) | Each outline’s match today and on the other dates. Areas in all exports come from the stored rings. Scores are rounded after classification. |
| [year-leads.csv](year-leads.csv) | Assessed years that a map calls into question |
| [shoreline.json](shoreline.json), [filled.json](filled.json) | Water in 1885–86, and the part that is land today |
| [places.csv](places.csv) | Names as printed, with the date and position |
| [street-fit.json](street-fit.json) | The street fit for 1886 and 1900, with the corners used for 1886 |
| [dates.json](dates.json), [sheets.csv](sheets.csv) | USGS dates, notes and the full list of sheets |
| [other-maps.json](other-maps.json), `fits/` | Maps from [other sources](OTHER-MAPS.md) and the points that place them |
| [other-scans.mjs](other-scans.mjs) | The same maps for the parcel map. Made by `build.py`. |
| [smooth.py](smooth.py) | The warp that fits the 1854 and 1886 maps to street corners |
| [atlas.py](atlas.py) | Joins the sheets of the [1900 Sanborn atlas](OTHER-MAPS.md#sanborn-1900) into one map |
| [cog.mjs](cog.mjs) | Loads those maps one tile at a time. [How it works](OTHER-MAPS.md#how-the-locally-served-maps-load). |
| `scans/` | The aligned maps. The USGS maps are at 2 m per pixel, clipped to 250 m around the city. The 1977 photograph is in gray. |

Outlines use the project grid: tenths of a US survey foot from (761000, 2963000) in EPSG:2249, alternating east and north. The GeoJSON is NAD 83, which is within about 2 m of the GPS datum. The USGS maps are U.S. Government works in the public domain.

## Build and check

```sh
python3 topo/match.py          # after editing outlines.json, needs shapely from requirements.txt
python3 topo/build.py          # rebuild map.json.gz, buildings.geojson and other-scans.mjs
python3 topo/build.py --check
python3 -m unittest discover -s topo
node --test topo/history.test.mjs
```

To correct a building, edit its ring in `outlines.json`, run the first two commands and say which sheet you checked. `outlines.json` is the source for every shape. The repository has no script that traces it from the scans.

### Rebuild the scans

[scans.py](scans.py) makes the USGS images in `scans/`. You only need it to change a shift, a sheet or the image size. Use a virtual environment, since it needs packages the rest of the project does not.

```sh
python3 -m venv .venv
.venv/bin/pip install -r topo/scans-requirements.txt
.venv/bin/python topo/scans.py --check       # rebuild and compare, writing nothing
.venv/bin/python topo/scans.py 1956 1970     # rebuild some dates, or all if none are given
```

For each date it:

1. Reads the part of each sheet around Cambridge straight from USGS, using the links in `sheets.csv`. Whole sheets are not downloaded.
2. Moves each sheet by its shift in `sheets.csv`, or by its fit in `street-fit.json` for 1886 and 1900.
3. Joins the sheets where they meet, at 71°07'30" W, 42°22'30" N. Beyond its own edge, each sheet gives way to its neighbor.
4. Draws the result on the grid in `dates.json`, clips it to 250 m around the city and saves it as WebP at quality 48.

It needs a network connection, also for the grid that converts the older NAD 27 sheets. It stops if that grid is missing, because the maps would land about 14 m off. If you change a shift, the outlines traced from that sheet have to move with it.
