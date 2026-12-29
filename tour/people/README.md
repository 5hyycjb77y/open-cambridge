# Central Square pedestrians

The clothing profiles, accessories, joint animation, contact mask and cast list are original work covered by the repository’s [MIT license](../../LICENSE). The head is adapted from the [CC0 MakeHuman mesh](../../walk/PORTRAITS.md). All figures and paths are illustrative. They do not represent identifiable people, a traffic count or an observation of who was present.

The cast list uses metres in the local Mass Ave frame. Each row describes the starting point, displacement over six seconds, height, coat colour and accessories. The last field sets the direction of a stationary person. Walkers derive their direction and step count from their route and height.

The scene batches shared meshes by shape. The five figures nearest the café have more detailed hair, layered clothes and footwear. Shared meshes in `tailoring.mjs` use vertex colours to shade folds. Soft contact patches underneath the feet move independently of the cached sun shadows. Run `node --test tour/people/people.test.mjs` after changing routes to check foot placement against the modern sidewalk polygons, separation from buildings, nearby pedestrians, lamps and trees, and repeatability when scrubbing.
