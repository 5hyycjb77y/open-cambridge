"""Three-dimensional point to mesh check in survey feet."""
import numpy as np


def distance(points, vertices, faces):
    """Nearest point on a triangle, including its edges and corners.

    Check successively broader axis-aligned boxes. Once a point is
    within the current radius of any triangle it cannot be closer to
    one outside these boxes. Avoid a point by face distance matrix.
    """
    planes = []
    for a, b, c in vertices[faces]:
        u, v = b - a, c - a
        normal = np.cross(u, v)
        size = np.linalg.norm(normal)
        if size < 1e-9:
            continue
        normal /= size
        edges = []
        for start, end in ((a, b), (b, c), (c, a)):
            delta = end - start
            edges.append((start, delta, delta @ delta, np.cross(normal, delta)))
        box = np.array([a, b, c])
        planes.append((box.min(axis=0), box.max(axis=0), normal, edges))

    best = np.full(len(points), np.inf)
    remaining = np.argsort(points[:, 0])
    for radius in (2, 8, 32, 128, 512, 2048):
        if not len(remaining):
            break
        x, y, z = points[remaining].T
        for low, high, normal, edges in planes:
            left = x.searchsorted(low[0]-radius)
            right = x.searchsorted(high[0]+radius, side="right")
            if left == right:
                continue
            u, v = y[left:right], z[left:right]
            use = ((u >= low[1]-radius) & (u <= high[1]+radius)
                   & (v >= low[2]-radius) & (v <= high[2]+radius))
            if not use.any():
                continue
            indices = remaining[left:right][use]
            sample = points[indices]
            inside = np.ones(len(indices), bool)
            closest = best[indices]
            for start, delta, length_sq, inward in edges:
                diff = sample-start
                inside &= (diff @ inward) >= 0
                along = np.clip((diff @ delta)/length_sq, 0, 1)
                d = diff - along[:, None] * delta
                closest = np.minimum(closest, np.einsum("ij,ij->i", d, d))
            if inside.any():
                height = diff[inside] @ normal
                closest[inside] = np.minimum(closest[inside], height**2)
            best[indices] = closest
        remaining = remaining[best[remaining] > radius**2]
    assert not len(remaining)
    return np.sqrt(best)
