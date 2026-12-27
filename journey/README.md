# Cambridge at street level in 1916

[Enter the street scenes](../journey.html). Drag the divider to compare the AI reconstruction with the original photograph or architectural drawing. The adjacent panel links to the 1916 Bromley map and sources. **Full view** hides the panel and **Fit** resets zoom. The overlay aligns landmarks approximately. Central and Kendall use image crops from the city documents linked below (pages 56 and 15 respectively). The three static views support pan and zoom. [264 Main](hammett/README.md) has a separate interactive model of its street elevations. The two illustrations of that building share historical evidence, but neither was derived by surveying the other.

## Evidence for each scene

- **[Central Square](../journey.html#central)** follows the perspective of a [street photograph dated about 1915](https://www.cambridgema.gov/CDD/Projects/Transportation/~/media/590E86942F144DF4927C4B3B2AABD6AD.ashx#page=56). Check the spire, streetcar, corner building and striped awnings against that view. [The view from above in 1916](https://www.cambridgema.gov/CDD/Projects/Transportation/~/media/590E86942F144DF4927C4B3B2AABD6AD.ashx#page=22) establishes the block arrangement. The City reproduced both in its February 26, 2019 River Street presentation. Both the [1916 Cambridge Directory listing on page 414](https://archive.org/details/cambridgedirecto1916unse/page/n424) and the [company’s advertisement on page 1206](https://archive.org/details/cambridgedirecto1916unse/page/n1154) place Central Square Hardware Co. at 670–676 Massachusetts Avenue. The photos cannot establish typical parking use.
- **[Harvard Square](../journey.html#harvard)** follows the [Detroit Publishing Company photograph](https://commons.wikimedia.org/wiki/File:Entrance_to_subway,_Harvard_Square,_Cambridge,_Mass.jpg) of the original subway entrance. The [Cambridge Historical Commission study, page 10](https://www.cambridgema.gov/-/media/files/historicalcommission/pdf/chcmeetingfiles/l121_kiosk_final_report_113017.pdf#page=10) dates the view to 1912. The Commons record gives a wider range of about 1912–1920. The small direction sign between the columns is a separate SVG in `journey.html`. Its placement and lettering approximate the photograph. The monochrome image shown under Sources is the [Library of Congress reference image](https://tile.loc.gov/storage-services/service/pnp/det/4a20000/4a24000/4a24400/4a24400v.jpg), LC-DIG-det-4a24400, Detroit Publishing Company Collection, no known restrictions.
- **[Kendall Square](../journey.html#kendall)** uses the [architect’s view in the Cambridge Chronicle of May 13, 1916](https://www.cambridgema.gov/-/media/files/historicalcommission/pdf/landmark_reports/l_kendall_prelimreport.pdf#page=15). The study describes the factory on pages 15–16. The [atlas](https://gisserver.cambridgema.gov/arcgis/rest/services/Images/Bromley_1916/MapServer/export?bbox=767650,2957100,768650,2957700&bboxSR=2249&imageSR=2249&size=1150,690&format=jpg&f=image) places Hammett at the corner of Main and Hayward. The drawing establishes the design. It cannot establish all the as-built details or the appearance of traffic that day.

## What replaced the Harvard entrance

The [City’s landmark study, pages 11–14 and 17](https://www.cambridgema.gov/-/media/files/historicalcommission/pdf/chcmeetingfiles/l121_kiosk_final_report_113017.pdf#page=11) documents the copper-roofed kiosk completed in January 1928. Crews dismantled it in February 1981. They reinstalled the roof in June 1984 [a short distance from the original site](https://www.cambridgema.gov/-/media/files/historicalcommission/pdf/chcmeetingfiles/l121_kiosk_final_report_113017.pdf#page=21). After renovation, the [kiosk reopened on May 30, 2025](https://cambridgekiosk.org/events/cambridge-kiosk-opening-celebration/) as a [visitor and cultural space](https://www.cambridgema.gov/digital/Stories/2025/thecambridgelifefallwinter2025/therebirthoftheharvardsquarekiosk). The [City’s December 2026 updates](https://www.cambridgema.gov/departments/publicworks/cityprojects/2021/harvardsquarekioskandplaza) still list plaza construction. The 1916 scene keeps the original brick entrance.

## Reading the illustrations

The three color images are interpretive studies created with the built-in image generation tool. Clothing, people, exact positions, lettering, wire connections, minor architectural details, materials, shadows and colors should not be used as measured observations. No artwork changes the parcel inventory or the modern 3D data. Image coordinates in `streets.js` are fractions of an illustration and cannot be used as geographic coordinates.

## Research comparisons

Open [comparisons.html](../comparisons.html) from the project root in a browser. The five chapters connect two historic atlas comparisons, a building whose source model predates redevelopment, a parcel-area discrepancy and an illustrated street walk. A chapter link uses its key, such as `journey.html#thorndike`. The slider supports touch, mouse and keyboard arrows.

## Update a chapter

Edit [stops.json](stops.json). Keep the source and its date with the observation. A pin names the **current** assessing parcel. Its position uses the parcel label point, which may be away from the building or entrance. A pin does not establish historical boundaries.

Each map entry has a center and width in local feet, relative to 761000 east and 2963000 north in EPSG 2249. Both imagery requests have the same bounds and 8∶5 aspect ratio. The site requests those layers directly from Cambridge GIS when someone enters the chapter. The service receives the selected map extent, layer and resolution. No historic scans or aerial photographs are stored here. Refer to the [date guide](../BASELINE.md) for the Bromley, Harvard Map Collection, Softility and Cambridge GIS credits and the limits of image alignment.

Run these commands from the repository root with Python 3. No downloads or extra Python packages are required.

```sh
python3 journey/build.py
python3 journey/build.py --check
```

The script reads the bundled [street layers](../STREETS.md), parcel and footprint records in `walk/sites.dat` and the [dated footprint table](../data/building-dates.csv). It checks the linked footprint rows against their primary parcel and rebuilds the local SVG fallbacks and `data.js`. These fallbacks always show the modern snapshot. The two Berkshire chapters reuse the project’s [existing vector diagrams and rendered illustrations](../index.html#lots). See the [model credits and terms](../walk/MESHES.md) and [exterior evidence](../walk/FACADES.md). The image comparison never modifies a building model.

For a manual check, step through all five chapters in a desktop and phone viewport. Try the slider with arrow keys. Block requests to the Cambridge GIS server and check that the first three stops show a single, clearly labeled modern map and that the last two still compare both images.
