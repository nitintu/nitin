// One recipe per style for everything that is drawn: the garden, the constellation,
// the drifting shapes behind the page and the 3D world. Colours come from the page.
const recipeParts =
  "hill sun air brush net link node land flora piece finish lens hang gate water click".split(
    " ",
  );
/* prettier-ignore */
const recipes = {
  pixel:          "ridge stripes dither pixel ring dots plus blocks pine cube matte pixel helix 4 lanes pop",
  minimalism:     "flat disc plain soft ring line circle slabs lollipop ball matte crisp hall 64 calm ripple",
  glassmorphism:  "waves sphere glow soft orbit curve ring dunes orb ball glass crisp helix 64 calm bubbles",
  neumorphism:    "waves ring plain soft grid curve pill domes orb round clay crisp arc 64 calm ripple",
  brutalism:      "blocks square plain ink grid elbow square slabs slab cube flat ink hall 4 stripes stamp",
  "neo-brutalism":"arches burst dots ink wave double square blocks totem round flat ink zigzag 5 stripes stamp",
  skeuomorphism:  "ridge sphere glow soft ring double circle terraces barrel round gloss crisp hall 64 lanes sparks",
  flat:           "waves disc bands soft orbit line circle lowpoly cone cube flat crisp arc 6 stripes pop",
  material:       "steps disc plain soft columns elbow circle slabs card round toon crisp stairs 64 calm ripple",
  claymorphism:   "arches sphere glow soft wave curve pill domes lollipop ball clay crisp zigzag 64 calm bubbles",
  "soft-ui":      "waves disc glow soft arc curve circle dunes leaf round clay crisp arc 48 calm petals",
  cyberpunk:      "city ring lines pixel columns elbow diamond city antenna hex neon scan hall 6 grid beams",
  "retro-futurism":"arches burst rays soft orbit curve star terraces ufo capsule toon crisp helix 48 stripes beams",
  synthwave:      "peaks stripes grid pixel rays line triangle wires pyramid gem neon scan helix 3 grid beams",
  vaporwave:      "flat stripes checks soft arc double diamond checks column gem gloss poster zigzag 64 grid bubbles",
  terminal:       "city square lines glyph grid elbow square wires antenna cube wire scan hall 4 grid code",
  hud:            "facets ring grid pixel orbit dash hex hexes beacon hex wire scan arc 6 dots target",
  bento:          "blocks disc plain soft grid elbow pill tiles card round toon crisp grid 4 calm stack",
  editorial:      "ridge disc lines soft columns line ring dunes cypress plate matte paper hall 48 lanes petals",
  swiss:          "flat square plain ink grid line square tiles slab plate flat crisp grid 4 stripes stamp",
  bauhaus:        "steps half bands soft diagonal line triangle terraces totem plate flat crisp stairs 3 stripes stack",
  memphis:        "peaks burst dots ink wave sketch triangle lowpoly totem ring flat ink zigzag 3 dots confetti",
  luxury:         "ridge ring glow soft arc line diamond dunes obelisk gem metal crisp hall 6 calm sparks",
  dark:           "steps ring glow soft columns curve pill tiles beacon round matte crisp grid 4 calm ripple",
  gradient:       "waves sphere glow soft spiral curve circle dunes orb ball gloss crisp helix 48 calm bubbles",
  monochrome:     "facets disc bands soft ring double ring lowpoly cone cube toon mono arc 5 stripes ripple",
  "3d":           "arches sphere glow soft spiral double circle domes orb torus gloss crisp spiral 64 lanes bubbles",
  isometric:      "blocks diamond plain ink diagonal elbow diamond tiles crate cube toon crisp stairs 4 calm stack",
  organic:        "waves disc bands soft spiral curve leaf dunes leaf capsule clay paper spiral 32 lanes petals",
  "hand-drawn":   "ridge burst paper ink ring sketch ring lowpoly pine cube flat pencil zigzag 5 stripes scribble",
  arcade:         "steps square stars pixel wave dots square blocks coin cube flat scan grid 4 dots pop",
  y2k:            "waves sphere rays soft orbit dash star domes bubble capsule metal crisp spiral 64 lanes sparks",
  "swiss-neo-brutalism":"steps square bands ink diagonal double square tiles slab cube flat ink stairs 4 stripes stamp",
  "art-deco":     "arches half rays soft rays double diamond terraces obelisk hex metal crisp arc 8 lanes beams",
  "game-ui":      "facets diamond stars pixel rays dash hex hexes crystal gem toon pixel spiral 6 lanes target",
  crt:            "flat disc lines pixel grid dots square slabs monitor round toon scan hall 4 stripes ascii",
  "8-bit":        "steps square plain pixel wave dots square checks mushroom cube flat pixel stairs 4 stripes pop",
  "16-bit":       "karst disc dither pixel arc dots diamond terraces crystal gem toon pixel helix 6 lanes stars",
  "ascii-art":    "city disc plain glyph spiral dash plus wires monitor ring wire scan spiral 5 grid ascii",
  "frutiger-aero":"waves sphere glow soft arc curve circle domes bubble ball glass crisp arc 64 calm bubbles",
  "y2k-cyber":    "facets sphere grid soft orbit double star wires barrel capsule metal crisp helix 48 grid sparks",
  "windows-95":   "blocks disc plain pixel grid elbow square checks monitor plate flat pixel stairs 4 dots code",
  "low-poly":     "peaks diamond bands soft diagonal line triangle lowpoly cone gem flat crisp zigzag 5 calm stack",
  "vector-arcade":"zigzag ring stars soft rays line triangle wires pyramid gem wire crisp zigzag 3 lanes target",
  "digital-grunge":"city burst paper ink wave sketch plus slabs barrel cube matte paper zigzag 5 lanes glitch",
  aurora:         "ridge disc stars soft wave curve circle dunes pine ball glass crisp helix 64 calm embers",
  "liquid-glass": "waves sphere bands soft spiral curve pill domes orb capsule glass crisp arc 64 lanes ripple",
  "swiss-international":"zigzag disc plain ink diagonal line circle slabs slab plate flat crisp stairs 4 stripes beams",
  scandinavian:   "waves disc plain soft arc line circle dunes pine round matte crisp hall 48 calm petals",
  "japanese-minimalism":"karst disc paper soft spiral line circle dunes bamboo ball matte paper arc 64 calm petals",
  "luxury-dark":  "steps ring lines soft ring line diamond terraces column hex metal crisp hall 8 calm stars",
  modernist:      "blocks disc bands soft columns elbow square slabs turbine plate flat crisp grid 4 calm stack",
  "monochrome-editorial":"ridge disc dots ink columns line circle dunes cypress plate matte mono hall 48 lanes stamp",
  corporate:      "bars disc plain soft columns elbow circle slabs bars round toon crisp grid 4 calm ripple",
  "digital-swiss":"bars disc dots soft grid line circle tiles slab cube flat crisp grid 4 dots code",
  glitch:         "city stripes lines pixel diagonal dash square city monitor cube neon scan zigzag 4 grid glitch",
  maximalism:     "arches burst checks ink spiral wave star checks totem torus toon ink helix 5 dots confetti",
  collage:        "peaks disc paper ink diagonal sketch hex terraces flower plate flat paper zigzag 5 stripes stamp",
  risograph:      "waves disc dots ink ring sketch circle dunes flower ball flat poster arc 32 stripes pop",
  doodle:         "arches burst lines ink wave sketch star lowpoly flower round flat pencil helix 5 lanes scribble",
  psychedelic:    "arches burst rays soft spiral wave leaf dunes mushroom torus gloss poster spiral 32 lanes petals",
  constructivism: "zigzag disc rays ink diagonal line triangle slabs pyramid plate flat ink zigzag 3 stripes beams",
  "optical-art":  "waves ring checks ink spiral line ring checks barrel ring flat mono spiral 64 stripes ripple",
  "kinetic-typography":"bars disc plain ink wave line pill slabs slab plate flat crisp stairs 4 stripes letters",
  "generative-art":"waves disc plain soft spiral curve circle dunes coral ring matte crisp spiral 48 lanes scribble",
  holographic:    "facets sphere rays soft orbit double diamond hexes crystal gem gloss crisp arc 6 lanes sparks",
  "spatial-ui":   "steps sphere glow soft orbit curve pill tiles card round glass crisp arc 48 calm ripple",
  "particle-ui":  "waves disc stars soft spiral dots circle domes orb ball neon crisp spiral 64 dots embers",
  "wireframe-3d": "facets sphere grid soft grid line triangle wires crate torus wire crisp grid 6 grid target",
  volumetric:     "ridge disc rays soft rays line circle terraces column round matte crisp hall 32 calm embers",
  "liquid-metal": "waves sphere bands soft wave double circle domes bubble capsule metal crisp helix 64 lanes bubbles",
  "data-visualization":"bars ring grid soft columns line circle tiles bars cube toon crisp grid 4 dots stack",
  "modular-dashboard":"blocks square dots soft grid elbow square tiles card round toon crisp grid 4 grid stack",
  "command-palette":"flat square plain soft columns elbow pill slabs monitor round toon crisp hall 4 calm keys",
  "immersive-webgl":"facets sphere stars soft orbit curve hex hexes ufo torus gloss crisp helix 6 grid target",
  cottagecore:    "waves disc paper soft arc curve leaf dunes flower round clay paper stairs 32 calm leaves",
  solarpunk:      "arches sphere rays soft arc curve leaf terraces turbine hex gloss crisp helix 6 calm leaves",
  biophilic:      "waves disc bands soft spiral double leaf domes leaf capsule clay crisp spiral 32 calm leaves",
  "fantasy-rpg":  "spires diamond paper ink ring dash diamond hexes crystal gem metal ink arc 8 lanes stars",
  wuxia:          "karst disc paper ink wave curve leaf dunes bamboo gem matte ink helix 64 calm petals",
  gothic:         "spires ring bands ink rays line diamond terraces spire hex metal ink hall 6 calm embers",
  "art-nouveau":  "arches disc lines ink spiral curve leaf domes lantern round matte ink spiral 32 lanes petals",
  celestial:      "ridge burst stars soft orbit line star dunes lantern ball gloss crisp spiral 8 calm stars",
  oceanic:        "waves sphere glow soft wave curve ring domes coral ball gloss crisp helix 64 lanes bubbles",
  botanical:      "ridge disc plain ink arc curve leaf dunes leaf round matte paper hall 48 calm leaves",
  "stained-glass":"spires burst rays ink ring line diamond hexes lantern gem glass crisp arc 6 lanes sparks",
  "ukiyo-e":      "waves disc paper ink wave wave circle dunes pine round flat ink arc 32 stripes petals",
  blueprint:      "bars ring grid soft diagonal dash plus wires turbine cube wire crisp grid 4 grid target",
  cyanotype:      "ridge disc paper soft arc curve leaf dunes flower round matte mono hall 32 calm leaves",
  topographic:    "karst disc lines soft ring curve triangle terraces pine gem toon crisp zigzag 6 lanes ripple",
  "paper-quilling":"arches sphere plain soft spiral curve ring domes flower torus clay paper spiral 32 calm petals",
  embroidery:     "waves burst checks soft ring dash plus checks flower ring clay paper stairs 32 dots scribble",
  "illuminated-manuscript":"spires burst paper ink spiral curve leaf terraces spire gem metal paper arc 8 calm stars",
  cubist:         "facets diamond bands ink diagonal line triangle lowpoly pyramid gem flat ink zigzag 3 stripes stack",
  surrealist:     "flat sphere bands soft orbit curve circle checks ufo ball gloss paper spiral 64 calm bubbles",
  pointillism:    "waves sphere dots soft spiral dots circle dunes pine ball toon poster arc 48 dots confetti",
  linocut:        "peaks burst lines ink rays sketch star slabs pine plate flat poster hall 5 stripes stamp",
  "scientific-atlas":"ridge disc paper pencil columns line circle domes coral capsule matte paper hall 48 lanes letters",
  "trading-cards":"facets burst stars soft orbit double star hexes card plate gloss crisp helix 4 lanes stars",
  kintsugi:       "karst ring plain soft arc sketch circle domes column round metal paper stairs 64 calm sparks",
};
// A mistyped name in a shared link falls back to the pixel look.
const sceneStyle = () =>
  recipes[root.dataset.style] ? root.dataset.style : "pixel";
const recipeOf = (id = sceneStyle()) =>
  Object.fromEntries(
    recipes[id].split(" ").map((word, i) => [recipeParts[i], word]),
  );

// Colour helpers. Every theme colour is written as hex.
const parse = (hex) => {
  let digits = hex.trim().replace("#", "");
  if (digits.length < 6) digits = [...digits].map((d) => d + d).join("");
  const [r, g, b, a = 255] = digits
    .match(/../g)
    .map((pair) => parseInt(pair, 16));
  return [r, g, b, a / 255];
};
const toHex = (rgb) =>
  "#" +
  rgb
    .slice(0, 3)
    .map((v) => Math.round(v).toString(16).padStart(2, "0"))
    .join("");
const mixColors = (a, b, amount) =>
  [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * amount);
const luminance = (rgb) => {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};
const black = [0, 0, 0],
  white = [255, 255, 255];
// Move a colour towards black or white until it reads clearly on every background.
function readable(color, backs, target = 4.6) {
  const worst = (c) => Math.min(...backs.map((back) => contrast(c, back)));
  const goal = worst(white) > worst(black) ? white : black;
  for (let amount = 0; amount <= 1; amount += 0.04) {
    const next = mixColors(color, goal, amount);
    if (worst(next) >= target) return next;
  }
  return goal;
}

// The colours the page is wearing right now, own palette and background included.
function skinNow() {
  const css = getComputedStyle(root);
  const get = (name) => parse(css.getPropertyValue(`--${name}`));
  const bg = get("bg").slice(0, 3);
  const over = get("surface");
  const id = sceneStyle();
  const own =
    root.style.getPropertyValue("--accent") ||
    root.style.getPropertyValue("--bg");
  return {
    id,
    // The painted look: fixed colours for scenes, and pixel pictures for projects.
    original: id === "pixel" && !own && root.dataset.mode !== "light",
    painted: id === "pixel" && !own,
    light: luminance(bg) > 0.3,
    bg,
    surface: mixColors(bg, over, over[3]),
    text: get("text").slice(0, 3),
    accents: ["accent", "accent2", "accent3"].map((name) =>
      get(name).slice(0, 3),
    ),
    recipe: recipeOf(id),
    font: css.getPropertyValue("--display").trim(),
    mono: css.getPropertyValue("--mono").trim(),
  };
}

// Four project categories, coloured from the style.
function categoryHues(skin = skinNow()) {
  const [a, b, c] = skin.accents;
  return [
    a,
    c,
    b,
    mixColors(a, b, 0.5),
    mixColors(b, c, 0.5),
    mixColors(a, c, 0.5),
  ].map((color) => toHex(readable(color, [skin.surface], 3)));
}

// Hill outlines used by the garden, all swinging roughly between -1 and 1.
const chance = (n) => Math.abs((Math.sin(n * 127.1) * 43758.5453) % 1);
const outlines = {
  ridge: (x, seed) => ridge(x, seed, seed === 1 ? 0.7 : 0.4),
  waves: (x, seed) =>
    Math.sin(x * 0.026 + seed) * 0.8 + Math.sin(x * 0.011 + seed * 3) * 0.4,
  peaks: (x, seed) => {
    const at = x / 38 + seed;
    return (1 - Math.abs((at % 1) - 0.5) * 2) * (0.7 + chance(Math.floor(at)));
  },
  blocks: (x, seed) => chance(Math.floor(x / 26 + seed) + seed) * 1.7 - 0.5,
  city: (x, seed) => {
    const lot = Math.floor(x / 13 + seed);
    return (x / 13 + seed) % 1 < 0.14
      ? -0.6
      : chance(lot + seed * 9) * 2.6 - 0.6;
  },
  steps: (x, seed) => Math.round(Math.sin(x * 0.03 + seed) * 2.4) / 2.4,
  flat: () => 0,
  arches: (x, seed) => Math.abs(Math.sin(x * 0.034 + seed)) * 1.5 - 0.5,
  facets: (x, seed) => {
    const at = x / 30 + seed,
      from = Math.floor(at);
    const rise = (n) => chance(n + seed * 5) * 1.8 - 0.6;
    return rise(from) + (rise(from + 1) - rise(from)) * (at - from);
  },
};
// Skylines used by the newer styles
Object.assign(outlines, {
  spires: (x, seed) => {
    const at = x / 17 + seed;
    return (
      (1 - Math.abs((at % 1) - 0.5) * 2) ** 2.4 *
        (0.9 + chance(Math.floor(at)) * 1.8) -
      0.4
    );
  },
  karst: (x, seed) => {
    const at = x / 31 + seed;
    const side = Math.abs((at % 1) - 0.5) * 2;
    return (1 - side ** 4) * (0.5 + chance(Math.floor(at) + seed) * 1.7) - 0.5;
  },
  bars: (x, seed) =>
    (x / 15 + seed) % 1 < 0.26
      ? -0.6
      : Math.abs(Math.sin(Math.floor(x / 15 + seed) * 0.7)) * 1.9 - 0.5,
  zigzag: (x, seed) => ((x / 44 + seed) % 1) * 1.9 - 0.7,
});
// Trace one of the style's shapes around the current origin. Size is its half width.
function trace(pen, shape, size) {
  pen.beginPath();
  const corners = { triangle: 3, diamond: 4, hex: 6 }[shape];
  if (corners || shape === "star") {
    const count = corners ?? 10;
    for (let i = 0; i < count; i++) {
      const reach = shape === "star" && i % 2 ? size * 0.42 : size;
      const at = (i / count) * Math.PI * 2 - Math.PI / 2;
      pen.lineTo(Math.cos(at) * reach, Math.sin(at) * reach);
    }
  } else if (shape === "square") pen.rect(-size, -size, size * 2, size * 2);
  else if (shape === "pill")
    pen.roundRect(-size * 1.5, -size * 0.6, size * 3, size * 1.2, size * 0.6);
  else if (shape === "leaf")
    pen.ellipse(0, 0, size * 1.3, size * 0.55, 0, 0, 7);
  else if (shape === "plus") {
    pen.rect(-size, -size / 3, size * 2, size / 1.5);
    pen.rect(-size / 3, -size, size / 1.5, size * 2);
  } else pen.arc(0, 0, size, 0, 7);
  pen.closePath();
}
// Tell every scene that the style or the colours changed.
const restyle = () => document.dispatchEvent(new Event("restyle"));
