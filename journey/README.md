# Cambridge, 110 years apart

Open [journey.html](../journey.html) from the project root in a browser. The five chapters connect two historic atlas comparisons, a building whose source model predates redevelopment, a parcel-area discrepancy and an illustrated street walk. A chapter link uses its key, such as `journey.html#thorndike`. The slider supports touch, mouse and keyboard arrows.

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
