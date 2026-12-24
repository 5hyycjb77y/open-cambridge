# Mapped building details

The walk relates three older City GIS layers to the [current footprint snapshot](https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_buildings). A [porch](https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_porches), [stair](https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_stairs) or [deck](https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_decks) polygon gives a location in plan. A building association is a spatial estimate. A covered entrance may be on the side or back. These polygons cannot establish the current door location, the number of floors served or the appearance of the structure.

The six detail layers have a City revision date of April 15, 2020. The footprints were revised October 28, 2026. The [manifest](porch-sources.json) links the City sources and gives their checksums and [PDDL terms](https://opendatacommons.org/licenses/pddl/1-0/). The 3D building meshes have separate provenance in [MESHES.md](MESHES.md).

## What matched

| Detail | Source rows | Included polygons | Distinct linked buildings |
| --- | ---: | ---: | ---: |
| Porches | 4,838 | 4,611 | 3,411 |
| Decks | 6,611 | 6,176 | 4,541 |
| Steps | 18,411 | 15,846 | 8,994 |

A source record may have multiple parts. In total, 10,521 distinct buildings have one or more details. The [audit table](porch-matches.csv.gz) tracks the one-based source row and part, measured area, inclusion decision, receiving building row, zero-based array index and gap in feet. At 112 Berkshire Street, porch row 2812 touches building row 6156. That placement does not establish where the door is today.

Match each part to a unique main building within 1.25 feet. Stairs also qualify within 0.75 feet of a matched porch or deck and at most 10 feet from its building. That second rule accounts for 3,171 stair parts. The builder rejects ambiguous candidates, area under five square feet, more than 25% overlap with the receiving footprint, holes or complex results after rounding. No source parcel number is needed for the join.

The [building lookup](porches.json.gz) uses the original one-based building source row as its key. Arrays named `porches`, `steps` and `decks` contain unclosed exterior rings. Missing arrays mean no qualifying record. `deckHeights` parallels `decks` and gives the reported edge elevation above ground in feet. Nonpositive values and elevations more than three feet above the recorded building peak become zero. Zero means unknown. The porch shapefile lacks the height fields advertised in the City's dictionary. Stair type is blank throughout this download. Rails, steps, supports, finishes and unmeasured heights are illustrative.

## Other exterior features

[Ancillary geometry](ancillaries.json.gz) keeps [walls](https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_walls), [fences and hedges](https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_fences) and [miscellaneous structures](https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_miscstructures) separate from the building join. Each line has a source row, City type, width value and flat coordinate array. Fence width defaults to zero. The 638 structure polygons retain only source row, type, reported peak in feet above ground and rings. A source type does not establish its present use.

The coordinate format matches the walk. East and north are integer tenths of a US survey foot relative to (761000, 2963000) in EPSG 2249. Horizontal positions are mapped. Wall and fence heights, colors, materials and vegetation are illustrative.

## Reproduce from the repository root

Use the packages in `requirements.txt`. The folder `sources/` holds the seven GIS archives. The scripts in `walk/` also accept a separate output directory.

```sh
scratch=$(mktemp -d)
python3 walk/porches.py --out "$scratch"
python3 walk/check_porches.py --dir "$scratch" --sites walk/sites.dat
```

Omit `--out` to replace the derived files in `walk/`. Omit `--dir` to check the bundled edition. The validator checks compressed-file contents, polygon and line geometry, source row links, and distances against the viewer's building records when `sites.dat` is available. To retrieve missing public files, use `--fetch`. Source changes trigger a checksum error.
