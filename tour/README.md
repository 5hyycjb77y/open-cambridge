# Open Cambridge on camera

[Watch the 68-second film](https://burhanazeem.github.io/open-cambridge/tour/watch.mp4), [explore ten interactive cameras](https://burhanazeem.github.io/open-cambridge/tour/) or [walk between places](../walk/PLACES.md). The film combines the camera studies with three animated maps. All reconstructions and future concepts remain separate from the city records.

| Film time | Interactive camera | Source and scope |
| --- | --- | --- |
| 0:00 | [Central Square today](https://burhanazeem.github.io/open-cambridge/tour/?scene=now) → [1916](https://burhanazeem.github.io/open-cambridge/tour/?scene=then) | A sliding divider compares the intersection from a shared camera. [Modern storefronts](photos/README.md) use photographs. The [historical streetcar, car, signs and people](../journey/central/README.md) are interpretive. |
| 0:09 | [Harvard Square](https://burhanazeem.github.io/open-cambridge/tour/?scene=harvard) | [Restored kiosk](harvard/README.md) viewed from the Coop side toward Harvard Yard. |
| 0:15 | Eliot Street map | Approximate extent of the unused section, based on the public proposal below. |
| 0:21 | [Empty tunnel](https://burhanazeem.github.io/open-cambridge/tour/?scene=empty) | [Reconstruction from public descriptions and photographs](empty/README.md). |
| 0:26 | [Gallery](https://burhanazeem.github.io/open-cambridge/tour/?scene=tunnel) | A possible gallery and performance space in the same hall. |
| 0:32 | MIT map → [Stata Center](https://burhanazeem.github.io/open-cambridge/tour/?scene=stata) | The map locates Building 32 on Vassar Street. The tour also offers a separate [courtyard camera](stata/README.md). |
| 0:36 | [Student view](https://burhanazeem.github.io/open-cambridge/tour/?scene=study) | [An imagined student](study/README.md) studies the municipal building model. |
| 0:44 | [Hampshire Street](https://burhanazeem.github.io/open-cambridge/tour/?scene=hampshire) | [Protected bike lane](hampshire/README.md) near Oleana. |
| 0:50 | Alewife map | The Fitchburg Line runs between the Quad and Triangle. |
| 0:56 | [Alewife crossing](https://burhanazeem.github.io/open-cambridge/tour/?scene=deck) | [Park concept](alewife/README.md) bridging the tracks. |
| 1:02 | [Alewife station](https://burhanazeem.github.io/open-cambridge/tour/?scene=station) | A possible [commuter rail stop](alewife/README.md) distinct from the existing Red Line station. |

Map backgrounds use the [project’s Cambridge GIS data](../README.md). Street labels, highlights and zooms are editorial. The film omits detail outside the area in view.

## Under Harvard Square

The [November 2024 proposal and plan](https://media.wbur.org/wp/2025/05/Harvard-Square-Tunnel-Proposal_Update_v11.12.24-WITHOUT-PLACER-AI-Data.pdf#page=3) give about 13,000 square feet for the site, which includes space the MBTA uses. [WBUR’s May 2025 interview](https://www.wbur.org/news/2025/05/28/harvard-square-abandoned-mbta-tunnel-red-line-entertainment-venue-newsletter) includes a 2021 interior photograph. Cambridge City Council [discussed a feasibility study](https://cambridgema.granicus.com/player/clip/1072) on September 15, 2025, around 2:52:30 in the recording. Those records establish neither a finished venue nor public access.

The two shots meet at the same camera position. The [empty shell](empty/README.md) runs 91 metres, close to the published estimate of 300 feet. The [gallery design](tunnel.mjs) extends the hall to 105 metres. Both use a constant 11.5 metre span and a 6.7 metre crown. These are illustrative dimensions. The transition from the kiosk is a chapter link. It implies no physical entrance there.

Eliot Hall is a fictional name. The brick finish, light sculpture, artwork, stage and layout are an original concept. The gallery displays the [Detroit Publishing Company photograph](https://www.loc.gov/pictures/resource/det.4a24400/) from the Library of Congress, LC-DIG-det-4a24400, no known restrictions. See the [historical notes](../journey/README.md) for its date.

## Local preview

From the repository root, install the pinned browser dependencies, then write a self-contained review copy outside the checkout.

```sh
npm ci --prefix viewer --ignore-scripts --no-fund --no-audit
python3 tour/build.py ../Cambridge-tour.html
node --test tour/*.test.mjs tour/{people,then,stata}/*.test.mjs
python3 tour/build.py --site
```

Open the HTML file in a WebGL 2 browser. Drag to look around, scroll to zoom, or scrub the timeline. Use space to play or pause. Select High for full effects, Balanced for a smaller reflection buffer or Light for the lowest load. Auto measures playback times and adjusts the tier. Explicit People and traffic settings persist in the browser and override tier defaults. The site build writes index.html and player.js and uses the adjacent asset folders. The street is detailed along the shot, with a less complete view beyond it.

For a reproducible frame, append `?scene=harvard&capture` or substitute any ID from [the route list](routes.mjs) to the file URL in a 16:9 viewport, wait for `window.viewer`, then call `viewer.render(t)` with a fraction between 0 and 1. Read the frame from `viewer.canvas`. The edit used 2560 × 1440 rendering with two time samples per output frame and a 1920 × 1080, 30 fps timeline. Movement is a function of shot time so frames can be captured on different machines or in a different order.

## Modern Central Square

The Cambridge snapshot supplies the near building geometry, painted markings, tree locations, sidewalks and streetlight points. See the [base model notes](../journey/central/README.md) for their dates and limits. The tower uses the near municipal solid at 675 Massachusetts Avenue. [JLL exterior photographs](https://property.jll.com/listings/central-plaza-i-675-massachusetts-ave-mid-cambridge) guided the pale frame, first two floors, corner bank and view toward the coffee shop. [Central Square Florist](https://www.centralsquareflorist.com/about/hours-locations/) describes its storefront at 653 Massachusetts Avenue. See [the dated photo inventory](photos/README.md) for the material actually projected onto the model, credits and licenses. The study does not establish a current tenant list.

The name on each signal arm runs parallel to its street at node 782. The blade angles are tested against [the City centerlines](https://www.cambridgema.gov/gis/gisdatadictionary/trans/trans_centerlines). Sign placement, upper window spacing, interior light and displays, the transit marker, signal hardware and phase, bicycles, distant skyline, tree shapes, puddles, weather and people are illustrations. [Walker routes](people/README.md) and [vehicles](traffic/README.md) are part of the camera study. They are unsuitable as observations of travel demand. There are no recordings of real pedestrians.

## Credits

Open Cambridge shares the rendered film, the [comparison frame](compare.jpg) and the poster images under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). See [adapted photo credits](photos/README.md), [plaza textures](harvard/README.md) and [sky and brick textures](stata/README.md). The project code retains its own license. The film was assembled in FilmCraft at 30 fps with location labels on a separate track. The 3D views run independently from the movie. The portable HTML embeds its interactive assets and links to the online film.

The [Industrial Sunset pure sky](https://polyhaven.com/a/industrial_sunset_puresky) reflection map in `stata/sky.jpg` is by Sergej Majboroda and Jarod Guest, Poly Haven CC0. The [vehicle meshes](traffic/README.md) are CC0. The build includes notices for Three.js, Earcut and meshoptimizer. The project license and the [source data documentation](../README.md) continue to apply.
