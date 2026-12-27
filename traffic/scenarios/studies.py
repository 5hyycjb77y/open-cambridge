"""Reduce dated PDI turning counts to supported, fixed clock hours."""

import json
from collections import Counter
from datetime import date


HOURS = (8, 13, 17, 20)
PERIODS = [f"{day}-{hour:02}" for day in ("weekday", "sat", "sun") for hour in HOURS]
LEGS = "NESW"


def study(path, name):
    data = json.loads(path.read_text())
    if (data["timezone"] != "America/New_York" or data["intervalMinutes"] != 15
            or date.fromisoformat(data["date"]).weekday() not in (1, 2, 3)
            or data["movements"][:4] != ["right", "through", "left", "u"]):
        raise ValueError(f"Unexpected study format or day: {path}")
    rows = {row["start"]: row["legs"] for row in data["intervals"]}
    if len(rows) != len(data["intervals"]):
        raise ValueError(f"Duplicate study interval: {path}")
    legs = data["approaches"]
    profiles = {}
    for key, hour in zip(PERIODS, HOURS):
        stamps = [f"{hour:02}:{m:02}" for m in range(0, 60, 15)]
        if not all(s in rows for s in stamps):
            continue
        approaches, exits = Counter(), Counter()
        for stamp in stamps:
            for leg in legs:
                turns = rows[stamp][leg]["cars"][:4]
                if len(turns) != 4 or any(type(n) is not int or n < 0 for n in turns):
                    raise ValueError(f"Invalid count at {path}, {stamp} {leg}")
                approaches[leg] += sum(turns)
                for offset, count in zip((-1, 2, 1, 0), turns):
                    to = LEGS[(LEGS.index(leg) + offset) % 4]
                    if to in legs:
                        exits[to] += count
                    elif count:
                        raise ValueError(f"Turn to absent leg: {path}, {stamp} {leg} → {to}")
        profiles[key] = dict(entries=sum(approaches.values()), approaches=dict(approaches),
                             exits=dict(exits), n=1, dates=[data["date"]])
    pages = ", ".join(str(period["pdfPages"]["cars"]) for period in data["periods"])
    source = dict(name=f"{name} · {data['date']} · Cars",
                  url=f"{data['source']['url']}#page={pages.split(',')[0]}",
                  note=f"{data['source']['attribution']} Cars tables starting on PDF pp. {pages}. "
                       "Single weekday, not current traffic or the sensor Light class.")
    return dict(source=source, profiles=profiles, legs=legs)
