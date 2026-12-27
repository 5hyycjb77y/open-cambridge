"""Check two road profiles against USGS MA_CentralEastern_1_2021 point returns.

Run from the repository root with the building-models dependencies. --fetch reads
the public lidar. Offline checks use the included per-station summaries. Raw points
are never checked in. Distances and heights are US survey feet.
"""
from argparse import ArgumentParser
import csv
import io
import json
from math import cos, pi
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SAMPLES = HERE / "bridge-samples.csv"
CHART = HERE / "bridge-profiles.svg"
CURVES = ROOT / "walk/bridge-profiles.json"
NAMES = {
    "bu": ((437, -9000), (-56.2, -598.1), 69.3, 700, (761260, 2953300, 761550, 2954220)),
    "harvard": ((5322.9, -7665), (684.4, -1863.2), 0, 2100, (766130, 2953310, 767140, 2955560))
}
FIELDS = ["bridge", "station_ft", "purpose", "ground_returns", "deck_returns",
          "p10_navd88_ft", "median_navd88_ft", "p90_navd88_ft"]


def collect(lidar):
    import numpy as np
    out = io.StringIO()
    writer = csv.writer(out, lineterminator="\n")
    writer.writerow(FIELDS)
    for name, (origin, delta, offset, end, box) in NAMES.items():
        p = lidar(box)
        axis = np.array(delta)/np.linalg.norm(delta)
        plane = p[:, :2] - np.array((761000, 2963000)) - np.array(origin)
        t = plane@axis + offset
        d = plane@[-axis[1], axis[0]]
        z, category = p[:, 2], p[:, 3]
        # From the shoreline out, take only bridge-deck returns. On the
        # approaches the pavement transitions between ground and bridge.
        for station in range(-100, end+1, 25):
            mask = (np.abs(t-station) < 10) & (np.abs(d) < 10)
            n17 = mask & (category == 17)
            n2 = mask & (category == 2) & (station < (25 if name == "bu" else 0))
            sample = z[n17 | n2]
            if len(sample) < 50:
                raise ValueError(f"Sparse returns at {name} {station}")
            writer.writerow([name, station, "check" if station%50 else "fit", int(n2.sum()), int(n17.sum()),
                             *(f"{v:.2f}" for v in np.percentile(sample, [10, 50, 90]))])
    return out.getvalue()


def profiles(content):
    data = {"workUnit": "MA_CentralEastern_1_2021", "verticalDatum": "NAVD88", "unit": "US survey foot",
            "start": -100, "step": 50}
    for name, (_, _, _, end, _) in NAMES.items():
        subset = [r for r in csv.DictReader(io.StringIO(content)) if r["bridge"] == name]
        samples = []
        for station, row in zip(range(-100, end+1, 25), subset, strict=True):
            if station != int(row["station_ft"]) or row["purpose"] != ("check" if station%50 else "fit"):
                raise ValueError("Check missing or mislabeled stations")
            if int(row["ground_returns"])+int(row["deck_returns"]) < 50:
                raise ValueError("Check sparse returns")
            h = float(row["median_navd88_ft"])
            if not 0 < float(row["p10_navd88_ft"]) <= h <= float(row["p90_navd88_ft"]) < 60:
                raise ValueError("Review road-height distribution")
            if station%50 == 0:
                samples.append(round(h, 1))
        data[name] = samples
        print(name, "stations", len(subset), "fits", len(samples),
              "deck returns", sum(int(r["deck_returns"]) for r in subset),
              "ground returns", sum(int(r["ground_returns"]) for r in subset))
    return json.dumps(data, indent=2)+"\n"



def former_height(name, station):
    # deckLevel in viewer/bu-bridge.mjs and viewer/harvard-deck.mjs at 9616b82.
    # Stop at the schematic abutment. Exclude blends with surrounding terrain.
    if name == "harvard":
        fraction = (station + 40) / 1882
        return 10.4 + 14 * fraction * (1 - fraction)
    if station <= 332:
        return 19.2 + 6.9 * (1 - cos(pi * (station + 45) / 377))
    return 33 - 3 * ((station - 332) / 368)**2


def figure(content, data):
    curves = json.loads(data)
    lines = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 670">',
             '<title>Cambridge to Boston · Two road profiles before and after the lidar check</title>',
             '<desc>Both former profiles sit well below the measured road. '
             'Dots show median elevations omitted from the new fit.</desc>',
             '<rect width="640" height="670" rx="10" fill="#102c38"/>',
             '<g font-family="sans-serif" fill="#faf9f3" font-size="21">',
             '<text x="24" y="37" font-size="25" font-weight="bold">Road elevation · feet above NAVD88</text>',
             '<path d="M26 72h34" stroke="#43e7c3" stroke-width="5"/>',
             '<text x="70" y="79">Revised</text>',
             '<circle cx="206" cy="72" r="5" fill="#faf9f3"/>',
             '<text x="220" y="79">Check points</text>',
             '<path d="M414 72h35" stroke="#ffbf73" stroke-dasharray="10 5" stroke-width="4"/>',
             '<text x="458" y="79">Previous</text>']
    for i, (name, title, end, stop, low) in enumerate([
            ("bu", "Boston University Bridge", 700, 700, 15),
            ("harvard", "Harvard Bridge", 2100, 1842, 5)]):
        bottom = 327 + 258*i
        lines.append(f'<text x="24" y="{bottom-192}" font-size="25" font-weight="bold">{title}</text>')

        def xy(t, z):
            return f"{66+536*t/end:.2f},{bottom-(z-low)*5.6:.2f}"

        for height in range(low, low+31, 10):
            y = bottom - (height-low)*5.6
            lines += [f'<path d="M66 {y}h536" stroke="#45606a"/>',
                      f'<text x="53" y="{y+7}" text-anchor="end">{height}</text>']
        for station in [0, end//2, end]:
            lines.append(f'<text x="{66+536*station/end:.0f}" y="{bottom+26}" '
                         f'text-anchor="middle">{station:,}</text>')
        former = " ".join(xy(t, former_height(name, t)) for t in [*range(0, stop, 10), stop])
        revised = " ".join(xy(j*50, z) for j, z in enumerate(curves[name][2:]))
        lines += [f'<polyline points="{former}" stroke="#ffbf73" stroke-width="4" '
                  'stroke-dasharray="10 6" fill="none"/>',
                  f'<polyline points="{revised}" stroke="#43e7c3" stroke-width="5" fill="none"/>']
        for row in csv.DictReader(io.StringIO(content)):
            if row["bridge"] == name and row["purpose"] == "check" and int(row["station_ft"]) > 0:
                x, y = xy(int(row["station_ft"]), float(row["median_navd88_ft"])).split(",")
                lines.append(f'<circle cx="{x}" cy="{y}" r="4" stroke="#102c38"/>')
    lines += ['<text x="320" y="651" text-anchor="middle">Distance along each road toward Boston · feet</text>',
              '</g></svg>']
    return "\n".join(lines)+"\n"


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--fetch", action="store_true")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    if args.fetch:
        sys.path.insert(0, str(ROOT/"building-models"))
        import gather
        content = collect(gather.lidar)
    else:
        content = SAMPLES.read_text()
    data = profiles(content)
    chart = figure(content, data)
    if args.write:
        SAMPLES.write_text(content)
        CURVES.write_text(data)
        CHART.write_text(chart)
    elif SAMPLES.read_text() != content or CURVES.read_text() != data or CHART.read_text() != chart:
        raise ValueError("Review changed point summaries before regenerating the road profiles")


if __name__ == "__main__":
    main()
