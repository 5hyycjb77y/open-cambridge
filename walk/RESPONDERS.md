# Simulated calls in Walk

Open Walk and select **Display → Simulated traffic**. Expand **Ride along on a simulated call** and choose an ambulance, fire engine or police cruiser. You join a regular simulated weekday trip in outside view. Drag to orbit the vehicle. Switch to the driver's seat to follow its trip or get out to explore. These examples set the traffic clock, so the buttons are hidden during Time Machine playback and while riding. The same vehicles can appear naturally in traffic. Select one for its details.

## What the counts mean

The City of Cambridge Emergency Communications Center publishes a subset of entries approved for public release. The following Open Data tables were checked on 2026-12-28. The observation window is calendar year 2025, grouped by local hour of receipt from `datetimereceived`.

| Source | Selection | Entries | Illustration |
| --- | --- | ---: | --- |
| [Medical Events](https://data.cambridgema.gov/d/4hgq-4f2b) | All published | 20,900 | Ambulance |
| [Computer Aided Dispatch Entries](https://data.cambridgema.gov/d/ppai-cur6) | `primaryagency=F` | 5,236 | Fire engine |
| [Computer Aided Dispatch Entries](https://data.cambridgema.gov/d/ppai-cur6) | `primaryagency=P` | 3,575 | Police cruiser |

The CAD release excludes EMS. The City cautions that some entries are duplicates, some never resulted in a dispatch and many events are withheld. The three series describe the timing of **published entries**. Actual dispatch rates, fleet sizes, unit assignments, priority, response times and routes cannot be inferred from them.

For scale we assume one synthetic vehicle trip per average public entry. Each of the 24 annual totals per service is divided by 365 to estimate an hourly weight. We reuse this profile across all three day types. For each existing van, truck or SUV trip respectively, we divide the hourly weight by the expected departures of that body at its start time, capped at probability one. The denominator uses `departureRates` and the matching vehicle-model weights from the traffic simulator. A separate deterministic draw per trip preserves the original traffic seed and volume. Counts vary with the seed and the camera's limited range.

Every route, origin and destination comes from the existing simulation. These vehicles obey regular queuing, parking and driving rules. They can start or finish anywhere in that model. No actual incident, station route, passenger or unit is represented. The traffic map still illustrates the underlying ordinary trips. Only Walk shows the new bodies. The designs and markings are original illustrations. They use animated wheel hubs, sky reflections, shadows and alternating lamps in a shared instanced mesh per service, built on first sight. Parked vehicles and reduced motion disable the flashing.

## Reproduce

Run `python3.13 walk/response-counts.py` from the repository root to refresh `walk/response-counts.json`. The script requests only grouped totals and prints both Socrata queries. Source totals may change after corrections. With saved aggregate results, use `--medical medical.json --cad cadtime.json` for offline regeneration. No network lookup runs in Walk.

Run `python3.13 street_build.py` and `node --test viewer/responders.test.mjs viewer/walk-traffic.test.mjs`. If the traffic model changes, check the three sample trips in `viewer/response-rates.mjs` on phone and desktop and update the weekday minutes and coordinates in feet as needed.

## Street clearance

On narrow blocks the project's estimated lane centers can be only a foot or two from its estimated parking centers. Walk fits the moving lanes together, keeping room for opposing traffic and seeking nine feet between vehicle centers. When a surveyed space cannot accommodate a rendered vehicle, the simulated trip uses the existing driveway or garage alternative. This does not edit the parking study, map or contributors' parked models.

Cars queue relative to the street end, including when a trip ends midway along a block. A turn now goes through the intersection check even on a long frame. For nearby response vehicles there is an additional check of oriented vehicle footprints along the turn. This is local steering and queuing on estimated paths. It cannot guarantee perfect clearance on every sharp bend, driveway or unusually short approach. Outside view follows lower and closer, using the walking camera's trunk and wall checks.

Off-street trips aim for a gap in occupied curb spaces where their paths cross the parking strip. The body straightens as it reaches a space. The last space on a block can use up to five feet of extra room before the junction setback, provided it stays clear of parked scenery. A fire engine stops a little farther back at corners for its front overhang. The traffic regression follows the engine all the way to Huron Avenue and checks for overlaps while nearby cars pull out after it parks.
