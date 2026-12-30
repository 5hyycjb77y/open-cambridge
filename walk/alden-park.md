# Edward Alden Park

The playground and ball court beside the Baldwin School, at Oxford and Sacramento Streets. [The renderer](../viewer/alden-park.mjs) draws it in Walk from shapes made by [three short scripts](alden-park/build.py).

## What is measured

Brendan Hickey took 518 photographs around the school on foot on December 29, 2026. 123 of them were placed together in one three-dimensional survey of the park. The ground lines, walls, fences, climbers, swings, slide and benches are fitted to points seen in several of those photographs. Repeat sightings of the climber's joints and the small slide's posts agree within a few pixels, or about an inch. Parts seen in one or two photographs are less certain.

The plan sits on the City's lines for the block. The City's plain fence and wall here (lines 9993 and 2839) are hidden only while this drawing is shown. Fences of the neighboring lots stay. Trees come from the City's tree records, as elsewhere in Walk.

The turtles are "Turtles" by Lilli Ann Rosenberg, 1989, City of Cambridge public art record CAC.89.04. Their sizes follow that record.

## What the photographs show

- The raised north end with its blue rubber and wood chips, the split granite walls, and the ball court below.
- The rope climber with its cabin and tube slide, the climbing mat and overhead ladder, the swings, the small children's climber, and the sandbox.
- White lattice on the green chain-link fence, black picket fences, the notice board, benches, tables, bins, and the emergency post.

See [Cambridge Arts on Turtles](../evidence/records/alden-park-turtles.json) for the artwork and materials. Walk uses simplified shapes and colors.

Four photographs show the [climbing mat](../evidence/records/alden-park-ramp.json), [notice board](../evidence/records/alden-park-notice-board.json), [swing](../evidence/records/alden-park-swing.json) and [spring toy](../evidence/records/alden-park-spring-toy.json). Photos by Brendan Hickey under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The photo credit and license apply only to those photographs.

## What is estimated

- The whole park is raised or lowered as one piece to meet Walk's smoother ground. Its own steps and slopes are kept.
- The bricks between the gate and the sidewalk slope to meet the City's sidewalk line.
- The mosaic on the turtles, the knots in the nets, buried posts, and the undersides of the equipment are simplified. Papers on the notice board are blank.
- Colors are matched by eye to photographs taken under cloud.
- Only the raised ground changes a walker's height. Walkers pass through the equipment.

## Rebuild

With the packages in `requirements.txt` and `building-models/requirements.txt`, run the following from the repository root.

```sh
python3 walk/alden-park/build.py
python3 street_build.py
```

`ground.py` holds the surfaces, walls and fences. `equipment.py` holds everything that stands on them. `python3 walk/alden-park/build.py --check` compares the saved files with the scripts.

## Check it

Run `node --test viewer/alden-park.test.mjs`. For the full playground, open `walk.html?view=first&light=day#point=-1193,1773~roof`. For the street entrance, open `walk.html?light=day#point=-1200,1712`.
