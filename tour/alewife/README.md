# A park across the Fitchburg Line

[Fly over the crossing](https://burhanazeem.github.io/open-cambridge/tour/?scene=deck) and [step onto the platform](https://burhanazeem.github.io/open-cambridge/tour/?scene=station). Both are original illustrations of ideas for the Quad and Triangle in Cambridge, Massachusetts. The second view adds a commuter rail stop at the same crossing. The existing Alewife Red Line station is separate.

## What the public records describe

The Planning Board [decided PB-410 on September 15, 2026 and filed it on November 9](../../evidence/records/alewife-bridge-decision.json). [Condition 10, pages 41–42](https://www.cambridgema.gov/-/media/files/cdd/zoningdevel/specialpermitsadvisory/sp410/sp410_decision_20261109.pdf#page=41) authorizes a public bicycle and pedestrian bridge across the tracks, subject to MBTA approval. A revised design may incorporate a station if it provides an equivalent crossing. The [February 5, 2026 study map](https://www.cambridgema.gov/-/media/files/cdd/transportation/transitcommittee/2026/02feb/2025_02_05_tacslides_a_ncbeb.pdf#page=5) distinguishes a potential station zone from the Red Line station. The study addressed ridership. It left costs, feasibility and service changes open. These records do not establish approval of the park, rail cap or station pictured here.

## What the model uses

The [City rail layer](https://www.cambridgema.gov/gis/gisdatadictionary/trans/trans_rail) supplied the local direction and approximate center of the two through tracks. In [the GeoJSON](https://github.com/cambridgegis/cambridgegis_data/blob/main/Trans/Rail/TRANS_Rail.geojson) the two active alignments pass near (751549, 2968614) and (751550, 2968629) after projection to EPSG:2249. The local origin is (751550, 2968621.5) US survey feet. The model straightens the corridor on a tangent of 500 feet east for 300 feet south. Positive X points toward Porter Square, with the Quad at positive Z and the Triangle at negative Z. Sidings are omitted.

After generating buildings.json with the [atlas tools](../../README.md), run `python3 tour/alewife/extract.py` from the project root. The resulting context.json contains 44 exterior rings with source row and above-ground height in metres. Windows, street-level materials, trees and flat roofs are illustrations. The simplification omits interior courts. The test in test_tour.py compares each height to the TOP_GL field in the municipal archive.

## What the design imagines

The park occupies a 55 by 32 metre deck over the tracks. The size, location, structure, landscape, paths, stairs, lifts, platform geometry and direction signs are design choices. Access and circulation are diagrammatic. The scenes establish neither clearances nor engineering feasibility. They do not model property rights, station operations, accessibility compliance or construction impacts.

The four-car train uses original geometry inspired by public views of [a Rotem cab car](https://commons.wikimedia.org/wiki/File:MBTA_Rotem_cab_car_at_CRMF_January_2013.JPG) and [car 1800 at North Station](https://commons.wikimedia.org/wiki/File:MBTA_1800_at_North_Station_(1),_April_2013.jpg). No train photographs are embedded. The train moves as a single object, without independent wheel motion or an operational locomotive simulation. The [sky and wall materials](../stata/README.md) are CC0.
