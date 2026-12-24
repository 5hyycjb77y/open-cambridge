# Walk Cambridge to Open Cambridge

[Open the amendment demo](https://walk-cambridge.vijetaandburhan-canc.chatgpt.site/#compare) · [See all 304 links](matches.csv)

This example connects an independently published street study to the citywide inventory. It carries only record identifiers, street names, join status and links. It does no zoning calculations. A match identifies a candidate building and primary assessing parcel. It cannot validate a zoning lot, measurement or amendment finding.

## What matched

On December 24, 2026, 303 of the 304 records across Berkshire, Cambridge, Linnaean and Oxford streets matched one building ID and primary map–lot pair. The script strips the demo’s `Bldg ` and `ML ` prefixes. It leaves the mapped fields empty if the pair is missing or duplicated on either side. The demo line counts the header as line 1. Each matched baseline link includes the parcel, original footprint row and model-date layer. The demo accepts building links for the 152 street-front records. Other links open the relevant street.

**One unresolved outbuilding.** Demo line 294 puts 999-654 on 37-125. [Footprint row 689](https://burhanazeem.github.io/open-cambridge/baseline.html#lot=F_767062_2960569&row=689&dates=1) overlaps four parcels. [The overlap table](../../data/building-parcel-overlaps.csv) assigns 43.57% to 37-81 and 27.15% to 37-125. The map uses the largest overlap as its primary parcel. Keep this case unmatched pending review.

## Rebuild

Run from this directory with Python 3.9 or newer. The first command uses a local copy of the [demo CSV](https://walk-cambridge.vijetaandburhan-canc.chatgpt.site/buildings.csv). Only the explicit download flag accesses the network. Add `--check` to compare without overwriting.

```sh
python3 bridge.py --csv /path/to/buildings.csv
python3 bridge.py --download --check
python3 -m unittest test_bridge
```

The script stops on input changes. Review dates, schemas, route behavior and changed or ambiguous pairs before updating the SHA-256 pins in [bridge.py](bridge.py). Row numbers apply only to these snapshots.

| Input | SHA-256 |
| --- | --- |
| [Walk Cambridge](https://walk-cambridge.vijetaandburhan-canc.chatgpt.site/buildings.csv) | `992d680dbeb1f30e983c114fd18520203f1d28530d2d1390c43ea43e9a62ed52` |
| [Open Cambridge](../../data/building-dates.csv) | `9ee66efac2ee7651f20ae783822547b0902df6a95f9d795190e2a4178ed5de92` |
