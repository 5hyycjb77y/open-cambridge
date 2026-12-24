"""Small glTF 2.0 writer for named, flat-shaded triangle meshes in metres."""
import json
import struct
import numpy as np


def packed(value):
    return json.dumps(value, allow_nan=False, separators=(",", ":")).encode()


class Scene:
    def __init__(self, extras):
        self.doc = {
            "asset": {"version": "2.0", "generator": "Open Cambridge",
                      "copyright": "Source geometry: City of Cambridge, Massachusetts. See index.json."},
            "scene": 0, "scenes": [{"nodes": [], "extras": extras}],
            "nodes": [], "meshes": [], "materials": [], "accessors": [], "bufferViews": []
        }
        self.data = bytearray()
        self.palette = {}
        self.extent = None

    def material(self, color):
        if color not in self.palette:
            rgb = [((c/255 + .055) / 1.055)**2.4 for c in bytes.fromhex(color)]
            self.palette[color] = len(self.doc["materials"])
            self.doc["materials"].append({
                "doubleSided": True,
                "pbrMetallicRoughness": {"baseColorFactor": rgb + [1], "metallicFactor": 0,
                                        "roughnessFactor": 0.9}
            })
        return self.palette[color]

    def attribute(self, a):
        index = len(self.doc["accessors"])
        self.doc["accessors"].append({"bufferView": index, "componentType": 5126,
                                     "count": len(a), "type": "VEC3",
                                     "min": a.min(axis=0).tolist(), "max": a.max(axis=0).tolist()})
        self.doc["bufferViews"].append({"buffer": 0, "byteOffset": len(self.data),
                                        "byteLength": a.nbytes, "target": 34962})
        self.data.extend(a.tobytes())
        return index

    def mesh(self, name, faces, color, extras=None):
        tri = np.asarray(faces, dtype="<f4").reshape((-1, 3, 3))
        if not np.isfinite(tri).all():
            raise ValueError(f"Nonfinite geometry in {name}")
        cross = np.cross(tri[:, 1]-tri[:, 0], tri[:, 2]-tri[:, 0])
        area = np.linalg.norm(cross, axis=1)
        keep = area > 1e-9
        if not keep.any():
            return False
        points = tri[keep].reshape(-1, 3)
        normals = np.repeat(cross[keep]/area[keep, None], 3, axis=0).astype("<f4")
        bounds = np.stack([points.min(0), points.max(0)])
        if self.extent is None:
            self.extent = bounds
        else:
            self.extent[0] = np.minimum(self.extent[0], bounds[0])
            self.extent[1] = np.maximum(self.extent[1], bounds[1])
        attrs = {"POSITION": self.attribute(points), "NORMAL": self.attribute(normals)}
        self.doc["scenes"][0]["nodes"].append(len(self.doc["nodes"]))
        self.doc["nodes"].append({"name": name, "mesh": len(self.doc["meshes"]),
                                  "extras": extras or {}})
        self.doc["meshes"].append({"name": name, "primitives": [
            {"attributes": attrs, "material": self.material(color)}]})
        return True

    def binary(self):
        self.doc["buffers"] = [{"byteLength": len(self.data)}]
        meta = packed(self.doc)
        meta += b" " * (-len(meta) % 4)
        return (struct.pack("<4sIIII", b"glTF", 2, 28+len(meta)+len(self.data),
                            len(meta), 0x4E4F534A) + meta +
                struct.pack("<I4s", len(self.data), b"BIN\0") + self.data)
