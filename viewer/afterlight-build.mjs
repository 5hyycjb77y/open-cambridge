// Build both studies together so Pages can serve them without node_modules.
// Keep the bundle beside the light fields resolved against import.meta.url.
import { build } from "esbuild";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const viewer = fileURLToPath(new URL(".", import.meta.url));
const light = join(viewer, "../tour/light");
const read = file => readFileSync(file, "utf8").trim();
const credits = [
  read(join(viewer, "../LICENSE")),
  read(join(viewer, "THREE-LICENSE")),
  read(join(light, "README.md")).split("## Surface credits")[1],
  read(join(light, "../harvard/README.md")).split("## Included textures")[1]
];

// The optional portrait update also supplies heads for the kiosk crowd.
const portraits = join(viewer, "../walk/PORTRAITS.md");
if (existsSync(portraits)) credits.push(read(portraits).split("\n\n")[1]);

await build({
  stdin: {
    contents: 'if (document.documentElement.dataset.study === "kiosk") await import("../kiosk.mjs"); else await import("../afterlight.mjs");',
    resolveDir: light
  },
  nodePaths: [join(viewer, "node_modules")],
  bundle: true, minify: true, format: "esm", target: "es2022",
  outfile: join(light, "studies.js"),
  banner: { js: "/*!\n" + credits.join("\n\n") + "\n*/" }
});
