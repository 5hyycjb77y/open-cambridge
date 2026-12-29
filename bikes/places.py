"""Match every counted movement to the links that riders making it would use.

A sensor names the side a rider came from and the side they left by. A City count names the
street, the direction of travel and the turn, but not the street they turned into, so every
exit that fits the turn is allowed.
"""
import gzip, json, math, pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import network  # noqa: E402

COMPASS = dict(N=0, NE=45, E=90, SE=135, S=180, SW=225, W=270, NW=315)
WORDS = dict(Northbound=0, Northeastbound=45, Eastbound=90, Southeastbound=135, Southbound=180, Southwestbound=225, Westbound=270, Northwestbound=315)
# Bearing of each side where traffic/build.py has none, or watches only part of it.
SIDES = {
    "Broadway and Third Street": {"S": 218},
    "Cambridge Street and Antrim Street": {"N": 338, "E": 105, "S": 209, "W": 279},
    "Cambridge Street and Springfield Street": {"N": 14, "E": 100, "S": 160, "W": 285},
    "First Street and Thorndike Street": {"E": 104},
    "Garden Street and Huron Avenue": {"E": 113},
    "Hampshire Street and Portland Street": {"NW": 318, "SE": 137},
    "Homer Avenue and Mount Auburn Street": {"N": 0, "E": 80, "W": 260},
    "Massachusetts Avenue and Somerville Avenue": {"E": 100, "W": 250},
    "Mount Auburn Street and Sparks Street": {"S": 185, "W": 280},
    "Prospect Street and Massachusetts Avenue": {"S": 225},
    "Fawcett Street and Concord Avenue": {}, "Binney Street and Fulkerson Street": {"S": 180},
}
# How far from the center the junction reaches, in feet, where 70 is not right.
REACH = {"Binney Street and Fulkerson Street": 110, "Cambridge Street and Springfield Street": 120, "Bow St & Massachusetts Ave": 175,
         "Cambridge St & O’Brien Hwy": 300, "Concord Ave & Fresh Pond Pkwy": 285, "Concord Ave & Garden St": 110, "Massachusetts Ave & Memorial Dr": 140,
         "Massachusetts Ave & Sidney St": 215}
ALSO = {"Cambridge St & O’Brien Hwy": [(9564, -2435)]}  # First St meets the highway one block west
# City names for streets, where they differ from the street file.
CALLED = {"Paul Dudley White Path": ["Dr. Paul Dudley White Path"], "Alewife Linear Park": ["Linear Path/Russell Field Path"],
          "John F Kennedy St": ["JFK St", "Anderson Bridge"], "Anderson Bridge": ["Anderson Bridge", "JFK St"], "Memorial Drive": ["Memorial Dr"],
          "Massachusetts Ave": ["Massachusetts Ave", "Harvard Bridge"], "Western Ave": ["Western Ave", "Western Avenue Bridge"],
          "Fresh Pond Bike Path": ["Watertown Branch", "Fresh Pond Reservation"], "Concord Ave Bike Path": ["Concord Ave"], "Quincy St": ["Quincy St"],
          "First St": ["First St", "North First St"], "Bay State Road": ["Bay State Rd"], "Fresh Pond Parkway": ["Fresh Pond Pkwy"],
          # At Main St and Vassar St the City's table also says "Mass Ave" for Main St, and names a short path beside Galilei Way.
          "Galileo Galilei Way": ["Galilei Way"], "Grand Junction Path": ["Galilei Way"], "Mass Ave": ["Main St"]}
# A turn's middle angle, and how far from it still counts. Right is positive.
TURN = {"straight": (0, 40), "bear right": (45, 35), "right": (90, 50), "sharp right": (140, 40), "bear left": (-45, 35), "left": (-90, 50), "sharp left": (-140, 40)}
SPELL = {"Thru": "straight", "Right": "right", "Left": "left", "Bear Right": "bear right", "Bear Left": "bear left", "Hard Right": "sharp right", "Hard Left": "sharp left"}


def load():
    return json.loads(gzip.decompress((HERE / "inputs/counts.json.gz").read_bytes()))


def heading(pts, reach=100):
    return network.cars.bearing(pts, reach)


def signed(a):
    return (a + 180) % 360 - 180


class Junction:
    """The corners that make up one counted place, and the links that lead in and out."""

    def __init__(self, net, place):
        center = network.cars.project(place["lng"], place["lat"])
        near = min(range(len(net.nodes)), key=lambda n: math.dist(net.nodes[n], center))
        self.center, self.name = net.nodes[near], place["name"]
        reach = REACH.get(place["name"], 70)
        self.inside = {n for n, p in enumerate(net.nodes) if math.dist(p, self.center) <= reach or any(math.dist(p, q) < 20 for q in ALSO.get(self.name, ()))}
        self.into = [k for k, l in enumerate(net.links) if l["end"] in self.inside and l["start"] not in self.inside]
        self.out = [k for k, l in enumerate(net.links) if l["start"] in self.inside and l["end"] not in self.inside]
        self.net = net

    def side(self, k, entering):
        pts = self.net.links[k]["pts"]
        return heading(pts[::-1] if entering else pts)

    def sensor(self, codes):
        """side letter -> (links in, links out)"""
        want = {s: v[0] for s, v in network.cars.LEG.get(self.name, {}).items()} | SIDES.get(self.name, {})
        want = {s: want.get(s, COMPASS[s]) for s in codes}
        legs = {s: ([], []) for s in codes}
        for ways, entering in ((self.into, 1), (self.out, 0)):
            for k in ways:
                gap, s = min((network.cars.turn(self.side(k, entering), b), s) for s, b in want.items())
                if gap < 50:
                    legs[s][1 - entering].append(k)
        return legs

    def city(self, street, going, turn):
        """Pairs of links for one row of the City's table."""
        names = CALLED.get(street, [street])
        ways = [(network.cars.turn(heading(self.net.links[k]["pts"][::-1]) + 180, WORDS[going]), k) for k in self.into if self.net.links[k]["street"] in names]
        ways = [w for w in ways if w[0] < 100]
        if not ways:
            return []
        middle, reach = TURN[SPELL[turn]]
        # A road and a path beside it can share a name. Riders may use either.
        return [q for gap, first in ways if gap < min(ways)[0] + 25 for q in self.exits(first, names, turn, middle, reach)]

    def exits(self, first, names, turn, middle, reach):
        came = heading(self.net.links[first]["pts"][::-1]) + 180
        exits = [(abs(signed(signed(self.side(k, 0) - came) - middle)), k) for k in self.out if self.net.links[k]["end"] != self.net.links[first]["start"]]
        if not exits:
            return []
        fit = [k for gap, k in exits if gap <= reach]
        if turn == "Thru":  # straight on means the same street where there is one
            same = [k for gap, k in exits if gap < 60 and self.net.links[k]["street"] in names]
            fit = same or fit
        return [(first, k) for k in fit or [min(exits)[1]]]


def movements(net, counts=None):
    """One row per counted movement: place, movement number and the (link in, link out) pairs that count toward it."""
    rows = []
    for p, place in enumerate((counts or load())["places"]):
        j = Junction(net, place)
        if place["sensor"]:
            legs = j.sensor({s for m in place["movements"] for s in m["code"].split(">")})
        for i, m in enumerate(place["movements"]):
            if place["sensor"]:
                a, b = m["code"].split(">")
                pairs = [(x, y) for x in legs[a][0] for y in legs[b][1]]
            else:
                pairs = [q for cell in m["city"] for q in j.city(*cell)]
            rows.append((p, i, sorted(set(pairs))))
    return rows


def unseen(net, counts, rows):
    """Turns that people or a sensor watched for and never saw: place and its (link in, link out) pairs."""
    out = []
    for p, place in enumerate(counts["places"]):
        j = Junction(net, place)
        seen = {q for at, _, pairs in rows if at == p for q in pairs}
        into, leave = set(j.into), set(j.out)
        if place["sensor"]:  # a sensor sees only the sides it reports
            into, leave = {x for x, _ in seen}, {y for _, y in seen}
        pairs = [(x, y) for x in sorted(into) for y in sorted(leave) if (x, y) not in seen and net.links[x]["start"] != net.links[y]["end"]]
        if pairs:
            out.append((p, pairs))
    return out
