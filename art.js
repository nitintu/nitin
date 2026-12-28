// Project artwork. The pixel look uses the painted pictures. Every other style redraws
// the same icons as vector shapes, with its own colours, finish and scenery.
const artCache = new Map();
let artSkin = null;

const hueOf = ([r, g, b]) => {
  const top = Math.max(r, g, b),
    low = Math.min(r, g, b),
    span = top - low;
  if (!span) return [0, 0, top / 255];
  const hue =
    top === r
      ? ((g - b) / span + 6) % 6
      : top === g
        ? (b - r) / span + 2
        : (r - g) / span + 4;
  const light = (top + low) / 510;
  return [hue * 60, span / 255 / (1 - Math.abs(2 * light - 1)), light];
};
// Give an original ink the closest part of the style's palette, keeping its lightness.
function dyeInk(hex, [a, b, c], skin) {
  const color = parse(hex).slice(0, 3);
  const [hue, , light] = hueOf(color);
  const vivid = Math.max(...color) - Math.min(...color);
  if (light < 0.16) return mixColors(black, a, 0.16);
  if (light > 0.9) return mixColors(white, b, 0.06);
  if (vivid < 60) return mixColors(mixColors(black, a, 0.3), white, light);
  let base = c;
  if (hue >= 20 && hue < 68) base = b;
  else if (hue < 20 || hue > 325) base = mixColors(a, b, 0.55);
  else if (hue > 185) base = hue > 250 ? mixColors(a, c, 0.2) : a;
  // Very dark or pale accents still need light and shade between the shapes.
  const depth = luminance(base);
  const goal = depth < 0.03 ? 0.25 : depth > 0.8 ? -0.2 : 0;
  const shift = (light - 0.56) * 1.15 + goal;
  return shift > 0
    ? mixColors(base, white, Math.min(0.85, shift))
    : mixColors(base, black, Math.min(0.75, -shift));
}

const svgShape = (node, size) => {
  const points = (list) =>
    `<polygon points="${list.map((p) => p.map((v) => v.toFixed(1)).join()).join(" ")}"/>`;
  const around = (count, inner = 1) =>
    points(
      Array.from({ length: count }, (_, i) => {
        const at = (i / count) * Math.PI * 2 - Math.PI / 2,
          reach = i % 2 ? size * inner : size;
        return [Math.cos(at) * reach, Math.sin(at) * reach];
      }),
    );
  return {
    triangle: () => around(3),
    diamond: () => around(4),
    hex: () => around(6),
    star: () => around(18, 0.8),
    plus: () => around(4),
    square: () =>
      `<rect x="${-size}" y="${-size * 0.8}" width="${size * 2}" height="${size * 1.6}"/>`,
    pill: () =>
      `<rect x="${-size * 1.5}" y="${-size * 0.75}" width="${size * 3}" height="${size * 1.5}" rx="${size * 0.75}"/>`,
    leaf: () =>
      `<ellipse rx="${size * 1.5}" ry="${size * 0.8}" transform="rotate(-24)"/>`,
    ring: () =>
      `<circle r="${size}"/><circle r="${size * 1.25}" fill="none" stroke="currentColor" stroke-width="2"/>`,
    circle: () => `<circle r="${size}"/>`,
  }[node]();
};

function drawArt(name, index, skin) {
  const { recipe, light, bg, surface, text } = skin;
  const { finish, lens, brush, air, hill, node } = recipe;
  // Turn the palette for each project so a page of cards isn't one colour.
  const accents = [0, 1, 2].map((i) => skin.accents[(i + index) % 3]);
  const [a, b, c] = accents;
  const ink = toHex(text);
  const dyes = ICON_INKS.map((hex) => toHex(dyeInk(hex, accents, skin)));
  const neon = finish === "neon",
    wire = finish === "wire",
    inked = lens === "ink",
    drawn = lens === "pencil",
    pixel = lens === "pixel" || recipe.brush === "pixel";

  // Scenery
  const pale = mixColors(bg, white, 0.35);
  const deep = mixColors(bg, black, 0.35);
  const top = light ? mixColors(pale, a, 0.42) : deep;
  const foot = light ? mixColors(pale, a, 0.14) : mixColors(deep, a, 0.5);
  const flat = ["plain", "paper", "dots", "checks"].includes(air);
  let scene = `<rect width="192" height="108" fill="${flat ? toHex(mixColors(top, foot, 0.5)) : "url(#sky)"}"/>`;
  const line = toHex(
    light ? mixColors(top, a, 0.5) : mixColors(foot, white, 0.3),
  );
  const tiles = {
    dots: [9, `<circle cx="4.5" cy="4.5" r="1.7"/>`],
    paper: [8, `<rect width="8" height=".7"/>`],
    lines: [4, `<rect width="4" height="1"/>`],
    grid: [12, `<path d="M0 0h12v.8H.8V12H0z"/>`],
    checks: [24, `<path d="M0 0h12v24h12V12H0z"/>`],
  }[air];
  let defs = `<linearGradient id="sky" x2="0" y2="1"><stop stop-color="${toHex(top)}"/><stop offset="1" stop-color="${toHex(foot)}"/></linearGradient>`;
  if (tiles) {
    defs += `<pattern id="air" width="${tiles[0]}" height="${tiles[0]}" patternUnits="userSpaceOnUse" fill="${line}">${tiles[1]}</pattern>`;
    scene += `<rect width="192" height="108" fill="url(#air)" opacity="${air === "checks" ? 0.3 : 0.5}"/>`;
  }
  if (air === "rays")
    for (let i = 0; i < 16; i++)
      scene += `<path d="M96 60L300 40V72z" fill="${line}" opacity=".28" transform="rotate(${i * 22.5} 96 60)"/>`;
  if (air === "bands")
    for (let i = 0; i < 5; i++)
      scene += `<rect y="${i * 21.6}" width="192" height="21.6" fill="${toHex(mixColors(top, foot, i / 4))}"/>`;
  if (air === "stars" || air === "dither")
    for (let i = 0; i < 40; i++)
      scene += `<rect x="${(chance(i + index * 50) * 192) | 0}" y="${(chance(i * 3 + index) * 80) | 0}" width="1.4" height="1.4" fill="${line}"/>`;
  if (air === "glow") {
    defs += `<radialGradient id="glow"><stop stop-color="${toHex(mixColors(b, white, 0.3))}"/><stop offset="1" stop-color="${toHex(b)}" stop-opacity="0"/></radialGradient>`;
    scene += `<circle cx="96" cy="50" r="86" fill="url(#glow)" opacity=".7"/>`;
  }
  const badge = toHex(
    light ? mixColors(pale, b, 0.45) : mixColors(deep, b, 0.38),
  );
  scene += `<g transform="translate(96 54)" fill="${wire || neon ? "none" : badge}" ${wire || neon ? `stroke="${toHex(b)}" stroke-opacity=".6"` : ""} color="${badge}" ${inked ? `stroke="${ink}" stroke-width="2.5"` : ""}>${svgShape(node, 43)}</g>`;
  for (const [level, shade, size] of [
    [82, light ? mixColors(pale, a, 0.55) : mixColors(deep, a, 0.32), 1],
    [95, light ? mixColors(a, white, 0.1) : mixColors(deep, a, 0.12), 4],
  ]) {
    let path = "M-2 110";
    for (let x = -2; x <= 194; x += 2)
      path += `L${x} ${(level - outlines[hill](x * 0.8 + 900 + index * 37, size) * 8).toFixed(1)}`;
    scene += `<path d="${path}L194 110z" fill="${toHex(wire ? deep : shade)}" ${wire || neon ? `stroke="${toHex(size === 1 ? c : a)}"` : inked || drawn ? `stroke="${ink}" stroke-width="2"` : ""}/>`;
  }

  // The icon, one shape at a time
  const shapes = ICONS[name];
  const each = (draw) =>
    shapes.map(([tint, path, width]) => draw(dyes[tint], path, width)).join("");
  const around = (color, extra) =>
    each((_, path, width) =>
      width
        ? `<path d="${path}" fill="none" stroke="${color}" stroke-width="${width + extra}"/>`
        : `<path d="${path}" fill="${color}" stroke="${color}" stroke-width="${extra}"/>`,
    );
  const solid = (plump = 0) =>
    each((color, path, width) =>
      width
        ? `<path d="${path}" fill="none" stroke="${color}" stroke-width="${width + plump}"${plump ? ' stroke-linecap="round"' : ""}/>`
        : `<path d="${path}" fill="${color}"${plump ? ` stroke="${color}" stroke-width="${plump}"` : ""}/>`,
    );
  const outlinesOnly = (weight, fill) =>
    each((color, path, width) => {
      const bright = toHex(readable(parse(color), [deep], 4));
      return width
        ? `<path d="${path}" fill="none" stroke="${bright}" stroke-width="${Math.min(width, 2.4)}"/>`
        : `<path d="${path}" fill="${fill ? toHex(mixColors(deep, parse(color), 0.3)) : toHex(deep)}" stroke="${bright}" stroke-width="${weight}"/>`;
    });
  const shadow = (x, y, strength) =>
    `<g transform="translate(${x} ${y})" opacity="${strength}" filter="url(#soft)">${around("#000", 2)}</g>`;
  defs += `<filter id="soft" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur stdDeviation="3"/></filter>`;
  const lit = (blur, shine, sharp, tone) =>
    `<filter id="lit" color-interpolation-filters="sRGB" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur in="SourceAlpha" stdDeviation="${blur}" result="b"/><feSpecularLighting in="b" surfaceScale="${blur * 2}" specularConstant="${shine}" specularExponent="${sharp}" lighting-color="${tone}" result="s"><feDistantLight azimuth="235" elevation="48"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s"/><feDiffuseLighting in="b" surfaceScale="${blur * 1.4}" diffuseConstant="1.3" lighting-color="#fff" result="d"><feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting><feBlend in="d" in2="SourceGraphic" mode="multiply" result="m"/><feComposite in="m" in2="SourceAlpha" operator="in" result="m"/><feMerge><feMergeNode in="m"/><feMergeNode in="s"/></feMerge></filter>`;

  let icon;
  if (inked)
    icon = `<g transform="translate(5 5)">${around(ink, 6)}</g>${around(ink, 6)}${solid()}`;
  else if (drawn) {
    defs += `<filter id="wobble" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feTurbulence baseFrequency=".035" numOctaves="2" seed="${index}"/><feDisplacementMap in="SourceGraphic" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>`;
    icon = `<g filter="url(#wobble)">${around(ink, 3.4)}${solid()}</g>`;
  } else if (neon) {
    defs += `<filter id="neon" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
    icon = `<g filter="url(#neon)">${outlinesOnly(1.8, true)}</g>`;
  } else if (wire) icon = outlinesOnly(1.3, false);
  else if (finish === "glass")
    icon = `${shadow(2, 6, 0.3)}<g opacity=".82">${each((color, path, width) =>
      width
        ? `<path d="${path}" fill="none" stroke="${color}" stroke-width="${width}"/>`
        : `<path d="${path}" fill="${color}" stroke="#fff" stroke-opacity=".75" stroke-width=".8"/>`,
    )}</g>`;
  else if (finish === "clay") {
    defs += lit(2.4, 0.5, 32, "#fff");
    icon = `${shadow(3, 7, 0.28)}<g filter="url(#lit)">${solid(3.2)}</g>`;
  } else if (finish === "gloss") {
    defs += lit(1.6, 1, 60, "#fff");
    icon = `${shadow(3, 6, 0.4)}<g filter="url(#lit)">${solid(1)}</g>`;
  } else if (finish === "metal") {
    defs += lit(1, 1, 45, toHex(mixColors(b, white, 0.6)));
    icon = `${shadow(2, 5, 0.5)}<g filter="url(#lit)">${solid()}</g>`;
  } else if (finish === "toon")
    icon = `${shadow(0, 5, 0.25)}${around(toHex(mixColors(black, a, 0.35)), 3)}${solid()}`;
  else if (finish === "flat") icon = solid();
  else icon = `${shadow(3, 6, 0.3)}${solid()}`;

  if (lens === "poster")
    icon = `<g transform="translate(-4 0)" opacity=".8">${around(toHex(c), 1)}</g><g transform="translate(4 0)" opacity=".8">${around(toHex(a), 1)}</g>${solid()}`;
  if (pixel && !neon) {
    icon = `<g shape-rendering="crispEdges">${around(toHex(mixColors(black, a, 0.12)), 6)}${solid()}</g>`;
    scene = `<g shape-rendering="crispEdges">${scene}</g>`;
  }
  let over = "";
  if (lens === "scan") {
    defs += `<pattern id="scan" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000"/></pattern>`;
    over = `<rect width="192" height="108" fill="url(#scan)" opacity=".28"/>`;
  }
  if (lens === "paper") {
    defs += `<filter id="grain"><feTurbulence baseFrequency=".9" numOctaves="2"/><feColorMatrix values="0 0 0 0 .3 0 0 0 0 .25 0 0 0 0 .2 0 0 0 .9 -.35"/></filter>`;
    over = `<rect width="192" height="108" filter="url(#grain)" opacity=".45"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="768" height="432" viewBox="0 0 192 108"><defs>${defs}</defs>${scene}<g transform="translate(96 54) scale(.84) translate(-96 -54)" stroke-linejoin="round">${icon}</g>${over}</svg>`;
}

// app.js calls this for every picture it shows.
artFor = (project) => {
  artSkin ??= skinNow();
  // A picture without shapes in icons.js is shown as it is, in every style.
  const name = project.image.match(/([\w-]+)\.\w+$/)?.[1];
  if (artSkin.painted || typeof ICONS === "undefined" || !ICONS[name])
    return project.image;
  let picture = artCache.get(project);
  if (!picture) {
    picture =
      "data:image/svg+xml," +
      encodeURIComponent(drawArt(name, projects.indexOf(project), artSkin));
    artCache.set(project, picture);
  }
  return picture;
};
document.addEventListener("restyle", () => {
  artSkin = skinNow();
  artCache.clear();
  for (const image of document.querySelectorAll("img[data-art]")) {
    image.src = artFor(projects[image.dataset.art]);
    awaitImage(image);
  }
});
