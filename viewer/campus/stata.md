# MIT Stata Center

The [court view](../../campus/?site=mit&view=court) looks across the outdoor amphitheater toward the yellow drum. The [Vassar Street view](../../campus/?site=mit&view=vassar) shows the folded canopies and the flared white volumes. The [roof view](../../campus/?site=mit&view=roof) shows how the two towers sit on a common base. The [pedestrian passage study](passages.md) uses a separate map.

## Position and scale

[MIT’s project record](https://capitalprojects.mit.edu/node/34) identifies Building 32 as the Ray and Maria Stata Center. In the Cambridge snapshot, [building 668-32, row 17052](https://burhanazeem.github.io/open-cambridge/baseline.html#lot=F_766725_2956445&row=17052&dates=1) falls on map–lot 52A-21, a large campus parcel. The parcel address alone does not locate the building.

The [city model register](../../walk/tiles/models.csv) matches that footprint to CAM_EXP00-RH2O7-V8A8B in G-4 with a 95.405% intersection over union. The register credits CyberCity 3D and WSP aerial imagery from April 12, 2018. The [municipal mesh](../../walk/MESHES.md) peaks at 141.532 feet above local grade. The separate footprint layer reports 146.8 feet. The illustration uses the mesh height of about 43.14 m and retains the discrepancy in the city records.

[The extraction script](stata-shell.py) expresses the original 1,055 vertices and 1,811 triangles in local metres. The origin is 766790 E, 2957065 N in EPSG:2249 US survey feet. Local X follows Vassar Street toward the southwest, Y points up and Z faces the road. The scene applies the rotation and horizontal offset once. The measured envelope spans roughly 135 m along the road and 106 m across it.

## Exterior references

- [MIT’s court photograph](https://web.mit.edu/files/images/202510/MIT-flickr-01x.jpg) and [Philip Greenspun’s October 2006 aerial](https://philip.greenspun.com/images/20061003-boston-aerials-r44/stata-center-5.jpg) show the brick towers, polished roof, tilted yellow volume and terraced theater.
- [The Vassar Street aerial](https://blogs.bing.com/maps/2020/5/did-somebody-say-more-birds-eye-imagery/) shows the paired white forms and the folded entries. A [street photograph](https://a.travel-assets.com/findyours-php/viewfinder/images/res70/475000/475985-Massachusetts-Institute-Of-Technology-Mit.jpg) shows the blue awning panels and angled supports.
- [Rhododendrites’ November 2019 detail](https://commons.wikimedia.org/wiki/File:Stata_Center_(05689p).jpg) shows the projecting window casings, joints and changes in slope of the metal skin.

References checked December 24, 2026. The illustrated layer adjusts certain vertical faces to approximate the leaning walls in the photographs. It replaces simplified roof and entrance shapes and divides the sloping fan of the amphitheater into treads. Window spacing, wall angles, steps, entrances, roof fittings, planting, materials and reflections are visual estimates. The renderer generates its textures locally and includes no photographs. The city’s Geometry setting retains the unaltered source model.

## Rebuild

From the repository root, run `python3 viewer/campus/stata-shell.py` to regenerate the local shell. The script checks the G-4 tile digest because the facade groups depend on this triangle order. Revisit the face assignments in [stata.mjs](stata.mjs) before changing the source mesh. Rebuild the campus viewer and city walk after changes.
