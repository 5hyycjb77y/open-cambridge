"""Check the release inventory. Maintainers can refresh it with --write after staging."""
import argparse
import hashlib
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parent
MANIFEST = ROOT / "SHA256SUMS"


def inventory():
    paths = subprocess.check_output(["git", "ls-files", "-z"], cwd=ROOT).decode().split("\0")
    for name in sorted(paths):
        if not name or name == MANIFEST.name:
            continue
        path = ROOT / name
        if path.is_symlink() or not path.is_file() or "\n" in name or "\\" in name:
            raise SystemExit(f"Unsupported or missing release file: {name}")
        with path.open("rb") as stream:
            digest = hashlib.file_digest(stream, "sha256").hexdigest()
        yield f"{digest}  {name}\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="Update only SHA256SUMS")
    args = parser.parse_args()
    if args.write and subprocess.run(
        ["git", "diff", "--quiet", "--", ".", ":!SHA256SUMS"], cwd=ROOT
    ).returncode:
        parser.error("Review and stage tracked changes before refreshing SHA256SUMS.")
    expected = "".join(inventory()).encode()
    if args.write:
        MANIFEST.write_bytes(expected)
    elif MANIFEST.read_bytes() != expected:
        raise SystemExit("Release files differ from SHA256SUMS. Inspect git status and the changed files.")
    print(f"{len(expected.splitlines())} release files checked.")


if __name__ == "__main__":
    main()
