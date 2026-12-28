// Works out the other half of each style: a dark version of the light ones and a light
// version of the dark ones. Hand-picked changes live in `other` in styles.mjs.
// Colours written in CAPITALS in a style's css stay the same in both modes.
const parse = (hex) => {
  let digits = hex.replace("#", "");
  if (digits.length < 6) digits = [...digits].map((d) => d + d).join("");
  const [r, g, b, a] = digits.match(/../g).map((pair) => parseInt(pair, 16));
  return { rgb: [r, g, b], alpha: a === undefined ? 1 : a / 255 };
};
const pair = (v) =>
  Math.round(Math.min(255, Math.max(0, v)))
    .toString(16)
    .padStart(2, "0");
const write = (rgb, alpha = 1) =>
  "#" + rgb.map(pair).join("") + (alpha < 1 ? pair(alpha * 255) : "");
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const luminance = (rgb) =>
  rgb
    .map((v) => v / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};
const black = [0, 0, 0],
  white = [255, 255, 255];
function readable(color, backs, target) {
  const worst = (c) => Math.min(...backs.map((back) => contrast(c, back)));
  const goal = worst(white) > worst(black) ? white : black;
  for (let k = 0; k <= 1; k += 0.04)
    if (worst(mix(color, goal, k)) >= target) return mix(color, goal, k);
  return goal;
}
const toHsl = (rgb) => {
  const [r, g, b] = rgb.map((v) => v / 255);
  const top = Math.max(r, g, b),
    low = Math.min(r, g, b),
    span = top - low,
    l = (top + low) / 2;
  if (!span) return [0, 0, l];
  const h =
    top === r
      ? ((g - b) / span + 6) % 6
      : top === g
        ? (b - r) / span + 2
        : (r - g) / span + 4;
  return [h * 60, span / (1 - Math.abs(2 * l - 1)), l];
};
const fromHsl = (h, s, l) => {
  const f = (n) => {
    const k = (n + h / 30) % 12;
    return (
      255 *
      (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))
    );
  };
  return [f(0), f(8), f(4)];
};

export const isBright = (hex) => luminance(parse(hex).rgb) > 0.2;

export function otherMode(style, vars, names) {
  const dark = luminance(parse(vars.bg).rgb) > 0.2;
  const was = Object.fromEntries(
    names.map((name) => [name, parse(vars[name])]),
  );
  const [hue, strength, depth] = toHsl(was.bg.rgb);
  const vivid = Math.max(...was.bg.rgb) - Math.min(...was.bg.rgb) > 5;
  const tint = vivid
    ? Math.min(strength, dark ? (hue > 25 && hue < 100 ? 0.16 : 0.3) : 0.6)
    : 0;
  const shade = (l) => fromHsl(hue, tint, l);
  // Keep the order of the surfaces: some styles have none, some are lifted.
  const same = (a, b) => vars[a].toLowerCase() === vars[b].toLowerCase();
  const picks = style.other ?? {};
  const bg = picks.bg ? parse(picks.bg).rgb : shade(dark ? 0.085 : 0.95);
  const [, , level] = toHsl(bg);
  const lift = (amount) =>
    picks.bg
      ? mix(bg, white, dark ? amount : amount * 8)
      : shade(dark ? level + amount : Math.min(0.99, level + amount));
  const now = {
    bg,
    surface: same("surface", "bg") ? bg : lift(dark ? 0.045 : 0.035),
    raised: same("raised", "bg") ? bg : dark ? lift(0.085) : shade(0.91),
  };
  const backs = Object.values(now);
  now.text = readable(shade(dark ? 0.95 : 0.1), backs, 9);
  now.muted = readable(mix(now.text, bg, 0.3), backs, 5);
  now.line = mix(bg, now.text, 0.16);
  // Heavy outlines stay as heavy as the text.
  const heavy = contrast(was.edge.rgb, was.text.rgb) < 1.6;
  now.edge = heavy ? now.text : mix(bg, now.text, dark ? 0.36 : 0.45);
  for (const name of ["accent", "accent2", "accent3"])
    now[name] = readable(was[name].rgb, [bg], dark ? 2.6 : 1.5);
  for (const name of names) if (picks[name]) now[name] = parse(picks[name]).rgb;
  const exact = new Map();
  for (const name of names)
    if (was[name].alpha === 1 && !name.startsWith("accent"))
      exact.set(write(was[name].rgb), now[name]);
  for (const name of ["accent", "accent2", "accent3"])
    if (!exact.has(write(was[name].rgb)))
      exact.set(write(was[name].rgb), now[name]);

  // `role` says what the colour is for: page, shadow, text or fill.
  const flip = (hex, role) => {
    if (/[A-F]/.test(hex) && hex === hex.toUpperCase()) return hex;
    const { rgb, alpha } = parse(hex);
    const [h, s, l] = toHsl(rgb);
    if (role === "page") {
      const plain = l > 0.93 || l < 0.12;
      const glow = dark ? rgb : fromHsl(h, Math.max(s, 0.5), 0.7);
      return write(
        plain
          ? alpha < 1
            ? mix(bg, now.text, 0.5)
            : bg
          : mix(bg, glow, dark ? 0.15 : 0.3),
        alpha,
      );
    }
    if (alpha < 1) {
      if (l > 0.9)
        return write(
          dark ? white : role === "shadow" ? white : black,
          alpha * (dark ? 0.16 : 1),
        );
      // Soft grey-brown shadows would glow on a dark page.
      if (role === "shadow" && dark && s < 0.35)
        return write(black, Math.min(0.5, alpha * 2.4));
      if (l < 0.1 && role !== "shadow")
        return write(dark ? white : black, alpha);
      return write(rgb, role === "shadow" && !dark ? alpha * 0.6 : alpha);
    }
    if (role === "shadow" && dark && l > 0.9) return write(white, 0.1);
    let next = exact.get(write(rgb));
    if (!next) {
      const chroma = (Math.max(...rgb) - Math.min(...rgb)) / 255;
      if (chroma < 0.2) {
        const from = toHsl(was.text.rgb)[2];
        const k = Math.min(1.1, Math.max(0, (l - from) / (depth - from)));
        next = mix(now.text, bg, k);
      } else if (dark && l > 0.72) next = fromHsl(h, Math.min(s, 0.45), 0.24);
      else if (!dark && l < 0.24) next = fromHsl(h, Math.min(s, 0.5), 0.86);
      else next = rgb;
    }
    return write(role === "text" ? readable(next, backs, 4.6) : next);
  };
  const HEX = /#[0-9a-fA-F]{3,8}\b/g;
  const turn = (value, role) =>
    String(value).replace(HEX, (hex) => flip(hex, role));

  const next = { ...vars };
  for (const [name, value] of Object.entries(vars)) {
    if (now[name])
      next[name] = write(
        now[name],
        was[name].alpha < 1
          ? dark
            ? Math.min(0.2, was[name].alpha)
            : 0.62
          : 1,
      );
    else if (name === "page") next.page = turn(value, "page");
    else if (name.startsWith("shadow")) next[name] = turn(value, "shadow");
    else next[name] = turn(value, "fill");
  }
  if (was.surface.alpha < 1 && dark) next.surface = write(white, 0.08);
  if (was.raised.alpha < 1 && dark) next.raised = write(white, 0.14);
  if (was.raised.alpha < 1 && !dark) next.raised = write(white, 0.8);
  next.btn = next.surface;
  next.hover = next.raised;
  // A text shape drawn only as a style's mark or page needs the flat colour too.
  if (vars.page === vars.bg) next.page = next.bg;
  Object.assign(next, picks);

  const roleOf = (part, clipped) => {
    const name = part.split(":")[0].trim();
    if (name === "color" || (clipped && name.startsWith("background")))
      return "text";
    return /shadow|filter/.test(name) ? "shadow" : "fill";
  };
  // Rules that change, and only the parts of them that do.
  const rules = (css) => {
    let out = "";
    for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!selector.includes("&")) continue;
      const parts = body.split(";").filter(Boolean);
      const clipped = /color:\s*transparent/.test(body);
      const ownBack = /background:[^;]*#/.test(body);
      const ownText = /(^|;)color:/.test(body);
      // Text on its own coloured patch already works in both modes.
      if (ownBack && ownText && !clipped) continue;
      const changed = parts
        .map((part) => {
          const role = roleOf(part, clipped);
          return [part, turn(part, role)];
        })
        .filter(([a, b]) => a !== b)
        .map(([, b]) => b);
      // Setting a background again would undo its clip to the letters.
      if (clipped && changed.length) changed.push("background-clip:text");
      if (changed.length) out += `${selector.trim()}{${changed.join(";")}} `;
    }
    return out;
  };
  // The changed parts of one list of declarations.
  const changes = (list) =>
    list
      .split(";")
      .map((part) => [part, turn(part, roleOf(part))])
      .filter(([a, b]) => a !== b)
      .map(([, b]) => b.trim())
      .join(";");
  return { mode: dark ? "dark" : "light", vars: next, rules, changes };
}
