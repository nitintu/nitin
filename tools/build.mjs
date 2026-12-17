import { build } from "esbuild";
import { cp, mkdir } from "node:fs/promises";

await build({
  entryPoints: ["scene.js"],
  bundle: true,
  minify: true,
  loader: { ".png": "dataurl" },
  outfile: "scene.min.js",
});
await mkdir("dist/art", { recursive: true });
for (const path of [
  "index.html",
  "app.js",
  "style.css",
  "scene.min.js",
  "NitinResume.pdf",
  "alien.svg",
  "dusk.png",
  "fonts",
  "art/cover0.png",
  "art/cover1.png",
  "art/cover2.png",
]) {
  await cp(path, "dist/" + path, { recursive: true });
}
await cp("node_modules/three/LICENSE", "dist/three-LICENSE.txt");
