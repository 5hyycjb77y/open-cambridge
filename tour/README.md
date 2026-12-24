# Open Cambridge on camera

[Watch the 48-second film](https://burhanazeem.github.io/open-cambridge/tour/watch.mp4) or [move the camera](https://burhanazeem.github.io/open-cambridge/tour/). Seven scenes use eight six-second shots. The Harvard chapter pairs a street-level view with a concept below ground. All camera studies are separate from the underlying city records.

| Time | Interactive camera | Source and scope |
| --- | --- | --- |
| 0s | [Central Square in 1916](https://burhanazeem.github.io/open-cambridge/tour/?scene=then) | [Historical study](../journey/central/README.md). The streetcar, touring car, shop signs, lighting and clothes are interpretive. Motorcar hides the parked car, leaving the streetcar in place. |
| 6s | [Central Square today](https://burhanazeem.github.io/open-cambridge/tour/?scene=now) | [Photographed storefronts](photos/README.md) at Massachusetts Avenue and Prospect Street. |
| 12s | [Harvard Square](https://burhanazeem.github.io/open-cambridge/tour/?scene=harvard) | [Restored kiosk](harvard/README.md) drawn from public reference material. |
| 18s | [Under Eliot Street](https://burhanazeem.github.io/open-cambridge/tour/?scene=tunnel) | An imagined reuse of the former subway tunnel, described below. |
| 24s | [Stata Center](https://burhanazeem.github.io/open-cambridge/tour/?scene=stata) | [MIT courtyard](stata/README.md) with a municipal building model, illustrated rooms and static reflections on steel. |
| 30s | [Hampshire Street](https://burhanazeem.github.io/open-cambridge/tour/?scene=hampshire) | [Protected bike lane](hampshire/README.md) near Oleana. Traffic controls bikes and cars. |
| 36s | [Alewife crossing](https://burhanazeem.github.io/open-cambridge/tour/?scene=deck) | [Park concept](alewife/README.md) connecting the Quad and the Triangle. |
| 42s | [Alewife station](https://burhanazeem.github.io/open-cambridge/tour/?scene=station) | [Commuter rail concept](alewife/README.md) on the Fitchburg Line. |

## Under Harvard Square

The public [Harvard Square Business Association proposal](https://media.wbur.org/wp/2025/05/Harvard-Square-Tunnel-Proposal_Update_v11.12.24-WITHOUT-PLACER-AI-Data.pdf#page=3) and [WBUR interview](https://www.wbur.org/news/2025/05/28/harvard-square-abandoned-mbta-tunnel-red-line-entertainment-venue-newsletter) inform the location, approximate floor area and vaulted headroom. The camera interprets these as a straight hall roughly 105 by 11.5 metres with a 6.7 metre crown. The transition from the kiosk is a chapter link. It implies no physical entrance there.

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

Open Cambridge shares the rendered film and poster images under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). See [adapted photo credits](photos/README.md), [plaza textures](harvard/README.md) and [sky and brick textures](stata/README.md). The project code retains its own license. The film was assembled in FilmCraft at 30 fps with location labels on a separate track. The 3D views run independently from the movie. The portable HTML embeds its interactive assets and links to the online film.

The [Industrial Sunset pure sky](https://polyhaven.com/a/industrial_sunset_puresky) reflection map in `stata/sky.jpg` is by Sergej Majboroda and Jarod Guest, Poly Haven CC0. The [vehicle meshes](traffic/README.md) are CC0. The build includes notices for Three.js, Earcut and meshoptimizer. The project license and the [source data documentation](../README.md) continue to apply.
