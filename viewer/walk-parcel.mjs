// Even-odd test, so a ring inside a polygon counts as a hole. Lots use tenths of a foot.
export function covers(p, x, y) {
  let inside = false;
  const [west, south, east, north] = p.box;
  if (x >= west * 10 && x <= east * 10 && y >= south * 10 && y <= north * 10)
    for (const r of p[8].flat())
      for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2)
        if (r[i + 1] > y !== r[j + 1] > y && x < ((r[j] - r[i]) * (y - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i])
          inside = !inside;
  return inside;
}
