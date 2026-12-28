# Old maps from other sources

The [old maps page](https://burhanazeem.github.io/open-cambridge/topo/) started with [USGS maps](README.md). This page covers the maps from everywhere else, and how to add one.

| Date | Map | Source | In this repository |
| --- | --- | --- | --- |
| [1854](https://burhanazeem.github.io/open-cambridge/topo/#date=1854) | H. F. Walling, *Map of the City of Cambridge, Middlesex County, Massachusetts* | [Harvard Map Collection](https://nrs.lib.harvard.edu/URN-3:FHCL:1204989) | Yes, fitted here |
| [1900](https://burhanazeem.github.io/open-cambridge/topo/#date=1900-sanborn) | Sanborn-Perris Map Company, *Insurance Maps of Cambridge, Mass.*, two volumes | [Harvard Map Collection](https://nrs.lib.harvard.edu/URN-3:FHCL:1076273) | Only the data and script that make it. The 259 MB image is [hosted separately](https://open-cambridge.crschmidt.net/sanborn-1900/) |
| [1916](https://burhanazeem.github.io/open-cambridge/topo/#date=1916) | G. W. Bromley & Co. atlas | Harvard Map Collection, by way of the [City](https://www.cambridgema.gov/gis/gisdatadictionary/images/historical_cambridge_maps/bromley1916) | No. It loads live from [Cambridge GIS](https://gisserver.cambridgema.gov/arcgis/rest/services/Images/Bromley_1916/MapServer), which receives the area on screen |

All three show houses. The 1854 and 1916 maps also show owners' names, and the Sanborn atlas shows what each building was made of. All are dated by publication. No buildings are traced from them, and the search does not cover the names printed on them. The Harvard Map Collection scanned and georeferenced the 1916 atlas in 2007. In 2018, Cambridge GIS commissioned Softility to join the sheets into a seamless map. We have not measured how closely it fits.

## Walling, 1854

Scan from the [Harvard Map Collection, Harvard University](https://nrs.lib.harvard.edu/URN-3:FHCL:1204989).

Geo. L. Dix of Boston published this map in 1854. It also shows the railroads and the old shoreline. Ten views of buildings surround the city, including the Court House and the glass works in East Cambridge. The whole sheet is kept, at the full size of the scan. However, the copy saved here is compressed with lossy WebP compression at quality level 65. If you are looking for the best quality, use the [original from the Harvard Map Collection](https://nrs.lib.harvard.edu/URN-3:FHCL:1204989), which may have slightly different artifacts.

**Status:** checked. A computer and an AI coding agent matched the street corners. On December 27, 2026, [@crschmidt](https://github.com/crschmidt) checked the fit.

The scan shows two sheets with a blank strip between them. Each has its own fit: an even stretch, plus a smooth warp through street corners that appear both on the map and in the City's street centerlines. To test the fit, each corner was left out in turn and predicted from the others.

| Sheet | Corners | Half are within | Nine in ten are within |
| --- | --- | --- | --- |
| West | 58 | 6.4 m | 11.8 m |
| East | 66 | 3.4 m | 9.1 m |

Buildings were not used in the fit. Seven that still stand in Harvard Yard land about 2 to 12 m from their current footprints.

- **Open land fits less well.** Longfellow House, among the estates on Brattle Street, is drawn about 22 m from its current footprint. Areas with few 1854 streets, such as Alewife and Fresh Pond, have no corners nearby to test.
- **Two areas needed extra stretching.** The printed map draws Kendall Square about 25 to 30 m too far south, and the streets around Avon, Martin and Bowdoin about 13 to 23 m out of place. The fit corrects most of this. Corners in these two areas are the least certain, with errors of up to 18 m in the test above. The open ground between Kendall Square and Charles Street is stretched to make up the difference.
- **Streets drawn with dashed lines were only planned,** so none are used in the fit.
- **Outside Cambridge the fit is untested.** Every corner is in or beside the city.
- **Streets move and widen.** The fit assumes that a street's middle is where it was in 1854.
- **A blank line** runs north to south where the sheets meet, just east of Harvard Yard. The map skips up to about 30 m of ground there.
- **1854 is the year of publication.** The map does not say when each street was surveyed. Some streets and lots may have been planned, not built.

The map is in the public domain in the United States. Harvard [does not claim copyright](https://library.harvard.edu/about/policies/policy-access-digital-reproductions-works-public-domain) in its scans of public domain works. Please credit the Harvard Map Collection, Harvard University.

Harvard's viewer shrinks its downloads to about 5000 pixels wide, less than half the full scan. This is true even when the UI offers a higher resolution download for export. The script in step 3 below gets the full 11323 by 9530 pixels instead, by asking for the scan in pieces.

## Sanborn, 1900

Scans from the [Harvard Map Collection, Harvard University](https://nrs.lib.harvard.edu/URN-3:FHCL:1076273).

Sanborn drew these maps for fire insurance. They show the outline, material and height of each building, with house numbers and many business names. Yellow is wood, and pink is brick. The atlas is two volumes of separate sheets, 172 of them used here, joined into one map at 5 cm per pixel. That is about the full size of the scans.

**Status:** checked. A computer and an AI coding agent matched the sheets and chose the joins. On December 27, 2026, [@crschmidt](https://github.com/crschmidt) validated the overall fit by carefully examining the alignment. The places listed below are still weaker than the rest.

Each sheet has a straight placement plus a smooth bend. Both come from about 9,600 matched points: buildings that still stand, buildings and lines on the [1916 atlas](https://burhanazeem.github.io/open-cambridge/topo/#date=1916), spots that two neighboring sheets both show, and about 150 corners matched by hand. The 1916 atlas has local errors of its own. Where buildings that still stand disagreed with it, the 1916 points were corrected or dropped, and points far from their neighbors were dropped too.

The contributor reported the following fit test. It left standing buildings out of the bend, which then followed the 1916 atlas. The straight placements had already used some of them. The [published points](fits/1900-sanborn-points.csv) include 1,355 standing-building matches for volume 1 and 1,402 for volume 2. Those counts differ from the reported test sample, so the table cannot be reproduced from this file alone.

| Volume | Standing buildings | Half are within | Nine in ten are within |
| --- | --- | --- | --- |
| 1 | 1,375 | 1.3 m | 2.5 m |
| 2 | 1,405 | 1.2 m | 2.9 m |

- **About a third of the map has little to test it with.** 64 of its 190 pieces (sheets, and insets on them) have fewer than four matched buildings that still stand. Most are in volume 1. There the map is only as good as the 1916 atlas.
- **The corners matched by hand fit less well.** They are mostly in the hardest places. When the points around them were left out, half were within about 2 m and nine in ten within about 7 m.
- **The weakest sheets** are 46, 47, 78, 82 and the insets on 2 and 43 in volume 1, and 5, 69, 70 and 83 in volume 2. Some places on them may be 5 to 10 m off. The insets on 43 and 88 in volume 1 have no matched points at all, only a straight placement. Rindge Avenue on sheet 83 is bent by 13 to 20 m to fit.
- **The two volumes** are up to about 3 m apart along part of Dana Street.
- **Joins show.** They were led around buildings and lettering where possible. A few buildings are still cut.
- **There are gaps.** Harvard's copy lacks sheet 67 of volume 2. Cambridge Field and part of the Common are blank. Four sheets in the scans are replacements from 1917 and are left out.
- **1900 is the year of publication.** We have not checked when each sheet was surveyed.

The map is in the public domain in the United States. Harvard [does not claim copyright](https://library.harvard.edu/about/policies/policy-access-digital-reproductions-works-public-domain) in its scans of public domain works. Please credit the Harvard Map Collection, Harvard University.

### Draw it again

[atlas.py](atlas.py) draws the whole map from the scans. The first run also downloads 172 scans, about 700 MB. Drawing takes about 10 minutes on a recent laptop, and needs about 6 GB of free space while it works.

```sh
python3 -m venv .venv
.venv/bin/pip install -r topo/scans-requirements.txt
.venv/bin/python topo/atlas.py 1900-sanborn ../sanborn-sheets ../cambridge-sanborn-1900-5cm.tif
```

Leave out the last path to print how well the points agree without drawing anything. It leaves out one point at a time, and its neighbors still guide the fit, so those numbers look better than the test above.

| File | What it holds |
| --- | --- |
| [fits/1900-sanborn.json](fits/1900-sanborn.json) | Each sheet's scan, straight placement and the part of the page to use, and where the finished map is hosted |
| [fits/1900-sanborn-points.csv](fits/1900-sanborn-points.csv) | The matched points, in pixels on the scan and in EPSG:26986 meters today. A `next sheet` point is the same spot on two sheets |
| [fits/1900-sanborn-sheets.png](fits/1900-sanborn-sheets.png) | Which sheet covers each half meter of ground. A pixel's value is the sheet's place in the list, starting from 1. 0 is blank |

To correct a place, add or remove points and draw the map again. The scripts that searched for the points are not included. They were written for this atlas and mixed with a lot of hand work.

The finished map is kept outside this repository, because GitHub does not accept files over 100 MB. To publish a new one, upload it, then update `hosted` in `fits/1900-sanborn.json` and run `python3 topo/build.py`. The host must allow requests for part of a file, and requests from other sites (CORS).

## How the locally served maps load

This covers the maps that are one large file: 1854, saved in this repository, and the 1900 Sanborn atlas, on its own site. The 1916 atlas loads from the City instead.

Each is a single [Cloud Optimized GeoTIFF](https://cogeo.org/), cut into tiles of 512 or 1024 pixels with smaller copies for zooming out. [cog.mjs](cog.mjs) reads only the tiles on screen, so a large map stays light on a phone. A phone-size view of 1854 at full detail takes well under 1 MB. This needs no server of our own, only a host that can send part of a file, as GitHub Pages does. Python's simple server cannot, so a local preview loads the whole file once.

The tiles are WebP, which browsers open directly. The loader reads only this kind of GeoTIFF: WebP tiles, square, under 4 GB. The files also open in QGIS and other mapping software, already in place.

## Add a map

Check first that the map may be shared here. Each map needs a short name, which is used for its files and in links. Start it with the four-digit year, because the maps are listed in order of name. The year alone is fine for the first map of a year. For another, add a hyphen and a word in lowercase, such as `1854-second`. Readers see the `label` in `other-maps.json`, not this name.

1. **Fit.** Copy [fits/1854.json](fits/1854.json) to `fits/<name>.json` and fill it in:
   - `scan`: its full `width` and `height`, and `image`, its address on a [IIIF](https://iiif.io/) image server. Many libraries have one, and adding `/info.json` to the address shows the full size. `pixels_sha256` is the SHA-256 of its pixels as RGB.
   - `sheets`: one entry for each separate piece of paper in the scan. `area` is its left, top, right and bottom edge in pixels.
   - `corners`: street corners, each with its position today (`at`, in EPSG:26986 meters) and on the scan (`pixel`). Spread them over the whole map, at least a few dozen on each sheet. Use streets that have not moved.
   - `grid`: the area to draw, large enough for the whole sheet. Match `metres_per_pixel` to the full scan, so no detail is lost. For 1854 that is 0.65.
2. **Describe.** Add the map to [other-maps.json](other-maps.json), with its name as the `key`. `source` is the library that holds it and a link to its page for the map. If two maps share a year, give them different labels so their buttons can be told apart. The tests check this.
3. **Draw.** This prints how far off each sheet is and writes `scans/<name>.tif`. If the scan is not at the path you give, the script downloads it there first. Keep it outside the repository. Add `--check` to compare with the saved image instead.

   ```sh
   python3 -m venv .venv
   .venv/bin/pip install -r topo/scans-requirements.txt
   .venv/bin/python topo/other_scans.py 1854 ../walling-1854.png
   ```

   Git keeps every version of the file, about 8.5 MB for 1854, so settle the fit before you commit it.

4. **Build.** Run `python3 topo/build.py` each time the image changes. The map now appears on the old maps page.
5. **Offer it on the parcel map.** Add an option to the `year` menu in `baseline.html`, such as `<option value="1854">1854 · Walling map</option>`. The tests check that it is the first four digits of the name, then the `kind` in `other-maps.json`.
6. **Write it up.** Add the map to this page with its source, rights, measured fit and limits. Then run `python3 check_project.py --viewer`.

A map that the City already serves needs no fit. Give its `service` address in `other-maps.json`, as for 1916.
