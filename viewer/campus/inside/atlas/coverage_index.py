"""Derive coverage from the same stop table and graph as the walk."""

import csv
import json
from pathlib import Path
from dataclasses import dataclass

NO_DRAWING = "no circulation drawing"
BULLETIN = "https://web.mit.edu/facilities/construction/updates.shtml"
NOTICE = "MIT reports closures at entrances from adjacent buildings as of 2026-12-27"

# Order follows the six panels on page 2 of MIT's accessibility diagram.
SHEETS = [
    ("lower", "Basement and tunnels", "Tunnels"),
    ("main", "First floor", "Floor 1"),
    ("north2", "North Group, floor 2", "North 2"),
    ("upper2", "Main 2 / North 3", "Main 2"),
    ("upper3", "Main 3 / North 4", "Main 3"),
    ("upper4", "Main 4 / North 5", "Main 4"),
]
NUMBER = {key: i + 2 for i, (key, _, _) in enumerate(SHEETS)}


@dataclass
class Coverage:
    stops: dict
    connected: set
    standalone: set
    gaps: set
    separate: dict
    reachable: set

    def status(self, code):
        if code in self.connected:
            return "connected"
        return "separate" if code in self.standalone else NO_DRAWING

    def write(self, path, codes):
        studies = json.loads((Path(__file__).resolve().parents[1] / "studies.json").read_text())

        places = json.loads((Path(__file__).resolve().parents[1] / "places.json").read_text())
        rooms = {room["code"]: key for key, room in places.items()}

        def sheets(b, linked):
            return " | ".join(
                f"{NUMBER[k]:02} {name}"
                for k, name, _ in SHEETS
                if k in self.stops.get(b, {}) and (self.stops[b][k] in self.reachable) == linked
            )

        with path.open("w", newline="", encoding="utf-8") as h:
            writer = csv.writer(h, lineterminator="\n")
            writer.writerow(
                [
                    "building_code",
                    "display_name",
                    "circulation_status_in_model",
                    "sheets_linked_to_lobby_7",
                    "separate_sheets",
                    "supplementary_study",
                    "separate_3d_stop",
                    "latitude",
                    "longitude",
                    "marker_source",
                    "reference",
                    "construction_note",
                    "construction_source",
                ]
            )
            for row in codes:
                code = row["id"]
                estimated = row.get("estimated")
                source = "MIT color map estimate" if estimated else "MIT campus marker"
                ref = (
                    "https://web.mit.edu/facilities/maps/campus_map.pdf"
                    if estimated
                    else "https://whereis.mit.edu/?go=" + code
                )
                writer.writerow(
                    [
                        code,
                        row["name"],
                        self.status(code),
                        sheets(code, True),
                        sheets(code, False),
                        studies.get(code, ""),
                        rooms.get(code, ""),
                        row["lat"],
                        row["lon"],
                        source,
                        ref,
                        NOTICE if code == "39" else "",
                        BULLETIN if code == "39" else "",
                    ]
                )


def summarize(plan, rows):
    ids = {row["id"] for row in rows}
    stops = plan["stops"]
    if len(ids) != len(rows) or not ids.issuperset(stops):
        raise ValueError("The campus directory must have unique codes and include all stops.")
    if set(plan["levels"]) != set(NUMBER):
        raise ValueError("Update the sheet index to match the graph levels.")
    nodes = plan["nodes"]
    for b, group in stops.items():
        for level, node in group.items():
            if nodes[node][2:] != [level, b]:
                raise ValueError(f"Wrong label for {node} on {level} in {b}")
    adjacency = {node: set() for node in nodes}
    for a, b, _ in plan["edges"]:
        adjacency[a].add(b)
        adjacency[b].add(a)
    reach = set()
    stack = ["m7"]
    while stack:
        node = stack.pop()
        if node not in reach:
            reach.add(node)
            stack.extend(adjacency[node])
    connected = {b for b, t in stops.items() if set(t.values()) & reach}
    separate = {
        b: [level for level, k in st.items() if k not in reach]
        for b, st in stops.items()
        if not set(st.values()) <= reach
    }
    return Coverage(stops, connected, set(stops) - connected, ids - set(stops), separate, reach)
