"""Plan checks shared by the City deck selection and Illustrated model packer."""
import shapely as g


def projection(vertices, triangles):
    """Use the actual rendered triangles, including overhanging eaves."""
    faces = g.polygons(vertices[triangles, :2].astype(float))
    return g.union_all(faces[g.area(faces) > .00001])


def wall_conflict(deck, solid):
    """Return the first failed check in Walk feet, or None for a supported deck."""
    if deck.intersection(solid).area > .08 * deck.area:
        return "inside_host"
    if solid.distance(deck) > 1.25 or deck.boundary.intersection(solid.boundary.buffer(1.25, quad_segs=2)).length < 4:
        return "poor_wall_fit"
    return None
