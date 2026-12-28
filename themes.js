// Style picker: 100 styles, colour palettes, page layouts and card shapes. STYLES and SHAPES
// come from styles.js.
const palettes = [
  ["Lilac", "#b69aff", "#ffbc86", "#64e4b0"],
  ["Ocean", "#2f9bff", "#27d3c3", "#ffcf5c"],
  ["Forest", "#3f9b5f", "#c9a13b", "#7bc6a4"],
  ["Sunset", "#ff7a59", "#ffc145", "#c65bcf"],
  ["Candy", "#ff6fae", "#7ad7ff", "#ffe066"],
  ["Lime", "#a4e635", "#38bdf8", "#f97316"],
  ["Ruby", "#e11d48", "#f59e0b", "#14b8a6"],
  ["Gold", "#d4a937", "#b8c0cc", "#8f6b3b"],
  ["Mint", "#34d399", "#a78bfa", "#fbbf24"],
  ["Electric", "#4f46ff", "#00e5ff", "#ff3df2"],
  ["Coffee", "#a4714a", "#d9b38c", "#7b9e6b"],
  ["Slate", "#7c8ba1", "#a9b8c9", "#5f7f8f"],
];
const layouts = [
  ["grid", "Grid", "Even cards"],
  ["bento", "Bento", "Mixed sizes"],
  ["magazine", "Magazine", "One big story at a time"],
  ["index", "Index", "A plain list"],
  ["compact", "Compact", "Many small cards"],
  ["spotlight", "Spotlight", "One large, then the rest"],
  ["stagger", "Stagger", "Columns out of step"],
  ["rows", "Side by side", "Picture next to text"],
  ["shelf", "Shelf", "Slide along the row"],
  ["timeline", "Timeline", "Both sides of a line"],
];
const mixes = [
  [
    "AI SaaS",
    "Bento + Glass + Aurora",
    {
      style: "glassmorphism",
      layout: "bento",
      bg: "#101426",
      effect: "aurora",
    },
  ],
  [
    "Developer portfolio",
    "Terminal + Pixel Art + Dark mode",
    { style: "terminal", layout: "index", mode: "dark", effect: "pixels" },
  ],
  [
    "Enterprise portal",
    "Swiss + Material + Modular dashboard",
    {
      style: "material",
      layout: "bento",
      accents: ["#1f5fbf", "#e30613", "#2f7d5b"],
      effect: "charts",
    },
  ],
  [
    "Gaming website",
    "16-bit + Fantasy RPG + Particles",
    {
      style: "16-bit",
      layout: "compact",
      accents: ["#e0a93b", "#ff6f5c", "#6fd6c0"],
      effect: "particles",
    },
  ],
  [
    "Premium product",
    "Liquid Glass + Minimalism + 3D",
    {
      style: "liquid-glass",
      layout: "magazine",
      accents: ["#3a4660", "#8fa3c8", "#c9a27e"],
      effect: "space",
    },
  ],
  [
    "Cultivation game",
    "Wuxia + Ink + Celestial",
    {
      style: "wuxia",
      layout: "magazine",
      accents: ["#c9a24a", "#4fa08f", "#c2483a"],
      mode: "dark",
      effect: "stars",
    },
  ],
  [
    "Analytics portal",
    "Swiss + Data visualization",
    { style: "swiss", layout: "bento", effect: "charts" },
  ],
  [
    "Creative agency",
    "Editorial + Kinetic typography",
    { style: "editorial", layout: "magazine", effect: "letters" },
  ],
  [
    "Dashboard",
    "HUD + Bento",
    {
      style: "hud",
      layout: "bento",
      accents: ["#05d9e8", "#ff2a6d", "#fcee0a"],
    },
  ],
  [
    "Retro fantasy RPG",
    "Pixel Art + Stained Glass",
    {
      style: "16-bit",
      layout: "compact",
      card: "arch",
      accents: ["#ffb938", "#ff6b86", "#3fd0c0"],
      effect: "panes",
    },
  ],
  [
    "Engineering console",
    "Blueprint + Holographic Cards",
    {
      style: "blueprint",
      layout: "shelf",
      card: "trading",
      mode: "dark",
      effect: "holo",
    },
  ],
  [
    "Modern Japanese interface",
    "Ukiyo-e + Glassmorphism",
    {
      style: "glassmorphism",
      layout: "rows",
      card: "wave",
      bg: "#12304e",
      accents: ["#8fc7e8", "#ff8a6b", "#e9d9b4"],
      effect: "glass",
    },
  ],
  [
    "Luxury ceramic",
    "Kintsugi + Minimalism",
    {
      style: "kintsugi",
      layout: "magazine",
      card: "soft",
      mode: "light",
      accents: ["#a87a1f", "#5f8f80", "#b0705a"],
    },
  ],
  [
    "Terrain dashboard",
    "Topographic + Cyberpunk",
    {
      style: "cyberpunk",
      layout: "bento",
      card: "cut",
      accents: ["#7dff9a", "#ff2a6d", "#05d9e8"],
      effect: "contours",
    },
  ],
  [
    "Manuscript RPG",
    "Illuminated Manuscript + Pixel Art",
    {
      style: "illuminated-manuscript",
      layout: "compact",
      card: "plaque",
      effect: "pixels",
    },
  ],
  [
    "Scientific editorial",
    "Cyanotype + Swiss Design",
    {
      style: "swiss",
      layout: "stagger",
      card: "polaroid",
      bg: "#0a2a55",
      accents: ["#bfe0ff", "#f3e3b8", "#7fc4ea"],
      effect: "particles",
    },
  ],
];
// Moving hero artwork from live.js. Styles name their own; any style can borrow another.
const effects = [
  ["pixels", "Pixel scene"],
  ["ascii", "ASCII"],
  ["vectors", "Vector game"],
  ["particles", "Particles"],
  ["mesh", "Wireframe"],
  ["flow", "Flow lines"],
  ["charts", "Live charts"],
  ["letters", "Moving words"],
  ["optical", "Optical tunnel"],
  ["stars", "Planets"],
  ["aurora", "Aurora"],
  ["glass", "Liquid glass"],
  ["metal", "Liquid metal"],
  ["holo", "Hologram"],
  ["volume", "Light beams"],
  ["waves", "Psychedelic"],
  ["space", "3D scene"],
  ["contours", "Contour lines"],
  ["panes", "Stained glass"],
  ["dots", "Painted dots"],
];
const styleOf = (id) => STYLES.find((style) => style.id === id);
// `mode` is "light", "dark", or null for the one the style was designed in.
const plain = {
  style: "pixel",
  layout: null,
  card: null,
  accents: null,
  bg: null,
  mode: null,
  effect: null,
};
let look = { ...plain };

function readVars(element) {
  const css = getComputedStyle(element);
  const get = (name) => parse(css.getPropertyValue(`--${name}`));
  const bg = get("bg");
  const over = (name) => {
    const color = get(name);
    return mixColors(bg, color, color[3]);
  };
  return { get, backs: [bg, over("surface"), over("raised")] };
}
function tune(element) {
  const { get, backs } = readVars(element);
  const set = (name, color) =>
    element.style.setProperty(`--${name}`, toHex(color));
  const accent = get("accent");
  const soft = parse("#100f20");
  const dark = contrast(soft, accent) >= 4.6 ? soft : black;
  // White reads best on strong colours, so use it wherever it passes.
  const useDark = contrast(white, accent) < 4.5;
  set("on-accent", useDark ? dark : white);
  set("lift", useDark ? white : black);
  // The same choice for the resume button, which wears the second accent.
  // Greys would disappear among the other buttons, so those use the ink colour.
  const own = get("accent2").slice(0, 3);
  const grey = Math.max(...own) - Math.min(...own) < 30;
  const second = grey ? get("text").slice(0, 3) : own;
  set("resume", second);
  set("on-accent2", contrast(white, second) < 4.5 ? black : white);
  set("ink-accent", readable(accent, backs));
  set("ink-accent2", readable(get("accent2"), backs));
  set("ink-accent3", readable(get("accent3"), backs));
}
// Build a full set of surfaces from one background colour.
function surfaces(hex) {
  const bg = parse(hex).slice(0, 3);
  const lightText = contrast(white, bg) > contrast(black, bg);
  const deepest = luminance(bg) < 0.03;
  const step = (amount) =>
    lightText && !deepest
      ? mixColors(bg, black, amount * 2)
      : mixColors(bg, white, lightText ? amount : amount * 6);
  const surface = step(0.06),
    raised = step(0.1);
  const backs = [bg, surface, raised];
  const text = readable(lightText ? [248, 247, 255] : [22, 21, 31], backs);
  const shade = toHex(mixColors(bg, black, lightText ? 0.45 : 0.18));
  const shine = toHex(mixColors(bg, white, lightText ? 0.08 : 0.75));
  return {
    bg: toHex(bg),
    surface: toHex(surface),
    raised: toHex(raised),
    btn: toHex(surface),
    hover: toHex(mixColors(raised, text, 0.1)),
    text: toHex(text),
    muted: toHex(readable(mixColors(text, bg, 0.3), backs)),
    line: toHex(mixColors(bg, text, 0.16)),
    edge: toHex(mixColors(bg, text, 0.42)),
    page: toHex(bg),
    scheme: lightText ? "dark" : "light",
    shade,
    shine,
  };
}

// The style sheet is only fetched when someone leaves the default look.
let sheet = document.querySelector("#theme-sheet");
let sheetReady =
  sheet && Promise.all([sheet.sheet ? null : arrive(sheet), loadIcons()]);
function loadIcons() {
  const script = make("script", { src: "icons.js" }, document.head);
  return arrive(script);
}
function arrive(link) {
  return new Promise((resolve, reject) => {
    link.addEventListener("load", resolve);
    link.addEventListener("error", reject);
  });
}
function loadSheet() {
  if (!sheetReady) {
    sheet = make("link", {
      id: "theme-sheet",
      rel: "stylesheet",
      href: "themes.css",
    });
    // The icon shapes are only needed outside the pixel look too.
    sheetReady = Promise.all([arrive(sheet), loadIcons()]);
    document.head.append(sheet);
    sheetReady.catch(() => {
      sheet.remove();
      sheetReady = null;
    });
  }
  return sheetReady;
}

// Moving artwork is a separate download, fetched the first time a style asks for it.
let liveReady = null;
function showEffect() {
  const wanted = () =>
    look.style === "pixel" ? null : look.effect || styleOf(look.style).live;
  if (!wanted() && !liveReady) return;
  liveReady ??= arrive(make("script", { src: "live.js" }, document.head));
  during(liveReady).then(
    () => liveArt(wanted() ?? null),
    () => (liveReady = null),
  );
}
// Sections change height with the style. Keep the part being read on screen.
function holdPlace() {
  const line = 120;
  const place = [...document.querySelectorAll("main > *")].find(
    (part) => part.getBoundingClientRect().bottom > line,
  );
  if (scrollY < 170 || !place) return () => {};
  const { top, height } = place.getBoundingClientRect();
  const part = (line - top) / height;
  return () => {
    const now = place.getBoundingClientRect();
    scrollBy({ top: now.top + part * now.height - line, behavior: "instant" });
  };
}
function applyLook() {
  const { style, layout, card, accents, bg, mode, effect } = look;
  const stay = holdPlace();
  root.removeAttribute("style");
  if (mode) root.dataset.mode = mode;
  else delete root.dataset.mode;
  if (style === "pixel") delete root.dataset.style;
  else root.dataset.style = style;
  root.toggleAttribute("data-borrowed", Boolean(effect && style !== "pixel"));
  const shape = layout || styleOf(style).layout;
  if (shape === "grid") delete root.dataset.layout;
  else root.dataset.layout = shape;
  const cut = card || styleOf(style).card;
  if (cut === "own") delete root.dataset.card;
  else root.dataset.card = cut;
  if (bg) {
    const { shade, shine, scheme, ...colors } = surfaces(bg);
    for (const [name, value] of Object.entries(colors))
      root.style.setProperty(`--${name}`, value);
    root.style.colorScheme = scheme;
    if (style === "neumorphism" || style === "claymorphism")
      for (const name of ["card", "btn", "box", "key"])
        root.style.setProperty(
          `--shadow-${name}`,
          `8px 8px 20px ${shade},-8px -8px 20px ${shine}`,
        );
  }
  accents?.forEach((color, i) =>
    root.style.setProperty(`--accent${i ? i + 1 : ""}`, color),
  );
  if (style !== "pixel" || bg || accents || mode === "light") tune(root);
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(
    root,
  )
    .getPropertyValue("--bg")
    .trim();
  if (style === "pixel") loadScene();
  showEffect();
  stay();
  restyle();
  refresh();
}
const isHex = (value) => /^#[0-9a-f]{6}$/i.test(value);
function cleaned(raw) {
  const accents = raw?.accents;
  return {
    style: styleOf(raw?.style) ? raw.style : "pixel",
    layout: layouts.some(([id]) => id === raw?.layout) ? raw.layout : null,
    card: SHAPES.some(([id]) => id === raw?.card) ? raw.card : null,
    accents:
      Array.isArray(accents) && accents.length === 3 && accents.every(isHex)
        ? accents
        : null,
    bg: isHex(raw?.bg) ? raw.bg : null,
    // A background of your own decides between light and dark by itself.
    mode:
      !isHex(raw?.bg) && ["light", "dark"].includes(raw?.mode)
        ? raw.mode
        : null,
    effect: effects.some(([id]) => id === raw?.effect) ? raw.effect : null,
  };
}
// Spin the Style button while something is still on its way.
let fetching = 0;
function during(job) {
  const timer = setTimeout(() => root.classList.add("fetching"), 120);
  fetching++;
  const done = () => {
    clearTimeout(timer);
    if (!--fetching) root.classList.remove("fetching");
  };
  job.then(done, done);
  return job;
}
const worn = new Set();
let turnNumber = 0;
async function wear(changes, keep = true, spot) {
  const mine = ++turnNumber;
  const next = cleaned({ ...look, ...changes });
  try {
    if (
      next.style !== "pixel" ||
      next.layout ||
      next.card ||
      next.mode === "light"
    )
      await during(loadSheet());
  } catch {
    return say("That style couldn't be downloaded. Try again.");
  }
  if (mine !== turnNumber) return;
  look = next;
  if (keep) {
    remember("look", JSON.stringify(look));
    // A shared style link has done its job once a different choice is made.
    if (new URLSearchParams(location.search).has("style"))
      try {
        history.replaceState(null, "", location.pathname + location.hash);
      } catch {}
  }
  if (keep && !calm.matches && !deep.open && document.startViewTransition) {
    if ("mode" in changes)
      sweepIn(applyLook, spot ?? [innerWidth / 2, innerHeight / 2]);
    else document.startViewTransition(applyLook);
  } else applyLook();
  if (keep && changes.style) {
    worn.add(look.style);
    if (worn.size >= 10) earn("shifter");
  }
  mark();
}
function stepStyle(by) {
  const at = STYLES.findIndex((style) => style.id === look.style);
  const next = STYLES[(at + by + STYLES.length) % STYLES.length];
  wear({ style: next.id, layout: null, card: null, effect: null });
  say(`${STYLES.indexOf(next) + 1}. ${next.name}`);
}
function shuffleLook() {
  const style = STYLES[Math.floor(Math.random() * STYLES.length)];
  const palette = palettes[Math.floor(Math.random() * palettes.length)];
  wear({
    style: style.id,
    layout: null,
    card: null,
    effect: null,
    bg: null,
    accents: palette.slice(1),
  });
  say(`${style.name} in ${palette[0]}`);
}
function shareLook() {
  const query = new URLSearchParams({ style: look.style });
  if (look.layout) query.set("layout", look.layout);
  if (look.card) query.set("card", look.card);
  if (look.accents)
    query.set("colors", look.accents.map((c) => c.slice(1)).join("-"));
  if (look.bg) query.set("bg", look.bg.slice(1));
  if (look.mode) query.set("mode", look.mode);
  if (look.effect) query.set("effect", look.effect);
  return `${location.href.split(/[?#]/)[0]}?${query}`;
}

// The panel sits beside the page, so every choice can be seen straight away.
const drawer = document.querySelector("#themes");
const opener = document.querySelector("#open-themes");
drawer.popover = "manual";
const shapes = drawer.querySelector(".thumbs");
const finderBox = drawer.querySelector("input[type=search]");
const accentInput = drawer.querySelector("#own-accent");
const bgInput = drawer.querySelector("#own-bg");
let groupOn = "All",
  built = false,
  shotsIn = null;
function mark() {
  drawer.querySelector(".now b").textContent = styleOf(look.style).name;
  if (!built) return;
  const press = (list, test) =>
    [...list].forEach((button) =>
      button.setAttribute("aria-pressed", String(test(button))),
    );
  press(shapes.children, (b) => b.value === look.style);
  press(
    drawer.querySelectorAll(".swatch"),
    (b) => b.value === (look.accents?.join() ?? ""),
  );
  press(drawer.querySelectorAll(".ground button"), (b) =>
    b.dataset.mode ? b.dataset.mode === look.mode : !look.bg && !look.mode,
  );
  // The photographs follow the mode as well.
  if (shotsIn !== look.mode) {
    shotsIn = look.mode;
    for (const thumb of shapes.children) {
      const image = thumb.querySelector("img");
      const src = shotOf(thumb.value);
      if (image.getAttribute("src") === src) continue;
      image.src = src;
      awaitImage(image);
    }
  }
  press(
    drawer.querySelectorAll(".shapes button"),
    (b) => b.value === (look.layout ?? ""),
  );
  press(
    drawer.querySelectorAll(".cuts button"),
    (b) => b.value === (look.card ?? ""),
  );
  press(
    drawer.querySelectorAll(".effects button"),
    (b) => b.value === (look.effect ?? ""),
  );
  const css = getComputedStyle(root);
  accentInput.value = toHex(parse(css.getPropertyValue("--accent")));
  bgInput.value = toHex(parse(css.getPropertyValue("--bg")));
}
function filterThumbs() {
  const word = finderBox.value.trim().toLowerCase();
  let count = 0;
  for (const thumb of shapes.children) {
    const { name, note, group } = styleOf(thumb.value);
    const fits =
      (groupOn === "All" || group === groupOn) &&
      `${name} ${note} ${group}`.toLowerCase().includes(word);
    thumb.hidden = !fits;
    count += fits;
  }
  drawer.querySelector(".nothing").hidden = count > 0;
}
const shotOf = (id) => `art/styles/${id}-${look.mode ?? styleOf(id).mode}.webp`;
// A larger photograph beside the panel while a style is pointed at.
const peek = make("div", { id: "peek", className: "shot", popover: "manual" });
const peekImage = make("img", { alt: "", width: 480, height: 300 }, peek);
document.body.append(peek);
function peekAt(thumb) {
  if (!thumb || innerWidth < 900) {
    if (peek.matches(":popover-open")) peek.hidePopover();
    return;
  }
  const { top, height } = thumb.getBoundingClientRect();
  peekImage.src = thumb.querySelector("img").src;
  awaitImage(peekImage);
  peek.style.top = `${clamp(top + height / 2 - 150, 80, innerHeight - 320)}px`;
  if (!peek.matches(":popover-open")) peek.showPopover();
}
function buildDrawer() {
  built = true;
  STYLES.forEach(({ id, name, note }, i) => {
    const thumb = make(
      "button",
      { className: "thumb", value: id, title: note },
      shapes,
    );
    const shot = make("span", { className: "shot" }, thumb);
    awaitImage(
      make(
        "img",
        {
          loading: "lazy",
          decoding: "async",
          width: 480,
          height: 300,
          alt: "",
          src: shotOf(id),
        },
        shot,
      ),
    );
    thumb.onpointerenter = (event) =>
      event.pointerType === "mouse" && peekAt(thumb);
    thumb.onpointerleave = () => peekAt(null);
    make("span", { textContent: `${i + 1}. ${name}` }, thumb);
    thumb.onclick = () => {
      wear({ style: id, layout: null, card: null, effect: null });
      blip(440 + i * 6);
    };
  });
  const groups = drawer.querySelector(".groups");
  for (const group of ["All", ...new Set(STYLES.map((style) => style.group))]) {
    const chip = make("button", { textContent: group }, groups);
    chip.setAttribute("aria-pressed", String(group === "All"));
    chip.onclick = () => {
      groupOn = group;
      for (const other of groups.children)
        other.setAttribute("aria-pressed", String(other === chip));
      filterThumbs();
    };
  }
  finderBox.oninput = filterThumbs;

  const swatches = drawer.querySelector(".swatches");
  for (const [name, ...colors] of [["Style's own"], ...palettes]) {
    const swatch = make(
      "button",
      { className: "swatch", value: colors.join() },
      swatches,
    );
    const strip = make("span", { className: "strip" }, swatch);
    colors.forEach((color) => (make("i", {}, strip).style.background = color));
    make("span", { textContent: name }, swatch);
    swatch.onclick = () => wear({ accents: colors.length ? colors : null });
  }
  accentInput.oninput = () => {
    // Give one chosen colour two companions by turning it around the colour wheel.
    const [r, g, b] = parse(accentInput.value);
    const turned = [
      [g * 0.5 + r * 0.5, b, r],
      [b, r * 0.5 + g * 0.5, g],
    ];
    wear({ accents: [accentInput.value, ...turned.map(toHex)] });
  };
  bgInput.oninput = () => wear({ bg: bgInput.value });
  drawer.querySelectorAll(".ground button").forEach((button) => {
    button.onclick = () =>
      wear({ bg: null, mode: button.dataset.mode || null });
  });

  const shapeList = drawer.querySelector(".shapes");
  for (const [id, name, note] of [
    ["", "Style's own", "What the style was made for"],
    ...layouts,
  ]) {
    const button = make("button", { value: id }, shapeList);
    make("b", { textContent: name }, button);
    make("span", { textContent: note }, button);
    button.onclick = () => {
      wear({ layout: id || null });
      document.querySelector("#work").scrollIntoView();
    };
  }
  const cuts = drawer.querySelector(".cuts");
  for (const [id, name, note] of [
    ["", "Style's own", "Cut to match the style"],
    ...SHAPES,
  ]) {
    const button = make("button", { value: id, title: note }, cuts);
    make("i", { className: `cut-${id || "own"}` }, button);
    make("span", { textContent: name }, button);
    button.onclick = () => {
      // A plain list has no cards to cut.
      const list = id && root.dataset.layout === "index";
      wear({ card: id || null, ...(list && { layout: "grid" }) });
      document.querySelector("#work").scrollIntoView();
    };
  }
  const mixList = drawer.querySelector(".mixes");
  for (const [name, parts, recipe] of mixes) {
    const button = make(
      "button",
      { onclick: () => wear({ ...plain, ...recipe }) },
      mixList,
    );
    make("b", { textContent: name }, button);
    make("span", { textContent: parts }, button);
  }
  const effectList = drawer.querySelector(".effects");
  for (const [id, name] of [["", "Style's own"], ...effects])
    make(
      "button",
      {
        value: id,
        textContent: name,
        onclick: () => {
          if (look.style === "pixel" && id)
            return say(
              "Pixel Art has its own scene. Pick another style first.",
            );
          wear({ effect: id || null });
          document.querySelector("#home").scrollIntoView();
        },
      },
      effectList,
    );
}
const tabs = [...drawer.querySelectorAll("[role=tab]")];
function openTab(tab) {
  for (const other of tabs) {
    const on = other === tab;
    other.setAttribute("aria-selected", String(on));
    other.tabIndex = on ? 0 : -1;
    document.getElementById(other.getAttribute("aria-controls")).hidden = !on;
  }
}
tabs.forEach((tab, i) => {
  tab.onclick = () => openTab(tab);
  tab.onkeydown = ({ key }) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[key];
    if (!by) return;
    const next = tabs[(i + by + tabs.length) % tabs.length];
    openTab(next);
    next.focus();
  };
});
async function openDrawer() {
  if (deep.open) deep.close();
  try {
    await loadSheet();
  } catch {
    return say("The styles couldn't be downloaded. Try again.");
  }
  if (!built) buildDrawer();
  if (!drawer.matches(":popover-open")) drawer.showPopover();
  opener.setAttribute("aria-expanded", "true");
  mark();
  const current = shapes.querySelector('[aria-pressed="true"]');
  current.scrollIntoView({ block: "nearest", behavior: "instant" });
  tabs.find((tab) => tab.tabIndex === 0).focus({ preventScroll: true });
}
function closeDrawer() {
  peekAt(null);
  if (!drawer.matches(":popover-open")) return;
  drawer.hidePopover();
  opener.setAttribute("aria-expanded", "false");
  opener.focus({ preventScroll: true });
}
opener.onclick = () =>
  drawer.matches(":popover-open") ? closeDrawer() : openDrawer();
drawer.querySelector(".close").onclick = closeDrawer;
drawer.querySelector("#style-back").onclick = () => stepStyle(-1);
drawer.querySelector("#style-next").onclick = () => stepStyle(1);
const steps = document.querySelectorAll(".tools .step");
steps.forEach((step, i) => (step.onclick = () => stepStyle(i ? 1 : -1)));
drawer.querySelector("#style-mix").onclick = shuffleLook;
drawer.querySelector("#style-reset").onclick = () => wear(plain);
drawer.querySelector("#style-share").onclick = () =>
  copy(shareLook(), "Style link copied");
document.addEventListener("keydown", (event) => {
  if (
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    event.target.closest?.("input, textarea") ||
    document.querySelector("dialog[open]:not(#deep)")
  )
    return;
  if (event.key === "Escape") closeDrawer();
  else if (deep.open && event.key.toLowerCase() === "t") return;
  else if (event.key === "]") stepStyle(1);
  else if (event.key === "[") stepStyle(-1);
  else if (event.key.toLowerCase() === "t") opener.click();
  else if (event.key.toLowerCase() === "h" && !deep.open) enterHall();
});
// Hall of Styles, from hall.js. The band on the page starts when it comes near.
const hall = document.querySelector("#hall");
let hallReady;
const loadHall = () =>
  (hallReady ??= arrive(make("script", { src: "hall.js" }, document.head)));
async function enterHall() {
  try {
    await during(loadHall());
  } catch {
    hallReady = null;
    return say("The hall couldn't be downloaded. Try again.");
  }
  hallOf.enter();
}
new IntersectionObserver(
  async ([entry], watcher) => {
    if (!entry.isIntersecting) return;
    watcher.disconnect();
    try {
      await loadHall();
      hallOf.band(hall.querySelector(".wall"));
    } catch {
      hallReady = null;
    }
  },
  { rootMargin: "500px" },
).observe(hall);
hall.querySelector(".btn").onclick = enterHall;
drawer.querySelector(".to-hall").onclick = enterHall;
commands.push(
  {
    name: "Hall of Styles",
    group: "Do",
    words: "gallery wall",
    run: enterHall,
  },
  { name: "Change style and colours", group: "Do", run: openDrawer },
  { name: "Shuffle the style", group: "Do", run: shuffleLook },
  ...STYLES.map(({ id, name, note }) => ({
    name,
    group: "Style",
    words: `${note} theme`,
    run: () => wear({ style: id, layout: null, card: null, effect: null }),
  })),
);

// Hero artwork leans with the pointer, and so do cards in the styles with depth.
const leaning = [
  "3d",
  "holographic",
  "spatial-ui",
  "immersive-webgl",
  "trading-cards",
];
const poster = document.querySelector("#poster");
document.querySelector("#home").addEventListener("pointermove", (event) => {
  if (calm.matches || look.style === "pixel") return;
  poster.style.setProperty(
    "--px",
    (event.clientX / innerWidth - 0.5).toFixed(3),
  );
  poster.style.setProperty(
    "--py",
    (event.clientY / innerHeight - 0.5).toFixed(3),
  );
});
grid.addEventListener("pointermove", (event) => {
  const card = leaning.includes(look.style) && event.target.closest(".card");
  if (!card || calm.matches) return;
  const box = grid.getBoundingClientRect();
  card.style.setProperty(
    "--tx",
    (
      (event.clientX - box.left - card.offsetLeft + grid.offsetLeft) /
        card.offsetWidth -
      0.5
    ).toFixed(3),
  );
  card.style.setProperty(
    "--ty",
    (
      (event.clientY - box.top - card.offsetTop + grid.offsetTop) /
        card.offsetHeight -
      0.5
    ).toFixed(3),
  );
});

// The panels of the modular dashboard can be dragged into a new order.
let lifted = null;
grid.addEventListener("pointerdown", (event) => {
  const card = event.target.closest(".card");
  if (look.style !== "modular-dashboard" || !card || event.button) return;
  // On a phone the same gesture scrolls the page.
  if (event.pointerType === "touch") return;
  event.preventDefault();
  lifted = { card, x: event.clientX, y: event.clientY, over: card };
});
document.addEventListener("pointermove", ({ clientX, clientY }) => {
  if (!lifted) return;
  const { card, x, y, over } = lifted;
  if (!lifted.moved && Math.hypot(clientX - x, clientY - y) < 8) return;
  lifted.moved = true;
  card.classList.add("held");
  const next = document.elementFromPoint(clientX, clientY)?.closest(".card");
  if (!next || next === over) return;
  lifted.over = next;
  if (next === card || next.parentElement !== grid) return;
  const after =
    card.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING;
  next[after ? "after" : "before"](card);
});
document.addEventListener("pointerup", () => {
  if (!lifted) return;
  const { card, moved } = lifted;
  lifted = null;
  card.classList.remove("held");
  // Letting go of a panel shouldn't open it.
  if (!moved) return;
  const swallow = (event) => {
    if (grid.contains(event.target)) event.stopPropagation();
  };
  addEventListener("click", swallow, true);
  setTimeout(() => removeEventListener("click", swallow, true));
});
// Arrow keys: move through the list in the command palette, or move a panel with Alt.
grid.addEventListener("keydown", (event) => {
  const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[
    event.key
  ];
  const card = event.target.closest(".card");
  if (!by || !card) return;
  const cards = [...grid.children];
  const next = cards[cards.indexOf(card) + by];
  if (look.style === "command-palette") next?.focus();
  else if (look.style === "modular-dashboard" && event.altKey)
    (next?.[by > 0 ? "after" : "before"](card), card.focus());
  else return;
  event.preventDefault();
});

// Start with a shared link if there is one, then the visitor's last choice.
function firstLook() {
  const query = new URLSearchParams(location.search);
  if (query.has("style"))
    return {
      style: query.get("style"),
      layout: query.get("layout"),
      card: query.get("card"),
      accents: query
        .get("colors")
        ?.split("-")
        .map((c) => `#${c}`),
      bg: query.has("bg") ? `#${query.get("bg")}` : null,
      mode: query.get("mode"),
      effect: query.get("effect"),
    };
  try {
    return JSON.parse(remember("look")) ?? plain;
  } catch {
    return plain;
  }
}
const firstChoice = cleaned(firstLook());
if (JSON.stringify(firstChoice) !== JSON.stringify(plain))
  wear(firstChoice, false);
else if (root.dataset.style) applyLook();
else mark();
