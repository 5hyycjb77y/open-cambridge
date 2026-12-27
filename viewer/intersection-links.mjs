const junctions = new Map([
  ["binney-fulkerson", "j64650_-41555"],
  ["broadway-third", "j75075_-55412"],
  ["cambridge-first", "j94904_-26273"],
  ["cambridge-springfield", "j31094_-15454"],
  ["central", "j21876_-45070"],
  ["concord-blanchard", "j-122279_46665"],
  ["fawcett-concord", "j-91991_40369"],
  ["first-binney", "j91566_-46310"],
  ["first-thorndike", "j94076_-31303"],
  ["galileo-broadway", "j61298_-47739"],
  ["garden-huron", "j-46841_21266"],
  ["garden-mass", "j-19248_-10431"],
  ["hampshire-portland", "j54859_-42287"],
  ["homer-mount-auburn", "j-97238_-11363"],
  ["mass-alewife", "j-65180_83418"],
  ["mass-somerville", "j-20943_39979"],
  ["mass-vassar", "j46585_-64708"],
  ["mount-auburn-sparks", "j-50143_-12136"],
  ["third-cambridge", "j87024_-24913"],
]);
const replays = new Map(Array.from(junctions, ([slug, id]) => [id, slug]));

export function scenarioHref(slug) {
  const id = junctions.get(slug);
  return id ? `streets.html#site=${id}` : null;
}

export function historicalHref(id) {
  const slug = replays.get(id);
  return slug ? `central-traffic.html#site=${slug}` : null;
}
