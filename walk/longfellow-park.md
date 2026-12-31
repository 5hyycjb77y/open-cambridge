# Longfellow Park

Begin at [the Mount Auburn Street gate](../walk.html?light=day#point=-4163,-1243). Walk north through the stone piers, around the oval lawn and up either side of [the memorial terrace](../walk.html?light=day#point=-4090,-1040). The two paths above the terrace lead to the turning circle. Look across Brattle Street toward Longfellow House.

The [park drawing](../viewer/longfellow-park.mjs) and [memorial](../viewer/longfellow-memorial.mjs) use local feet east and north of (761000, 2963000) in EPSG:2249. The memorial back wall is centered near (−4083, −1004). The gate is about 247 feet south along an axis angled 18.85° east of north. The park loads within 850 feet of the lawn. Geometry retains the City drawing.

## Survey and observation

The City of Cambridge GIS layers below use the [December 23, 2026 snapshot](../data/source-dates.csv). The feature numbers identify entries in that snapshot. The Cambridge open data are available under the [Public Domain Dedication and License](https://opendatacommons.org/licenses/pddl/1-0/).

| Source | Revision | Location and use |
| --- | --- | --- |
| [Public Footpaths](https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_publicfootpaths) | August 5, 2025 | Walk footpath 92 supplies the gate path, loop, bench pads and lower walks. Footpaths 474 and 475 align the upper walks |
| [Walls](https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_walls) | April 15, 2020 | Lines 6185, 6186, 7160 and 7191 give the terrace outline and small returns. Lines 7192 and 7193 locate the two stone seats |
| [Fences](https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_fences) | April 15, 2020 | Lines 10116, 10404 and 12634 set the frontage and gate opening. The overlap on the western run is drawn once |
| [Park Benches](https://www.cambridgema.gov/gis/gisdatadictionary/infra/infra_parkbenches) | April 15, 2020 | Zero-based shapefile records 2381, 2382, 2383 and 2588 locate the four benches around the lawn, including length and direction |
| [Street Trees](https://www.cambridgema.gov/gis/gisdatadictionary/environmental/environmental_streettrees) | November 30, 2026 | Walk keeps its existing tree layer and the lawn opening |
| [USGS 3DEP](https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer) | March 20 to April 24, 2021 | The [terrain surface](../layers/terrain.py) from MA_CentralEastern_2021_B21 supplies the surrounding grades in NAVD88 feet |

Eight private contributor photographs reviewed December 30, 2026 show the two gate approaches, a bench, the view across the lawn, a lamp, the terrace, the upper walk and the view up the street. They informed the masonry colors, recessed gate, curved ironwork, steps, handrails, bronze bust and carved background. The model uses original geometry and procedural materials throughout. The photographs remain private.

The survey fixes the plan. The terrace height, stair count, gate details, lamp positions, ironwork and masonry pattern are estimates. The stylized bronze portrait and relief approximate the silhouette and arrangement visible from the lawn. The upper bank meets the existing path grade near the street. A local height function follows both stairs and the terrace for people on foot. Rails, garden walls and the memorial block movement. No building, parcel or source layer changes.

## Checks

Run `node --test viewer/longfellow-park.test.mjs viewer/district-longfellow.test.mjs viewer/bridge-barriers.test.mjs`. Compare the same gate and terrace positions in Walk and Geometry. Check both routes to the upper walk and the open view across the oval.
