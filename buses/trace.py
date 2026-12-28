"""Follow each bus along its route: GPS reports in, distance along the line out.

The rules and thresholds are the ones Transit Almanac documents (T1 to T8 in README.md).
This is an independent Python version of them. All distances are metres.
"""
import math

import numpy as np

DEGREE_M = 111320.0
OFF_ROUTE_M = 120.0        # a report farther than this from the line is skipped
TOP_SPEED = 35.8           # [T6] 80 mph
MAX_GAP_S = 180            # [T3] no speed across a longer silence
MAX_EVENT_GAP_S = 300      # no stop time across a longer silence
STANDSTILL_M, STANDSTILL_S = 30.48, 600   # [T2] ten minutes without moving is a hold
STOP_ZONE_M = 25.0


def frame(lat, lon):
    """A flat local projection centred on one shape."""
    lat0, lon0 = float(np.mean(lat)), float(np.mean(lon))
    return lat0, lon0, math.cos(math.radians(lat0))


def to_xy(lat, lon, f):
    return np.column_stack(((np.asarray(lon) - f[1]) * f[2] * DEGREE_M,
                            (np.asarray(lat) - f[0]) * DEGREE_M))


def remove_spikes(points):
    """Drop detours drawn from the road out to a stop and back. Buses do not drive them."""
    def turn(u, v):
        return abs(math.degrees(math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])))

    def sub(a, b):
        return b[0] - a[0], b[1] - a[1]

    kept, removed = [tuple(p) for p in points], True
    while removed:
        removed, i = False, 2
        while i + 2 < len(kept):
            before, a, tip, b, after = kept[i - 2:i + 3]
            into, out, road_in, road_out = sub(a, tip), sub(tip, b), sub(before, a), sub(b, after)
            if (0 < math.hypot(*into) <= 30 and 0 < math.hypot(*out) <= 30 and math.hypot(*road_in) > 0
                    and math.hypot(*road_out) > 0 and turn(into, out) >= 75 and turn(road_in, road_out) <= 45):
                kept.pop(i)
                removed = True
            else:
                i += 1
    return np.array(kept)


class Line:
    """A route line with cumulative distance at every vertex."""

    def __init__(self, lat, lon):
        self.frame = frame(lat, lon)
        xy = remove_spikes(to_xy(lat, lon, self.frame))
        step = np.hypot(*np.diff(xy, axis=0).T)
        xy = xy[np.concatenate(([True], step > 0.01))]
        self.a, self.d = xy[:-1], np.diff(xy, axis=0)
        self.len2 = (self.d ** 2).sum(axis=1)
        self.seg = np.sqrt(self.len2)
        self.cum = np.concatenate(([0.0], np.cumsum(self.seg)))
        self.xy, self.length = xy, float(self.cum[-1])

    def project(self, p, lo=0, hi=None):
        """Distance along and distance from the line, for each segment in a range."""
        a, d = self.a[lo:hi], self.d[lo:hi]
        rx, ry = p[0] - a[:, 0], p[1] - a[:, 1]
        t = np.clip((rx * d[:, 0] + ry * d[:, 1]) / self.len2[lo:hi], 0, 1)
        return self.cum[:-1][lo:hi] + self.seg[lo:hi] * t, np.hypot(rx - t * d[:, 0], ry - t * d[:, 1])

    def at(self, s):
        return np.array([np.interp(s, self.cum, self.xy[:, 0]), np.interp(s, self.cum, self.xy[:, 1])])

    def window(self, p, s_lo, s_hi):
        """Fits limited to part of the line."""
        s_lo, s_hi = max(s_lo, 0.0), min(s_hi, self.length)
        last = len(self.a)
        lo = min(max(int(np.searchsorted(self.cum, s_lo, "right")) - 1, 0), last - 1)
        hi = min(max(int(np.searchsorted(self.cum, s_hi, "left")), lo + 1), last)
        s, off = self.project(p, lo, hi)
        # Only the end segments can reach outside the window.
        for i in {0, len(s) - 1}:
            c = min(max(s[i], s_lo), s_hi)
            if abs(c - s[i]) >= 0.01:
                s[i], off[i] = c, math.hypot(*(p - self.at(c)))
        return s, off

    def candidates(self, p, reach=OFF_ROUTE_M):
        """Each separate pass of the line within reach of a point, or the nearest point."""
        s, off = self.project(p)
        near = np.flatnonzero(off <= reach)
        if not len(near):
            i = int(np.argmin(off))
            return [(float(s[i]), float(off[i]))]
        found, best, previous = [], None, None
        for i in near:
            here = (float(s[i]), float(off[i]))
            if best is None:
                best = here
            elif i != previous + 1 or here[0] - best[0] > 2 * reach:
                found.append(best)
                best = here
            elif here[1] < best[1]:
                best = here
            previous = i
        return found + [best]

    def place_stops(self, stops):
        """Put stops along the line in order, as close to it as possible."""
        options = [self.candidates(p) for p in stops]
        cost = [[off + 0.002 * s for s, off in options[0]]]
        back = [[0] * len(options[0])]
        for i in range(1, len(options)):
            row, origin = [], []
            for s, off in options[i]:
                totals = [cost[-1][j] + (0 if prev[0] <= s + 5 else 1e6) for j, prev in enumerate(options[i - 1])]
                j = int(np.argmin(totals))
                row.append(totals[j] + off + 0.002 * s)
                origin.append(j)
            cost.append(row)
            back.append(origin)
        j, out = int(np.argmin(cost[-1])), []
        for i in range(len(options) - 1, -1, -1):
            out.append(options[i][j][0])
            j = back[i][j]
        return np.maximum.accumulate(np.array(out[::-1]))


def fit(line, p, s_lo, s_hi, terminal):
    """Where a report sits, preferring the earliest pass that fits nearly as well as the best."""
    s, off = line.window(p, s_lo, s_hi)
    best = off.min()
    if best > OFF_ROUTE_M:
        return None
    good = off <= best + 25
    i = int(np.argmax(good))
    cs, co = s[i], off[i]
    i += 1
    while i < len(s) and good[i]:
        if off[i] + 0.01 * (s[i] - cs) < co:
            cs, co = s[i], off[i]
        i += 1
    if terminal is not None and terminal - 300 <= cs < terminal:
        ahead_s, ahead_off = line.window(p, cs, min(cs + 150, s_hi, terminal))
        k = int(np.argmin(ahead_off))
        if ahead_off[k] + 0.01 * (ahead_s[k] - cs) < co:
            cs, co = ahead_s[k], ahead_off[k]
    return (float(cs), float(co)) if co <= OFF_ROUTE_M else None


def excursion(line, last_s, last_p, t, s, after_t, after_p, edges, last_t):
    """A single stray report that jumps over the edge of a terminal and straight back."""
    if s - last_s > 60 or after_t - last_t > MAX_GAP_S:
        return False
    edge = next((e for e in edges if last_s < e <= s), None)
    if edge is None or math.hypot(*(after_p - last_p)) > 15:
        return False
    bs, bo = line.window(after_p, last_s - 15, edge)
    k = int(np.argmin(bo))
    if bs[k] >= edge:
        return False
    _, ahead = line.window(after_p, edge, s + TOP_SPEED * (after_t - t) + 200)
    return ahead.min() > bo[k] + 5


def follow(line, t, xy, start, span, edges):
    """Walk the reports forward from one starting position. Progress never decreases."""
    points, off_route = [(t[0], start, 0)], 0
    last_t, last_s, last_i = t[0], start, 0
    middle = (span[0] + span[1]) / 2
    for i in range(1, len(t)):
        reach = TOP_SPEED * (t[i] - last_t) + 200
        found = fit(line, xy[i], last_s - 60, last_s + reach, span[1] if last_s >= middle else None)
        if found is None:
            off_route += 1
            continue
        if last_i == i - 1 and i + 1 < len(t) and excursion(
                line, last_s, xy[last_i], t[i], found[0], t[i + 1], xy[i + 1], edges, last_t):
            continue
        last_t, last_s, last_i = t[i], max(found[0], last_s), i
        points.append((last_t, last_s, i))
    return points, off_route


def match(line, t, xy, span, edges, expected):
    """Follow a run from its first report on the line. On a loop, try every pass."""
    for i in range(len(t)):
        starts = [c for c in line.candidates(xy[i]) if c[1] <= OFF_ROUTE_M]
        if not starts:
            continue
        best = None
        for s, _ in starts:
            points, off = follow(line, t[i:], xy[i:], s, span, edges)
            progress, lag = points[-1][1] - points[0][1], abs(s - expected(t[i]))
            if best is None or off < best[1] or (off == best[1] and (
                    progress - best[2] > 50 or (abs(progress - best[2]) <= 50 and lag < best[3]))):
                best = (points, off, progress, lag)
        points = np.array(best[0], dtype=float)
        points[:, 2] += i
        return points
    return None


def service(points, xy, start, end):
    """Keep the pairs of reports that support a speed, clipped to passenger service."""
    t, s, index = points.T
    dt, ds = np.diff(t), np.diff(s)
    crow = np.hypot(*np.diff(xy[index.astype(int)], axis=0).T)
    # [T5] progress needs GPS movement behind it. [T6] and a plausible speed.
    sound = (dt > 0) & (ds <= 2 * crow + 457.2) & (ds <= TOP_SPEED * np.maximum(dt, 1e-9))
    # Stop times may not cross a break in the evidence.
    section = np.concatenate(([0], np.cumsum(~(sound & (dt <= MAX_EVENT_GAP_S)))))
    a, b = np.maximum(s[:-1], start), np.minimum(s[1:], end)
    rate = np.divide(dt, ds, out=np.zeros_like(dt), where=ds > 0)
    t0, t1 = t[:-1] + (a - s[:-1]) * rate, t[1:] - (s[1:] - b) * rate
    inside = (s[1:] > start) & (s[:-1] < end)
    covered = float((b - a)[inside & sound & (dt <= MAX_EVENT_GAP_S)].sum()) / (end - start)
    keep = np.flatnonzero(inside & sound & (dt <= MAX_GAP_S))
    rows = np.column_stack((t0, t1, a, b))[keep]
    # [T2] remove holds: runs of near-stationary pairs lasting ten minutes.
    good, i = np.ones(len(rows), bool), 0
    while i < len(rows):
        j = i
        while j < len(rows) and rows[j, 3] - rows[j, 2] <= STANDSTILL_M and (j == i or rows[j, 0] == rows[j - 1, 1]):
            j += 1
        if j > i and rows[j - 1, 1] - rows[i, 0] >= STANDSTILL_S:
            good[i:j] = False
        i = max(j, i + 1)
    return rows[good], section, min(covered, 1.0)


def crossing(points, section, target, leaving_terminal=False):
    """When the bus passed a point on the line, or None if the evidence has a break there."""
    t, s = points[:, 0], points[:, 1]
    i = int(np.searchsorted(s, target, "right" if leaving_terminal else "left"))
    if i == 0 or i == len(s) or section[i] != section[i - 1]:
        return None
    return t[i - 1] + (t[i] - t[i - 1]) * (target - s[i - 1]) / (s[i] - s[i - 1])
