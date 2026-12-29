# Pleasure boats in the basin

The starting point is the Charles River Yacht Club on the Cambridge side of the Charles near MIT. [The clubhouse](https://www.openstreetmap.org/way/813542637) and [nearby slips](https://www.openstreetmap.org/way/236725383) provide the reference for the departure area. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL, checked December 28, 2026. The route and craft are original illustrations. No boats, owners or trips are tracked.

Four simulated boats take turns leaving the fairway, with one departure every nine minutes from just before 8 am until 7 pm. Each 35-minute circuit goes upstream under the Harvard Bridge, turns before BU, comes back under a different span, then turns above Longfellow to approach the marina. The 3.2-mile course is a visual estimate. The two Harvard Bridge passages use the model's openings between piers at stations 686 and 791, then 1229 and 1334, in feet. No real traffic rules, lock operations, ice or collision avoidance are simulated. Other simulated river users can overlap. This is unsuitable for navigation.

Open `walk.html?light=morning&view=first#yacht-club` to watch the first boat depart. The Display panel’s Pleasure boats switch is subordinate to Simulated street life. Geometry and Rooftops hide them. Time Machine and Live share the crews’ local clock. Winter dates currently use the same illustrative daily schedule.

The hulls, sheer lines, windshields, wood decks and trim are procedural, with the project’s existing people at the helm. The close models carry rails and detailed fittings. Four cached hull variants use two detail levels and one wake batch, with shorter visibility distances on phones. The meshes are part of the river scene for use with reflective water.

Run `node --test viewer/basin-cruisers.test.mjs` to check both sides of the course every two seconds against the City water polygon and model piers, plus mesh sizes, quiet hours and instance reuse. Rebuild Walk with `python3.13 street_build.py`.
