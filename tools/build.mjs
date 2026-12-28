import { build } from "esbuild";
import first from "../styles.mjs";
import more from "../styles.more.mjs";
import craft from "../styles.craft.mjs";
import { cards, shapes, cardRules } from "../cards.mjs";
import { isBright, otherMode } from "./modes.mjs";
import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";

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
// The 3D world is a separate download. Project art is embedded because browsers
// block WebGL from using image files when the page is opened from disk.
const pictures = [
  "art/cover0.png",
  "art/cover1.png",
  "art/cover2.png",
  ...(await readdir("art/logos")).map((name) => `art/logos/${name}`),
];
const embedded = {};
for (const path of pictures)
  embedded[path] =
    "data:image/png;base64," + (await readFile(path)).toString("base64");
await build({
  entryPoints: ["world.js"],
  bundle: true,
  minify: true,
  outfile: "world.min.js",
  plugins: [
    {
      name: "project-art",
      setup(plugin) {
        plugin.onResolve({ filter: /^project-art$/ }, ({ path }) => ({
          path,
          namespace: "art",
        }));
        plugin.onLoad({ filter: /.*/, namespace: "art" }, () => ({
          contents: JSON.stringify(embedded),
          loader: "json",
        }));
      },
    },
  ],
});
// Check the project list, so a slip is reported here instead of breaking the page.
const listed = (await readFile("app.js", "utf8")).match(
  /const projects = (\[[\s\S]*?\r?\n\]);/,
)[1];
const projects = Function(`return ${listed}`)();
const { ICONS } = Function(
  `${await readFile("icons.js", "utf8")};return { ICONS }`,
)();
const colored = (await readFile("play.js", "utf8")).match(
  /const hues = \{([\s\S]*?)\}/,
)[1];
const links = new Set();
for (const project of projects) {
  const stop = (problem) => {
    throw Error(`app.js, project "${project.name}": ${problem}`);
  };
  for (const field of "name category summary stack type detail image".split(
    " ",
  ))
    if (typeof project[field] !== "string" || !project[field].trim())
      stop(`"${field}" is missing`);
  if (!Array.isArray(project.features) || !project.features.length)
    stop(`"features" needs at least one line`);
  if (!pictures.includes(project.image))
    stop(`there is no picture at ${project.image}`);
  if (
    !colored.includes(`${project.category}:`) &&
    !colored.includes(`"${project.category}":`)
  )
    stop(
      `give the category "${project.category}" a colour in hues, in play.js`,
    );
  if (/[,/|•]/.test(project.stack))
    stop(`separate the tools in "stack" with " · "`);
  const link = project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  if (links.has(link)) stop("another project has the same name");
  links.add(link);
  if (!ICONS[project.image.match(/([\w-]+)\.\w+$/)[1]])
    console.warn(
      `Note: ${project.name} has no drawing in icons.js, so its picture looks the same in every style.`,
    );
}
const styles = [...first, ...more, ...craft];
for (const { id } of styles)
  if (!cards[id]) throw Error(`cards.mjs has no layout and shape for ${id}`);
// Page styles: one definition file becomes a style sheet and a list for the picker.
const fonts = [
  ["Inter", "inter", 400],
  ["Inter", "inter", 600],
  ["Inter", "inter", 800],
  ["Playfair", "playfair-display", 400],
  ["Playfair", "playfair-display", 700],
  ["Orbitron", "orbitron", 700],
  ["Fredoka", "fredoka", 400],
  ["Fredoka", "fredoka", 700],
  ["Jost", "jost", 400],
  ["Jost", "jost", 800],
  ["Righteous", "righteous", 400],
  ["Archivo", "archivo-black", 400],
  ["Patrick", "patrick-hand", 400],
  ["Poiret", "poiret-one", 400],
  ["Terminal", "vt323", 400],
  ["Arcade", "press-start-2p", 400],
  ["Pixelify", "pixelify-sans", 400],
  ["Pixelify", "pixelify-sans", 700],
  ["Cinzel", "cinzel", 700],
  ["Pirata", "pirata-one", 400],
  ["Shan", "ma-shan-zheng", 400],
  ["Cormorant", "cormorant-garamond", 400],
  ["Cormorant", "cormorant-garamond", 700],
  ["Monoton", "monoton", 400],
  ["Shrikhand", "shrikhand", 400],
  ["Glitch", "rubik-glitch", 400],
  ["Bungee", "bungee", 400],
  ["Bebas", "bebas-neue", 400],
  ["Caveat", "caveat-brush", 400],
  ["Federo", "federo", 400],
  ["Cinzel Decorative", "cinzel-decorative", 700],
  ["Zen Antique", "zen-antique", 400],
  ["Architects Daughter", "architects-daughter", 400],
  ["Barlow Condensed", "barlow-condensed", 700],
  ["Comfortaa", "comfortaa", 400],
  ["Comfortaa", "comfortaa", 700],
  ["Pacifico", "pacifico", 400],
  ["Uncial Antiqua", "uncial-antiqua", 400],
  ["Syncopate", "syncopate", 700],
  ["Elsie Swash Caps", "elsie-swash-caps", 400],
  ["DotGothic16", "dotgothic16", 400],
  ["Londrina Solid", "londrina-solid", 400],
  ["IM Fell English", "im-fell-english", 400],
  ["Russo One", "russo-one", 400],
  ["Marcellus", "marcellus", 400],
];
await mkdir("fonts/styles", { recursive: true });
let sheet =
  "/* Made by tools/build.mjs from styles.mjs, styles.more.mjs, styles.craft.mjs and cards.mjs. Edit those files instead. */\n";
for (const [family, name, weight] of fonts) {
  const file = `${name}-latin-${weight}-normal.woff2`;
  const home = `node_modules/@fontsource/${name}`;
  await cp(`${home}/files/${file}`, `fonts/styles/${file}`);
  await cp(`${home}/LICENSE`, `fonts/styles/${name}-LICENSE`);
  sheet += `@font-face{font-family:"${family}";src:url(fonts/styles/${file});font-weight:${weight};font-display:swap}\n`;
}
const names =
  "bg surface raised text muted line edge accent accent2 accent3".split(" ");
// Embedded, because browsers don't load mask pictures when the page is opened from disk.
const alien = (await readFile("alien.svg", "utf8")).replace(/^\uFEFF/, "");
sheet += (await readFile("styles.base.css", "utf8")).replaceAll(
  "ALIEN",
  () => `url("data:image/svg+xml,${encodeURIComponent(alien)}")`,
);
for (const style of styles) {
  const colors = style.c.split(" ");
  const [btn, card, box, pill] = style.r
    .split(" ")
    .map((corner) => corner.replaceAll("_", " "));
  const [font, display, mono] = style.f;
  const vars = {
    ...Object.fromEntries(names.map((name, i) => [name, colors[i]])),
    btn: colors[1],
    hover: colors[2],
    page: style.page ?? colors[0],
    round: /^\d+px$/.test(card) ? card : "0px",
    font,
    display,
    mono,
    "r-btn": btn,
    "r-card": card,
    "r-box": box,
    "r-pill": pill,
    ...style.vars,
  };
  const bright = isBright(colors[0]);
  const page = `:root[data-style="${style.id}"]`;
  sheet += `[data-style="${style.id}"]{color-scheme:${bright ? "light" : "dark"};`;
  for (const [name, value] of Object.entries(vars))
    sheet += `--${name}:${value};`;
  sheet += "}\n" + (style.css ?? "").replaceAll("&", page) + "\n";
  const replaced = style.sun?.replaces ?? [];
  (style.poster ?? []).forEach((shape, i) => {
    if (replaced.includes(i + 1)) return;
    const [place, ...rest] = shape.split(";");
    const [left, top, width, height] = place.trim().split(" ");
    sheet += `${page} #poster i:nth-of-type(${i + 1}){display:block;z-index:${i + 1};left:${left}%;top:${top}%;width:${width}%;height:${height}%;${rest.join(";")}}\n`;
  });
  if (style.sun) {
    const [left, top, size] = style.sun.spot.split(" ");
    const layer = style.sun.layer ?? replaced[0];
    sheet += `${page} #orb{left:${left}%;top:${top}%;width:${size}%;z-index:${layer}}\n`;
  }
  if (style.poem)
    sheet += `${page} #poster b{display:block;${style.posterCss}}${page} #poster b:before{content:"${style.poem.replace("MORE", projects.length - 3)}"}\n`;

  // The same style by night, or by day. Pixel art has no data-style attribute.
  const other = otherMode(style, vars, names);
  const where =
    style.id === "pixel"
      ? ":root:not([data-style])"
      : `:root[data-style="${style.id}"]`;
  const flipped = `${where}[data-mode="${other.mode}"]`;
  sheet += `${flipped},[data-style="${style.id}"][data-mode="${other.mode}"]{color-scheme:${other.mode};`;
  for (const [name, value] of Object.entries(other.vars))
    if (String(value) !== String(vars[name]) || style.id === "pixel")
      sheet += `--${name}:${value};`;
  sheet +=
    "}\n" +
    (other.rules(style.css ?? "") + (style.otherCss ?? "")).replaceAll(
      "&",
      flipped,
    ) +
    "\n";
  (style.poster ?? []).forEach((shape, i) => {
    const changed = other.changes(shape.split(";").slice(1).join(";"));
    if (changed)
      sheet += `${flipped} #poster i:nth-of-type(${i + 1}){${changed}}\n`;
  });
  const poem = other.changes(style.posterCss ?? "");
  if (poem) sheet += `${flipped} #poster b{${poem}}\n`;
}
sheet += cardRules();
// draw() pictures are written as plain SVG up to here, so that their colours could follow the
// mode. Embed them with only the characters escaped that a web address can't hold.
const escapes = { "%": "%25", "#": "%23", "<": "%3C", ">": "%3E" };
sheet = sheet.replace(
  /SVG(<svg[\s\S]*?<\/svg>)/g,
  (_, svg) =>
    `url("data:image/svg+xml,${svg.replace(/[%#<>]/g, (c) => escapes[c]).replace(/\s+/g, " ")}")`,
);
await writeFile("themes.css", sheet);
await writeFile(
  "styles.js",
  "// Made by tools/build.mjs from styles.mjs, styles.more.mjs, styles.craft.mjs and cards.mjs. Edit those files instead.\nconst STYLES = " +
    JSON.stringify(
      styles.map(({ id, name, note, group, c, sun, live }) => ({
        id,
        name,
        note,
        group,
        layout: cards[id].split(" ")[0],
        card: cards[id].split(" ")[1],
        // The mode the style was designed in
        mode: isBright(c.split(" ")[0]) ? "light" : "dark",
        live,
        sun: sun && {
          ink: sun.ink.split(" "),
          shape: sun.shape,
          whole: sun.whole,
          smooth: sun.smooth,
          moonInk: sun.moonInk?.split(" "),
        },
      })),
      null,
      2,
    ) +
    ";\nconst SHAPES = " +
    JSON.stringify(
      Object.entries(shapes).map(([id, { name, note }]) => [id, name, note]),
      null,
      2,
    ) +
    ";\n",
);
// Translations: one phrase per line, in the same order and the same groups as lang/en.txt.
const groupsOf = async (code) =>
  (await readFile(`lang/${code}.txt`, "utf8"))
    .replace(/\r/g, "")
    .trim()
    .split(/\n\s*\n/)
    .map((group) => group.split("\n").map((line) => line.trim()));
const english = await groupsOf("en");
const tongueFiles = [];
for (const file of await readdir("lang")) {
  const code = file.match(/^(\w+)\.txt$/)?.[1];
  if (!code || code === "en") continue;
  const groups = await groupsOf(code);
  const pairs = english.flatMap((group, i) => {
    if (groups[i]?.length !== group.length)
      throw Error(
        `lang/${code}.txt: group ${i + 1} has ${groups[i]?.length} lines instead of ${group.length}`,
      );
    return group.map((line, j) => {
      const holes = (text) => text.split("{}").length;
      if (holes(line) !== holes(groups[i][j]))
        throw Error(
          `lang/${code}.txt: "${groups[i][j]}" needs the same {} as "${line}"`,
        );
      return [line, groups[i][j]];
    });
  });
  await writeFile(
    `lang/${code}.js`,
    `addTongue("${code}", ${JSON.stringify(pairs)});\n`,
  );
  tongueFiles.push(`lang/${code}.js`);
}
await mkdir("dist/art", { recursive: true });
await mkdir("dist/lang", { recursive: true });
for (const path of [
  "index.html",
  "app.js",
  "motion.js",
  "scenes.js",
  "parallax.js",
  "art.js",
  "icons.js",
  "explore.js",
  "dawn.js",
  "friends.js",
  "defend.js",
  "play.js",
  "styles.js",
  "themes.js",
  "daylight.js",
  "live.js",
  "hall.js",
  "language.js",
  "speech.js",
  ...tongueFiles,
  "themes.css",
  "style.css",
  "scene.min.js",
  "world.min.js",
  ".nojekyll",
  "alien.svg",
  "dusk.png",
  "fonts",
  "art/cover0.png",
  "art/cover1.png",
  "art/cover2.png",
  "art/logos",
  "art/styles",
]) {
  await cp(path, "dist/" + path, { recursive: true });
}
await cp("node_modules/three/LICENSE", "dist/three-LICENSE.txt");
await cp("public/NitinResume.pdf", "dist/NitinResume.pdf");
