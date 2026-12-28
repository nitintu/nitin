// How each style shows its projects: "layout shape". No two styles share a pair, and "own"
// means the card shape is part of the style's own css. tools/build.mjs turns this file into
// rules in themes.css and the SHAPES list in styles.js.
/* prettier-ignore */
export const cards = {
  pixel: "grid own",                 minimalism: "stagger own",
  glassmorphism: "spotlight soft",   neumorphism: "grid own",
  brutalism: "rows sharp",           "neo-brutalism": "stagger own",
  skeuomorphism: "shelf own",        flat: "grid wave",
  material: "spotlight own",         claymorphism: "grid own",
  "soft-ui": "stagger soft",         cyberpunk: "shelf own",
  "retro-futurism": "spotlight own", synthwave: "grid frame",
  vaporwave: "stagger own",          terminal: "rows window",
  hud: "compact own",                bento: "bento own",
  editorial: "magazine own",         swiss: "index own",
  bauhaus: "grid own",               memphis: "grid own",
  luxury: "magazine arch",           dark: "grid stack",
  gradient: "spotlight shard",       monochrome: "rows stack",
  "3d": "shelf own",                 isometric: "grid shard",
  organic: "stagger own",            "hand-drawn": "grid own",
  arcade: "shelf ticket",            y2k: "spotlight porthole",
  "swiss-neo-brutalism": "bento own", "art-deco": "grid own",
  "game-ui": "compact own",          crt: "grid window",
  "8-bit": "grid sharp",             "16-bit": "rows frame",
  "ascii-art": "compact own",        "frutiger-aero": "grid porthole",
  "y2k-cyber": "shelf soft",         "windows-95": "stagger own",
  "low-poly": "grid own",            "vector-arcade": "compact cut",
  "digital-grunge": "grid own",      aurora: "timeline soft",
  "liquid-glass": "shelf own",       "swiss-international": "timeline own",
  scandinavian: "stagger arch",      "japanese-minimalism": "rows own",
  "luxury-dark": "magazine frame",   modernist: "rows own",
  "monochrome-editorial": "magazine own", corporate: "grid folder",
  "digital-swiss": "bento own",      glitch: "stagger cut",
  maximalism: "grid own",            collage: "stagger own",
  risograph: "shelf stamp",          doodle: "timeline own",
  psychedelic: "grid own",           constructivism: "grid own",
  "optical-art": "grid own",         "kinetic-typography": "index own",
  "generative-art": "stagger plaque", holographic: "shelf own",
  "spatial-ui": "spotlight own",     "particle-ui": "stagger porthole",
  "wireframe-3d": "grid cut",        volumetric: "timeline arch",
  "liquid-metal": "rows plaque",     "data-visualization": "bento own",
  "modular-dashboard": "bento own",  "command-palette": "index own",
  "immersive-webgl": "spotlight cut", cottagecore: "grid own",
  solarpunk: "grid leaf",            biophilic: "stagger own",
  "fantasy-rpg": "compact own",      wuxia: "timeline own",
  gothic: "grid own",                "art-nouveau": "grid own",
  celestial: "shelf own",            oceanic: "stagger wave",
  botanical: "magazine own",         "stained-glass": "grid arch",
  "ukiyo-e": "rows wave",            blueprint: "rows cut",
  cyanotype: "stagger polaroid",     topographic: "grid plaque",
  "paper-quilling": "stagger leaf",  embroidery: "grid stitched",
  "illuminated-manuscript": "timeline plaque", cubist: "stagger shard",
  surrealist: "timeline porthole",   pointillism: "shelf porthole",
  linocut: "grid torn",              "scientific-atlas": "rows folder",
  "trading-cards": "shelf trading",  kintsugi: "spotlight plaque",
};

const pt = (list) => `polygon(${list.map((p) => p.join(" ")).join(",")})`;
const count = (n, make) =>
  Array.from({ length: n + 1 }, (_, i) => make(i / n, i));
const wobble = (i) => Math.abs((Math.sin(i * 91.7) * 4375.85) % 1);
const swell = (k) => 13 + Math.sin(k * Math.PI * 4) * 12;
const bite = (at) => `radial-gradient(circle 13px at ${at},#0000 96%,#000)`;
const bites = (...at) =>
  `mask:${at.map(bite).join(",")};mask-composite:intersect`;
const scallop = (inset) =>
  `mask:linear-gradient(#000 0 0) ${inset} no-repeat,radial-gradient(circle closest-side,#000 96%,#0000) 0 0/14px 14px round`;

// Shapes with `split` cut the picture and the text apart, and outline what is left.
// row: the picture's shape where it stands beside the text instead of above it.
export const shapes = {
  soft: {
    name: "Soft",
    note: "Big round corners",
    card: "border-radius:28px",
    row: "border-radius:28px",
  },
  sharp: {
    name: "Sharp",
    note: "Hard edges, heavy line",
    card: "border-radius:0;border:3px solid var(--edge)",
    row: "border-radius:0",
  },
  cut: {
    name: "Cut corners",
    note: "Two corners sliced off",
    split: true,
    art: "clip-path:polygon(26px 0,100% 0,100% 100%,0 100%,0 26px)",
    info: "clip-path:polygon(0 0,100% 0,100% calc(100% - 26px),calc(100% - 26px) 100%,0 100%)",
    row: "clip-path:polygon(30px 0,100% 0,100% calc(100% - 30px),calc(100% - 30px) 100%,0 100%,0 30px)",
  },
  ticket: {
    name: "Ticket",
    note: "Punched at the fold",
    split: true,
    art: bites("0 100%", "100% 100%"),
    info: `${bites("0 0", "100% 0")};border-top:2px dashed var(--edge)`,
    row: bites("0 50%", "100% 50%"),
  },
  arch: {
    name: "Arch",
    note: "A rounded doorway",
    card: "border-radius:220px 220px 14px 14px;text-align:center",
    row: "border-radius:260px 260px 10px 10px",
  },
  leaf: {
    name: "Leaf",
    note: "Two corners curl away",
    card: "border-radius:64px 10px",
    row: "border-radius:90px 12px",
  },
  polaroid: {
    name: "Polaroid",
    note: "A tilted snapshot",
    card: "padding:14px 14px 0;border-radius:3px;background:var(--raised);box-shadow:0 12px 26px #0003",
    art: "border-radius:0",
    more: "{S}:nth-child(odd){rotate:-1.1deg}{S}:nth-child(even){rotate:.9deg}{S}:hover{rotate:0deg}",
    row: "border:12px solid var(--raised);box-shadow:0 12px 26px #0003;rotate:-1deg",
  },
  folder: {
    name: "Folder",
    note: "A tab along the top",
    split: true,
    art: "border-radius:12px 12px 0 0;clip-path:polygon(0 0,38% 0,45% 22px,100% 22px,100% 100%,0 100%)",
    info: "border-radius:0 0 12px 12px",
    row: "clip-path:polygon(0 0,38% 0,45% 22px,100% 22px,100% 100%,0 100%)",
  },
  stamp: {
    name: "Stamp",
    note: "Perforated all round",
    split: true,
    art: scallop("7px 7px/calc(100% - 14px) 100%"),
    info: scallop("7px 0/calc(100% - 14px) calc(100% - 7px)"),
    row: scallop("7px 7px/calc(100% - 14px) calc(100% - 14px)"),
  },
  stack: {
    name: "Paper stack",
    note: "More sheets underneath",
    card: "margin:0 10px 10px 0;box-shadow:5px 5px 0 -1px var(--raised),5px 5px 0 0 var(--edge),10px 10px 0 -1px var(--raised),10px 10px 0 0 var(--edge)",
    row: "margin:0 0 10px;box-shadow:5px 5px 0 -1px var(--raised),5px 5px 0 0 var(--edge),10px 10px 0 -1px var(--raised),10px 10px 0 0 var(--edge)",
  },
  frame: {
    name: "Frame",
    note: "Hung like a painting",
    card: "padding:12px;border:3px double var(--edge);outline:1px solid var(--edge);outline-offset:-9px;border-radius:0",
    row: "border:3px double var(--edge);outline:1px solid var(--edge);outline-offset:6px;border-radius:0",
  },
  torn: {
    name: "Torn paper",
    note: "Ripped along the bottom",
    split: true,
    info: `padding-bottom:42px;clip-path:${pt([["0", "0"], ["100%", "0"], ...count(26, (k, i) => [`${(100 - k * 100).toFixed(1)}%`, `calc(100% - ${(wobble(i) * 13 + (i % 2) * 6).toFixed(1)}px)`])])}`,
    row: `clip-path:${pt([["0", "0"], ["100%", "0"], ...count(26, (k, i) => [`${(100 - k * 100).toFixed(1)}%`, `calc(100% - ${(wobble(i) * 13 + (i % 2) * 6).toFixed(1)}px)`])])}`,
  },
  window: {
    name: "Window",
    note: "A title bar with buttons",
    card: "padding-top:30px;background:radial-gradient(circle 5px at 18px 15px,var(--accent) 92%,#0000),radial-gradient(circle 5px at 35px 15px,var(--accent2) 92%,#0000),radial-gradient(circle 5px at 52px 15px,var(--accent3) 92%,#0000),linear-gradient(var(--raised) 30px,var(--surface) 0);border-color:var(--edge)",
    row: "border-top:26px solid var(--raised);outline:1px solid var(--edge)",
  },
  shard: {
    name: "Shard",
    note: "Sliced on a slant",
    split: true,
    art: "clip-path:polygon(0 0,100% 0,100% calc(100% - 32px),0 100%)",
    info: "margin-top:-28px;padding-top:44px;clip-path:polygon(0 32px,100% 0,100% 100%,0 100%)",
    row: "clip-path:polygon(9% 0,100% 0,91% 100%,0 100%)",
  },
  trading: {
    name: "Trading card",
    note: "Foil edge, by rarity",
    card: "padding:0;border:10px solid #0000;border-radius:18px;background:linear-gradient(var(--surface) 0 0) padding-box,linear-gradient(var(--bg) 0 0) padding-box,linear-gradient(calc(115deg + var(--tilt,0) * 1deg),var(--foil,#8d95a5,#e8ecf4,#8d95a5,#f7f9ff,#7b8394)) border-box",
    art: "border-radius:8px 8px 0 0;border-bottom:2px solid var(--edge)",
    more: "{S}:nth-child(3n+1){--foil:#B8862B,#FFE9A3,#B8862B,#FFF6D6,#9A6A18}{S}:nth-child(3n+2){--foil:#FF7AC6,#FFE27A,#7DF0C8,#7DB8FF,#C79BFF}{S}:hover{--tilt:70}",
    row: "border-radius:16px;border:8px solid var(--accent2)",
  },
  porthole: {
    name: "Porthole",
    note: "A round picture",
    card: "text-align:center",
    art: "width:min(66%,230px);aspect-ratio:1;margin:24px auto 0;border-radius:50%;border:4px solid var(--accent);flex:none",
    row: "aspect-ratio:1;border-radius:50%;border:5px solid var(--accent)",
  },
  wave: {
    name: "Wave",
    note: "The picture laps the text",
    split: true,
    art: `clip-path:${pt([["0", "0"], ["100%", "0"], ...count(24, (k) => [`${(100 - k * 100).toFixed(1)}%`, `calc(100% - ${swell(1 - k).toFixed(1)}px)`])])}`,
    info: `margin-top:-27px;padding-top:46px;clip-path:${pt([...count(24, (k) => [`${(k * 100).toFixed(1)}%`, `${(29 - swell(k)).toFixed(1)}px`]), ["100%", "100%"], ["0", "100%"]])}`,
    row: `clip-path:${pt([["0", "0"], ["100%", "0"], ...count(24, (k) => [`${(100 - k * 100).toFixed(1)}%`, `calc(100% - ${swell(1 - k).toFixed(1)}px)`])])}`,
  },
  plaque: {
    name: "Plaque",
    note: "Corners scooped out",
    split: true,
    art: bites("0 0", "100% 0").replaceAll("13px", "20px"),
    info: bites("0 100%", "100% 100%").replaceAll("13px", "20px"),
    row: bites("0 0", "100% 0", "0 100%", "100% 100%").replaceAll(
      "13px",
      "26px",
    ),
  },
  gable: {
    name: "Gable",
    note: "A pointed roof",
    split: true,
    art: "clip-path:polygon(0 38px,50% 0,100% 38px,100% 100%,0 100%)",
    row: "clip-path:polygon(0 24%,50% 0,100% 24%,100% 100%,0 100%)",
  },
  stitched: {
    name: "Stitched",
    note: "A running stitch inside",
    card: "padding:18px;outline:2px dashed var(--accent);outline-offset:-10px;border-radius:14px",
    art: "border-radius:6px",
    row: "border-radius:14px;outline:2px dashed var(--accent);outline-offset:6px",
  },
};

// Layouts where a card has its picture beside its text, on wide screens only
const beside = [
  '[data-layout="magazine"] .card.card',
  '[data-layout="rows"] .card.card',
  '[data-layout="spotlight"] .card.card:first-child:not(:only-child)',
];
const edge =
  "drop-shadow(1px 0 var(--edge)) drop-shadow(-1px 0 var(--edge)) drop-shadow(0 1px var(--edge)) drop-shadow(0 -1px var(--edge))";
export function cardRules() {
  let css = "";
  for (const [id, shape] of Object.entries(shapes)) {
    const on = `:root[data-card="${id}"]`;
    const card = `${on}:not([data-layout="index"]) .card.card`;
    if (shape.split)
      css += `${card}{padding:0;border:0;border-radius:0;background:none;box-shadow:none;clip-path:none;outline:0;overflow:visible;backdrop-filter:none;filter:${edge}}${card}:hover{filter:${edge} drop-shadow(0 10px 12px #0004)}${card}:is(:before,:after){display:none}${card} .art{margin:0;width:100%;border:0;border-radius:0}${card} .info{flex:1;background:linear-gradient(var(--surface) 0 0),var(--bg)}`;
    else
      css += `${card}{clip-path:none}${card}:is(:before,:after){display:none}${card} .art{margin:0;width:100%;border-radius:0;clip-path:none}`;
    if (shape.card) css += `${card}{${shape.card}}`;
    if (shape.art) css += `${card} .art{${shape.art}}`;
    if (shape.info) css += `${card} .info{${shape.info}}`;
    if (shape.more) css += shape.more.replaceAll("{S}", card);
    const wide = beside.map((where) => on + where);
    const all = (part) => wide.map((where) => where + part).join();
    css += `@media(min-width:901px){${all("")}{padding:0;margin:0;border:0;border-radius:0;outline:0;background:none;box-shadow:none;filter:none;rotate:none;overflow:visible;text-align:start}${all(" .art")}{width:var(--art);margin:0;border:0;border-radius:0;mask:none;clip-path:none;${shape.row}}${all(" .info")}{margin:0;padding:0;border:0;border-radius:0;background:none;mask:none;clip-path:none}}\n`;
  }
  return css;
}
