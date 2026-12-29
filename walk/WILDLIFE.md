# Wildlife in Walk

Under **Views → Wildlife along the way**, choose Harvard Yard, Huron Avenue, the Charles, the basin or Harvard Square. Selecting the rat view sets blue hour. Selecting a daytime view during darkness switches to daylight. **Display → Simulated wildlife** hides the animals. Geometry, rooftops and analytical views omit them.

The tour illustrates possible encounters. The animals are fictional, their movements are local loops, and a report does not tell us how many animals were there. Avoid using these scenes to locate wildlife.

## What informs the encounters

On December 28, 2026, I queried the [iNaturalist observations API](https://api.inaturalist.org/v1/docs/) for monthly research-grade observation counts from January 1, 2020 through December 31, 2025. Counts below are reports over six years. Repeating a query may return different totals as people add older records or revise identifications.

| Seasonal series | Reports | Peak month |
| --- | ---: | --- |
| [Wild turkey, Harvard area](https://api.inaturalist.org/v1/observations/histogram?interval=month_of_year&taxon_name=Meleagris+gallopavo&swlat=42.368&swlng=-71.127&nelat=42.38&nelng=-71.11&d1=2020-01-01&d2=2025-12-31&quality_grade=research) | 478 | October |
| [Wild turkey, West Cambridge area](https://api.inaturalist.org/v1/observations/histogram?interval=month_of_year&taxon_name=Meleagris+gallopavo&swlat=42.373&swlng=-71.16&nelat=42.39&nelng=-71.127&d1=2020-01-01&d2=2025-12-31&quality_grade=research) | 73 | April |
| Canada goose | 1,425 | May |
| Great blue heron | 559 | April |
| Red-tailed hawk | 824 | November |
| Eastern cottontail | 1,128 | May |
| Brown rat | 111 | October |

The two turkey rectangles approximate the neighborhoods. For the other five species I used a [regional query](https://api.inaturalist.org/v1/observations/histogram?interval=month_of_year&taxon_name=Branta+canadensis&swlat=42.35&swlng=-71.16&nelat=42.4&nelng=-71.065&d1=2020-01-01&d2=2025-12-31&quality_grade=research), substituting Branta canadensis, Ardea herodias, Buteo jamaicensis, Sylvilagus floridanus and Rattus norvegicus for taxon_name. The rectangle includes both banks and some adjacent towns. Up to 200 recent observations per species from the same date range and region, grouped locally into 1,000 ft bins, helped choose broad areas. Only aggregate seasonal counts and independently chosen illustration anchors ship. The project uses no observer identities or photos, and makes no live requests.

## How many to show

For each series the simulation takes the square root of the current month's count divided by its maximum. That dampens extremes where visitor activity or repeated reports of the same individual drive the counts. Two small daytime turkey flocks use that fraction of an illustrative six birds in the Harvard area and four in West Cambridge, rounded to the nearest bird. In July that gives three in each. In October Harvard reaches six and West Cambridge has two. The higher Harvard ceiling reflects more frequent reports there. The size of the difference is a design choice because the Square has many more observers than residential streets. The data cannot establish a true flock size or population.

Goose groups use a ceiling of eight by day and three after dark. Herons and hawks are solitary. The other land animals have dispersed patches, with higher visibility for rabbits around dawn and dusk and for rats after dark. Seasonal activity, the short winter daylight window and specific habitat choices are estimates. Fixed Walk lights use July by default, April for spring after rain and October for autumn. Live and Time Machine use the Cambridge date and hour.

## Drawing and checks

Original procedural meshes use layered feather markings, a barred turkey tail, a goose cheek strap, a heron crest, wing primaries, joint motion and local-space coat grain. The meshes receive scene light and shadows. Waterbirds use the crew wake shader. Near rigs share geometry by species and joint. Distant individuals share a single batch per species. The camera admits at most 32 animals on desktop and 14 on mobile, with 10 and 5 detailed rigs respectively. Reduced motion holds poses still. The group is separate from street data, building models, tree generation, picking and traffic.

Try `walk.html?light=day#wildlife=harvard`, `walk.html?light=autumn#wildlife=west`, `walk.html?light=morning#wildlife=goose`, `walk.html?light=day#wildlife=heron` and `walk.html?light=blueHourEmber#wildlife=rat`. Look up above the river near Harvard in daylight for hawks when active. Set Time Machine to January and May to compare activity. These are illustrative, lightweight models. Animals do not navigate around visitors or predict actual calls or sightings.

Run `node --test viewer/wildlife.test.mjs` to check seasonality, mapped habitat, mesh budgets and instance reuse. Regenerate Walk using `python3.13 street_build.py`.
