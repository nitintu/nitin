// Styles 86 to 100: crafts, prints and paintings. Same format as styles.more.mjs.
import {
  SANS,
  CODE,
  GARAMOND,
  JOST,
  none,
  svg,
  draw,
  tile,
  chance,
  list,
  n1,
  blend,
  fern,
  star,
  CLIP,
  over,
} from "./styles.more.mjs";

const turn = (x, y, r, deg) =>
  `${n1(x + Math.cos((deg * Math.PI) / 180) * r)} ${n1(y + Math.sin((deg * Math.PI) / 180) * r)}`;
// A slice of a ring
const slice = (x, y, inner, outer, from, to) =>
  `M${turn(x, y, inner, from)}L${turn(x, y, outer, from)}A${outer} ${outer} 0 0 1 ${turn(x, y, outer, to)}L${turn(x, y, inner, to)}A${inner} ${inner} 0 0 0 ${turn(x, y, inner, from)}z`;
// A rolled strip of paper: a spiral, seen from its edge
const coil = (x, y, r, color, rounds = 4, from = 0, squash = 1) =>
  `<path d='M${list(rounds * 14 + 1, (i) => {
    const k = i / (rounds * 14);
    const at = from + k * rounds * 360;
    return `${n1(x + Math.cos((at * Math.PI) / 180) * r * k)} ${n1(y + Math.sin((at * Math.PI) / 180) * r * k * squash)}`;
  }).join("L")}' fill='none' stroke='${color}' stroke-width='2.6'/>`;
// A closed, uneven ring, like a contour line on a map
const contour = (x, y, r, seed) =>
  `M${list(40, (i) => {
    const at = (i / 40) * Math.PI * 2;
    const reach =
      r *
      (1 +
        Math.sin(at * 2 + seed) * 0.16 +
        Math.sin(at * 3 + seed * 2.3) * 0.1 +
        Math.sin(at * 5 + seed) * 0.03);
    return `${n1(x + Math.cos(at) * reach * 1.15)} ${n1(y + Math.sin(at) * reach)}`;
  }).join("L")}z`;
// Little round dots, one path per colour. `ink` picks the colour for a place, or none.
const stipple = (amount, ink, size = 2.1) => {
  const inks = {};
  for (let i = 0; i < amount; i++) {
    // Spread evenly, without a visible grid
    const x = ((i * 0.7548776662) % 1) * 200,
      y = ((i * 0.569840291) % 1) * 200;
    const color = ink(x, y, i);
    if (color) inks[color] = (inks[color] ?? "") + `M${n1(x)} ${n1(y)}h.1`;
  }
  return Object.entries(inks)
    .map(
      ([color, path]) =>
        `<path d='${path}' stroke='${color}' stroke-width='${size * 2}' stroke-linecap='round'/>`,
    )
    .join("");
};
// A crack: a line that wanders from one place to another
const crack = (x1, y1, x2, y2, seed, bends = 6) =>
  `M${list(bends + 1, (i) => {
    const k = i / bends,
      off = i && i < bends ? (chance(seed + i * 3) - 0.5) * 22 : 0;
    const long = Math.hypot(x2 - x1, y2 - y1);
    return `${n1(x1 + (x2 - x1) * k + ((y2 - y1) / long) * off)} ${n1(y1 + (y2 - y1) * k - ((x2 - x1) / long) * off)}`;
  }).join("L")}`;
const JEWELS = [
  "#C2183C",
  "#1F4FD1",
  "#E8A020",
  "#12845A",
  "#7A2FC0",
  "#1AA0B8",
];

export default [
  {
    id: "stained-glass",
    name: "Stained Glass",
    note: "Jewel-coloured panes, lead lines, light",
    group: "Craft",
    c: "#0d0a18 #171226 #221a36 #fbf3e2 #c9bdd6 #3a2f55 #6f5fa0 #ffb938 #ff4d6d #3fd0c0",
    f: [GARAMOND, "'Cinzel Decorative', Georgia, serif", GARAMOND],
    r: "4px 4px 4px 4px",
    page: `${tile("<g fill='none' stroke='#221a36' stroke-width='3'><path d='M60 0L120 60 60 120 0 60z'/><circle cx='60' cy='60' r='26'/><path d='M60 34V0M60 86v34M34 60H0M86 60h34'/></g>", 120)},radial-gradient(circle at 80% 10%,#7a2fc077,#0000 40%),radial-gradient(circle at 10% 40%,#1f4fd166,#0000 42%),radial-gradient(circle at 70% 90%,#c2183c55,#0000 45%),#0d0a18`,
    vars: {
      bw: "3px",
      h1: 0.74,
      h2: 0.8,
      track: "-.02em",
      "shadow-box": "0 0 40px #7a2fc044",
    },
    css: `& body{font-size:20px} & :is(.info span,.more,p,li){font-size:max(1em,18px)} & :is(h1,h2){background:linear-gradient(100deg,#ffb938,#ff7a5c 35%,#d58bff 70%,#6fd6ff);${CLIP}} & .art:after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(115deg,#0000 30%,#FFF3C955 45%,#0000 60%) 120% 0/260% 100% no-repeat;transition:background-position .9s} & .card:hover .art:after{background-position:-20% 0} & .card:hover{box-shadow:0 0 44px #ffb93855}`,
    live: "panes",
    sun: { spot: "36 36 28", ink: "#ffe9a8 #ffb938", layer: 12, shape: "disc" },
    poster: [
      draw(
        `<g stroke='#0D0A18' stroke-width='3.5'><path d='M4 200V96Q4 4 100 4t96 92v104z' fill='#2A1B52'/>${list(
          12,
          (i) =>
            `<path d='${slice(100, 100, 60, 92, i * 30, i * 30 + 30)}' fill='${JEWELS[i % 6]}'/>`,
        ).join(
          "",
        )}${list(12, (i) => `<path d='${slice(100, 100, 31, 60, i * 30 + 15, i * 30 + 45)}' fill='${blend(JEWELS[(i * 5 + 2) % 6], "#ffffff", 0.22).toUpperCase()}'/>`).join("")}${list(12, (i) => `<circle cx='${turn(100, 100, 76, i * 30 + 15).replace(" ", "' cy='")}' r='8' fill='${JEWELS[(i + 3) % 6]}'/>`).join("")}</g>`,
      ),
    ],
  },
  {
    id: "ukiyo-e",
    name: "Ukiyo-e",
    note: "Woodblock waves on textured paper",
    group: "Craft",
    c: "#efe3c8 #f7eed8 #fbf5e5 #14233d #4c566a #d5c5a0 #8f8767 #1f4e79 #c8452f #7a9a8c",
    f: [GARAMOND, "'Zen Antique', Georgia, serif", GARAMOND],
    r: "0 0 0 0",
    page: `${tile("<filter id='p'><feTurbulence type='fractalNoise' baseFrequency='.006 .4' numOctaves='3'/><feColorMatrix values='0 0 0 0 .5 0 0 0 0 .4 0 0 0 0 .2 0 0 0 .7 -.28'/></filter><rect width='400' height='400' filter='url(#p)' opacity='.35'/>", 400)},linear-gradient(#e2d9c2,#efe3c8 30%,#f2dfbd)`,
    vars: { bw: "2px", weight: 400, h1: 0.84, h2: 0.92, track: "-.02em" },
    css: `& body{font-size:20px} & :is(.info span,.more,p,li){font-size:max(1em,18px)} & .block+.block{border-top:0;background:${svg(`<g fill='none' stroke='#1f4e79' stroke-width='1.6'>${[0, 40].map((x) => `<path d='M${x} 20a20 20 0 0 1 40 0M${x + 7} 20a13 13 0 0 1 26 0M${x + 14} 20a6 6 0 0 1 12 0'/>`).join("")}</g>`, 80, 21)} 0 0/80px 21px repeat-x} & #poster i:nth-of-type(2){animation:patrol 13s ease-in-out infinite alternate}`,
    sun: { spot: "56 8 30", ink: "#c8452f", layer: 1 },
    poster: [
      draw(
        `<path d='M0 0h200v200H0z' fill='#E9D9B4'/><path d='M0 0h200v40H0z' fill='#1F4E79' opacity='.3'/><path d='M60 130l40-46 12-6 12 6 42 46z' fill='#3E6A8E'/><path d='M100 84l12-6 12 6 10 12-8-3-7 7-8-8-8 7-6-6-6 4z' fill='#FBF5E5'/><path d='M0 128h200v72H0z' fill='#8FB3B8'/>`,
        "0 0 100 100",
        "border:4px solid #14233D",
      ),
      draw(
        `<path d='M0 170q40-26 84-12t116-12v54H0z' fill='#2F6690'/><path d='M0 170q40-26 84-12t116-12' fill='none' stroke='#FBF5E5' stroke-width='4'/><path d='M10 184q40-16 80-4t100-10' fill='none' stroke='#FBF5E5' stroke-width='2'/>`,
        "-4 4 108 94",
      ),
      draw(
        `<path d='M0 200V84C10 44 48 26 88 34c30 6 48 28 46 50-10-16-24-20-36-14 14 4 20 16 18 28-10-12-22-12-30-4 10 6 12 16 8 24-10-8-20-6-24 2 14 30 60 52 130 46v34z' fill='#1F4E79' stroke='#14233D' stroke-width='3'/><path d='M8 196c-6-60 10-128 72-138M26 198c-8-50 4-98 40-116M46 198c-8-34-4-58 14-76M66 200c-10-24-8-40 2-52' fill='none' stroke='#7FA8C4' stroke-width='3'/><g fill='#FBF5E5' stroke='#14233D' stroke-width='1.6'>${[
          [60, 34, 9],
          [76, 30, 10],
          [94, 34, 10],
          [110, 42, 9],
          [122, 54, 9],
          [131, 68, 8],
          [134, 82, 6],
          [96, 66, 7],
          [108, 74, 7],
          [116, 86, 6],
          [86, 92, 6],
          [94, 102, 6],
          [40, 40, 7],
          [24, 52, 6],
        ]
          .map(([x, y, r]) => `<circle cx='${x}' cy='${y}' r='${r}'/>`)
          .join(
            "",
          )}</g><g fill='#FBF5E5'>${list(11, (i) => `<circle cx='${n1(130 + chance(i) * 34)}' cy='${n1(48 + chance(i + 20) * 56)}' r='${n1(1.4 + chance(i + 40) * 1.8)}'/>`).join("")}</g><path d='M168 12h20v44h-20z' fill='#C8452F'/><path d='M173 18h10M178 18v14M172 26h12M174 38h8v10h-8z' stroke='#FBF5E5' stroke-width='2' fill='none'/>`,
      ),
    ],
  },
  {
    id: "blueprint",
    name: "Blueprint",
    note: "Engineering grid, fine lines, annotations",
    group: "Craft",
    c: "#0f3f86 #154a98 #1d56aa #f4f9ff #c3d9f7 #3f74bd #8fb6ea #ffffff #ffd75e #8fe3ff",
    f: [CODE, "'Architects Daughter', 'Comic Sans MS', cursive", CODE],
    r: "0 0 0 0",
    page: `${tile("<path d='M0 .5h120M.5 0v120' stroke='#4b83cf' stroke-width='1'/><path d='M0 24.5h120M0 48.5h120M0 72.5h120M0 96.5h120M24.5 0v120M48.5 0v120M72.5 0v120M96.5 0v120' stroke='#24599f' stroke-width='1'/>", 120)},#0f3f86`,
    vars: {
      weight: 400,
      h1: 0.86,
      h2: 0.95,
      track: "-.03em",
      mark: '"§"',
      "mark-on": "inline",
    },
    css: `& #projects{counter-reset:part} & .info{counter-increment:part} & .info small:before{content:"DWG-0" counter(part) "  ";color:var(--ink-accent2)} & h2:after{content:"";display:block;height:9px;margin-top:12px;border:solid var(--edge);border-width:0 1px;background:linear-gradient(var(--edge) 0 0) center/100% 1px no-repeat} & .btn{border-style:dashed} & .primary{border-style:solid} & #poster i:nth-of-type(2){animation:spin 60s linear infinite}`,
    other: { accent: "#1d56aa", accent2: "#b07a10", accent3: "#1f7fa8" },
    sun: {
      spot: "66 4 27",
      ink: "#ffd75e",
      layer: 3,
      shape: "ring",
    },
    poster: [
      draw(
        `<g fill='none' stroke='#f4f9ff' stroke-width='1.6'><rect x='16' y='62' width='132' height='92' rx='6'/><rect x='24' y='70' width='116' height='76'/><path d='M2 170h160l-12-16H14zM60 162h44'/><path d='M24 82h116M32 92h40v44H32zM80 92h52M80 102h44M80 112h52M80 122h30'/><circle cx='52' cy='114' r='14'/><path d='M38 114h28M52 100v28' stroke-dasharray='3 2'/></g><g stroke='#8fe3ff' stroke-width='1' fill='none'><path d='M16 56V40M148 56V40M16 46h132M22 43l-6 3 6 3M142 43l6 3-6 3M156 62h18M156 154h18M168 62v92M165 68l3-6 3 6M165 148l3 6 3-6'/></g><g fill='#8fe3ff' font-family='monospace' font-size='9'><path d='M66 38h32v14H66z' fill='#0f3f86'/><text x='69' y='49'>1280 px</text><text x='176' y='112' transform='rotate(90 176 112)'>800</text></g><path d='M118 96l22-16' stroke='#ffd75e' stroke-width='1'/><g stroke='#8fb6ea' fill='none' stroke-width='1.2'><path d='M4 184h192v14H4zM60 184v14M130 184v14'/></g><g fill='#c3d9f7' font-family='monospace' font-size='7'><text x='8' y='194'>N. T. U.</text><text x='66' y='194'>FRONT END</text><text x='136' y='194'>SCALE 1:1</text></g>`,
      ),
      draw(
        `<g fill='none' stroke='#8fb6ea' stroke-width='1.6'><circle cx='100' cy='100' r='90' stroke-dasharray='6 5'/><circle cx='100' cy='100' r='70'/><path d='M100 4v30M100 166v30M4 100h30M166 100h30'/>${list(12, (i) => `<path d='M100 30v12' transform='rotate(${i * 30} 100 100)'/>`).join("")}</g>`,
        "2 2 30 30",
      ),
    ],
  },
  {
    id: "cyanotype",
    name: "Cyanotype",
    note: "Sun-printed blue with white silhouettes",
    group: "Craft",
    c: "#0a2a55 #0f3568 #15427c #f6fbff #b9cde6 #26508a #6b93c6 #bfe0ff #f3e3b8 #7fc4ea",
    f: [GARAMOND, "Cormorant, Georgia, serif", GARAMOND],
    r: "2px 2px 2px 2px",
    page: `${tile("<filter id='w'><feTurbulence type='fractalNoise' baseFrequency='.004 .006' numOctaves='4' seed='4'/><feColorMatrix values='0 0 0 0 .35 0 0 0 0 .58 0 0 0 0 .85 0 0 0 1.4 -.6'/></filter><rect width='700' height='700' filter='url(#w)' opacity='.4'/>", 700)},#0a2a55`,
    vars: {
      weight: 700,
      h1: 1.06,
      h2: 1.12,
      track: "-.03em",
      "shadow-card": "0 14px 34px #04142d88",
      "shadow-box": "0 14px 34px #04142d88",
    },
    css: `& body{font-size:20px} & :is(.info span,.more,p,li){font-size:max(1em,18px)} & h1{font-style:italic} & .art img{filter:grayscale(1) sepia(1) hue-rotate(172deg) saturate(3.4) brightness(.92) contrast(1.15)} & .card:hover .art img{filter:none}`,
    other: { accent: "#2a62a8", accent2: "#a07a2c", accent3: "#2f86b5" },
    sun: { spot: "61 9 26", ink: "#f6fbff", layer: 2 },
    poster: [
      draw(
        `<defs><filter id='b' x='-10%' y='-10%' width='120%' height='120%'><feTurbulence baseFrequency='.03' numOctaves='3'/><feDisplacementMap in='SourceGraphic' scale='16' xChannelSelector='R' yChannelSelector='G'/></filter></defs><path d='M4 4h192v192H4z' fill='#F3EDDA'/><path d='M16 14h166v170H16z' fill='#0B3A78' filter='url(#b)'/><path d='M26 26h148v148H26z' fill='#0A2F66' filter='url(#b)'/>`,
      ),
      "0 0 1 1; opacity:0",
      draw(
        `<defs><filter id='g'><feGaussianBlur stdDeviation='1.6'/></filter></defs><g filter='url(#g)' opacity='.5'>${fern(74, 172, 134, -26, "#BFE0FF", 12)}</g>${fern(70, 170, 134, -26, "#F6FBFF", 13)}${fern(104, 172, 92, 20, "#D4E8FB", 10)}<g fill='none' stroke='#F6FBFF' stroke-width='1.6'><path d='M146 172q-6-40 2-74'/>${list(14, (i) => `<path d='M148 98l${turn(0, 0, 24, i * 25.7)}'/>`).join("")}</g><g fill='#F6FBFF'>${list(14, (i) => `<circle cx='${turn(148, 98, 25, i * 25.7).replace(" ", "' cy='")}' r='2.6'/>`).join("")}<path d='M146 150q-22-2-26-22 20 2 26 22zM147 138q18-4 22-20-18 2-22 20z' opacity='.85'/></g>`,
      ),
    ],
  },
  {
    id: "topographic",
    name: "Topographic",
    note: "Contour lines and elevation layers",
    group: "Craft",
    c: "#eef0e3 #f8f9f0 #ffffff #24332b #586559 #d3d9c4 #93a084 #2f7a55 #c8642e #3f7fa6",
    f: [SANS, "'Barlow Condensed', Arial, sans-serif", CODE],
    r: "6px 10px 10px 6px",
    page: `${tile(
      `<g fill='none' stroke='#d3dcc2' stroke-width='1.4'>${[
        [170, 190, 1],
        [470, 420, 4],
      ]
        .map(([x, y, seed]) =>
          list(
            8,
            (i) => `<path d='${contour(x, y, 16 + i * 17, seed + i * 0.09)}'/>`,
          ).join(""),
        )
        .join("")}</g>`,
      640,
    )},#eef0e3`,
    vars: {
      h1: 1.16,
      h2: 1.2,
      track: "-.03em",
      "shadow-card": "0 10px 24px #24332b1f",
      "shadow-box": "0 10px 24px #24332b1f",
    },
    css: `& :is(h1,h2){text-transform:uppercase} & h2:after{content:"12.97° N  77.59° E";display:block;margin-top:8px;font:12px var(--mono);letter-spacing:.08em;color:var(--muted);text-transform:none}`,
    live: "contours",
    sun: { spot: "74 2 24", ink: "#f0b23c", layer: 9 },
    poster: [
      draw(
        list(9, (i) => {
          const k = i / 8;
          const color =
            k < 0.5
              ? blend("#9cc7a0", "#e6dca0", k * 2)
              : blend("#e6dca0", "#c8642e", k * 2 - 1);
          return `<path d='${contour(96 + i * 1.5, 110 - i * 3, 88 - i * 9.4, 1 + i * 0.12)}' fill='${color.toUpperCase()}' stroke='#24332B' stroke-opacity='.5' stroke-width='${i % 4 ? 0.8 : 1.8}'/>`;
        }).join("") +
          `<path d='M34 168q30-30 52-24t44-46' fill='none' stroke='#C2183C' stroke-width='2.4' stroke-dasharray='6 5'/><path d='M106 92l8-14 8 14z' fill='#24332B'/><g font-family='monospace' font-size='8' fill='#24332B'><text x='124' y='90'>812 m</text></g>`,
      ),
    ],
  },
  {
    id: "paper-quilling",
    name: "Paper Quilling",
    note: "Rolled strips, layered curves, soft shadows",
    group: "Craft",
    c: "#fdf4ec #ffffff #fff9f2 #3d2b3a #75606f #f1dfd2 #cdb1a4 #d6477c #3f9fa3 #e89a2c",
    f: ["Comfortaa, Arial, sans-serif", "Comfortaa, Arial, sans-serif", JOST],
    r: "99px 36px 30px 99px",
    page: `${tile(
      `<g opacity='.35'>${[
        [50, 60, 30, "#f3cdd9"],
        [190, 130, 40, "#cfe6e4"],
        [90, 220, 34, "#f7e0bd"],
      ]
        .map(([x, y, r, c]) => coil(x, y, r, c, 5))
        .join("")}</g>`,
      280,
    )},#fdf4ec`,
    vars: {
      h1: 0.86,
      h2: 0.9,
      track: "-.05em",
      "shadow-card":
        "0 2px #e7cfc2,0 5px #f6e6da,0 7px #e7cfc2,0 16px 24px #3d2b3a26",
      "shadow-btn": "0 2px #e7cfc2,0 5px 8px #3d2b3a26",
      "shadow-box":
        "0 2px #e7cfc2,0 5px #f6e6da,0 7px #e7cfc2,0 16px 24px #3d2b3a26",
    },
    css: `& #poster i{filter:drop-shadow(2px 4px 2px #3D2B3A44)} & #poster i:nth-of-type(2){animation:sway2 7s ease-in-out infinite alternate;transform-origin:50% 100%} @keyframes sway2{from{transform:rotate(-2deg)}to{transform:rotate(2deg)}} & .card:hover{transform:translateY(-6px) rotate(-.6deg)}`,
    sun: { spot: "66 3 28", ink: "#f2b84b #e89a2c", layer: 4 },
    poster: [
      draw(
        `<path d='M4 178q50-26 96-12t96-8v38H4z' fill='#DDF0E4'/>${coil(30, 176, 17, "#5AA873", 4)}${coil(66, 182, 14, "#3F9FA3", 4)}${coil(150, 178, 18, "#5AA873", 4, 90)}${coil(182, 184, 12, "#8CC63F", 3)}${coil(116, 186, 11, "#8CC63F", 3)}`,
      ),
      draw(
        `<g fill='none' stroke='#5AA873' stroke-width='3'><path d='M96 180q-6-40 2-84'/><path d='M96 160q-30 0-36-26 28-2 36 26M97 144q26-4 32-28-26 2-32 28'/><path d='M74 144q8 8 18 12M112 128q-6 8-13 12'/></g>${list(
          8,
          (i) => {
            const [x, y] = turn(98, 70, 34, i * 45)
              .split(" ")
              .map(Number);
            return `<g transform='rotate(${i * 45 + 90} ${x} ${y})'>${coil(x, y, 17, ["#D6477C", "#EE8CB0"][i % 2], 4, 0, 1.25)}<ellipse cx='${x}' cy='${y}' rx='17.5' ry='21.5' fill='${["#D6477C", "#EE8CB0"][i % 2]}' fill-opacity='.16' stroke='${["#D6477C", "#EE8CB0"][i % 2]}' stroke-width='2.6'/></g>`;
          },
        ).join(
          "",
        )}<circle cx='98' cy='70' r='14' fill='#FFF3D6'/>${coil(98, 70, 14, "#E89A2C", 5)}`,
      ),
      draw(
        `${coil(100, 60, 30, "#3F9FA3", 5)}${coil(66, 118, 26, "#7CC4C6", 4)}${coil(134, 118, 26, "#7CC4C6", 4, 180)}<path d='M100 90q-4 40 0 80' stroke='#5AA873' stroke-width='5' fill='none'/>`,
        "4 34 34 50",
      ),
    ],
  },
  {
    id: "embroidery",
    name: "Embroidery",
    note: "Stitched borders, linen and thread",
    group: "Craft",
    c: "#f1e9dc #faf5ec #fffdf7 #3a2b2b #6f5b56 #dccfbb #ab977c #b23a48 #2f6d80 #d49a2a",
    f: [JOST, "Pacifico, 'Brush Script MT', cursive", JOST],
    r: "99px 14px 14px 99px",
    page: `${tile("<path d='M0 0h4v4H0zM4 4h4v4H4z' fill='#e9dfce'/>", 8)},#f1e9dc`,
    vars: {
      weight: 400,
      h1: 0.8,
      h2: 0.86,
      track: "-.01em",
      "shadow-card": "0 8px 18px #3a2b2b22",
      "shadow-box": "0 8px 18px #3a2b2b22",
    },
    css: `& h1{line-height:1.35} & h2{line-height:1.5} & .btn{border:2px dashed var(--edge)} & .primary{border:2px dashed #FFFDF7;outline:3px solid var(--accent)} & .block+.block{border-top:0;background:${svg("<path d='M3 3l8 8M11 3l-8 8' stroke='#b23a48' stroke-width='2.4' stroke-linecap='round'/>", 14, 14)} 0 0/16px 16px repeat-x} & .card:hover{outline-color:var(--accent2)!important}`,
    sun: { spot: "61 15 22", ink: "#e8b23c #d49a2a", layer: 3 },
    poster: [
      draw(
        `<path d='M88 2h24v12H88z' fill='#C9A063' stroke='#7A5A2E' stroke-width='1.5'/><circle cx='100' cy='105' r='88' fill='#FFFBF1' stroke='#C9A063' stroke-width='10'/><circle cx='100' cy='105' r='93' fill='none' stroke='#7A5A2E' stroke-width='1.4'/><circle cx='100' cy='105' r='82' fill='none' stroke='#7A5A2E' stroke-width='1.2'/><circle cx='100' cy='105' r='73' fill='none' stroke='#2F6D80' stroke-width='2.6' stroke-dasharray='7 5' stroke-linecap='round'/>`,
      ),
      draw(
        `<g stroke-linecap='round' stroke-width='2.6'>${[
          [82, 82, 25, "#B23A48", "#E07A84"],
          [122, 118, 19, "#2F6D80", "#6FAFC0"],
        ]
          .map(
            ([x, y, r, dark, pale]) =>
              list(48, (i) => {
                const reach =
                  r *
                  (0.72 + 0.28 * Math.abs(Math.cos((i / 48) * Math.PI * 6)));
                return `<path d='M${turn(x, y, r * 0.34, i * 7.5)}L${turn(x, y, reach, i * 7.5)}' stroke='${i % 2 ? dark : pale}'/>`;
              }).join("") +
              list(
                9,
                (i) =>
                  `<circle cx='${turn(x, y, r * 0.16, i * 40).replace(" ", "' cy='")}' r='2.4' fill='#D49A2A'/>`,
              ).join(""),
          )
          .join(
            "",
          )}<g fill='none' stroke='#4F8A4B' stroke-width='3' stroke-dasharray='6 3'><path d='M84 110q4 30 16 54M120 138q-6 16-18 26M100 164v8'/></g>${[
          [74, 132, -40],
          [104, 142, 30],
          [130, 150, 20],
          [60, 116, -10],
        ]
          .map(
            ([x, y, a]) =>
              `<g transform='translate(${x} ${y}) rotate(${a})'>${list(9, (i) => `<path d='M${n1(-12 + i * 3)} 0l3 ${n1(-7 * Math.sin(((i + 0.7) / 9.4) * Math.PI))}M${n1(-12 + i * 3)} 0l3 ${n1(7 * Math.sin(((i + 0.7) / 9.4) * Math.PI))}' stroke='${i % 2 ? "#4F8A4B" : "#7FB573"}'/>`).join("")}</g>`,
          )
          .join(
            "",
          )}${list(6, (i) => `<path d='M${46 + i * 3} ${72 + (i % 2) * 6}l4 4m0-4l-4 4' stroke='#D49A2A' stroke-width='1.8'/>`).join("")}</g>`,
      ),
      "0 0 1 1; opacity:0",
      draw(
        `<path d='M20 180L150 40' stroke='#8D95A5' stroke-width='7' stroke-linecap='round'/><path d='M138 53l10-11' stroke='#F1E9DC' stroke-width='3'/><path d='M146 44q40-40 40 6t-60 40-90 60' fill='none' stroke='#B23A48' stroke-width='4'/>`,
        "68 62 32 32",
      ),
    ],
  },
  {
    id: "illuminated-manuscript",
    name: "Illuminated Manuscript",
    note: "Medieval lettering, parchment and gold",
    group: "Craft",
    c: "#ecdcb6 #f6ebcf #fbf4e0 #33200f #66502f #d3bd8a #a5834a #9c2222 #1f4c8c #b8862b",
    f: [GARAMOND, "'Uncial Antiqua', Georgia, serif", GARAMOND],
    r: "3px 3px 3px 3px",
    page: `${tile("<filter id='v'><feTurbulence type='fractalNoise' baseFrequency='.02 .03' numOctaves='4' seed='9'/><feColorMatrix values='0 0 0 0 .5 0 0 0 0 .33 0 0 0 0 .1 0 0 0 .8 -.36'/></filter><rect width='500' height='500' filter='url(#v)' opacity='.4'/>", 500)},radial-gradient(ellipse at center,#f2e5c4,#e3cf9f)`,
    vars: {
      bw: "2px",
      weight: 400,
      h1: 0.78,
      h2: 0.86,
      track: "-.02em",
      "shadow-box": "inset 0 0 0 5px #f6ebcf,inset 0 0 0 7px #b8862b",
    },
    css: `& body{font-size:20px} & :is(.info span,.more,p,li){font-size:max(1em,18px)} & .info .more:first-letter{font:2.1em/1 'Uncial Antiqua';color:var(--ink-accent)} & #about .bio p:first-child:first-letter{float:left;margin:4px 12px 0 0;padding:6px 10px;font:3em/1 'Uncial Antiqua';color:#FFE9A8;background:#9C2222;border:3px double #E0B64C} & h2:before{content:"❦ ";color:var(--ink-accent2)} & .card:hover{border-color:#b8862b;box-shadow:0 12px 30px #33200f33}`,
    sun: { spot: "71 3 25", ink: "#e9bd4e #b8862b", layer: 5, shape: "burst" },
    poster: [
      draw(
        `<path d='M8 6q92 8 184 0 6 94 0 188-92-8-184 0-6-94 0-188z' fill='#F6EBCF' stroke='#A5834A' stroke-width='2'/><g stroke='#33200F' stroke-width='2.6'>${list(
          13,
          (i) => {
            const y = 22 + i * 13,
              from = i < 9 ? 122 : 24;
            const words = [];
            for (let x = from; x < 172;) {
              const w = Math.min(176 - x, 7 + chance(i * 9 + x) * 17);
              words.push(
                `<path d='M${n1(x)} ${y}h${n1(w)}'${chance(i + x) > 0.86 ? " stroke='#9C2222'" : ""}/>`,
              );
              x += w + 5;
            }
            return i < 3 ? "" : words.join("");
          },
        ).join("")}</g>`,
      ),
      draw(
        `<path d='M22 20h92v112H22z' fill='#1F4C8C' stroke='#D9A93C' stroke-width='5'/><path d='M30 28h76v96H30z' fill='none' stroke='#E9C867' stroke-width='1.4'/><g fill='none' stroke='#E9C867' stroke-width='2'><path d='M34 116q-2-26 14-28t12 16-14 8M102 34q2 26-14 28T76 46t14-8M36 40q14-10 24 2t-8 14M100 112q-14 10-24-2t8-14'/></g><path d='M40 112V46h16l26 40V46h14v66H82L54 70v42z' fill='#E0B64C' stroke='#7A4E12' stroke-width='2'/><g fill='#C23A3A' stroke='#7A1414'><circle cx='48' cy='92' r='4'/><circle cx='88' cy='62' r='4'/><circle cx='52' cy='38' r='3'/><circle cx='86' cy='118' r='3'/></g>`,
      ),
      draw(
        `<g fill='none' stroke='#2F6B45' stroke-width='3'><path d='M14 20q-8 40 0 80t0 84q30 8 70 4t96 4'/></g>${list(
          13,
          (i) => {
            const down = i < 7;
            const x = down ? 13 + Math.sin(i) * 3 : 34 + (i - 7) * 26,
              y = down ? 30 + i * 24 : 189 + Math.sin(i) * 3;
            return `<path d='M${n1(x)} ${n1(y)}q9-10 17-4-5 10-17 4z' fill='${["#2F6B45", "#4F8A4B"][i % 2]}' transform='rotate(${i * 67} ${n1(x)} ${n1(y)})'/><circle cx='${n1(x + (down ? -5 : 5))}' cy='${n1(y - 7)}' r='4' fill='${["#C23A3A", "#1F4C8C", "#E0B64C"][i % 3]}'/>`;
          },
        ).join("")}`,
      ),
    ],
  },
  {
    id: "cubist",
    name: "Cubist",
    note: "Fragmented planes and hard angles",
    group: "Craft",
    c: "#d9cfbd #e8e0d0 #f3ede1 #1f1c1a #57504a #bfb29b #8a7c66 #a8492b #2e5a6b #c9962f",
    f: [JOST, "Syncopate, Arial, sans-serif", JOST],
    r: "0 0 0 0",
    page: `${tile("<g><path d='M0 0h260L120 210z' fill='#d2c6b1'/><path d='M260 0h240v190L300 240z' fill='#ddd4c4'/><path d='M0 0l120 210L0 380z' fill='#cdc1ac'/><path d='M120 210l180 30-60 260H60z' fill='#e0d8c9'/><path d='M300 240l200-50v310H240z' fill='#d0c4b0'/></g>", 500)},#d9cfbd`,
    vars: { weight: 700, h1: 0.58, h2: 0.62, track: "-.07em" },
    css: `& h1{line-height:1.15} & h1 span{display:inline-block;transform:skewX(-18deg)} & .btn{clip-path:polygon(9px 0,100% 0,calc(100% - 9px) 100%,0 100%)} & .card:hover{transform:translateY(-5px) skewY(-1deg)} @media(max-width:760px){& .brand{font-size:14px}} @media(max-width:340px){&{--h1:.5} & .brand{font-size:11px}}`,
    sun: { spot: "8 3 27", ink: "#d9a441", layer: 1, shape: "disc" },
    poster: [
      "0 0 1 1; opacity:0",
      draw(
        `<g stroke='#1F1C1A' stroke-width='2.4' stroke-linejoin='round'><path d='M56 14l58-8 14 60-46 24z' fill='#E8C9A0'/><path d='M114 6l52 34-12 52-26-26z' fill='#A8492B'/><path d='M82 90l46-24 26 26-18 44-46 10z' fill='#D9A878'/><path d='M56 14l26 76-40 22-14-58z' fill='#2E5A6B'/><path d='M42 112l40-22 8 56-32 22z' fill='#6F8F8A'/><path d='M90 146l46-10 24 58H70z' fill='#3A3230'/><path d='M154 92l34 26-28 76-24-58z' fill='#C9962F'/><path d='M58 168l32-22-20 48H22z' fill='#A8492B'/><path d='M166 40l24 30-2 48-34-26z' fill='#8A7C66'/><path d='M70 42q16-14 32-2-14 14-32 2z' fill='#F3EDE1'/><circle cx='87' cy='41' r='5' fill='#1F1C1A'/><path d='M122 50l22 2-8 16-16-4z' fill='#F3EDE1'/><circle cx='131' cy='58' r='4' fill='#1F1C1A'/><path d='M100 38l-6 48 22-4z' fill='#F0DDBC'/><path d='M96 106l34-10-6 14-22 6z' fill='#7A2E1C'/></g><g stroke='#1F1C1A' stroke-width='1.4' fill='none'><path d='M34 66l28-6M36 78l30-6M40 90l30-6M98 164l40-8M96 176l48-9M160 108l16 12M158 122l14 11M156 136l12 9'/></g>`,
      ),
    ],
  },
  {
    id: "surrealist",
    name: "Surrealist",
    note: "Impossible spaces and floating objects",
    group: "Craft",
    c: "#f4d9bd #fbeddc #fff8ee #2b2440 #5f5573 #e3c2a4 #b08f8f #6a4bb0 #d1553f #2f8f96",
    f: [JOST, "'Elsie Swash Caps', Georgia, serif", JOST],
    r: "99px 24px 120px_20px_120px_20px 99px",
    page: "radial-gradient(ellipse 60% 26% at 78% 14%,#ffffffaa,#0000),radial-gradient(ellipse 46% 18% at 16% 30%,#ffffff88,#0000),linear-gradient(#8fc3dc,#f3d9c4 46%,#f0c18f 70%,#e3a267)",
    vars: {
      weight: 400,
      h1: 0.98,
      h2: 1.04,
      track: "-.03em",
      "shadow-card": "0 40px 34px -26px #2b244066",
      "shadow-box": "0 40px 34px -26px #2b244066",
    },
    css: `& .block{background:none} & .card{transition:transform 1s cubic-bezier(.3,1.5,.5,1)} & .card:hover{transform:translateY(-14px) rotate(1.4deg)} & #poster i:nth-of-type(2){animation:floaty 6s ease-in-out infinite alternate} & #poster i:nth-of-type(3){animation:floaty 8s ease-in-out infinite alternate-reverse} @keyframes floaty{to{transform:translateY(-7%) rotate(3deg)}}`,
    other: {
      page: "radial-gradient(ellipse 60% 26% at 78% 14%,#4a3f7a88,#0000),linear-gradient(#0e1030,#2a1f4a 50%,#4b2a50 75%,#5a2f3e)",
    },
    sun: { spot: "35 23 24", ink: "#ffe6a8 #f2a65a", layer: 2 },
    poster: [
      draw(
        `<path d='M0 150q50-20 100-8t100-6v64H0z' fill='#D98F4E'/><path d='M0 164q60-14 120-2t80-4v42H0z' fill='#B96E38'/><path d='M60 178h96l30 18H30z' fill='#4A2A3A' opacity='.35'/><path d='M62 24h76v156H62z' fill='#3A2F66'/><path d='M69 31h62v149H69z' fill='#8FD0E8'/><path d='M69 118q14-12 28-4t34-6v72H69z' fill='#2F8F96'/><path d='M69 132q18-10 34-2t28-4' stroke='#D8F3F5' stroke-width='2' fill='none'/><path d='M138 24l34 16v150l-34-10z' fill='#6A4BB0'/><path d='M144 34l22 11v56l-22-6zM144 104l22 6v66l-22-7z' fill='none' stroke='#A98FE0' stroke-width='2'/><circle cx='164' cy='108' r='3.4' fill='#FFE6A8'/>`,
      ),
      draw(
        `<path d='M20 96a48 48 0 0 1 96 0q0 24-10 30t-4 34q2 20-10 20t-10-22-14-14-22 2-14-16-12-34z' fill='#F7E7C2' stroke='#8A6A2C' stroke-width='5'/><g stroke='#2B2440' stroke-width='4' stroke-linecap='round'><path d='M68 96V68M68 96l22 12'/></g><g fill='#2B2440'><circle cx='68' cy='58' r='2.6'/><circle cx='106' cy='96' r='2.6'/><circle cx='30' cy='96' r='2.6'/><circle cx='68' cy='134' r='2.6'/></g>`,
        "66 60 44 44",
      ),
      draw(
        `<path d='M60 90q40-70 80 0 0 28-40 28T60 90z' fill='#D1553F'/><path d='M100 44q-10-18 4-30' stroke='#2B2440' stroke-width='5' fill='none'/><path d='M104 20q20-16 34 0-18 14-34 0z' fill='#3F8F5A'/><path d='M76 86q4-20 18-28' stroke='#FFB7A3' stroke-width='6' fill='none' stroke-linecap='round'/><path d='M30 160q0-16 18-16 8-16 26-10 20-12 34 6 24-4 26 16 20 0 20 14H26z' fill='#FFFFFF'/>`,
        "-2 6 38 38",
      ),
      draw(
        `<g fill='#FBEDDC' stroke='#2B2440' stroke-width='3'>${list(6, (i) => `<path d='M${20 + i * 26} ${170 - i * 26}h34v26h-34z'/>`).join("")}</g>`,
        "4 64 26 26",
      ),
    ],
  },
  {
    id: "pointillism",
    name: "Pointillism",
    note: "Pictures made of tiny coloured dots",
    group: "Craft",
    c: "#fbf6ea #ffffff #fffaf0 #26305a #5b6284 #e6dfcd #a9a6b8 #2f6fc0 #e2603a #3f9a62",
    f: [JOST, "DotGothic16, monospace", JOST],
    r: "99px 26px 26px 99px",
    page: `${tile(
      list(
        70,
        (i) =>
          `<circle cx='${n1(((i * 0.7549) % 1) * 200)}' cy='${n1(((i * 0.5698) % 1) * 200)}' r='${n1(1.2 + chance(i) * 1.8)}' fill='${["#cfe0f5", "#f9d8c6", "#cdeacb", "#f7e6b0", "#e2d5f2"][i % 5]}'/>`,
      ).join(""),
      200,
    )},#fbf6ea`,
    vars: { weight: 400, h1: 0.92, h2: 1, track: "-.04em" },
    css: `& .art:after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle,#FFFFFF66 1.3px,#0000 1.8px) 0 0/6px 6px,radial-gradient(circle,#26305A33 1.2px,#0000 1.7px) 3px 3px/6px 6px} & .card:hover .art:after{opacity:.25} & .card:hover{border-color:var(--accent2)} & h2:before{content:"⁘ ";color:var(--ink-accent2)}`,
    live: "dots",
    sun: { spot: "60 8 24", ink: "#ffd34d #f28c38", layer: 9 },
    poster: [
      draw(
        stipple(1500, (x, y, i) => {
          if (Math.hypot((x - 100) / 98, (y - 100) / 98) > 1) return null;
          const any = chance(i);
          const tree =
            Math.hypot((x - 48) / 34, (y - 78) / 40) < 1 ||
            (Math.abs(x - 48) < 5 && y > 100 && y < 158);
          if (tree)
            return ["#1F6B45", "#3F9A62", "#8CC63F", "#1F3F8C", "#E2B23A"][
              (any * 5) | 0
            ];
          if (y < 112)
            return [
              "#8FC3EE",
              "#BFE0F7",
              "#F9D8A6",
              "#F7B9A0",
              "#6FA3E0",
              "#E7D3F2",
            ][(any * 6 * (0.55 + (112 - y) / 250)) | 0];
          if (y < 146)
            return ["#2F6FC0", "#3F9FC8", "#1F3F8C", "#F9D27A", "#8FC3EE"][
              (any * 5) | 0
            ];
          return ["#8CC63F", "#3F9A62", "#F2D13C", "#E2603A", "#5FB56A"][
            (any * 5) | 0
          ];
        }),
      ),
    ],
  },
  {
    id: "linocut",
    name: "Linocut",
    note: "Carved lines and bold ink",
    group: "Craft",
    c: "#f3ead9 #fbf5e9 #fffaf0 #15130f #4f4a40 #d8ccb5 #15130f #c23b22 #15607a #d99a1c",
    f: [JOST, "'Londrina Solid', Impact, sans-serif", JOST],
    r: "3px 3px 3px 3px",
    page: `${tile(
      `<g stroke='#e6dac3' stroke-width='2' stroke-linecap='round'>${list(26, (i) => `<path d='M${n1(chance(i) * 290)} ${n1(chance(i + 50) * 290)}l${n1(8 + chance(i + 9) * 14)} ${n1((chance(i + 3) - 0.5) * 8)}'/>`).join("")}</g>`,
      300,
    )},#f3ead9`,
    vars: {
      bw: "3px",
      weight: 400,
      h1: 1.12,
      h2: 1.16,
      track: "-.01em",
      "shadow-btn": "3px 3px #15130f",
      "shadow-box": "6px 6px #15130f",
      "shadow-key": "3px 3px #15130f",
    },
    css: `& .art{border-bottom:3px solid var(--edge)} & .art img{filter:contrast(1.35) saturate(.85)} & .btn:active{transform:translate(3px,3px);box-shadow:none} & h2{border-bottom:5px solid var(--edge);padding-bottom:6px;display:inline-block}`,
    sun: { spot: "58 7 30", ink: "#c23b22", layer: 2 },
    poster: [
      draw(
        `<path d='M3 5l195-3-2 194L5 198z' fill='#15130F'/><g stroke='#F3EAD9' stroke-linecap='round' stroke-width='2.6'>${list(
          26,
          (i) => {
            const at = i * 13.8;
            return `<path d='M${turn(146, 44, 36 + (i % 2) * 4, at)}L${turn(146, 44, 54 + chance(i) * 44, at)}'/>`;
          },
        ).join("")}</g>`,
      ),
      "0 0 1 1; opacity:0",
      draw(
        `<path d='M5 198V146q40-20 80-8t111-6l-1 66z' fill='#15607A'/><path d='M5 146q40-20 80-8t111-6' fill='none' stroke='#15130F' stroke-width='5'/><g stroke='#F3EAD9' stroke-width='3' stroke-linecap='round' fill='none'>${list(16, (i) => `<path d='M${n1(12 + (i % 4) * 46 + chance(i) * 14)} ${156 + Math.floor(i / 4) * 11}q10-7 ${n1(20 + chance(i + 7) * 12)} 0'/>`).join("")}</g><path d='M10 152l26-14 60 0 18 14-6 18H18z' fill='#15130F'/><path d='M40 138l8-92h30l8 92z' fill='#F3EAD9' stroke='#15130F' stroke-width='4'/><path d='M46 72h34l2 20H44zM42 112h42l2 18H40z' fill='#C23B22'/><path d='M42 46h42v-6H42zM48 40V24h30v16zM44 24l19-16 19 16z' fill='#15130F'/><path d='M54 27h18v10H54z' fill='#D99A1C'/><path d='M72 30l66-14v32z' fill='#D99A1C' opacity='.9'/><g stroke='#F3EAD9' stroke-width='2'><path d='M50 18l4-3M60 13l3-2M20 160l12-5M50 158l14 0M80 158l14 2'/></g>`,
      ),
    ],
  },
  {
    id: "scientific-atlas",
    name: "Scientific Atlas",
    note: "Specimen plates, labels, fine linework",
    group: "Craft",
    c: "#f5efe0 #fcf8ee #fffdf6 #2a2a26 #5f5a4c #dcd3bd #a79c80 #5a4634 #a63d2f #3d6b5c",
    f: [
      "'IM Fell English', Georgia, serif",
      "'IM Fell English', Georgia, serif",
      "'IM Fell English', Georgia, serif",
    ],
    r: "2px 2px 2px 2px",
    page: "radial-gradient(circle at 20% 15%,#e9ddc0aa,#0000 30%),radial-gradient(circle at 85% 70%,#e6d8b8aa,#0000 34%),#f5efe0",
    vars: { weight: 400, h1: 1.02, h2: 1.08, track: "-.02em" },
    css: `& body{font-size:18px} & h2{font-style:italic} & #projects{counter-reset:fig} & .info{counter-increment:fig} & .info b:before{content:"Fig. " counter(fig) ". ";font-style:italic;font-weight:400;color:var(--ink-accent2)} & .art img{filter:sepia(.5) saturate(.75)} & .card:hover .art img{filter:none} & .card:hover{border-color:var(--accent2)}`,
    sun: { spot: "76 6 17", ink: "#d9a441", layer: 4 },
    poster: [
      "4 1 92 98; background:#fcf8ee; border:1px solid #a79c80; outline:1px solid #a79c80; outline-offset:-8px",
      draw(
        `<g fill='none' stroke='#5a4634' stroke-width='3' stroke-linejoin='round'><path d='M78 84L52 74 40 54M122 84l26-10 12-20M74 108l-32 4-14 18M126 108l32 4 14 18M80 134l-24 18-6 26M120 134l24 18 6 26M92 50q-8-22-24-26M108 50q8-22 24-26'/></g><ellipse cx='100' cy='54' rx='15' ry='11' fill='#5A4634'/><path d='M74 80q0-20 26-20t26 20z' fill='#3D6B5C' stroke='#2A2A26' stroke-width='1.4'/><path d='M99 82H74q-10 64 25 84zM101 82h25q10 64-25 84z' fill='#3D8B6C' stroke='#2A2A26' stroke-width='1.4'/><g stroke='#1F4A3C' stroke-width='1' fill='none'>${list(5, (i) => `<path d='M${94 - i * 4.4} 86q-6 ${44 - i * 3} ${n1(3 + i * 0.6)} ${72 - i * 7}M${106 + i * 4.4} 86q6 ${44 - i * 3} ${n1(-3 - i * 0.6)} ${72 - i * 7}'/>`).join("")}</g><path d='M80 94q-6 26 2 44' stroke='#BFE6D0' stroke-width='4' fill='none' opacity='.7'/><circle cx='93' cy='52' r='2' fill='#F5EFE0'/><circle cx='107' cy='52' r='2' fill='#F5EFE0'/>`,
        "16 12 66 72",
      ),
      draw(
        `<g stroke='#a63d2f' stroke-width='.9'><path d='M92 40L42 30M116 76l38-8M70 112H34M118 104l38 12'/></g><g font-family='Georgia,serif' font-style='italic' font-size='9.5' fill='#2a2a26'><text x='20' y='28'>antenna</text><text x='156' y='70'>shell</text><text x='18' y='110'>leg</text><text x='158' y='120'>wing</text></g><g stroke='#2a2a26'><path d='M26 162h36M26 159v6M44 160v4M62 159v6'/></g><text x='67' y='165' font-family='Georgia,serif' font-size='8' fill='#5f5a4c'>1 cm</text>`,
      ),
    ],
    poem: "Fig. 1. Scarabaeus interfaciei",
    posterCss: `font:italic clamp(8px,1.05vw,15px)/1 Georgia;color:#5f5a4c;left:30%;top:89%`,
  },
  {
    id: "trading-cards",
    name: "Holographic Trading Cards",
    note: "Foil, rarity borders and tilt",
    group: "Craft",
    c: "#12121f #1c1c30 #282845 #ffffff #c0c0da #35355a #6d6da3 #ffd257 #ff6fc2 #6fe3ff",
    f: [SANS, "'Russo One', Arial, sans-serif", SANS],
    r: "10px 16px 16px 99px",
    page: "radial-gradient(circle at 85% 12%,#5a3fc066,#0000 40%),radial-gradient(circle at 10% 60%,#c02f8a44,#0000 42%),radial-gradient(circle at 60% 100%,#1f8fb055,#0000 45%),#12121f",
    vars: {
      weight: 400,
      h1: 0.84,
      h2: 0.88,
      track: "-.03em",
      "shadow-card": "0 18px 40px #0008",
      "shadow-box": "0 18px 40px #0008",
    },
    css: `& h1{background:linear-gradient(100deg,#ffd257,#ff6fc2 40%,#a98bff 65%,#6fe3ff);${CLIP}} & .card{position:relative;transform-style:preserve-3d;transition:transform .15s} & .card:hover{transform:perspective(800px) rotateX(calc(var(--ty,0)*-14deg)) rotateY(calc(var(--tx,0)*16deg)) translateY(-6px)} & .art:after{content:"";position:absolute;inset:0;mix-blend-mode:color-dodge;opacity:.25;pointer-events:none;background:repeating-linear-gradient(115deg,#FF6FC2 0 7%,#FFD257 12%,#7DF0C8 18%,#6FE3FF 24%,#A98BFF 30%) calc(var(--tx,0)*160% + 50%) 0/220% 100%;transition:opacity .3s} & .card:hover .art:after{opacity:.75} & .info small:before{content:"★★★★★  ";color:var(--ink-accent)} & .card:nth-child(3n) .info small:before{content:"★★★  "} & #poster i:nth-of-type(1){transform:rotate(-11deg)} & #poster i:nth-of-type(2){transform:rotate(9deg)} & #poster i:nth-of-type(4){animation:foil 5s ease-in-out infinite alternate} @keyframes foil{to{background-position:100% 0}}`,
    sun: { spot: "40 21 22", ink: "#ffe9a3 #ffd257", layer: 5 },
    poster: [
      "6 14 46 68; border-radius:14px; border:8px solid #8D95A5; background:linear-gradient(150deg,#2A3F78,#131A38)",
      "50 14 46 68; border-radius:14px; border:8px solid #B8862B; background:linear-gradient(150deg,#7A2F5C,#2A1030)",
      `24 5 52 88; border-radius:7%; box-shadow:0 20px 40px #00000088; background:${svg(
        `<defs><linearGradient id='f' x2='1' y2='1'><stop stop-color='#FF7AC6'/><stop offset='.25' stop-color='#FFE27A'/><stop offset='.5' stop-color='#7DF0C8'/><stop offset='.75' stop-color='#7DB8FF'/><stop offset='1' stop-color='#C79BFF'/></linearGradient><linearGradient id='s' x2='0' y2='1'><stop stop-color='#43308F'/><stop offset='1' stop-color='#C0569A'/></linearGradient></defs><path d='M0 0h118v200H0z' fill='url(#f)'/><rect x='7' y='7' width='104' height='186' rx='5' fill='#17173A'/><rect x='12' y='12' width='94' height='17' rx='3' fill='#2B2B5A'/><text x='17' y='24.500' font-family='Arial' font-weight='700' font-size='11' fill='#FFFFFF'>NITIN</text><text x='102' y='24.500' font-family='Arial' font-weight='700' font-size='9' fill='#FFD257' text-anchor='end'>LV 99</text><rect x='12' y='34' width='94' height='92' rx='3' fill='url(#s)'/><path d='M12 126v-20l18-18 14 13 16-22 18 24 12-9 16 13v19z' fill='#1C1650'/><g fill='#FFFFFF' transform='translate(39 92) scale(4)'><path d='M2 0h1v1H2zM7 0h1v1H7zM3 1h1v1H3zM6 1h1v1H6zM2 2h6v1H2zM1 3h1v1H1zM3 3h4v1H3zM8 3h1v1H8zM0 4h10v1H0zM0 5h1v1H0zM2 5h6v1H2zM9 5h1v1H9zM2 6h1v1H2zM7 6h1v1H7z'/></g><g fill='#C0C0DA'><rect x='12' y='134' width='70' height='5' rx='2'/><rect x='12' y='144' width='90' height='5' rx='2'/><rect x='12' y='154' width='56' height='5' rx='2'/></g>${list(5, (i) => star(18 + i * 11, 176, 5.4, "#FFD257")).join("")}<text x='105' y='180' font-family='Arial' font-size='7' fill='#C0C0DA' text-anchor='end'>100/100</text>`,
        118,
        200,
      )} center/100% 100% no-repeat`,
      "24 5 52 88; border-radius:7%; mix-blend-mode:soft-light; background:linear-gradient(115deg,#0000 20%,#FFFFFFCC 34%,#FF7AC688 42%,#7DF0C888 50%,#FFFFFFAA 58%,#0000 72%) 0 0/280% 100%",
    ],
  },
  {
    id: "kintsugi",
    name: "Kintsugi",
    note: "Broken ceramic mended with gold",
    group: "Craft",
    c: "#23292b #2c3436 #384244 #f6f1e6 #bdc2bb #465153 #7f8a86 #dcb35c #9fc0b4 #c98a72",
    f: [JOST, "Marcellus, Georgia, serif", JOST],
    r: "3px 6px 6px 99px",
    page: `${svg(
      `<g fill='none' stroke='#46462f' stroke-width='1.8' stroke-linejoin='round'><path d='${crack(0, 130, 330, 300, 3, 9)}'/><path d='${crack(330, 300, 700, 180, 21, 10)}'/><path d='${crack(330, 300, 420, 700, 40, 10)}'/><path d='${crack(180, 215, 60, 700, 60, 10)}' stroke-width='1.1'/><path d='${crack(520, 230, 600, 0, 80, 7)}' stroke-width='1.1'/><path d='${crack(375, 500, 700, 560, 90, 8)}' stroke-width='1.1'/></g>`,
      700,
      700,
    )} 0 0/900px,linear-gradient(#262d2f,#1f2527)`,
    vars: {
      weight: 400,
      h1: 0.94,
      h2: 1,
      track: "-.03em",
      "shadow-card": "inset 0 1px #ffffff1f,0 18px 34px #0006",
      "shadow-box": "inset 0 1px #ffffff1f,0 18px 34px #0006",
    },
    css: `& .art:after{content:"";position:absolute;inset:0;pointer-events:none;background:${svg(`<g fill='none' stroke-linejoin='round'><g stroke='#7A5A1E' stroke-width='3.4'><path d='${crack(-4, 30, 84, 64, 5, 6)}'/><path d='${crack(84, 64, 204, 20, 17, 7)}'/><path d='${crack(84, 64, 112, 118, 33, 5)}'/></g><g stroke='#F0CD7C' stroke-width='1.9'><path d='${crack(-4, 30, 84, 64, 5, 6)}'/><path d='${crack(84, 64, 204, 20, 17, 7)}'/><path d='${crack(84, 64, 112, 118, 33, 5)}'/></g></g>`, 200, 113)} center/cover} & .card:nth-child(even) .art:after{transform:scaleX(-1)} & .card:nth-child(3n) .art:after{transform:rotate(180deg)} & .card:hover .art:after{filter:drop-shadow(0 0 6px #F0CD7C)} & h2:after{content:"";display:block;width:180px;height:14px;margin-top:8px;background:${svg("<path d='M0 8l30-5 22 8 34-7 26 6 40-7 48 5' fill='none' stroke='#dcb35c' stroke-width='2'/>", 200, 14)} 0 0/180px 14px no-repeat}`,
    sun: { spot: "64 3 25", ink: "#f0cd7c #dcb35c", layer: 1 },
    poster: [
      "0 0 1 1; opacity:0",
      draw(
        `<defs><linearGradient id='c' x2='1' y2='.4'><stop stop-color='#C7DDD2'/><stop offset='.45' stop-color='#8FB5A6'/><stop offset='1' stop-color='#4C6F66'/></linearGradient><linearGradient id='i' x2='0' y2='1'><stop stop-color='#3E5B54'/><stop offset='1' stop-color='#7FA598'/></linearGradient><linearGradient id='o' x2='1' y2='1'><stop stop-color='#FFF0BC'/><stop offset='.5' stop-color='#DCB35C'/><stop offset='1' stop-color='#9A6F24'/></linearGradient><clipPath id='b'><path d='M10 82q90 34 180 0-4 74-58 98H68Q14 156 10 82z'/></clipPath></defs><ellipse cx='100' cy='188' rx='72' ry='8' fill='#000000' opacity='.35'/><path d='M66 178h68l-6 14H72z' fill='#4C6F66'/><path d='M10 82q4 74 58 98h64q54-24 58-98z' fill='url(#c)'/><ellipse cx='100' cy='82' rx='90' ry='21' fill='url(#i)' stroke='#D5E6DD' stroke-width='3'/><path d='M26 104q8 42 38 62' stroke='#FFFFFF' stroke-width='7' stroke-linecap='round' fill='none' opacity='.35'/><g clip-path='url(#b)' fill='none' stroke-linejoin='round'>${[
          ["#6B4C16", 6],
          ["url(#o)", 3.6],
        ]
          .map(
            ([color, wide]) =>
              `<g stroke='${color}' stroke-width='${wide}'><path d='${crack(52, 90, 98, 134, 4)}'/><path d='${crack(98, 134, 182, 108, 14)}'/><path d='${crack(98, 134, 84, 184, 28)}'/><path d='${crack(140, 122, 142, 186, 44, 5)}'/><path d='${crack(74, 112, 18, 130, 52, 5)}'/><path d='${crack(140, 122, 122, 92, 71, 4)}'/></g>`,
          )
          .join(
            "",
          )}</g><path d='${crack(52, 98, 70, 64, 83, 4)}' stroke='url(#o)' stroke-width='3' fill='none'/><path d='${crack(122, 101, 134, 65, 91, 4)}' stroke='url(#o)' stroke-width='3' fill='none'/>`,
      ),
    ],
  },
];
