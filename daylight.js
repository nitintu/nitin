// Day and night for every style: a sun and moon drawn the way the style draws,
// the animated switch between them, and a tab icon to match. Loaded after themes.js.
const isNight = () =>
  look.bg
    ? luminance(parse(look.bg)) < 0.2
    : (look.mode ?? styleOf(look.style).mode) === "dark";

// Is a point inside the style's sun? Used by the chunky styles, which draw in cells.
const insideSun = {
  square: (x, y) => Math.max(Math.abs(x), Math.abs(y)) < 27,
  diamond: (x, y) => Math.abs(x) + Math.abs(y) < 38,
  ring: (x, y) => {
    const far = Math.hypot(x, y);
    return far < 33 && (far > 23 || far < 14);
  },
  stripes: (x, y) => Math.hypot(x, y) < 32 && !(y > 0 && (y + 1) % 11 < 4),
};
function sunPath(shape) {
  const star = (count, inner, size) =>
    `M${Array.from({ length: count * 2 }, (_, i) => {
      const at = (i / count) * Math.PI,
        reach = i % 2 ? size * inner : size;
      return `${(Math.cos(at) * reach).toFixed(1)} ${(Math.sin(at) * reach).toFixed(1)}`;
    }).join("L")}Z`;
  const round = (r) =>
    `M${-r} 0a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
  return (
    {
      square: "M-27-27h54v54h-54Z",
      diamond: "M0-37L37 0L0 37L-37 0Z",
      burst: star(14, 0.72, 37),
      half: "M-37 15a37 37 0 0 1 74 0Z",
      ring: round(32) + round(22) + round(13),
      stripes: [-32, -14, -3, 8, 19]
        .map((top, i) => {
          const foot = [-16, -5, 5, 14, 24][i];
          const wide = (y) => Math.sqrt(32 * 32 - y * y).toFixed(1);
          return `M${-wide(top)} ${top}A32 32 0 0 0 ${-wide(foot)} ${foot}H${wide(foot)}A32 32 0 0 0 ${wide(top)} ${top}Z`;
        })
        .join(""),
    }[shape] ?? round(31)
  );
}
let faceCount = 0;
function drawFace(moon, skin, own = {}) {
  const { recipe, original, text } = skin;
  const { brush, finish, lens } = recipe;
  const shape = own.shape ?? recipe.sun;
  const id = `face${faceCount++}`;
  const warm = mixColors(skin.accents[1], [255, 214, 120], 0.35);
  const core = own.ink?.[0] ?? (original ? "#ffca92" : toHex(warm));
  const color = moon
    ? original
      ? "#e2f0ff"
      : toHex(mixColors(skin.accents[2], white, 0.72))
    : core;
  let body;
  if (!own.smooth && (brush === "pixel" || brush === "glyph")) {
    const disc = (x, y) => Math.hypot(x, y) < 32;
    const test = insideSun[shape] ?? disc;
    let path = "";
    for (let y = -36; y < 36; y += 6)
      for (let x = -36; x < 36; x += 6)
        if (test(x + 3, y + 3) && !(moon && Math.hypot(x - 13, y + 15) < 27))
          path +=
            brush === "glyph"
              ? `M${x} ${y}h5v2.200h-5zm0 3h5v2h-5z`
              : `M${x} ${y}h6v6h-6z`;
    body = `<path d="${path}" shape-rendering="crispEdges"/>`;
  } else {
    const path = sunPath(moon && shape === "half" ? "disc" : shape);
    // The moon is the same shape with a bite out of it.
    body =
      moon && !own.whole
        ? `<mask id="${id}m"><rect x="-60" y="-60" width="120" height="120" fill="#fff"/><circle cx="15" cy="-12" r="27" fill="#000"/></mask><path fill-rule="evenodd" d="${path}" mask="url(#${id}m)"/>`
        : `<path fill-rule="evenodd" d="${path}"/>`;
  }
  let fill = color,
    defs = "",
    extra = "",
    steps = "";
  if (moon && own.whole && !own.moonInk)
    body += `<g fill="${toHex(mixColors(parse(color), black, 0.16))}"><circle cx="-13" cy="-17" r="4"/><circle cx="12" cy="-20" r="3"/><circle cx="-22" cy="7" r="3"/></g>`;
  const inks = moon ? own.moonInk : own.ink;
  if (inks?.length > 1) {
    defs += `<linearGradient id="${id}g" x2="0" y2="1">${inks.map((c, i) => `<stop offset="${i / (inks.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient>`;
    fill = `url(#${id}g)`;
  } else if (
    ["gloss", "metal", "glass", "clay"].includes(finish) ||
    shape === "sphere"
  ) {
    defs += `<radialGradient id="${id}g" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="${color}"/><stop offset="1" stop-color="${toHex(mixColors(parse(color), skin.accents[0], 0.55))}"/></radialGradient>`;
    fill = `url(#${id}g)`;
  }
  const inked = lens === "ink" || lens === "pencil";
  if (lens === "pencil")
    steps += `<feTurbulence baseFrequency=".05" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" result="s"/>`;
  else steps += `<feOffset in="SourceGraphic" result="s"/>`;
  if (inked || finish === "wire")
    steps += `<feMorphology in="s" operator="${inked ? "dilate" : "erode"}" radius="${inked ? 2.6 : 2}" result="d"/>${
      inked
        ? `<feFlood flood-color="${toHex(mixColors(text, black, 1))}"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="s"/></feMerge>`
        : `<feComposite in="s" in2="d" operator="out"/>`
    }`;
  else if (finish === "neon")
    steps += `<feGaussianBlur in="s" stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="s"/></feMerge>`;
  else steps = lens === "pencil" ? steps : "";
  if (steps) {
    defs += `<filter id="${id}f" x="-40%" y="-40%" width="180%" height="180%">${steps}</filter>`;
    extra = ` filter="url(#${id}f)"`;
  }
  return `<defs>${defs}</defs><g fill="${fill}"${extra}>${body}</g>`;
}

// The sun sets and the moon rises in its place, inside the artwork.
const orbs = [...document.querySelectorAll(".orb")];
for (const orb of orbs) {
  orb.innerHTML = `<svg viewBox="-38 -38 76 76" aria-hidden="true"><g class="face sun"></g><g class="face moon"></g></svg>`;
  orb.onclick = ({ clientX, clientY, isTrusted }) => {
    const box = orb.getBoundingClientRect();
    const spot = [
      clientX || box.left + box.width / 2,
      clientY || box.top + box.height / 2,
    ];
    if (toggleMode(spot) && isTrusted) earn("owl");
  };
}
function drawOrbs() {
  const skin = skinNow();
  const night = isNight();
  const own = styleOf(look.style).sun ?? {};
  // A palette of your own colours the sun too.
  const dyed = look.accents ? { ...own, ink: null } : own;
  for (const orb of orbs) {
    orb.querySelector(".sun").innerHTML = drawFace(false, skin, dyed);
    orb.querySelector(".moon").innerHTML = drawFace(true, skin, dyed);
    orb.dataset.steps = ["pixel", "glyph"].includes(skin.recipe.brush);
    orb.setAttribute("aria-pressed", String(night));
    orb.dataset.hint = night ? "Bring back the sun" : "Switch to night";
  }
}

// Reveal the new page from the point that was pressed, in the shape the style uses.
let turning = null;
function sweepIn(run, [x, y]) {
  const { node, brush, lens } = recipeOf(look.style);
  root.dataset.turn = "";
  turning = document.startViewTransition(run);
  const mine = turning;
  turning.ready
    .then(() => {
      const reach = Math.hypot(
        Math.max(x, innerWidth - x),
        Math.max(y, innerHeight - y),
      );
      const corners = { square: 4, diamond: 4, hex: 6, triangle: 3 }[node];
      const shape = (size) =>
        corners
          ? `polygon(${Array.from({ length: corners }, (_, i) => {
              const at =
                (i / corners) * Math.PI * 2 -
                Math.PI / (node === "square" ? 4 : 2);
              return `${(x + Math.cos(at) * size).toFixed(1)}px ${(y + Math.sin(at) * size).toFixed(1)}px`;
            }).join()})`
          : `circle(${size}px at ${x}px ${y}px)`;
      root.animate(
        {
          clipPath: [
            shape(0),
            shape(reach * (corners ? 1 / Math.cos(Math.PI / corners) : 1)),
          ],
        },
        {
          duration: 900,
          easing:
            brush === "pixel" || brush === "glyph"
              ? "steps(14)"
              : lens === "ink"
                ? "steps(8)"
                : "cubic-bezier(.5,0,.3,1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {});
  turning.finished.finally(() => {
    if (turning === mine) delete root.dataset.turn;
  });
}
// Returns true when it has just become night.
function toggleMode(spot) {
  const night = !isNight();
  wear({ mode: night ? "dark" : "light", bg: null }, true, spot);
  blip(...(night ? [523, 392, 294] : [392, 523, 784]));
  return night;
}

// The browser tab: the alien on a tile in the style's own shape, colours and finish.
const alienRows = [
  "..x.......x..",
  "...x.....x...",
  "....xxxxx....",
  "..xxxxxxxxx..",
  ".xxxxxxxxxxx.",
  "xxx..xxx..xxx",
  "xxx..xxx..xxx",
  "xx.xxxxxxx.xx",
  "xx.xxxxxxx.xx",
  "..x.......x..",
  "..xxx...xxx..",
];
function tabIcon(skin) {
  if (skin.original && look.mode !== "dark") return "alien.svg";
  const { recipe, bg, text } = skin;
  const { node, finish, lens, brush } = recipe;
  const night = isNight();
  const accent = skin.accents[0];
  const tile = night ? mixColors(bg, accent, 0.14) : accent;
  const ink = night
    ? readable(accent, [tile], 4)
    : contrast(white, accent) >= 3
      ? white
      : mixColors(black, accent, 0.12);
  const line = toHex(night ? ink : text);
  let cells = "";
  alienRows.forEach((row, y) => {
    for (const run of row.matchAll(/x+/g))
      cells += `M${run.index} ${y}h${run[0].length}v${brush === "glyph" ? 0.72 : 1}h${-run[0].length}z`;
  });
  const board = {
    circle: '<circle cx="16" cy="16" r="16"/>',
    ring: `<circle cx="16" cy="16" r="14.800" stroke="${toHex(skin.accents[1])}" stroke-width="2.400"/>`,
    square: '<path d="M0 0h32v32H0z"/>',
    pill: '<rect width="32" height="32" rx="11"/>',
    leaf: '<path d="M0 0h20a12 12 0 0 1 12 12v20H12A12 12 0 0 1 0 20z"/>',
    hex: '<path d="M8 0h16l8 16-8 16H8L0 16z"/>',
    diamond: '<path d="M7 0h18l7 7v18l-7 7H7l-7-7V7z"/>',
    triangle: '<path d="M0 0h32v22L22 32H0z"/>',
    star: '<path d="M16 0l5 3 6 0 2 6 3 7-3 7-2 6-6 0-5 3-5-3-6 0-2-6-3-7 3-7 2-6 6 0z"/>',
    plus: '<path d="M4 0h24v4h4v24h-4v4H4v-4H0V4h4z"/>',
  }[node];
  const glossy = ["gloss", "metal", "glass", "clay"].includes(finish);
  const defs = glossy
    ? `<linearGradient id="g" x2="0" y2="1"><stop stop-color="${toHex(mixColors(tile, white, 0.45))}"/><stop offset=".55" stop-color="${toHex(tile)}"/><stop offset="1" stop-color="${toHex(mixColors(tile, skin.accents[1], 0.35))}"/></linearGradient>`
    : "";
  const hollow = finish === "wire" || finish === "neon";
  const edge =
    lens === "ink" || lens === "pencil" || hollow
      ? ` stroke="${line}" stroke-width="${hollow ? 2 : 3}"`
      : "";
  const body = ["soft", "ink"].includes(brush)
    ? ` stroke="${toHex(ink)}" stroke-width="${brush === "soft" ? 0.5 : 0.2}" stroke-linejoin="round"`
    : "";
  const lines =
    lens === "scan"
      ? `<path d="M0 6h32M0 14h32M0 22h32M0 30h32" stroke="#000" stroke-opacity=".22" stroke-width="2"/>`
      : "";
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><defs>${defs}</defs><g fill="${glossy ? "url(#g)" : toHex(tile)}"${edge}>${board}</g>${lines}<path transform="translate(4.300 6.100) scale(1.800)" fill="${toHex(ink)}"${body} d="${cells}"/></svg>`,
  )}`;
}
const tabLink = document.querySelector('link[rel="icon"]');
function redrawDaylight() {
  const skin = skinNow();
  tabLink.href = tabIcon(skin);
  drawOrbs();
}
document.addEventListener("restyle", redrawDaylight);
redrawDaylight();

// The pixel hero has its own sun, so keep the two in step.
const heroSun = document.querySelector("#sun");
heroSun.addEventListener("click", ({ isTrusted }) => {
  if (!isTrusted) return;
  // scene.min.js loads later, so its own click handler runs after this one.
  setTimeout(() => {
    const night = heroSun.getAttribute("aria-pressed") === "true";
    if (night || look.mode) wear({ mode: night ? "dark" : null });
  });
});
let hadMode = look.mode;
function matchHero() {
  const known = look.mode || hadMode;
  hadMode = look.mode;
  if (look.style !== "pixel" || !known || heroSun.hidden) return;
  const night = heroSun.getAttribute("aria-pressed") === "true";
  if (night !== (look.mode === "dark")) heroSun.click();
}
document.addEventListener("restyle", matchHero);
new MutationObserver(matchHero).observe(heroSun, {
  attributeFilter: ["hidden"],
});

document.addEventListener("keydown", (event) => {
  if (
    event.key.toLowerCase() !== "d" ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    event.target.closest?.("input, textarea") ||
    document.querySelector("dialog[open]:not(#deep)")
  )
    return;
  toggleMode();
});
commands.push({
  name: "Switch between day and night",
  group: "Do",
  words: "dark light mode theme sun moon",
  run: () => toggleMode(),
});
