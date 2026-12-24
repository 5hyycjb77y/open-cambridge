"""Extract the Stata Center's local envelope. See stata.md for attribution."""
from pathlib import Path
import hashlib
import json
import math
import struct

here = Path(__file__).resolve().parent
source = here.parents[1] / "walk/tiles/G-4.bin"
buf = source.read_bytes()
# Face groups in stata.mjs refer to this particular triangulation.
assert hashlib.sha256(buf).hexdigest() == "f36110e8f8c28c7143217e3103bd55366b7a299681a094dffda63a8b5b7e780c"
yaw = math.atan2(6098, 9062) - math.pi  # parallel to Vassar Street
s, c = math.sin(yaw), math.cos(yaw)
ft = 1200/3937
pos = 4
for _ in range(struct.unpack_from("<I", buf)[0]):
    row, floor, n, m = struct.unpack_from("<IfII", buf, pos)
    pos += 16
    if row == 17052:
        xyz = struct.unpack_from(f"<{3*n}f", buf, pos)
        indices = struct.unpack_from(f"<{3*m}I", buf, pos+12*n)
        assert (n, m) == (1055, 1811) and max(indices) < n
        vertices = []
        for x, y, z in zip(xyz[::3], xyz[1::3], xyz[2::3]):
            e = (x + 761000 - 766790) * ft
            north = (y + 2963000 - 2957065) * ft
            vertices.append([round(e*c+north*s, 3), round((z-floor)*ft, 3),
                             round(e*s-north*c, 3)])
        data = dict(v=vertices, i=indices)
        (here / "stata-shell.json").write_text(json.dumps(data, separators=(",", ":")) + "\n")
        break
    pos += 12 * (n+m)
else:
    raise ValueError("No Stata model found")
