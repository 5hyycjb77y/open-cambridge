# Old maps from other sources

The [old maps page](https://burhanazeem.github.io/open-cambridge/topo/) started with [USGS maps](README.md). This page covers the maps from everywhere else, and how to add one.

| Date | Map | Source | In this repository |
| --- | --- | --- | --- |
| [1854](https://burhanazeem.github.io/open-cambridge/topo/#date=1854) | H. F. Walling, *Map of the City of Cambridge, Middlesex County, Massachusetts* | [Harvard Map Collection](https://nrs.lib.harvard.edu/URN-3:FHCL:1204989) | Yes, fitted here |
| [1916](https://burhanazeem.github.io/open-cambridge/topo/#date=1916) | G. W. Bromley & Co. atlas | Harvard Map Collection, by way of the [City](https://www.cambridgema.gov/gis/gisdatadictionary/images/historical_cambridge_maps/bromley1916) | No. It loads live from [Cambridge GIS](https://gisserver.cambridgema.gov/arcgis/rest/services/Images/Bromley_1916/MapServer), which receives the area on screen |

Both show houses, lot lines and owners' names. Both are dated by publication. No buildings are traced from them, and the search does not cover the names printed on them. The Harvard Map Collection scanned and georeferenced the 1916 atlas in 2007. In 2018, Cambridge GIS commissioned Softility to join the sheets into a seamless map. We have not measured how closely it fits.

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

## How the locally served maps load

This covers the maps saved in this repository, such as 1854. The 1916 atlas loads from the City instead.

Each is a single [Cloud Optimized GeoTIFF](https://cogeo.org/), cut into 512-pixel tiles with smaller copies for zooming out. [cog.mjs](cog.mjs) reads only the tiles on screen, so a large map stays light on a phone. A phone-size view at full detail takes well under 1 MB. This needs no server of our own, only a host that can send part of a file, as GitHub Pages does. Python's simple server cannot, so a local preview loads the whole file once.

The tiles are WebP, which browsers open directly. The loader reads only this kind of GeoTIFF: WebP tiles, square, under 4 GB. The files also open in QGIS and other mapping software, already in place.

## Add a map

Check first that the map may be shared here. Each map needs a short name, which is used for its files and in links. Start it with the four-digit year, because the maps are listed in order of name. The year alone is fine for the first map of a year. For another, add a hyphen and a word in lowercase, such as `1854-second`. Readers see the `label` in `other-maps.json`, not this name.

1. **Fit.** Copy [fits/1854.json](fits/1854.json) to `fits/<name>.json` and fill it in:
   - `scan`: its full `width` and `height`, and `image`, its address on a [IIIF](https://iiif.io/) image server. Many libraries have one, and adding `/info.json` to the address shows the full size. `pixels_sha256` is the SHA-256 of its pixels as RGB.
   - `sheets`: one entry for each separate piece of paper in the scan. `area` is its left, top, right and bottom edge in pixels.
   - `corners`: street corners, each with its position today (`at`, in EPSG:26986 meters) and on the scan (`pixel`). Spread them over the whole map, at least a few dozen on each sheet. Use streets that have not moved.
   - `grid`: the area to draw, large enough for the whole sheet. Match `metres_per_pixel` to the full scan, so no detail is lost. For 1854 that is 0.65.
2. **Describe.** Add the map to [other-maps.json](other-maps.json), with its name as the `key`. If two maps share a year, give them different labels so their buttons can be told apart. The tests check this.
3. **Draw.** This prints how far off each sheet is and writes `scans/<name>.tif`. If the scan is not at the path you give, the script downloads it there first. Keep it outside the repository. Add `--check` to compare with the saved image instead.

   ```sh
   python3 -m venv .venv
   .venv/bin/pip install -r topo/scans-requirements.txt
   .venv/bin/python topo/other_scans.py 1854 ../walling-1854.png
   ```

   Git keeps every version of the file, about 8.5 MB for 1854, so settle the fit before you commit it.

4. **Build.** Run `python3 topo/build.py` each time the image changes. The map now appears on the old maps page.
5. **Offer it on the parcel map.** Add an option to the `year` menu in `baseline.html`, such as `<option value="1854">1854 · Walling map</option>`. The tests check that the year matches the `label` in `other-maps.json` and the rest matches the `kind`.
6. **Write it up.** Add the map to this page with its source, rights, measured fit and limits. Then run `python3 check_project.py --viewer`.

A map that the City already serves needs no fit. Give its `service` address in `other-maps.json`, as for 1916.
