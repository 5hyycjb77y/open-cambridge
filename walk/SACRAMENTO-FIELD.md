# Sacramento Field

The park, playground and community garden between Sacramento Street and Garfield Street. [The renderer](../viewer/sacramento-field.mjs) draws it in Walk from shapes made by [three short scripts](sacramento-field/build.py). The Geometry view and the City's own layers are unchanged.

## What is measured

Brendan Hickey took 302 photographs of the field and its surroundings on foot on December 29, 2026. 257 of them were placed together in one three-dimensional survey, tied to the City's fence and path lines and to the 2021 laser survey that Walk already uses. Half of the matched points fall within 2 pixels of where the survey puts them. An object seen from several places is usually good to about a foot, and one seen from a single place to several feet.

- The oval path is the City's public footpath 114. Fences follow City lines 9392, 9409, 9414, 11343, 13548, 13602, 16062 and 17650. Those nine lines, with the City's edging of the oval (11991), are hidden only while this drawing is shown.
- The court, hoops, bollards, bicycle racks, gate, notice board, emergency post, toddler fence, playhouse, swing, spinner, water table, slide and log climber stand where the survey puts them.
- Heights of the slide hill come from the laser survey.

Trees come from the City's records, as elsewhere in Walk. The benches and sculpture on the west path were already drawn as [public art](../viewer/public-art-sites.mjs) and are left alone.

## What is estimated

- Walk's ground is smoother than the real ground, by up to three feet at the court. The drawing lies on Walk's ground, and only the slide hill is raised above it. The granite wall round the court is lower than the real one as a result.
- The four seats and three boulders beside the path at the north and east sides were moved up to six feet, onto the edge of the City's path line. The survey is weakest there.
- The garden beds along the north fence follow the photographs. The other beds and all plants are a stand-in for the many small plots.
- The worn middle of the lawn follows the photographs by eye. It was winter, and Walk shows summer, so the rest of the lawn is green.
- Loose logs, the low deck, the order of the log steps, the knots in the swing net, court markings at the north end and everything hidden from the paths are approximate.
- Fence heights are read from photographs. Notices are blank apart from their large titles.
- Colors are matched by eye to photographs taken under cloud.
- Only the slide hill changes a walker's height. Walkers pass through the equipment.

The photographs are not included, because some show people, homes and license plates.

## Rebuild

With the packages in `requirements.txt` and `building-models/requirements.txt`, run the following from the repository root.

```sh
python3 walk/sacramento-field/build.py
python3 street_build.py
```

`ground.py` holds the surfaces, walls and fences. `equipment.py` holds everything that stands on them. `shapes.py` holds the mesh helpers. `python3 walk/sacramento-field/build.py --check` compares the saved files with the scripts.

## Check it

Run `node --test viewer/sacramento-field.test.mjs`. For a view across the field, open `walk.html?view=first&light=day#point=-1590,1825~roof`. For the entrance, open `walk.html?view=first&light=day#point=-1590,1825`.
