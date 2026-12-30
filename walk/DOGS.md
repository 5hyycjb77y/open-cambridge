# Walking with dogs

Open Walk on foot and choose **Character → Walk with a dog**. Pick a Black Lab, Golden retriever, Goldendoodle, Corgi or **Pit bull · Badger**. Badger has a black coat, white chest and belly, one tall white sock, white toes on the other front paw and a teal collar. He is a personal companion only. **No dog** is the default. **Undo changes** restores the prior selection, and **Surprise me** keeps the dog. This choice lives alongside the wardrobe in browser storage. Links made before the companion field still work. In Meet up, other players see your outfit. Your dog stays local so older browsers can still read the outfit.

In third person the lead runs from the animated left palm to the collar. First person moves the dog ahead. Look down slightly to see the whole dog. Riding, driving, flying and analytical views hide it. Returning to a walk brings it back. Passing dogs belong to the Simulated street life layer. They stay with the same walkers when the view changes.

## How many walkers have dogs?

Cambridge's [dog license data](https://data.cambridgema.gov/resource/sckh-3xyx.json?$select=is_active,count%28%2A%29&$group=is_active) returned 4,323 active records on December 28, 2026. The [Cambridge profile from Census Reporter](https://censusreporter.org/profiles/16000US2511000-cambridge-ma/) lists 121,203 residents from the 2024 one-year ACS. That works out to about 3.57 active licenses per hundred residents.

For a first estimate of time on foot, assume two fifteen-minute outings per licensed dog per day, one handler per dog and 24 outdoor walking minutes per resident per day, including dog walking. These durations are simulation parameters. Dividing 4,323 × 30 by 121,203 × 24 gives **4.46%**. Stable route assignments give 26 companions among the 588 walking routes in the current street-life extract. The fraction visible in any single block will vary. Bikes, joggers and stationary spectators are excluded.

Licenses are an imperfect proxy. Some dogs lack current licenses, a single handler may walk several dogs, and visitors, transit trips, weather and time of day change the mix on the sidewalk. The estimate is sensitive to the assumed durations. Assuming 20 or 30 walking minutes per resident instead gives about 5.35% or 3.57%.

The [active breed counts](https://data.cambridgema.gov/resource/sckh-3xyx.json?$select=dog_breed,count%28%2A%29&$where=is_active%3Dtrue&$group=dog_breed&$order=count%28%2A%29%20desc&$limit=30) include Labrador Retriever 212, Golden Retriever 192, Goldendoodle 162 and Pembroke Welsh Corgi 62. These counts weight the four street dog silhouettes within that subset. Black is an illustrative Lab coat choice. All models are original and no individual registration details, locations or images ship with the project.

## Rendering and review

Each animal uses one indexed mesh. Joint motion follows distance traveled and the paws return in diagonal pairs. The coat pattern stays attached to the mesh. One shared batch draws all leads with a sag that decreases as the dog moves farther away. Another draws soft contact shadows. The player's companion has priority. Mobile and desktop cap the total at three and six respectively. At distance, passing dogs use simplified models. The lead adjusts near mapped obstacles, but dogs can still intersect small objects, people, steep curbs or steps. The dog briefly disappears where no clear placement fits.

Test with `node --test viewer/{walk-dogs,walker,streetside-life,links,multiplayer}.test.mjs`. Rebuild from the repository root with `python3.13 street_build.py`, `node viewer/circuit-build.mjs` and `python3.13 memorial_build.py`. Circuit and Memorial share the figure source.
