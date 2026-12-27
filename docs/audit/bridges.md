# How high are the two road crossings?

Checked December 27, 2026. [Walk BU Bridge](../../walk.html#point=437,-9000) · [Walk Harvard Bridge](../../walk.html#massave=bridge) · [Download the 122 samples](bridge-samples.csv)

The map's bare earth model leaves bridge decks out. Walk used to supply an estimated rise over the water. With terrain enabled, the two roads now follow the [USGS lidar](../../evidence/records/charles-road-profiles.json). The road on BU Bridge peaks near 41 ft and the one on Harvard Bridge near 24 ft relative to NAVD88, the national elevation reference used for this survey. **Neither number measures clearance.** The drawn water level is illustrative.

![Cross sections showing both old road profiles lower than the new curves. Points omitted from the fit follow each revised curve closely.](bridge-profiles.svg)

The horizontal scales differ. The dashed lines trace the previous [BU](https://github.com/burhanazeem/open-cambridge/blob/9616b82cc8bdce8b201268c279be4f22d342eb88/viewer/bu-bridge.mjs) and [Harvard](https://github.com/burhanazeem/open-cambridge/blob/9616b82cc8bdce8b201268c279be4f22d342eb88/viewer/harvard-deck.mjs) formulas up to the end of each modeled crossing. The graph excludes the old transition into Boston terrain past Harvard station 1842.

## What did the aircraft see?

**The aircraft passed over both crossings on March 20, 2021.** For all 70,128 sampled returns, the [flight check](bridge_flights.py) matched each point’s `PointSourceId` to `PS_ID` in the [USGS swath table](https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/metadata/MA_CentralEastern_2021_B21/MA_CentralEastern_1_2021/spatial_metadata/USGS/USGS_MA_CentralEastern_1_2021_Swath_Poly.dbf). Records 1–3 give the same `FlightDate` and flight `03202021A_3546_t` in work unit 218599. BU supplied 13,812 returns from swath 102. Harvard supplied 25,501 from swath 100 and 30,815 from swath 101. Every point’s time fell in its swath’s recorded interval. The date comes from the table, so it requires no interpretation of the LAS time flag. Use `python3 docs/audit/bridge_flights.py` to reconcile totals offline or add `--fetch` to repeat the point and swath comparison.

The [USGS project report](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/metadata/MA_CentralEastern_2021_B21/USGS_MA_CentralEastern_2021_B21_Project_Report.pdf#page=3) gives a longer survey window through April 24. We used the [point cloud](https://s3-us-west-2.amazonaws.com/usgs-lidar-public/MA_CentralEastern_1_2021/ept.json), converting vertical metres to US survey feet by multiplying by 3937/1200. Horizontal coordinates use Massachusetts Mainland, EPSG:2249. Each station is a distance along the drawn street axis toward Boston. It need not coincide with a survey monument or a bridge joint.

The [sampler](bridge_profiles.py) took a 20 ft square every 25 ft along each axis, starting 100 ft inland from station zero. It kept 67,127 bridge deck returns (class 17). It also kept 3,001 ground returns (class 2) at the Cambridge approaches, through BU station zero and Harvard station −25. The CSV gives counts, medians and the 10th and 90th percentiles. Those describe spread within a square. They cannot quantify survey accuracy.

## How close is the drawing?

The [new curves](../../walk/bridge-profiles.json) use 62 medians at 50 ft intervals rounded to a tenth of a foot. We interpolated between these stations and reserved all 60 midpoints for checks. Four are inland of station zero, where Walk can blend into the shore. The table covers the remaining 56, all classified as bridge deck. It compares the modeled **terrain centerline** with the median of the corresponding square.

| Crossing | Midpoints | Previous mean absolute difference | Revised mean absolute difference | Largest revised difference |
| --- | ---: | ---: | ---: | ---: |
| Boston University | 14 | 7.18 ft | 0.06 ft | 0.34 ft |
| Harvard | 42 | 8.99 ft | 0.02 ft | 0.06 ft |

**High confidence in the interpolation check.** The [test](../../viewer/bridge-profiles.test.mjs) calls `elevationAt` with the two illustrated routes and terrain enabled. The old results use the same positions and the terrain code at commit `9616b82`. Both halves of the comparison use the same flight. The small residuals do not establish inch-level accuracy. Lane edges, sidewalks and pavement surfaces have additional drawing offsets.

**Limited independent comparison.** At the Cambridge entrance to BU Bridge, the April 2018 [City breakline file](https://www.cambridgema.gov/gis/gisdatadictionary/topography/elevation_dtm_breaklines) has five vertices within three feet of the axis on shape 79,678, counting from one. At stations 18, 37, 75, 114 and 146 the heights differ from the interpolated curve by less than 0.7 ft. This is a short stretch of the approach. We have no corresponding independent check across the river.

**Where the evidence stops.** The [BU drawing](../../walk/BU-BRIDGE.md) ends at station 700, beyond the last route point. It does not locate the Boston landing. The [Harvard drawing](../../walk/AVENUE-BRIDGE.md) samples through 2100, beyond its last street node near 1985. The final two Harvard checks fall in this backdrop. The far terrain repeats the edge of the source grid to allow a smooth join. No Boston ground survey was added.

## What changed over time?

- **BU Bridge.** The [archival photographs](https://www.bu.edu/bridge/archive/1999/05-14/features11.html) distinguish the 1928 opening of Cottage Farm Bridge from the May 1949 unveiling of the [name tablet](../../evidence/records/bu-bridge-tablet.json). The [state’s February 2015 plan](https://archives.lib.state.ma.us/server/api/core/bitstreams/c539510b-a525-4020-8a73-6b5243fba4e9/content#page=69) records replacement of the road deck and installation of a runoff treatment system in 2009–11. [PDF p. 78](https://archives.lib.state.ma.us/server/api/core/bitstreams/c539510b-a525-4020-8a73-6b5243fba4e9/content#page=78) describes removal of oil and sediment. This leaves the specific drain alignment, current operation and outlet unverified.
- **The rail bridge below.** The [City study, October 2006](https://www.cambridgema.gov/-/media/files/cdd/transportation/projects/grandjunction/historical_documents/grand_junction_report_2006.pdf#page=38) documents six spans designed for two tracks. [The upstream view from December 26, 2026](../../evidence/records/bu-bridge-rail-upstream.json) shows a single track. A photograph cannot establish service. The lower structure remains an estimate. Along the modeled rail axis, the visible deck returns fall toward Cambridge while the drawn rail rises slightly. At 125, 300 and 400 ft along the axis, class 17 medians in 20 × 8 ft windows are 17.52, 15.72 and 14.53 ft. The illustrated rail heights are about 11.5, 11.7 and 11.8 ft. The road obscures part of this crossing. Distinguishing steel, track and rail tops would require sections or field control.
- **Harvard Bridge.** The [historic engineering record](https://tile.loc.gov/storage-services/master/pnp/habshaer/ma/ma1200/ma1293/data/ma1293data.pdf#page=4) gives September 1, 1891 as the original opening. It predates reconstruction. [MIT’s account](https://news.mit.edu/2014/smoot-lighting-to-set-mood-on-harvard-bridge-1028) dates the Smoot measurement to 1958. The [paint](../../evidence/records/harvard-bridge-smoot-350.json) and [lane barriers](../../evidence/records/harvard-bridge-deck.json) can be checked against contributor photos from December 26, 2026.

## Repeat the checks

From the repository root with the viewer dependencies installed, run the following commands. Add `--fetch` to each Python command for a fresh source comparison with the [building model dependencies](../../building-models/README.md). Only use `--write` on the profile script after reviewing changes in the source or filter.

```sh
python3 docs/audit/bridge_profiles.py
python3 docs/audit/bridge_flights.py
node --test viewer/bridge-profiles.test.mjs viewer/bu-bridge.test.mjs viewer/harvard-deck.test.mjs
```
