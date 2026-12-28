# MIT main campus and Kendall Square

[Inside MIT](../../campus/inside.html) · [City walk](../../walk.html#place=mit)

## Scope and registration

This local illustrated layer uses Open Cambridge’s `cambridge-2026-12-23` snapshot. [The schedule](east-plan.mjs) pairs each of 97 rows with a building ID and supplies a display height in US survey feet, an illustrated floor count and a material treatment. Walk retains the linked Killian Court model, named Mass Ave studies and detailed district façades where the MIT treatment repeats windows. The atlas simplifies the illustrations. The municipal records and Walk Geometry mode remain unchanged.

The [West Campus grid](WEST.md) transforms MIT plan coordinates to the city’s EPSG:2249 feet. One plan unit is approximately 2.778 ft.

| Area | Snapshot and decision |
| --- | --- |
| Main Group, map–lot 52A-21 | Building 10 is row 17173, ID 668-10. Building 7 is row 17064, ID 668-7. Their April 12, 2018 G-4 models reach 149.10 and 105.58 ft. The shared 146.8 ft attribute on several connected wings is a poor guide to individual rooflines. Wings 1–4, rows 17066, 17068, 17067 and 17172, use lower illustrated cornices and corner roofs. The two curved dome profiles, steps, columns and skylights are reconstructed. |
| Vannevar Bush Building | Row 15722, ID 668-13, on 52A-21. The Building 13 study shows the recessed ground floor and four glazing bands. The south center meets Building 10, and the east end joins Building 12. |
| Green Building and riverfront | Row 4091, ID 668-54, is on 52A-21. The April 14, 2010 mesh reaches 307.32 ft including the radar structure. Walker Memorial on the same lot, row 3970, ID 668-50, has an 86.33 ft mesh. Media Lab E14 is 4207, ID 672-6, 48-129. Sloan E62 is 14016, ID 680-14, 47-90. [Roof tiers](east-roofs.json) are simplified horizontal slices of eight local G-4 meshes, not additional observations. |
| South side of Main | Row 15492, ID 674-1 on 48-157, uses the September 30, 2020 mesh peak of 283.87 ft. Rows 18211 and 18213, IDs 674-5 and 674-11, overlap 48-159 and 48-160 and lack city heights. The Welcome Center, podium and slender graduate tower use estimated elevations. The 238 Main addition at row 14035, ID 677-1 on 47-94, extends above a lower existing base. |
| North side of Main and the T | Row 15501, ID 643-5 overlaps 44-99, 44-101, 44-105 and 44-106. The 16-story treatment references 325 Main and supersedes the older height only in the illustration. The station scene uses row 17920, ID 674-4 on 48-156, 48-157 and 48-20, as its reference. The entrance, canopy, sign and public-space details are estimates. No platform or transit interior is modeled. |

## References

Checked December 26, 2026. Dates below identify the imagery, observation or publication where available. Undated project descriptions inform architectural interpretation. The scene uses no external photo textures.

- [MIT Facilities campus plan](https://web.mit.edu/facilities/maps/campus_map.pdf), sheet 1, July 23, 2026, east of Massachusetts Avenue through Kendall Square. Building labels, axes, courts and street relationships.
- City of Cambridge GIS [2026 aerial layer](https://gisserver.cambridgema.gov/arcgis/rest/services/Images/Cambridge_2026/MapServer), [Killian Court and the two domes](https://gisserver.cambridgema.gov/arcgis/rest/services/Images/Cambridge_2026/MapServer/export?bbox=766000,2955480,767150,2956630&bboxSR=2249&imageSR=2249&size=2048,2048&format=jpg&f=image) and [Kendall Plaza, Main Street and Site 4](https://gisserver.cambridgema.gov/arcgis/rest/services/Images/Cambridge_2026/MapServer/export?bbox=767525,2956750,768675,2957900&bboxSR=2249&imageSR=2249&size=2048,2048&format=jpg&f=image). Rotation, roof setbacks, path and lawn extents. Exact flight dates were not established.
- [Cambridge GIS building data](https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_buildings), [local mesh register](../../walk/MESHES.md), [street layers](../../STREETS.md). Mesh observation dates vary between structures and do not establish construction dates.
- [MIT List Visual Arts Center, Maclaurin Buildings](https://listart.mit.edu/art-artists/maclaurin-buildings-1913), main ensemble. [Campus exterior gallery](https://en.wikipedia.org/wiki/Campus_of_the_Massachusetts_Institute_of_Technology) and [Infinite Corridor gallery](https://en.wikipedia.org/wiki/Infinite_Corridor), Wikimedia contributors. The photos inform appearance only.
- The existing [Mass Ave study](../../walk/AVENUE-SOUTH.md) supplies the street front. See [Beyond My Ken, August 12, 2017](https://commons.wikimedia.org/wiki/File:2017_Rogers_Building_\(MIT_Building_7\),_77_Massachusetts_Avenue,_Cambridge,_Massachusetts.jpg) for the four shafts, stairs and inscriptions. [Jake Belcher, MIT News, published December 11, 2023](https://news.mit.edu/2023/mit-group-releases-white-papers-governance-ai-1211) shows the door and grille assembly.
- MIT Capital Projects [Kendall Square Initiative](https://capitalprojects.mit.edu/projects/kendall-square-initiative), [Site 5](https://capitalprojects.mit.edu/projects/314-main-street-kendall-square) for 314 Main’s 17 floors, materials and museum base, [Site 4](https://capitalprojects.mit.edu/projects/kendall-square-site-4) for the retained E38 buildings and bronze-colored E37 tower, [Site 3](https://capitalprojects.mit.edu/projects/238-main-street-kendall-square) for the 12-story addition, and [Media Lab](https://capitalprojects.mit.edu/projects/media-lab-complex-e14) for the E14 complex. See also [Acentech, Site 4](https://www.acentech.com/project/mit-site-4/) and [Stantec, 325 Main Street](https://www.stantec.com/en/projects/united-states-projects/-/325-mail-street) for the scale of the towers.

### Building 13, checked December 28, 2026

The [City 3D download grid](https://www.cambridgema.gov/gis/3d/3ddata/3ddatadownloadmap) links the G-4 archive pinned in [Walk's source list](../../walk/mesh_sources.json). CyberCity 3D object `CAM_GBU43-IDBHT-VB5TN`, from WSP imagery dated April 12, 2018, yields 70.37 ft to the main roof and 76.28 ft to the raised block. The link toward Building 9 spans elevations 35.68–56.60 ft. These heights are relative to the model base. Its plan overlaps the snapshot footprint by 94% (intersection over union). The large difference from the shared 146.8 ft attribute keeps this object out of Walk’s regular mesh layer. Geometry retains that snapshot value.

[MIT List Visual Arts Center’s exterior view](https://listart.mit.edu/art-artists/vannevar-bush-building-1963) shows Walter Netsch’s 1963 design, including the flared piers and ten main bays on the long elevation. The photograph is undated. [Daderot’s entrance photograph](https://commons.wikimedia.org/wiki/File:Vannevar_Bush_Building_(MIT)_-_DSC00254.JPG), March 26, 2011, informs the base and inset glazing. The [2026 city aerial](https://gisserver.cambridgema.gov/arcgis/rest/services/Images/Cambridge_2026/MapServer/export?bbox=766037,2956209,766539,2956711&bboxSR=2249&imageSR=2249&size=768,768&format=jpg&f=image) helps place the roof equipment.

[east-bush.mjs](east-bush.mjs) adapts the glazing pattern to the exposed ends and court, leaving the two connections solid. The exact divisions on the court side, pier widths, door locations, colors and equipment shapes are illustrative. A recessed entrance in the drawing does not change the walkable area.

## Rebuild and review

The builders use the existing city snapshot for both sides of Mass Ave. Use Python 3.13, Node 24 and the repository dependencies.

```sh
python3 check_project.py
npm ci --prefix viewer --ignore-scripts --no-audit --no-fund
python3 viewer/campus/mit_data.py
python3 street_build.py
python3 atlas.py --ui-only
python3 check_project.py --viewer
```
