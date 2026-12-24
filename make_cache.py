"""Export optional input archives containing only geometry and necessary attributes."""
import argparse
import hashlib
from pathlib import Path
import zipfile
from streets import ROOT, SLIM, source

COLUMNS = {
    "INFRA_StreetLights": {"NumLamps"},
    "ENVIRONMENTAL_StreetTrees": {"SiteType", "diameter"},
}


def project_dbf(raw, columns):
    # Preserve dBase III header date, field descriptors, row order and deletion
    # markers. Copy exact source bytes for the requested attribute columns only.
    count = int.from_bytes(raw[4:8], "little")
    head = int.from_bytes(raw[8:10], "little")
    width = int.from_bytes(raw[10:12], "little")
    if raw[0] != 3 or raw[head-1] != 13 or len(raw) < head + count * width:
        raise ValueError("Unexpected dBase III header")
    header = bytearray(raw[:32])
    keep, offset = [slice(0,1)], 1
    for start in range(32, head-1, 32):
        field = raw[start:start+32]
        name = field[:11].split(b"\0")[0].decode("ascii")
        if name in columns:
            header.extend(field)
            keep.append(slice(offset, offset + field[16]))
        offset += field[16]
    if offset != width or len(keep) != 1 + len(columns):
        raise ValueError("Field layout changed")
    header.append(13)
    header[8:10] = len(header).to_bytes(2, "little")
    header[10:12] = sum(c.stop-c.start for c in keep).to_bytes(2, "little")
    out = bytearray(header)
    for i in range(head, head + count * width, width):
        for col in keep:
            out.extend(raw[i+col.start:i+col.stop])
    out.append(26)
    return bytes(out)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sources", type=Path, default=ROOT / "sources",
                        help="Full or reduced source archives (default sources/)")
    parser.add_argument("--out", type=Path, default=ROOT / "slim",
                        help="Staging directory for nine reduced archives (default slim/)")
    args = parser.parse_args()
    if args.sources.resolve() == args.out.resolve():
        parser.error("Choose an output directory separate from the input archives")
    args.out.mkdir(parents=True, exist_ok=True)
    for key, expected in SLIM.items():
        archive = source(args.sources, key, False)
        with zipfile.ZipFile(archive) as z:
            members = {key + ext: z.read(key + ext)
                       for ext in (".cpg", ".dbf", ".prj", ".shp", ".shx")}
        dbf = key + ".dbf"
        members[dbf] = project_dbf(members[dbf], COLUMNS.get(key, {"TYPE"}))
        digest = hashlib.sha256(b"".join(members.values())).hexdigest()
        if digest != expected:
            raise ValueError("Reduced fields differ from the pinned snapshot for " + key)
        target = args.out / archive.name
        with zipfile.ZipFile(target, "w") as z:
            for k, data in members.items():
                z.writestr(zipfile.ZipInfo(k), data, compress_type=zipfile.ZIP_DEFLATED)
        print(key, "verified and written to", target)


if __name__ == "__main__":
    main()
