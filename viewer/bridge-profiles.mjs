// Median USGS deck elevations sampled at 50 ft intervals on the two drawn axes.
// Approaches can include ground returns. Heights are NAVD88, US survey feet.
// See docs/audit/bridge_profiles.py for the filters and the held-out stations.
import data from "../walk/bridge-profiles.json" with { type: "json" };

export function roadHeight(bridge, station) {
  const samples = data[bridge];
  const index = Math.max(0, Math.min(samples.length - 1, (station - data.start) / data.step));
  const i = Math.min(samples.length - 2, Math.floor(index));
  return samples[i] + (samples[i+1] - samples[i]) * (index - i);
}
