import { build } from "esbuild";
import { cp, mkdir, rm } from "node:fs/promises";

// The drawing code runs in a worker. Its bundle is embedded as text so that
// opening index.html straight from disk still works.
const worker = await build({
  entryPoints: ["scene.worker.js"],
  bundle: true,
  minify: true,
  loader: { ".png": "dataurl" },
  write: false,
});
await build({
  entryPoints: ["scene.js"],
  bundle: true,
  minify: true,
  outfile: "scene.min.js",
  plugins: [
    {
      name: "worker-source",
      setup(plugin) {
        plugin.onResolve({ filter: /^worker-source$/ }, ({ path }) => ({
          path,
          namespace: "worker",
        }));
        plugin.onLoad({ filter: /.*/, namespace: "worker" }, () => ({
          contents: worker.outputFiles[0].text,
          loader: "text",
        }));
      },
    },
  ],
});
await mkdir("dist/art", { recursive: true });
for (const path of [
  "index.html",
  "app.js",
  "motion.js",
  "explore.js",
  "dawn.js",
  "play.js",
  "style.css",
  "scene.min.js",
  ".nojekyll",
  "alien.svg",
  "dusk.png",
  "fonts",
  "art/cover0.png",
  "art/cover1.png",
  "art/cover2.png",
  "art/logos",
  "art/logos",
]) {
  await cp(path, "dist/" + path, { recursive: true });
}
await rm("dist/three-LICENSE.txt", { force: true });
await cp("public/NitinResume.pdf", "dist/NitinResume.pdf");
