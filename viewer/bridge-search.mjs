// Named bridges and one Boston boathouse have no parcel or address, so both search boxes list them
// here. Each opens its Mass Ave stop, or else `point`, in local feet east and
// north. The atlas marks `point`.
export const bridges = [
  {
    id: "harvardbridge",
    title: "Harvard Bridge (Mass Ave Bridge)",
    hint: "Charles River · Smoot marks",
    stop: "bridge",
    point: [5330, -7685],
    // The shortest typed text that opens each name. A plain "mass ave" stays a
    // search for the street.
    names: [["harvardbridge", 3], ["massavebridge", 8], ["mitbridge", 4], ["smoots", 4]],
  },
  {
    // The boathouse stands past the City's parcels, on the Boston bank.
    id: "newellboathouse",
    title: "Newell Boathouse",
    hint: "Charles River · Boston side",
    point: [-3830, -3102],
    names: [["newellboathouse", 4], ["harvardboathouse", 9]],
  },
];

// `query` is already normalized by norm() in addresses.mjs.
export const matchBridges = (query) =>
  bridges.filter((b) => b.names.some(([name, least]) => query.length >= least && name.startsWith(query)));

// "Harvard" alone may also mean the square or a street of that name.
export const namesBridge = (query) => !"harvard".startsWith(query) && matchBridges(query).length > 0;
// Where Walk opens for a bridge.
export const bridgeLink = (b) => (b.stop ? "massave=" + b.stop : "point=" + b.point.join());
export const bridgeAt = (point) =>
  bridges.find((b) => point && b.point[0] === point[0] && b.point[1] === point[1]);
