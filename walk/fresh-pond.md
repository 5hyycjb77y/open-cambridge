# Fresh Pond paths

[Walk up from Poplar Road](../walk.html#point=-8348,1750) to try the eastern connector. Follow the path beside the water for the perimeter ride.

In Walk, every 25 ft terrain cell touching the reservoir takes the water level. Some dry corners under the path used to drop to that level too. The illustrated view now fits the two Fresh Pond Reservation lines in the [City bike network](../bikes/inputs/bike-facilities.json) to the [USGS bare-earth grid](../data/terrain.json) before the water is leveled. The fit also follows the pavement where it splits near the north shore, the clubhouse spur and the Watertown Greenway junction.

The [builder](../viewer/build-fresh-pond.mjs) samples the routes every 10 ft. Nearby samples within 335 ft contribute to a weighted average. The parkway approach to Huron Avenue follows the local hill where the paths diverge. The fit tapers from 47 to 100 ft away from the lines. Ground, path, posts and riders share these elevations. The reservoir keeps its original surface and outline. The exposed bank faces and fitted grades are illustrations. Geometry view retains the original terrain.

## Reproduce the profile

From the repository root, run `node viewer/build-fresh-pond.mjs` to update the fitted grades and `python3 street_build.py` to rebuild Walk. Run `node --test viewer/fresh-pond.test.mjs viewer/terrain.test.mjs` to check both pavement builders and print the elevation comparison.

The test samples each City centerline at one-foot intervals. Peak grade is the largest absolute rise or drop in one foot. Climb is the sum of uphill changes in the stored line direction.

| Route | Samples | Original peak | Fitted peak | Original climb | Fitted climb |
| --- | ---: | ---: | ---: | ---: | ---: |
| Reservoir perimeter | 13,407 | 51.13% | 4.78% | 320 ft | 40 ft |
| Parkway connector | 3,857 | 8.31% | 7.06% | 44 ft | 39 ft |

The checks also cover both shoulders six feet from the centerline and the edges of 46 mapped footpath polygons. These figures describe the model. They do not establish accessibility or surveyed grades on the ground.
