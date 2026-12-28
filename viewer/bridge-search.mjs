// Named bridges and one Boston boathouse have no parcel or address, so both search boxes list them
// here. Each opens its Mass Ave stop, or else `point`, in local feet east and
// north. The atlas marks `point`.
export const bridges = [
  {
    id: "harvardbridge",
    title: "Harvard Bridge (Mass Ave Bridge)",
    hint: "Charles River · Smoot marks",
    description: "Massachusetts Avenue over the Charles River. Open Street view to cross it.",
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
    description: "Newell Boathouse stands on the Boston bank of the Charles River. Open Street view to see it from Cambridge.",
    point: [-3830, -3102],
    names: [["newellboathouse", 4], ["harvardboathouse", 9]],
  },
  {
    id: "eliotbridge",
    title: "Eliot Bridge",
    hint: "Charles River",
    point: [-5460, -2168],
    names: [["eliotbridge", 6], ["charleseliotbridge", 8]],
  },
  {
    id: "weeksbridge",
    title: "Weeks Footbridge",
    hint: "Charles River",
    point: [-1498, -3287],
    names: [["weeksfootbridge", 5], ["weeksbridge", 5], ["weeksmemorialbridge", 5], ["johnwweeksbridge", 6]],
  },
  {
    id: "westernbridge",
    title: "Western Avenue Bridge",
    hint: "Charles River",
    // Pick the side of the road that makes Walk approach the deck from Cambridge.
    point: [-1100, -4988],
    names: [["westernavenuebridge", 14], ["westernavebridge", 11], ["westernbridge", 8]],
  },
  {
    id: "riverstreetbridge",
    title: "River Street Bridge",
    hint: "Charles River",
    point: [-1061, -6025],
    names: [["riverstreetbridge", 12], ["riverstbridge", 8]],
  },
  {
    id: "andersonbridge",
    title: "Anderson Memorial Bridge",
    hint: "Charles River",
    point: [-2899, -3133],
    names: [["andersonmemorialbridge", 5], ["andersonbridge", 5], ["larzandersonbridge", 5], ["nicholasandersonbridge", 9], ["greatbridge", 6]],
  },
  {
    id: "longfellowbridge",
    title: "Longfellow Bridge",
    hint: "Charles River · Red Line",
    point: [8872, -5894],
    names: [["longfellowbridge", 11], ["saltandpepperbridge", 5], ["saltandpeppershakerbridge", 5]],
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
