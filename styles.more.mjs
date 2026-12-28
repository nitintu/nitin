// Styles 36 to 85, in the same format as styles.mjs. Two things are new here:
// - draw() puts a small SVG picture in a poster shape. Its colours follow day and night too,
//   unless they are written in CAPITALS.
// - live names the moving artwork in live.js. The poster shapes stay as its stand-in.
const SANS = "Inter, Arial, sans-serif";
const GROTESK = "Space, Arial, sans-serif";
const CODE = "Mono, monospace";
const SERIF = "Playfair, Georgia, serif";
const GARAMOND = "Cormorant, Georgia, serif";
const JOST = "Jost, sans-serif";
const none = "none";

// tools/build.mjs turns SVG<svg…> into an embedded picture.
const svg = (body, w = 200, h = 200, more = "") =>
  `SVG<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' ${more}>${body}</svg>`;
const draw = (body, place = "0 0 100 100", extra = "") =>
  `${place}; background:${svg(body, 200, 200)} center/100% 100% no-repeat${extra && "; " + extra}`;
const tile = (body, size, w = size, h = size) =>
  `${svg(body, w, h)} 0 0/${size}px`;

// Numbers that look random but are the same in every build
const chance = (n) => Math.abs((Math.sin(n * 127.1 + 3.7) * 43758.5453) % 1);
const list = (count, make) => Array.from({ length: count }, (_, i) => make(i));
const n1 = (v) => +v.toFixed(1);
const blend = (a, b, k) => {
  const read = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const from = read(a),
    to = read(b);
  return (
    "#" +
    from
      .map((v, i) =>
        Math.round(v + (to[i] - v) * k)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
};
// Rows of letters become squares, one colour per letter.
const pixels = (rows, inks, size, x = 0, y = 0) =>
  Object.entries(inks)
    .map(([key, color]) => {
      let path = "";
      rows.forEach((row, j) =>
        [...row].forEach((letter, i) => {
          if (letter === key)
            path += `M${x + i * size} ${y + j * size}h${size}v${size}h-${size}z`;
        }),
      );
      return path && `<path fill='${color}' d='${path}'/>`;
    })
    .join("");
// A fern: a curved stem with pairs of leaves that get smaller towards the tip.
const fern = (x, y, reach, lean, color, pairs = 9) => {
  let body = `<path d='M${x} ${y}q${n1(lean * 0.2)} ${n1(-reach * 0.6)} ${lean} ${-reach}' fill='none' stroke='${color}' stroke-width='1.6'/>`;
  for (let i = 1; i <= pairs; i++) {
    const k = i / (pairs + 0.5);
    const px = x + 2 * k * (1 - k) * lean * 0.2 + k * k * lean;
    const py = y - 2 * k * (1 - k) * reach * 0.6 - k * k * reach;
    const size = (1 - k * 0.75) * reach * 0.24;
    for (const side of [-1, 1])
      body += `<ellipse cx='${n1(size / 2)}' rx='${n1(size / 2)}' ry='${n1(size * 0.17)}' fill='${color}' transform='translate(${n1(px)} ${n1(py)}) rotate(${side > 0 ? -24 + lean * 0.3 : 204 + lean * 0.3})'/>`;
  }
  return body;
};
// A shaded mountain made from triangles
const facets = (() => {
  const step = 25,
    height = (i, j) =>
      170 -
      j * 12 -
      Math.max(0, 1 - Math.abs(i - 4.2) / 4) * j * 12 * (0.75 + chance(i) / 2);
  const at = (i, j) => [
    n1(i * step + (chance(i * 7 + j) - 0.5) * 15),
    n1(height(i, j) + (chance(i + j * 5) - 0.5) * 9),
  ];
  let body = "";
  for (let j = 5; j >= 0; j--)
    for (let i = 0; i < 8; i++) {
      const a = at(i, j),
        b = at(i + 1, j),
        c = at(i, j + 1),
        d = at(i + 1, j + 1);
      [
        [a, b, c],
        [b, d, c],
      ].forEach((three, side) => {
        const light = chance(i * 3 + j * 11 + side * 5) * 0.55 + side * 0.35;
        const color =
          j > 3
            ? blend("#8fb4d8", "#ffffff", light)
            : j > 1
              ? blend("#3f6d9b", "#8fb4d8", light)
              : blend("#1f8a70", "#7ed0a5", light);
        body += `<polygon points='${three.map((p) => p.join()).join(" ")}' fill='${color}' stroke='${color}' stroke-width='.6'/>`;
      });
    }
  return body;
})();
const halftone = (cx, cy, r, step, color) =>
  `<path fill='${color}' d='${list(Math.ceil((r * 2) / step) ** 2, (i) => {
    const row = Math.ceil((r * 2) / step),
      x = (i % row) * step - r + (Math.floor(i / row) % 2) * step * 0.5,
      y = Math.floor(i / row) * step - r;
    if (Math.hypot(x, y) > r) return "";
    const dot = n1(step * 0.62 * (0.25 + (y + r) / (r * 2.6)));
    return `M${n1(cx + x - dot)} ${n1(cy + y)}a${dot} ${dot} 0 1 0 ${dot * 2} 0a${dot} ${dot} 0 1 0 ${-dot * 2} 0`;
  }).join("")}'/>`;
const star = (x, y, r, color, inner = 0.4, points = 5) =>
  `<polygon fill='${color}' points='${list(points * 2, (i) => {
    const at = (i / points) * Math.PI - Math.PI / 2,
      reach = i % 2 ? r * inner : r;
    return `${n1(x + Math.cos(at) * reach)},${n1(y + Math.sin(at) * reach)}`;
  }).join(" ")}'/>`;
const CLIP =
  "background-clip:text;-webkit-background-clip:text;color:transparent";
// A layer over the page that never catches clicks
const over = 'content:"";position:fixed;inset:0;z-index:30;pointer-events:none';

export { SANS, GROTESK, CODE, SERIF, GARAMOND, JOST, none };
export { svg, draw, tile, chance, list, n1, blend, fern, star, CLIP, over };

export default [
  // Digital
  {
    id: "crt",
    name: "CRT",
    note: "Scanlines, vintage monitor glow",
    group: "Digital",
    c: "#120b04 #1c1207 #281a0b #ffd9a0 #dba968 #4a3012 #8a5d26 #ffb000 #ff7a3c #ffe08a",
    f: ["Terminal, monospace", "Terminal, monospace", "Terminal, monospace"],
    r: "4px 18px 14px 4px",
    page: "radial-gradient(ellipse at 50% 40%,#2c1c08,#120b04 70%)",
    vars: {
      weight: 400,
      h1: 1.12,
      h2: 1.2,
      track: "0",
      mark: '">"',
      "mark-on": "inline",
    },
    css: `& body{font-size:19px} @media(min-width:761px) and (max-width:900px){&{--h1:.95}} & body:after{${over};background:repeating-linear-gradient(#0000 0 2px,#00000024 2px 4px);box-shadow:inset 0 0 140px #00000066}
      & :is(h1,h2){text-shadow:0 0 6px #ffb00088,0 0 26px #ffb00055} & .card{box-shadow:inset 0 0 34px #0006} & .card:hover{box-shadow:0 0 26px #ffb00055,inset 0 0 34px #0004} & .art img{filter:saturate(.7) sepia(.25)}`,
    sun: { spot: "38 24 26", ink: "#ffb000", layer: 2 },
    poster: [
      draw(
        `<rect x='14' y='14' width='172' height='138' rx='16' fill='#d9c9a3'/><rect x='14' y='138' width='172' height='14' rx='7' fill='#a8946a'/><rect x='28' y='26' width='144' height='104' rx='20' fill='#1a0f03'/><path d='M34 104q66-10 132 0v14q-4 8-14 8H48q-10 0-14-8z' fill='#7a4a08'/><path d='M34 112h132M50 104l-14 20M80 102l-8 24M120 102l8 24M150 104l14 20' stroke='#ffb000' stroke-width='1.4'/><circle cx='160' cy='145' r='3' fill='#FF5A2A'/><path d='M36 145h30M36 141h30' stroke='#8a7650' stroke-width='2'/><path d='M80 152h40l8 22H72z' fill='#bfae86'/><rect x='50' y='172' width='100' height='10' rx='5' fill='#d9c9a3'/>`,
      ),
      "18 18 64 47; opacity:0",
      "14 13 72 52; border-radius:12%; background:repeating-linear-gradient(#0000 0 2px,#00000055 2px 4px),radial-gradient(ellipse at 40% 20%,#ffffff2e,#0000 50%)",
    ],
  },
  {
    id: "8-bit",
    name: "8-bit",
    note: "Chunky retro game graphics",
    group: "Digital",
    c: "#a9dcff #ffffff #e6f5ff #10183a #333f6e #10183a #10183a #d82800 #f8b800 #008a38",
    f: [CODE, "Arcade, monospace", CODE],
    r: "0 0 0 0",
    vars: {
      bw: "3px",
      weight: 400,
      h1: 0.5,
      h2: 0.52,
      track: "0",
      btn: "#ffffff",
      "shadow-card": "0 8px #10183a",
      "shadow-btn": "0 4px #10183a",
      "shadow-box": "0 8px #10183a",
      "shadow-key": "0 4px #10183a",
    },
    css: `& :is(h1,h2){line-height:1.35} & .card:hover{transform:translateY(-8px);box-shadow:0 16px #10183a} & .btn:active{transform:translateY(4px);box-shadow:none} & .primary{border-color:#10183a} & :is(.brand,h3,.info b){letter-spacing:0}
      & #poster i:nth-of-type(2){animation:patrol 3s steps(8) infinite alternate} @media(max-width:900px){&{--h1:.38} & .brand{font-size:14px;letter-spacing:-.06em}} @media(max-width:760px){&{--h1:.5} & h3{font-size:16px} & .brand{font-size:11px;letter-spacing:-.08em} & .tools .btn{padding-inline:8px} & .actions .btn{font-size:13px}}`,
    sun: { spot: "68 6 24", ink: "#f8b800", layer: 1 },
    poster: [
      draw(
        `<path fill='#ffffff' d='M20 40h10v-10h20v-10h20v10h20v10h10v10H20zM110 70h10v-8h26v8h10v10h-46z'/><path fill='#5ac54f' d='M0 160h20v-20h10v-10h20v-10h20v10h20v10h10v20h100v20H0z'/><path fill='#3a9a3c' d='M40 130h10v10H40zM60 140h10v10H60zM130 160h10v10h-10z'/><path fill='#c84c0c' d='M0 170h200v30H0z'/><path fill='#5ac54f' d='M0 164h200v8H0z'/><path stroke='#7a2a00' stroke-width='2' fill='none' d='M0 186h200M20 172v14M60 172v14M100 172v14M140 172v14M180 172v14M40 186v14M80 186v14M120 186v14M160 186v14'/>` +
          [0, 1, 2]
            .map(
              (i) =>
                `<rect x='${104 + i * 22}' y='98' width='20' height='20' fill='${i === 1 ? "#f8b800" : "#c84c0c"}' stroke='#10183A' stroke-width='2'/>${i === 1 ? "<path fill='#10183A' d='M111 103h6v6h-3v2h-3zM111 113h3v2h-3z' transform='translate(14)'/>" : `<path stroke='#7a2a00' stroke-width='2' d='M${104 + i * 22} 108h20'/>`}`,
            )
            .join(""),
      ),
      `38 64 18 18; background:url(alien.svg) center/contain no-repeat`,
    ],
  },
  {
    id: "16-bit",
    name: "16-bit",
    note: "Richer classic game graphics",
    group: "Digital",
    c: "#1c1a4a #27256a #34318a #ffffff #cfcdf5 #4b48a8 #8f8ce8 #ffcc4d #ff6f91 #5ce1c5",
    f: [GROTESK, "Pixelify, monospace", "Pixelify, monospace"],
    r: "6px 10px 8px 6px",
    page: "linear-gradient(#141238,#2b2566 45%,#5a2f7a)",
    vars: {
      bw: "3px",
      h1: 0.95,
      track: "-.01em",
      "shadow-card": "inset 0 0 0 2px #11103a,0 6px #0f0e30",
      "shadow-btn": "inset 0 -4px #0004",
      "shadow-box": "inset 0 0 0 2px #11103a,0 6px #0f0e30",
      "shadow-key": "inset 0 -4px #0004",
    },
    css: `& .card{background:linear-gradient(#3D3AA8,#1F1D5C)} & .card.card .info.info{padding:20px!important;border-radius:6px!important;background:linear-gradient(#3D3AA8,#1F1D5C)!important} & :is(.card,.cabinet,#postcard,.hub){border-color:#dcdcff} & .info :is(b,span){color:#FFFFFF} & .info small{color:#FFE08A} & h1{text-shadow:0 4px #0f0e30} & .role{letter-spacing:0;word-spacing:.2em} & .card:hover{transform:translateY(-4px)}`,
    sun: { spot: "56 10 26", ink: "#ffe9a8 #ff9a6b", layer: 1 },
    poster: [
      draw(
        `<g shape-rendering='crispEdges'>${["#4a2f7f", "#3a2a72", "#2b2260"]
          .map((color, row) => {
            let path = `M0 200`;
            for (let x = 0; x <= 200; x += 5)
              path += `V${Math.round((96 + row * 26 - Math.abs(Math.sin(x * 0.03 + row * 2)) * 34 - chance(Math.floor(x / 15) + row * 9) * 14) / 5) * 5}H${x + 5}`;
            return `<path fill='${color}' d='${path}V200z'/>`;
          })
          .join(
            "",
          )}<path fill='#15123f' d='M20 170v-60h10v-10h10v-20h5v20h10v10h10v20h20v-10h10v10h10v-30h5v-15h5v15h5v30h15v40z'/><path fill='#FFCC4D' d='M45 120h5v10h-5zM75 145h5v8h-5zM95 145h5v8h-5zM110 125h5v8h-5z'/><path fill='#1d6b52' d='M0 170h200v30H0z'/><path fill='#2f9a6d' d='M0 165h200v8H0zM10 178h10v4H10zM60 184h14v4H60zM120 178h10v4h-10zM160 188h14v4h-14z'/><path fill='#5a3a1c' d='M160 140h8v28h-8z'/><path fill='#2f9a6d' d='M145 125h38v18h-38zM152 113h24v14h-24z'/></g>`,
        "0 0 100 100",
        "clip-path:inset(0 round 14px)",
      ),
      "4 72 92 24; border-radius:8px; border:3px solid #dcdcff; background:linear-gradient(#3d3aa8,#1f1d5c); box-shadow:inset 0 0 0 2px #11103a",
    ],
    poem: "NITIN  LV 7\\A A new project appears!",
    posterCss:
      "font:clamp(10px,1.45vw,20px)/1.6 Pixelify;color:#FFFFFF;left:9%;top:77%",
  },
  {
    id: "ascii-art",
    name: "ASCII Art",
    note: "Graphics made from text characters",
    group: "Digital",
    c: "#0c0c0f #131318 #1b1b22 #f2f2f2 #b4b4bd #34343e #6a6a78 #f2f2f2 #9fe8a8 #ffd479",
    f: [CODE, CODE, CODE],
    r: "0 0 0 0",
    vars: {
      weight: 700,
      h1: 0.78,
      h2: 0.78,
      mark: '"+--"',
      "mark-on": "inline",
      "shadow-box": none,
      "shadow-key": none,
    },
    css: `& :is(.card,.cabinet,#postcard,.btn){border-style:dashed} @media(min-width:480px){& .actions .btn:before{content:"["} & .actions .btn:after{content:"]"}}
      & .art{filter:grayscale(1) contrast(1.15)} & .card:hover .art{filter:none} & .info:before{content:"+------------------+";display:block;overflow:hidden;white-space:nowrap;color:var(--muted);margin-bottom:8px}`,
    live: "ascii",
    sun: { spot: "76 2 20", ink: "#ffd479", layer: 20 },
    poem: ".::--==++**##%%@@\\A  .:-=+*#%%@#*+=-:\\A :-=+#%%@@@@%%#+=-:\\A:-=+#%@      @%#+=-\\A:-=+#%@      @%#+=-\\A :-=+#%%@@@@%%#+=-:\\A  .:-=+*#%%@#*+=-:",
    posterCss:
      "font:700 clamp(9px,1.5vw,20px)/1.2 Mono;color:#9fe8a8;left:4%;top:24%",
  },
  {
    id: "frutiger-aero",
    name: "Frutiger Aero",
    note: "Glossy buttons, blue skies, nature",
    group: "Digital",
    c: "#dff4ff #ffffffb3 #ffffff #0b3150 #32597a #a9d8f0 #6fb6dd #0a86d8 #5fb51c #18b3b8",
    f: [SANS, SANS, SANS],
    r: "99px 16px 14px 99px",
    page: "radial-gradient(circle at 80% 8%,#ffffff,#0000 30%),linear-gradient(#8fd4ff,#dff4ff 38%,#e9fbe0)",
    vars: {
      weight: 600,
      h1: 0.82,
      "shadow-card": "inset 0 1px #ffffff,0 10px 26px #0a5a8a33",
      "shadow-btn": "inset 0 1px #ffffff,0 3px 8px #0a5a8a33",
      "shadow-box": "inset 0 1px #ffffff,0 10px 26px #0a5a8a33",
      "shadow-key": "inset 0 1px #ffffff,0 2px 5px #0a5a8a33",
    },
    css: `& .btn{background-image:linear-gradient(#ffffffcc,#ffffff22 49%,#0000 50%,#ffffff44)} & .primary{background:linear-gradient(#5fc3ff,#1479c4 49%,#0a62ab 50%,#1c9be8);color:#FFFFFF;border-color:#0a62ab} & .primary:hover{color:#FFFFFF;filter:brightness(1.1)}
      & .card{background-image:linear-gradient(#ffffffaa,#ffffff00 40%)} & .card:hover{transform:translateY(-5px)} & h1{text-shadow:0 2px 12px #ffffffaa} & #poster i:nth-of-type(n+3){animation:sway 5s ease-in-out infinite alternate}`,
    sun: { spot: "8 8 24", ink: "#fff7c2 #ffd34d", layer: 1 },
    poster: [
      draw(
        `<defs><linearGradient id='h' x2='0' y2='1'><stop stop-color='#b6e84a'/><stop offset='1' stop-color='#3f9a1f'/></linearGradient><linearGradient id='w' x2='0' y2='1'><stop stop-color='#7fdcff'/><stop offset='1' stop-color='#0a86d8'/></linearGradient></defs><path d='M20 74q6-16 24-12 10-18 32-6 20-2 20 18z' fill='#ffffff' opacity='.9'/><path d='M128 50q4-12 18-9 8-12 24-4 14 0 14 13z' fill='#ffffff' opacity='.8'/><path d='M0 150q50-46 104-16t96-14v80H0z' fill='url(#h)'/><path d='M0 176q60-22 110-4t90-8v36H0z' fill='url(#w)' opacity='.9'/><path d='M150 128v-44' stroke='#6b4a22' stroke-width='5'/><circle cx='150' cy='74' r='22' fill='#5fb51c'/><circle cx='143' cy='66' r='10' fill='#b6e84a' opacity='.8'/>`,
        "0 0 100 100",
        "clip-path:inset(0 0 2% 0 round 28px)",
      ),
      "0 0 100 98; border-radius:28px; box-shadow:inset 0 0 0 1px #ffffff88,inset 0 22px 40px #ffffff55",
      ...[
        [30, 42, 26],
        [58, 58, 14],
        [16, 68, 11],
        [72, 26, 9],
      ].map(
        ([x, y, s]) =>
          `${x} ${y} ${s} ${s}; border-radius:50%; background:radial-gradient(circle at 34% 26%,#FFFFFF 0 8%,#FFFFFF55 22%,#FFFFFF11 55%,#8FE3FF88 92%); box-shadow:inset 0 0 0 1px #FFFFFF99,0 10px 20px #0A5A8A33`,
      ),
    ],
  },
  {
    id: "y2k-cyber",
    name: "Y2K Cyber",
    note: "Metallic chrome, early internet",
    group: "Digital",
    c: "#0b0d16 #151928 #1f2438 #f1f4ff #b3bbd6 #333b5c #7f8cc0 #a8b8ff #ff4fd8 #5dfdf0",
    f: [GROTESK, "Orbitron, sans-serif", CODE],
    r: "99px 24px 18px 99px",
    page: `radial-gradient(ellipse at 80% 0%,#2a2f66,#0000 50%),${tile("<path d='M20 0v40M0 20h40' stroke='#8fa0ff22'/>", 40)},#0b0d16`,
    vars: {
      h1: 0.66,
      h2: 0.72,
      track: "0",
      "shadow-card":
        "inset 0 1px #ffffff55,inset 0 -1px #000,0 12px 30px #0007",
      "shadow-btn": "inset 0 1px #ffffff55",
      "shadow-box": "inset 0 1px #ffffff55,0 12px 30px #0007",
    },
    css: `& :is(h1,h2){background:linear-gradient(#ffffff,#a8b8ff 45%,#59639c 52%,#e6ebff 70%,#8b98d6);${CLIP}} & h1{text-transform:lowercase} & .primary{background:linear-gradient(#f4f6ff,#a8b4e8 48%,#6f7cb8 52%,#d5dcff);color:#0B0D16;border-color:#dfe5ff} & .primary:hover{color:#0B0D16;filter:brightness(1.12)}
      & .card:hover{border-color:#ff4fd8;box-shadow:0 0 26px #ff4fd855} & #poster i:nth-of-type(2){animation:spin 16s linear infinite}`,
    sun: {
      spot: "37 37 26",
      ink: "#ffffff #a8b8ff #59639c",
      smooth: true,
      whole: true,
      layer: 9,
    },
    poster: [
      draw(
        `<defs><linearGradient id='c' x2='0' y2='1'><stop stop-color='#ffffff'/><stop offset='.45' stop-color='#a8b8ff'/><stop offset='.55' stop-color='#414a80'/><stop offset='1' stop-color='#e6ebff'/></linearGradient></defs><path fill='url(#c)' d='M100 0c6 60 34 94 100 100-66 6-94 40-100 100-6-60-34-94-100-100 66-6 94-40 100-100z'/>`,
        "6 6 88 88",
      ),
      draw(
        `<ellipse cx='100' cy='100' rx='96' ry='34' fill='none' stroke='#ff4fd8' stroke-width='3' transform='rotate(-24 100 100)'/><ellipse cx='100' cy='100' rx='92' ry='28' fill='none' stroke='#5dfdf0' stroke-width='2' transform='rotate(38 100 100)'/><circle cx='12' cy='138' r='6' fill='#ff4fd8'/><circle cx='172' cy='158' r='5' fill='#5dfdf0'/>`,
      ),
      "66 4 26 9; border-radius:99px; background:linear-gradient(#f4f6ff,#a8b4e8 48%,#6f7cb8 52%,#d5dcff); box-shadow:0 0 24px #a8b8ff66",
      "4 84 34 9; border-radius:99px; border:2px solid #5dfdf0; box-shadow:0 0 18px #5dfdf066",
    ],
  },
  {
    id: "windows-95",
    name: "Windows 95",
    note: "Classic gray desktop windows",
    group: "Digital",
    c: "#c3c7cb #c3c7cb #d4d7da #000000 #2c2f33 #868a8e #55585c #000080 #a8006d #006a6a",
    f: [
      "Arial, sans-serif",
      "'Arial Black', Arial, sans-serif",
      "Arial, sans-serif",
    ],
    r: "0 0 0 0",
    vars: {
      bw: "0px",
      h1: 0.8,
      h2: 0.74,
      btn: "#c3c7cb",
      "shadow-card":
        "inset 1px 1px #ffffff,inset -1px -1px #000000,inset 2px 2px #dfe2e5,inset -2px -2px #868a8e",
      "shadow-btn":
        "inset 1px 1px #ffffff,inset -1px -1px #000000,inset 2px 2px #dfe2e5,inset -2px -2px #868a8e",
      "shadow-box":
        "inset 1px 1px #ffffff,inset -1px -1px #000000,inset 2px 2px #dfe2e5,inset -2px -2px #868a8e",
      "shadow-key":
        "inset 1px 1px #ffffff,inset -1px -1px #000000,inset -2px -2px #868a8e",
    },
    css: `& #home{--bg:#006a6a;--page:#006a6a;--text:#FFFFFF;--muted:#E4F4F4;--line:#4A9A9A;--edge:#9AD0D0;--ink-accent:#FFFFFF;--ink-accent2:#FFE98A;--ink-accent3:#D8FFFF;background:#006A6A;color:#FFFFFF}
      & #home :is(.btn,.flip,#audio){--text:#000000;--muted:#2C2F33;--ink-accent:#000080;color:#000000;background:#C3C7CB} & #home .btn:hover{background:#D4D7DA} & #home :is(.primary,#x){background:#000080;color:#FFFFFF} & .btn:active{box-shadow:inset 1px 1px #000000,inset -1px -1px #ffffff}
      & .card{padding:4px} & .card:before{content:"project.exe";display:block;padding:4px 8px;font:700 13px Arial,sans-serif;text-align:start;background:linear-gradient(90deg,#000080,#1084D0);color:#FFFFFF} & .card:hover{transform:none;outline:1px dotted #000000;outline-offset:-8px} & .btn:focus-visible{outline:1px dotted;outline-offset:-5px}`,
    otherCss: `& #home{--bg:#00292e;background:#00292E}`,
    sun: { spot: "70 5 22", ink: "#ffe14d", layer: 5 },
    poster: [
      `6 14 66 50; background:#C3C7CB; box-shadow:inset 1px 1px #FFFFFF,inset -1px -1px #00000A,inset -2px -2px #868A8E`,
      "7.5 15.5 63 7; background:linear-gradient(90deg,#000080,#1084D0)",
      draw(
        `<rect width='200' height='200' fill='#FFFFFF'/><g fill='#FFD75E' stroke='#6B5200' stroke-width='3'><path d='M14 30h16l6 7h22v32H14zM80 30h16l6 7h22v32H80z'/></g><path d='M150 26h28l10 10v36h-38z' fill='#EFF4FF' stroke='#000080' stroke-width='3'/><path d='M157 46h22M157 54h22M157 62h14' stroke='#000080' stroke-width='3'/><rect x='18' y='110' width='40' height='30' fill='#C3C7CB' stroke='#00000A' stroke-width='3'/><rect x='23' y='115' width='30' height='20' fill='#006A6A'/><path d='M26 148h24' stroke='#00000A' stroke-width='6'/><circle cx='102' cy='126' r='19' fill='#1084D0' stroke='#000080' stroke-width='3'/><path d='M83 126h38M102 107v38' stroke='#FFFFFF' stroke-width='3'/><path d='M150 142l8-34 8 16 8-10 6 28z' fill='#A8006D'/>`,
        "8.5 24 61 38.5",
        "background-color:#FFFFFF",
      ),
      "34 50 62 36; background:#C3C7CB; box-shadow:inset 1px 1px #FFFFFF,inset -1px -1px #00000A,inset -2px -2px #868A8E",
      "35.5 51.5 59 7; background:linear-gradient(90deg,#A8006D,#1084D0)",
      "0 91 100 9; background:#C3C7CB; box-shadow:inset 0 2px #FFFFFF",
      "1 92.5 20 6; background:#C3C7CB url(alien.svg) 14% center/16% no-repeat; box-shadow:inset 1px 1px #FFFFFF,inset -1px -1px #00000A,inset -2px -2px #868A8E",
      `55 74 20 8; background:#C3C7CB ${svg("<text x='50' y='28' font-family='Arial' font-size='21' text-anchor='middle' fill='#00000A'>OK</text>", 100, 40)} center/100% no-repeat; box-shadow:inset 1px 1px #FFFFFF,inset -1px -1px #00000A,inset -2px -2px #868A8E`,
    ],
    poem: "Hire Nitin.exe\\A\\A Do you want to continue?",
    posterCss:
      "font:clamp(8px,.95vw,14px)/1.55 Arial;color:#00000A;left:38%;top:60.5%",
  },
  {
    id: "low-poly",
    name: "Low Poly",
    note: "Angular polygon illustrations",
    group: "Digital",
    c: "#e9f1f8 #ffffff #ffffff #16293d #48607a #cbdcea #9dbad3 #1f7a9c #ef7f4d #22997a",
    f: [GROTESK, GROTESK, GROTESK],
    r: "4px 0 4px 4px",
    page: `${svg("<path fill='#dbe8f3' d='M0 0h160L60 120z'/><path fill='#e2edf6' d='M160 0h240L240 160z'/><path fill='#d6e4f0' d='M60 120l100-120 80 160z'/><path fill='#e0ebf5' d='M0 0l60 120L0 260zM400 0v200L240 160z'/><path fill='#dce8f3' d='M60 120l180 40L120 300z'/><path fill='#e4eef7' d='M0 260L60 120l60 180zM240 160l160 40-120 160z'/><path fill='#d8e6f1' d='M240 160L120 300l160 60z'/><path fill='#dfeaf4' d='M0 260l120 40-20 100H0zM120 300l160 60-20 40H100zM280 360l120-160v200H260z'/>", 400, 400)} 0 0/400px,#e9f1f8`,
    vars: { h1: 0.86 },
    css: `& .card{clip-path:polygon(22px 0,100% 0,100% calc(100% - 22px),calc(100% - 22px) 100%,0 100%,0 22px);border-color:transparent;background:var(--surface)} & .card:hover{transform:translateY(-6px)} & .btn{clip-path:polygon(9px 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%,0 9px);border-color:transparent;background:var(--surface)} & .primary{background:var(--accent)}`,
    other: { page: "linear-gradient(160deg,#1a2734,#10161d)" },
    sun: { spot: "56 4 30", ink: "#ffd08a #ef7f4d", layer: 1 },
    poster: [
      draw(
        `${facets}<polygon points='0,178 60,172 120,184 200,170 200,200 0,200' fill='#1b6f8f'/><polygon points='0,178 60,172 40,200 0,200' fill='#2c8fb0'/><polygon points='120,184 200,170 160,200' fill='#2580a1'/>${[
          [30, 172, 16],
          [58, 176, 12],
          [168, 174, 18],
          [146, 180, 11],
        ]
          .map(
            ([x, y, s]) =>
              `<polygon points='${x},${y - s * 2.6} ${x - s * 0.8},${y} ${x},${y}' fill='#17694f'/><polygon points='${x},${y - s * 2.6} ${x + s * 0.8},${y} ${x},${y}' fill='#0f4a39'/>`,
          )
          .join("")}`,
      ),
    ],
  },
  {
    id: "vector-arcade",
    name: "Vector Arcade",
    note: "Neon line-based game graphics",
    group: "Digital",
    c: "#000000 #04100c #081c16 #e8fff6 #9fd6c2 #0f4a37 #1c8f6b #2cffb3 #ffe14d #ff4d6d",
    f: [CODE, "Monoton, sans-serif", CODE],
    r: "0 0 0 0",
    vars: {
      weight: 400,
      h1: 0.56,
      h2: 0.56,
      track: "0",
      "shadow-box": "0 0 22px #2cffb322",
      "shadow-key": none,
    },
    css: `& :is(h1,h2){line-height:1.25;text-shadow:0 0 14px #2cffb399;color:#2cffb3} & :is(h3,.info b,.brand){font-family:var(--mono)} & :is(.card,.btn){background:none} & .primary{background:none;color:var(--ink-accent);box-shadow:0 0 14px #2cffb366,inset 0 0 14px #2cffb322} & .primary:hover{background:#2cffb3;color:#000000}
      & .card:hover{border-color:#ffe14d;box-shadow:0 0 24px #ffe14d55}`,
    live: "vectors",
    sun: { spot: "72 6 20", ink: "#ffe14d", layer: 10 },
    poster: [
      draw(
        `<g fill='none' stroke='#2cffb3' stroke-width='2'><path d='M100 80l16 40-16-10-16 10z'/><path d='M30 40l24-10 20 14-6 24-28 6-16-14zM140 150l20-10 22 12-4 24-26 4z' stroke='#ff4d6d'/><path d='M100 74V20' stroke='#ffe14d' stroke-dasharray='8 10'/><rect x='4' y='4' width='192' height='192'/></g>`,
      ),
    ],
  },
  {
    id: "digital-grunge",
    name: "Digital Grunge",
    note: "Distorted textures, layered glitches",
    group: "Digital",
    c: "#1b1a17 #25231f #302d27 #f3efe2 #bdb6a3 #3d3a32 #7b7461 #d3f04a #ff5a36 #8fb7c9",
    f: [CODE, "Bebas, Impact, sans-serif", CODE],
    r: "0 0 0 0",
    page: `${tile("<filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.02 .5' numOctaves='3'/><feColorMatrix values='0 0 0 0 .9 0 0 0 0 .85 0 0 0 0 .7 0 0 0 1.1 -.55'/></filter><rect width='400' height='400' filter='url(#g)' opacity='.35'/>", 400)},#1b1a17`,
    vars: {
      weight: 400,
      h1: 1.12,
      h2: 1.15,
      track: "-.01em",
      mark: '"xx"',
      "mark-on": "inline",
    },
    css: `& :is(h1,h2){text-transform:uppercase;text-shadow:3px 0 #ff5a3699,-3px 1px #8fb7c977} & .card{clip-path:polygon(0 1%,6% 0,30% 1.5%,62% 0,100% 1%,99% 40%,100% 99%,70% 98.5%,34% 100%,0 99%,1% 52%)} & .art img{filter:contrast(1.3) grayscale(.55)} & .card:hover .art img{filter:none} & .primary{transform:rotate(-1.5deg)} & .card:nth-child(even){rotate:.6deg}`,
    sun: { spot: "50 9 34", ink: "#d3f04a", shape: "burst", layer: 2 },
    poster: [
      draw(
        `<filter id='r'><feTurbulence baseFrequency='.04 .2' numOctaves='3' seed='4'/><feDisplacementMap in='SourceGraphic' scale='16'/></filter><g filter='url(#r)'><rect x='16' y='30' width='150' height='130' fill='#f3efe2'/><rect x='34' y='58' width='150' height='112' fill='#ff5a36'/><path d='M20 148h170v18H20z' fill='#0e0d0b'/></g>`,
      ),
      "0 0 1 1; opacity:0",
      draw(
        `<filter id='r'><feTurbulence baseFrequency='.02 .3' numOctaves='2' seed='9'/><feDisplacementMap in='SourceGraphic' scale='12'/></filter><g filter='url(#r)' fill='#0e0d0b'><path d='M54 170V84h20l34 46V84h20v86h-18l-36-50v50z'/><path d='M10 40h60v5H10zM120 178h70v4h-70zM30 184h40v7H30z'/></g><g stroke='#d3f04a' stroke-width='4'><path d='M150 126l24 24m0-24l-24 24'/></g>`,
      ),
      "8 48 84 4; background:#8fb7c9; mix-blend-mode:screen",
      "22 72 74 2; background:#d3f04a",
    ],
  },

  // Premium
  {
    id: "aurora",
    name: "Aurora",
    note: "Flowing multicolor ambient light",
    group: "Premium",
    c: "#070d22 #ffffff14 #1a2347 #f4f8ff #b9c5e6 #ffffff24 #ffffff4d #5ef2c0 #8d7bff #ff7ac8",
    f: [SANS, SANS, SANS],
    r: "14px 22px 18px 99px",
    page: "radial-gradient(ellipse 70% 40% at 20% 0%,#1d7a6a99,#0000),radial-gradient(ellipse 60% 45% at 80% 6%,#4a35b088,#0000),radial-gradient(ellipse 70% 40% at 60% 100%,#8a2f6f66,#0000),#070d22",
    vars: {
      weight: 600,
      h1: 0.84,
      "shadow-card": "0 20px 50px #0004,inset 0 1px #ffffff22",
      "shadow-box": "0 20px 50px #0004",
    },
    css: `& :is(.card,.cabinet,#postcard,.btn,.hub){backdrop-filter:blur(16px)} & h1{background:linear-gradient(100deg,#ffffff 20%,#5ef2c0 55%,#a99bff 85%);${CLIP}} & .card:hover{border-color:#5ef2c0;box-shadow:0 20px 60px #5ef2c033} & #live{border-radius:28px}`,
    live: "aurora",
    sun: {
      spot: "68 12 18",
      ink: "#f4f8ff #b9c5e6",
      whole: true,
      moonInk: "#f4f8ff #d9d3ff",
      layer: 10,
    },
    poster: [
      "0 0 100 100; border-radius:28px; background:radial-gradient(ellipse 60% 70% at 30% 40%,#5ef2c0aa,#0000),radial-gradient(ellipse 50% 70% at 66% 36%,#8d7bffaa,#0000),#0b1433",
      draw(
        "<path fill='#050916' d='M0 170l40-34 30 22 44-40 40 34 46-22v70H0z'/>",
        "0 0 100 100",
        "border-radius:28px",
      ),
    ],
  },
  {
    id: "liquid-glass",
    name: "Liquid Glass",
    note: "Refracted, fluid glass surfaces",
    group: "Premium",
    c: "#e6ebf5 #ffffff80 #ffffff #131a2a #46506a #ffffffb3 #ffffff #1366e8 #d9468c #0f9a86",
    f: [SANS, SANS, SANS],
    r: "99px 30px 26px 99px",
    page: "radial-gradient(circle at 14% 12%,#b9d2ff,#0000 34%),radial-gradient(circle at 86% 26%,#ffd0e6,#0000 36%),radial-gradient(circle at 40% 82%,#c6f5e4,#0000 40%),#e6ebf5",
    vars: {
      weight: 600,
      h1: 0.84,
      "shadow-card":
        "inset 0 0 0 1px #ffffffaa,inset 6px 6px 14px -6px #ffffff,inset -6px -6px 14px -6px #ffffffcc,0 18px 44px #2a3f7a26",
      "shadow-btn":
        "inset 0 0 0 1px #ffffffaa,inset 3px 3px 8px -3px #ffffff,0 6px 16px #2a3f7a22",
      "shadow-box":
        "inset 0 0 0 1px #ffffffaa,inset 6px 6px 14px -6px #ffffff,0 18px 44px #2a3f7a26",
      "shadow-key": "inset 0 0 0 1px #ffffffaa,0 4px 10px #2a3f7a22",
    },
    css: `& :is(.card,.cabinet,#postcard,.btn,.hub,.controls button){backdrop-filter:blur(14px) saturate(1.8) brightness(1.06)} & .art{margin:10px;width:auto;border-radius:22px} & .card{transition:transform .4s cubic-bezier(.2,1.6,.4,1)} & .card:hover{transform:scale(1.025)} & .btn{transition:transform .35s cubic-bezier(.2,2,.4,1)} & .btn:hover{transform:scale(1.05)} & #live{border-radius:36px}`,
    live: "glass",
    sun: { spot: "8 8 24", ink: "#fff3c4 #ffb35c", layer: 10 },
    poster: [
      "0 0 100 100; border-radius:36px; background:linear-gradient(135deg,#7fb2ff,#ff9ecb 55%,#ffd59e)",
      "18 30 64 26; border-radius:99px; background:#ffffff55; backdrop-filter:blur(10px); box-shadow:inset 0 0 0 1px #ffffffcc,inset 8px 8px 20px -8px #ffffff",
      "46 60 34 26; border-radius:99px; background:#ffffff55; box-shadow:inset 0 0 0 1px #ffffffcc",
    ],
  },
  {
    id: "swiss-international",
    name: "Swiss International",
    note: "Precise typography and grids",
    group: "Premium",
    c: "#c4161c #b01217 #9c0e13 #ffffff #ffe3e0 #e0565a #ffb3b0 #ffffff #ffd9d6 #1a0506",
    f: [SANS, SANS, SANS],
    r: "0 0 0 0",
    page: "linear-gradient(90deg,#d63a3e 1px,#0000 1px) 0 0/8.333vw 100%,#c4161c",
    vars: {
      weight: 800,
      h1: 0.96,
      h2: 1.05,
      track: "-.06em",
      "shadow-box": none,
      "shadow-key": none,
    },
    other: {
      accent: "#c4161c",
      accent2: "#1a0506",
      accent3: "#8a1216",
      bg: "#f6f3f1",
      page: "linear-gradient(90deg,#e4dcd8 1px,#0000 1px) 0 0/8.333vw 100%,#f6f3f1",
    },
    css: `& .card{border-width:2px 0 0;background:none} & .info{padding:16px 0 26px} & .card:hover{background:var(--surface)} & h1{letter-spacing:-.065em} & :is(.cabinet,#postcard){border-width:2px 0 0}`,
    sun: {
      spot: "54 4 42",
      ink: "#c4161c",
      moonInk: "#ffffff #ffe3e0",
      layer: 1,
      shape: "disc",
    },
    poster: [
      draw(
        `<g fill='#ffffff'>${list(7, (i) => `<path d='M0 ${196 - i * 20}L${116 + i * 12} ${112 - i * 14}v${12 - i * 1.4}L0 ${200 - i * 20 + 7 - i}z'/>`).join("")}</g>`,
      ),
      "0 0 30 .8; background:#ffffff",
    ],
    poem: "konzert\\A frontend\\A 2026",
    posterCss:
      "font:800 clamp(13px,2.1vw,30px)/1.02 Inter;letter-spacing:-.05em;color:#ffffff;left:0;top:3%",
  },
  {
    id: "scandinavian",
    name: "Scandinavian",
    note: "Airy, warm, functional simplicity",
    group: "Premium",
    c: "#f7f2ea #fffdf9 #fffdf9 #2f2c28 #675f55 #e7dfd2 #cbbfad #4d6f63 #d08a5b #7a8fa3",
    f: [JOST, JOST, JOST],
    r: "10px 14px 12px 99px",
    vars: {
      weight: 400,
      h1: 0.92,
      h2: 0.95,
      track: "-.035em",
      "shadow-card": "0 6px 22px #6b543522",
      "shadow-box": "0 6px 22px #6b543522",
    },
    css: `& .card{border-color:transparent} & .card:hover{box-shadow:0 16px 40px #6b543533}`,
    sun: { spot: "12 16 32", ink: "#f0b98a", layer: 1 },
    poster: [
      draw(
        `<rect x='10' y='20' width='84' height='96' rx='2' fill='none' stroke='#cba883' stroke-width='5'/><path d='M52 20v96M10 68h84' stroke='#cba883' stroke-width='3'/><path d='M150 0v44' stroke='#2f2c28' stroke-width='1.6'/><path d='M122 70q2-28 28-28t28 28z' fill='#4d6f63'/><ellipse cx='150' cy='70' rx='28' ry='4' fill='#f7e3b4'/><path d='M94 118q-6-34 6-36 10 0 12 36' fill='none' stroke='#b98d61' stroke-width='6'/><rect x='88' y='118' width='56' height='13' rx='6' fill='#d9d2c4'/><path d='M94 130l-8 46M138 130l8 46M104 130l-2 44M128 130l3 44' stroke='#b98d61' stroke-width='5' stroke-linecap='round'/><path d='M160 176v-34' stroke='#7F9A86' stroke-width='3'/><path d='M160 150q-22-4-22-26 22 2 22 26zM160 142q2-26 24-30 2 26-24 30z' fill='#7F9A86'/><path d='M148 158h26l-4 22h-18z' fill='#d08a5b'/><path d='M0 182h200' stroke='#cba883' stroke-width='4'/><ellipse cx='112' cy='190' rx='76' ry='7' fill='#e9ddcb'/>`,
      ),
    ],
  },
  {
    id: "japanese-minimalism",
    name: "Japanese Minimalism",
    note: "Quiet, balanced, deliberate composition",
    group: "Premium",
    c: "#f4f1ea #f4f1ea #ece7dc #23211e #615c53 #ddd6c8 #bdb4a2 #b8322a #6f6a5e #57705c",
    f: [GARAMOND, GARAMOND, GARAMOND],
    r: "0 0 0 0",
    page: `${tile("<filter id='p'><feTurbulence type='fractalNoise' baseFrequency='.6' numOctaves='3'/><feColorMatrix values='0 0 0 0 .5 0 0 0 0 .45 0 0 0 0 .35 0 0 0 .5 -.2'/></filter><rect width='240' height='240' filter='url(#p)' opacity='.35'/>", 240)},#f4f1ea`,
    vars: {
      weight: 400,
      h1: 0.94,
      h2: 0.96,
      track: "-.02em",
      "shadow-box": none,
      "shadow-key": none,
    },
    css: `& body{font-size:20px} & :is(.info span,.more,p,li){font-size:max(1em,18px)} & .card{border-width:0 0 1px;background:none} & .info{padding:22px 0 30px} & .card:hover{background:none;border-color:var(--ink-accent)} & .block{padding-block:130px} & .block+.block{border-top-color:transparent}`,
    sun: { spot: "24 14 52", ink: "#b8322a", layer: 1 },
    poster: [
      draw(
        `<g fill='none' stroke='#23211e' stroke-linecap='round'><path d='M196 24q-46 6-70 34t-58 30' stroke-width='3'/><path d='M150 42q-4 22 8 34M112 72q-16-6-30-2' stroke-width='1.8'/></g><g fill='#F0C9C2'>${[
          [68, 88],
          [84, 70],
          [158, 76],
          [128, 58],
          [150, 44],
          [104, 78],
        ]
          .map(([x, y]) =>
            list(
              5,
              (i) =>
                `<ellipse cx='${x}' cy='${y - 4}' rx='3' ry='4.5' transform='rotate(${i * 72} ${x} ${y})'/>`,
            ).join(""),
          )
          .join(
            "",
          )}</g><path d='M10 168q90-9 180 0' stroke='#23211e' stroke-width='1.2' fill='none'/><path d='M40 178q60-5 120 0M70 187q30-3 60 0' stroke='#bdb4a2' stroke-width='1.2' fill='none'/>`,
      ),
    ],
  },
  {
    id: "luxury-dark",
    name: "Luxury Dark",
    note: "Black, gold, elegant typography",
    group: "Premium",
    c: "#070707 #0f0e0c #181612 #f8f1e0 #bfb299 #2b2619 #8a6f35 #d9b65d #f2dfa8 #8c7a55",
    f: [GARAMOND, "Cinzel, Georgia, serif", GARAMOND],
    r: "0 0 0 0",
    page: `${svg("<g fill='none' stroke='#d9b65d' stroke-opacity='.13'><path d='M0 90q140-60 220 40t380 10M90 0q-20 140 110 200t60 400M600 330q-160 20-230 120T200 600M420 0q30 90-30 160t80 190'/></g>", 600, 600)} 0 0/900px,#070707`,
    layout: "magazine",
    vars: {
      weight: 400,
      h1: 0.74,
      h2: 0.8,
      track: "-.01em",
      "shadow-box": "inset 0 0 0 5px #070707,inset 0 0 0 6px #8a6f3566",
    },
    css: `& body{font-size:20px} & :is(.info span,.more,p,li){font-size:max(1em,18px)} & :is(h1,h2){background:linear-gradient(100deg,#f8ecc4,#d9b65d 40%,#a37b2c 62%,#f5e3ae);${CLIP}} & .btn{text-transform:uppercase;letter-spacing:.09em;font-size:15px} & .tools .btn{letter-spacing:.02em} @media(max-width:480px){& .btn{letter-spacing:0;font-size:14px} & .brand{font-size:17px}} & .primary{background:linear-gradient(100deg,#f2dfa8,#d9b65d 50%,#b58e3c);color:#0B0905;border-color:#f2dfa8} & .card:hover{border-color:#d9b65d}`,
    sun: {
      spot: "38 38 24",
      ink: "#f8ecc4 #d9b65d #8a6f35",
      layer: 9,
      smooth: true,
      whole: true,
    },
    poster: [
      draw(
        `<defs><linearGradient id='g' x2='1' y2='1'><stop stop-color='#f8ecc4'/><stop offset='.5' stop-color='#b58e3c'/><stop offset='1' stop-color='#f2dfa8'/></linearGradient></defs><circle cx='100' cy='100' r='88' fill='#0f0e0c' stroke='url(#g)' stroke-width='5'/><circle cx='100' cy='100' r='79' fill='none' stroke='#8a6f35' stroke-width='.8'/>${list(60, (i) => `<path d='M100 ${i % 5 ? 25 : 24}v${i % 5 ? 4 : 12}' stroke='#d9b65d' stroke-width='${i % 5 ? 0.8 : 3}' transform='rotate(${i * 6} 100 100)'/>`).join("")}${list(36, (i) => `<path d='M100 42q6 18 0 30-6-12 0-30z' fill='none' stroke='#8a6f35' stroke-width='.7' transform='rotate(${i * 10} 100 100)'/>`).join("")}`,
      ),
      draw(
        `<g stroke='#f2dfa8' stroke-linecap='round'><path d='M100 100L62 66' stroke-width='5'/><path d='M100 100l54-40' stroke-width='3.5'/></g>`,
        "0 0 100 100",
      ),
    ],
  },
  {
    id: "modernist",
    name: "Modernist",
    note: "Functional geometric design",
    group: "Premium",
    c: "#ece6d9 #f8f4ea #f8f4ea #1d2a30 #4f5b5f #d2c9b6 #8f8a7b #0f6b75 #d9632b #dba21f",
    f: [JOST, JOST, JOST],
    r: "0 0 0 0",
    vars: {
      weight: 800,
      h1: 0.92,
      h2: 0.95,
      "shadow-box": none,
      "shadow-key": none,
    },
    css: `& .card{border-width:0;border-bottom:10px solid var(--accent)} & .card:nth-child(3n+2){border-bottom-color:var(--accent2)} & .card:nth-child(3n){border-bottom-color:var(--accent3)} & .card:hover{transform:translateY(-6px)}`,
    sun: { spot: "10 8 28", ink: "#d9632b", layer: 1 },
    poster: [
      draw(
        `<path d='M0 168h200v32H0z' fill='#dba21f'/><path d='M14 96h150v10H14z' fill='#1d2a30'/><path d='M24 106h66v62H24z' fill='#0f6b75'/><path d='M90 106h64v62H90z' fill='#bfe0e0'/><path d='M106 106v62M122 106v62M138 106v62M90 136h64' stroke='#1d2a30' stroke-width='3'/><path d='M76 60h118v10H76z' fill='#1d2a30'/><path d='M88 70h40v26H88z' fill='#f8f4ea'/><path d='M128 70h54v26h-54z' fill='#d9632b'/><path d='M186 70v98' stroke='#1d2a30' stroke-width='4'/><path d='M34 120h18v48H34z' fill='#dba21f'/><path d='M164 168h36v6h-36z' fill='#1d2a30'/><path d='M176 168c-14-18-10-40 0-54 10 14 14 36 0 54z' fill='#2f7f5f'/>`,
      ),
      draw(
        `<path d='M40 186h120v4H40zM62 180h76v3H62z' fill='#1d2a30'/>`,
        "0 0 100 100",
      ),
    ],
  },
  {
    id: "monochrome-editorial",
    name: "Monochrome Editorial",
    note: "Black-and-white magazine styling",
    group: "Premium",
    c: "#f1f1ef #f1f1ef #ffffff #0a0a0a #4b4b4b #cfcfcc #0a0a0a #0a0a0a #6e6e6e #3a3a3a",
    f: ["Georgia, serif", SERIF, SANS],
    r: "0 0 0 0",
    layout: "magazine",
    vars: {
      weight: 700,
      h1: 1.06,
      h2: 1.25,
      track: "-.055em",
      "shadow-box": none,
      "shadow-key": none,
    },
    css: `& .art{filter:grayscale(1) contrast(1.15)} & .card{border-width:1px 0 0;background:none} & .card:hover{background:none} & .card:hover .art{filter:none} & h1{font-style:italic} & .more{font-family:var(--font)} & p:first-letter{font-weight:700}`,
    sun: { spot: "27 34 48", ink: "#b9b9b6", layer: 2 },
    poster: [
      "8 0 84 100; background:#ffffff; box-shadow:0 18px 40px #0003",
      draw(
        `<path d='M22 56h156' stroke='#0a0a0a' stroke-width='1'/><path d='M22 190h156' stroke='#0a0a0a' stroke-width='1'/>`,
      ),
      draw(
        `<path d='M66 186c0-26 14-34 26-37l-3-14c-10-5-15-16-14-28 2-22 16-32 30-31 16 1 26 14 24 32-1 13-7 22-15 26l-1 13c14 4 28 12 29 39z' fill='#0a0a0a'/>${halftone(112, 116, 40, 6, "#ffffff")}<g fill='#0a0a0a'>${list(16, (i) => `<rect x='${146 + i * 1.8}' y='168' width='${0.6 + (i % 3) * 0.4}' height='16'/>`).join("")}</g>`,
      ),
    ],
    poem: "NITIN",
    posterCss:
      "font:700 clamp(38px,6.9vw,98px)/1 Playfair;letter-spacing:-.07em;color:#0a0a0a;left:12%;top:4%",
  },
  {
    id: "corporate",
    name: "Contemporary Corporate",
    note: "Restrained, professional visual system",
    group: "Premium",
    c: "#ffffff #f4f7fb #ffffff #0f2138 #4a5b73 #dde5ef #b4c2d4 #0b5cab #1b8a7a #e08b2c",
    f: [SANS, SANS, SANS],
    r: "6px 10px 8px 99px",
    page: "linear-gradient(#eef4fb,#ffffff 700px)",
    vars: {
      weight: 600,
      h1: 0.8,
      h2: 0.8,
      track: "-.04em",
      btn: "#ffffff",
      "shadow-card": "0 1px 2px #0f21381a",
      "shadow-box": "0 1px 2px #0f21381a",
    },
    css: `& .card{background:#ffffff} & .card:hover{box-shadow:0 12px 30px #0f213822;border-color:var(--accent)} & h2{border-inline-start:5px solid var(--accent);padding-inline-start:18px}`,
    sun: { spot: "8 12 22", ink: "#f2b45f", layer: 1 },
    poster: [
      draw(
        `<path d='M0 180h200v4H0z' fill='#b4c2d4'/><path d='M84 180V40l50-22v162z' fill='#0b5cab'/><path d='M134 18l24 14v148h-24z' fill='#073f78'/><path d='M36 180V88h48v92z' fill='#8fb4dc'/><path d='M158 180v-78h30v78z' fill='#a9c4e2'/><g fill='#d7e8fa'>${list(27, (i) => `<rect x='${91 + (i % 3) * 14}' y='${50 + Math.floor(i / 3) * 14}' width='8' height='7'/>`).join("")}</g><g fill='#ffffff'>${list(12, (i) => `<rect x='${43 + (i % 3) * 13}' y='${98 + Math.floor(i / 3) * 18}' width='7' height='9'/>`).join("")}</g>`,
      ),
      "2 66 50 28; border-radius:10px; background:#ffffff; border:1px solid #dde5ef; box-shadow:0 14px 34px #0f213826",
      draw(
        `<g fill='#0b5cab'><rect x='14' y='158' width='9' height='18'/><rect x='28' y='150' width='9' height='26'/><rect x='42' y='154' width='9' height='22'/><rect x='56' y='142' width='9' height='34' fill='#1b8a7a'/></g><path d='M12 144l20-6 16 3 32-12' fill='none' stroke='#e08b2c' stroke-width='2.5'/><path d='M76 156h20M76 164h14' stroke='#b4c2d4' stroke-width='3'/>`,
      ),
    ],
  },
  {
    id: "digital-swiss",
    name: "Digital Swiss",
    note: "Modern grid-based digital typography",
    group: "Premium",
    c: "#0a0a0b #0a0a0b #161619 #ffffff #b2b2ba #2b2b31 #5c5c66 #3d5cff #ffffff #ff4b2b",
    f: [SANS, GROTESK, CODE],
    r: "0 0 0 0",
    layout: "bento",
    page: "linear-gradient(90deg,#1c1c21 1px,#0000 1px) 0 0/25% 100%,linear-gradient(#1c1c21 1px,#0000 1px) 0 0/100% 160px,#0a0a0b",
    vars: {
      weight: 700,
      h1: 0.98,
      h2: 1.05,
      track: "-.07em",
      mark: '"→"',
      "mark-on": "inline",
      "shadow-box": none,
      "shadow-key": none,
    },
    css: `& #projects{gap:1px;background:var(--line);border:1px solid var(--line)} & .card{border-width:0;background:var(--bg)} & .card:hover{background:var(--accent)} & .card:hover .info *{color:#FFFFFF!important}`,
    sun: { spot: "67 2 31", ink: "#ff4b2b", layer: 2 },
    poster: [
      draw(
        `<g fill='#2b2b31'>${list(144, (i) => `<circle cx='${8 + (i % 12) * 16.7}' cy='${8 + Math.floor(i / 12) * 16.7}' r='2.2'/>`).join("")}</g>`,
      ),
      draw(
        `<g fill='#3d5cff'>${[
          "X...X",
          "XX..X",
          "X.X.X",
          "X..XX",
          "X...X",
          "X...X",
        ]
          .flatMap((row, j) =>
            [...row].map((c, i) =>
              c === "X"
                ? `<circle cx='${24.7 + i * 16.7}' cy='${91.5 + j * 16.7}' r='7.6'/>`
                : "",
            ),
          )
          .join(
            "",
          )}</g><g fill='#ffffff'>${["XX.", "X.X", "XX."].flatMap((row, j) => [...row].map((c, i) => (c === "X" ? `<rect x='${134 + i * 16.7}' y='${118 + j * 16.7}' width='15' height='15'/>` : ""))).join("")}</g>`,
      ),
    ],
  },

  // Experimental
  {
    id: "glitch",
    name: "Glitch",
    note: "Digital distortions and interruptions",
    group: "Experimental",
    c: "#0a0a12 #13131f #1d1d2d #ffffff #b9b9cf #2f2f48 #5e5e8c #ff2e63 #08f7fe #f5f749",
    f: [GROTESK, "Glitch, 'Arial Black', sans-serif", CODE],
    r: "0 0 0 0",
    page: "repeating-linear-gradient(#0000 0 5px,#ffffff06 5px 6px),#0a0a12",
    vars: {
      weight: 400,
      h1: 0.8,
      h2: 0.8,
      track: "-.02em",
      mark: '"404"',
      "mark-on": "inline",
    },
    css: `& :is(h1,h2){text-shadow:-3px 0 #ff2e63,3px 0 #08f7fe} & h1{animation:tear 4s steps(1) infinite} & .card:hover{animation:tear .5s steps(1) infinite;box-shadow:-6px 0 #ff2e63,6px 0 #08f7fe} & .btn:hover{box-shadow:-4px 0 #ff2e63,4px 0 #08f7fe} & #poster i:nth-of-type(n+2){animation:slices 3.2s steps(1) infinite} & #poster i:nth-of-type(3){animation-delay:-1.3s}
      @keyframes tear{0%,91%,100%{transform:none}92%{transform:translate(5px,-2px) skewX(-6deg)}94%{transform:translate(-7px,1px)}96%{transform:translate(3px,2px) skewX(9deg)}} @keyframes slices{0%,60%,100%{transform:none}62%{transform:translateX(9%)}66%{transform:translateX(-12%)}70%{transform:translateX(4%)}84%{transform:translateX(-5%)}}`,
    sun: {
      spot: "35 20 30",
      ink: "#f5f749",
      layer: 7,
      smooth: true,
      shape: "stripes",
    },
    poster: [
      "8 6 84 84; background:#13131f; border:1px solid #2f2f48",
      draw(
        `<path fill='#ff2e63' d='M24 60h120v12H24zM60 88h120v26H60zM16 126h90v8H16z'/>`,
        "-4 0 100 100",
        "mix-blend-mode:screen",
      ),
      draw(
        `<path fill='#08f7fe' d='M50 66h136v9H50zM20 96h110v22H20zM100 130h80v10h-80zM30 150h70v5H30z'/>`,
        "4 0 100 100",
        "mix-blend-mode:screen",
      ),
      draw(
        `<g fill='#ffffff'><path d='M44 172v-46h13l22 28v-28h13v46H80l-23-29v29z'/><path d='M104 166h56v6h-56zM104 154h34v5h-34zM104 126h20v20h-20z'/></g>`,
        "0 0 100 100",
      ),
      "8 46 84 1.5; background:#f5f749",
      "0 70 100 3; background:#0a0a12",
    ],
  },
  {
    id: "maximalism",
    name: "Maximalism",
    note: "Dense, colorful, unapologetically expressive",
    group: "Experimental",
    c: "#ffd94a #ffffff #fff3c2 #250a3d #4d2f66 #250a3d #250a3d #e0218a #00a7a0 #5a2be0",
    f: [GROTESK, "Bungee, 'Arial Black', sans-serif", GROTESK],
    r: "99px 26px 20px 99px",
    page: `${tile("<circle cx='30' cy='30' r='9' fill='#ff9ecb' opacity='.7'/><path d='M80 14l12 20H68z' fill='#7fded7' opacity='.8'/><path d='M14 86q8-12 16 0t16 0' stroke='#b79bff' stroke-width='5' fill='none' opacity='.8'/><circle cx='92' cy='88' r='11' fill='none' stroke='#ff8a4a' stroke-width='5' opacity='.6'/>", 120)},#ffd94a`,
    vars: {
      bw: "3px",
      weight: 400,
      h1: 0.64,
      h2: 0.66,
      track: "-.03em",
      btn: "#ffffff",
      "shadow-card": "6px 6px #e0218a,12px 12px #00a7a0",
      "shadow-btn": "4px 4px #5a2be0",
      "shadow-box": "6px 6px #5a2be0,12px 12px #e0218a",
      "shadow-key": "3px 3px #5a2be0",
    },
    css: `& :is(.block>.wrap,.intro){position:relative} & :is(.role,.hello,.intro>p,.heading,.status,#experience p,#about p){background:#ffffff;border-radius:14px;padding:4px 12px} & :is(#experience,#about,#contact){background:#fff3c2} & .card:nth-child(3n+1) .info{background:#FFC2E2} & .card:nth-child(3n+2) .info{background:#B7F3EE} & .card:nth-child(3n) .info{background:#D9CCFF} & .info *{color:#250A3D!important} & .info{flex:1} & .card:nth-child(odd){rotate:-1deg} & .card:nth-child(even){rotate:1deg} & .card:hover{rotate:0deg;transform:scale(1.03)} & #poster i:nth-of-type(2){animation:spin 24s linear infinite} @media(max-width:480px){& .brand{font-size:15px} & .tools .btn{padding-inline:8px}}`,
    sun: {
      spot: "33 30 34",
      ink: "#ffd94a",
      whole: true,
      layer: 5,
      shape: "burst",
    },
    poster: [
      draw(
        `<rect x='10' y='14' width='90' height='90' fill='#e0218a' stroke='#250a3d' stroke-width='4' transform='rotate(-8 55 59)'/><g stroke='#ffd94a' stroke-width='6' transform='rotate(-8 55 59)'><path d='M14 38h82M14 58h82M14 78h82'/></g><rect x='104' y='96' width='86' height='86' fill='#5a2be0' stroke='#250a3d' stroke-width='4' transform='rotate(9 147 139)'/><g fill='#ffffff' transform='rotate(9 147 139)'>${list(16, (i) => `<circle cx='${117 + (i % 4) * 20}' cy='${109 + Math.floor(i / 4) * 20}' r='5'/>`).join("")}</g>`,
      ),
      draw(
        `<g stroke='#250a3d' stroke-width='3'>${list(12, (i) => `<ellipse cx='100' cy='38' rx='16' ry='32' fill='${["#ff8a4a", "#00a7a0", "#FF9ECB"][i % 3]}' transform='rotate(${i * 30} 100 100)'/>`).join("")}</g>`,
        "8 6 84 84",
      ),
      draw(
        `<path d='M8 176q18-34 36 0t36 0 36 0 36 0 36 0' fill='none' stroke='#250a3d' stroke-width='16'/><path d='M8 176q18-34 36 0t36 0 36 0 36 0 36 0' fill='none' stroke='#00a7a0' stroke-width='9'/>${star(170, 34, 26, "#250a3d")}${star(170, 34, 19, "#ff8a4a")}${star(26, 140, 18, "#5a2be0")}`,
      ),
      "0 0 1 1; opacity:0",
      "0 0 1 1; opacity:0",
      "43 41 14 14; background:url(alien.svg) center/contain no-repeat",
    ],
  },
  {
    id: "collage",
    name: "Collage",
    note: "Layered cutouts and mixed imagery",
    group: "Experimental",
    c: "#e5dbc7 #f8f3e7 #fffdf6 #29231d #5b5145 #cdbfa5 #a08f72 #c23b2a #2d6a7f #d99a1c",
    f: ["Georgia, serif", "Archivo, 'Arial Black', sans-serif", CODE],
    r: "0 0 0 2px",
    page: `${tile("<filter id='p'><feTurbulence type='fractalNoise' baseFrequency='.8 .4' numOctaves='3'/><feColorMatrix values='0 0 0 0 .35 0 0 0 0 .25 0 0 0 0 .1 0 0 0 .6 -.25'/></filter><rect width='300' height='300' filter='url(#p)' opacity='.5'/>", 300)},#e5dbc7`,
    vars: {
      bw: "0px",
      weight: 400,
      h1: 0.76,
      h2: 0.78,
      btn: "#fffdf6",
      "shadow-card": "2px 5px 14px #29231d40",
      "shadow-btn": "1px 3px 6px #29231d40",
      "shadow-box": "2px 5px 14px #29231d40",
      "shadow-key": "1px 3px 6px #29231d40",
    },
    css: `& .card{padding:12px 12px 4px;background:#fffdf6;clip-path:none} & .card:nth-child(3n+1){rotate:-1.8deg} & .card:nth-child(3n+2){rotate:1.2deg} & .card:nth-child(3n){rotate:-.6deg} & .card:before{content:"";position:absolute;z-index:2;left:36%;top:-10px;width:88px;height:24px;background:#d99a1c88;rotate:-3deg} & .card{overflow:visible;position:relative} & .card:hover{rotate:0deg;transform:translateY(-6px)} & .btn{clip-path:polygon(0 4%,3% 0,40% 3%,98% 0,100% 40%,99% 97%,60% 100%,2% 96%)} & .primary{rotate:-1.5deg}`,
    sun: { spot: "52 6 38", ink: "#d99a1c", layer: 2, shape: "disc" },
    poster: [
      draw(
        `<path d='M8 24l70-12 60 6 4 70-10 60-120 4z' fill='#2d6a7f'/><path d='M8 24l70-12 60 6 1 6-61-5-69 11zM18 152l114-4 1 5-115 4z' fill='#fffdf6'/><g stroke='#ffffff' stroke-opacity='.35'>${list(12, (i) => `<path d='M12 ${34 + i * 10}h122'/>`).join("")}</g><path d='M70 92l120-14 6 96-120 16z' fill='#f0dfb8'/><g fill='#29231d' opacity='.7'>${list(9, (i) => `<rect x='${84 + (i % 2) * 2}' y='${100 + i * 8}' width='${60 + chance(i) * 32}' height='2.4' transform='rotate(-6 130 130)'/>`).join("")}</g>`,
      ),
      "0 0 1 1; opacity:0",
      draw(
        `<path d='M0 170l34-60 26 30 30-54 36 58 24-26 50 66-8 14H6z' fill='#fffdf6'/><path d='M8 168l28-48 26 30 28-52 34 56 26-26 42 54-6 8H12z' fill='#4b453d'/>${halftone(92, 150, 46, 6, "#8d8472")}<path d='M36 200c-4-46 0-70 10-96' stroke='#3f6b3a' stroke-width='7' fill='none'/><path d='M46 104c-22 4-30-12-28-24 10-2 16 2 20 8 0-10 4-18 14-20 8 6 10 14 6 22 8-4 16-2 20 4-4 12-16 16-32 10z' fill='#c23b2a' stroke='#fffdf6' stroke-width='4'/>`,
      ),
      "60 74 32 14; rotate:-7deg; background:#c23b2a; clip-path:polygon(0 0,4% 14%,0 30%,4% 50%,0 70%,4% 86%,0 100%,100% 100%,96% 84%,100% 66%,96% 50%,100% 30%,96% 14%,100% 0)",
      "20 4 22 7; rotate:-12deg; background:#F1E3A8AA",
    ],
    poem: "MIXED MEDIA",
    posterCss:
      "font:700 clamp(8px,1vw,14px)/1 Mono;color:#FFFFFF;left:65%;top:79.5%;rotate:-7deg",
  },
  {
    id: "risograph",
    name: "Risograph",
    note: "Textured, slightly misaligned print appearance",
    group: "Experimental",
    c: "#f7f1e3 #fbf7ec #fffdf6 #1c2a6b #45507f #d9cfb8 #1c2a6b #1f5fd0 #ff5a8f #f2b705",
    f: [GROTESK, "Archivo, 'Arial Black', sans-serif", CODE],
    r: "0 0 0 0",
    page: `${tile("<filter id='p'><feTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2'/><feColorMatrix values='0 0 0 0 .1 0 0 0 0 .15 0 0 0 0 .5 0 0 0 .8 -.42'/></filter><rect width='220' height='220' filter='url(#p)' opacity='.6'/>", 220)},#f7f1e3`,
    vars: {
      bw: "2px",
      weight: 400,
      h1: 0.78,
      h2: 0.78,
      "shadow-card": "5px 5px #ff5a8f66",
      "shadow-btn": "3px 3px #ff5a8f88",
      "shadow-box": "5px 5px #ff5a8f66",
      "shadow-key": "3px 3px #ff5a8f66",
    },
    css: `& :is(h1,h2){text-shadow:4px 3px #ff5a8f77} & .card:hover{box-shadow:10px 9px #ff5a8f88;transform:translate(-3px,-3px)} & .art{border-bottom:2px solid var(--edge)} & .art img{mix-blend-mode:multiply}`,
    sun: {
      spot: "4 6 50",
      ink: "#f2b705",
      layer: 1,
      shape: "disc",
      whole: true,
    },
    poster: [
      draw(
        `<circle cx='128' cy='78' r='56' fill='#ff5a8f' opacity='.85'/><path d='M8 200q24-92 92-92t92 92z' fill='#1f5fd0' opacity='.88'/>`,
        "0 0 100 100",
        "mix-blend-mode:multiply",
      ),
      draw(
        `${halftone(128, 78, 54, 8, "#1f5fd0")}<path d='M12 197q24-92 92-92t92 92' fill='none' stroke='#ff5a8f' stroke-width='4'/><g fill='#f7f1e3'><circle cx='82' cy='152' r='9'/><circle cx='118' cy='152' r='9'/><path d='M80 174q20 14 40 0' stroke='#f7f1e3' stroke-width='5' fill='none'/></g><g stroke='#1c2a6b' fill='none'><circle cx='186' cy='14' r='7'/><path d='M186 2v24M174 14h24'/></g>`,
        "0 0 100 100",
        "mix-blend-mode:multiply",
      ),
    ],
    otherCss: `& #poster i{mix-blend-mode:screen} & .art img{mix-blend-mode:normal}`,
  },
  {
    id: "doodle",
    name: "Doodle",
    note: "Handwritten, playful illustrations",
    group: "Experimental",
    c: "#ffffff #ffffff #fff9d9 #22252e #535866 #d6e4f5 #22252e #ff6b57 #2f86e0 #35a86b",
    f: ["Patrick, cursive", "Caveat, 'Patrick', cursive", "Patrick, cursive"],
    r: "255px_15px_225px_15px/15px_225px_15px_255px 18px_120px_14px_90px/90px_14px_120px_16px 20px 40px",
    page: "linear-gradient(90deg,#0000 min(58px,2.6vw),#ffb3aa 0 calc(min(58px,2.6vw) + 2px),#0000 0),repeating-linear-gradient(#0000 0 31px,#d6e4f5 31px 32px),#ffffff",
    vars: {
      bw: "2px",
      weight: 400,
      h1: 1.04,
      h2: 1.12,
      track: "-.02em",
      btn: "#ffffff",
    },
    css: `& body{font-size:18px} & .card:hover{rotate:-1.5deg;background:#fff9d9} & h2{text-decoration:underline wavy #ff6b57 3px;text-underline-offset:10px} & .btn:hover{rotate:-2deg} & #poster i:nth-of-type(2){animation:hop 1.6s steps(2) infinite} @keyframes hop{50%{transform:translate(-4%,3%) rotate(3deg)}}`,
    sun: { spot: "4 6 26", ink: "#ffd34d", layer: 1, shape: "burst" },
    poster: [
      draw(
        `<g fill='none' stroke='#22252e' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'><path d='M6 178q30-14 52-2t54-4 82 4'/><path d='M22 172v-40l24-20 25 20v42M36 174v-22h14v22' /><path d='M14 136l32-28 33 28' stroke='#ff6b57'/><path d='M150 172c2-16-2-24 0-34M150 142c-16 6-28-8-20-20-8-16 12-28 22-16 14-10 30 4 22 18 6 14-10 24-24 18z' stroke='#35a86b'/><path d='M84 44q8-14 20-6 8-12 20-2 14 0 10 14-24 6-48 2-8-4-2-8z' stroke='#2f86e0'/><path d='M96 192q4-8 8 0t8 0 8 0 8 0 8 0' stroke='#2f86e0'/></g>${star(178, 40, 13, "#ffd34d")}${star(156, 16, 7, "#ff6b57")}`,
      ),
      draw(
        `<g fill='#ffffff' stroke='#22252e' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'><path d='M100 14q46 40 34 104H66Q54 54 100 14z'/><path d='M66 92l-28 34 6 26 24-22M134 92l28 34-6 26-24-22' fill='#ff6b57'/><circle cx='100' cy='70' r='17' fill='#9fd0ff'/><path d='M84 124q-6 32 16 60 22-28 16-60z' fill='#ffd34d'/></g>`,
        "46 34 38 46",
      ),
    ],
  },
  {
    id: "psychedelic",
    name: "Psychedelic",
    note: "Warped shapes and vivid colors",
    group: "Experimental",
    c: "#2b0a4a #3b1263 #4c1a7d #fff4d6 #e5c9f2 #6b2fa0 #a65fd6 #ff5fa2 #ffb703 #2ee6c5",
    f: [JOST, "Shrikhand, Georgia, serif", JOST],
    r: "40px_12px_40px_12px 44px_16px_44px_16px 30px_12px_30px_12px 99px",
    page: "repeating-radial-gradient(ellipse 60% 40% at 90% 0%,#3b1263 0 34px,#2b0a4a 34px 68px)",
    vars: { bw: "2px", weight: 400, h1: 0.86, h2: 0.9, track: "-.02em" },
    css: `& h1{background:linear-gradient(95deg,#ffb703,#ff5fa2 45%,#c77dff 72%,#2ee6c5);${CLIP};animation:melt 6s ease-in-out infinite alternate;padding-block:.08em;margin-block:-.08em} & .card:hover{border-radius:16px 44px 16px 44px;border-color:#ffb703;filter:hue-rotate(20deg)} & .card{transition:border-radius .5s} & #live{border-radius:46% 54% 58% 42%/52% 44% 56% 48%;animation:sway 7s ease-in-out infinite alternate} @keyframes melt{to{transform:skewX(-4deg) scaleY(1.05)}}`,
    live: "waves",
    sun: {
      spot: "36 36 28",
      ink: "#ffb703",
      layer: 10,
      whole: true,
      shape: "burst",
    },
    poster: [
      "2 2 96 96; border-radius:46% 54% 58% 42%/52% 44% 56% 48%; background:repeating-radial-gradient(circle at 50% 50%,#ff5fa2 0 5%,#ffb703 5% 10%,#2ee6c5 10% 15%,#8a3ffc 15% 20%); animation:sway 7s ease-in-out infinite alternate",
    ],
  },
  {
    id: "constructivism",
    name: "Constructivism",
    note: "Strong diagonals and geometric composition",
    group: "Experimental",
    c: "#ede1c8 #f7efdc #f7efdc #171412 #4d443a #cfc0a1 #171412 #c8201d #171412 #7a6a4f",
    f: [JOST, "Bebas, Impact, sans-serif", JOST],
    r: "0 0 0 0",
    page: "linear-gradient(118deg,#0000 0 71%,#c8201d1f 71% 79%,#0000 79% 82%,#1714121a 82% 83.5%,#0000 0) 0 0/100% 1100px,#ede1c8",
    vars: {
      bw: "3px",
      weight: 400,
      h1: 1.2,
      h2: 1.3,
      track: "-.01em",
      "shadow-box": none,
      "shadow-key": none,
    },
    css: `& :is(h1,h2){text-transform:uppercase} & h2{display:inline-block;background:var(--accent);color:var(--on-accent);padding:.08em .35em 0;transform:skewX(-10deg)} & .btn{transform:skewX(-10deg);text-transform:uppercase} @media(max-width:480px){& .actions .btn{font-size:14px;padding-inline:12px}} & .card{clip-path:polygon(0 0,100% 0,100% 92%,86% 100%,0 100%)} & .card:hover{background:var(--accent);transform:translate(6px,-6px)} & .card:hover .info *{color:#FFFFFF!important}`,
    sun: {
      spot: "46 6 46",
      ink: "#171412",
      layer: 1,
      shape: "disc",
      whole: true,
    },
    poster: [
      draw(
        `<path d='M-6 128L112 40l22 74z' fill='#c8201d'/><path d='M0 172L200 92v20L0 192z' fill='#171412'/><path d='M0 152l200-80v6L0 160z' fill='#c8201d'/><path d='M60 200l84-76 12 13-70 63zM110 200l64-58 8 9-54 49z' fill='#171412'/><path d='M22 20h9v72h-9zM38 34h5v54h-5z' fill='#171412'/><circle cx='138' cy='58' r='14' fill='#ede1c8'/><circle cx='138' cy='58' r='5' fill='#c8201d'/>`,
      ),
    ],
  },
  {
    id: "optical-art",
    name: "Optical Art",
    note: "Illusion-based black-and-white patterns",
    group: "Experimental",
    c: "#ffffff #ffffff #f2f2f2 #000000 #444444 #000000 #000000 #000000 #777777 #d40000",
    f: [GROTESK, "Righteous, sans-serif", GROTESK],
    r: "99px 0 0 99px",
    page: "repeating-radial-gradient(circle at 100% 0,#ffffff 0 22px,#f1f1f1 22px 44px)",
    vars: {
      bw: "2px",
      weight: 400,
      h1: 0.88,
      h2: 0.92,
      "shadow-box": "8px 8px #000000",
      "shadow-key": none,
    },
    css: `& .card:after{content:"";display:block;height:16px;background:repeating-linear-gradient(90deg,#000000 0 8px,#ffffff 8px 16px)} & .card:hover:after{animation:slide16 .4s linear infinite} & .art{filter:grayscale(1) contrast(1.4)} & .card:hover .art{filter:none} & .block+.block{border-top:14px solid;border-image:repeating-linear-gradient(90deg,#000000 0 14px,#ffffff 14px 28px) 14} & #live{border-radius:50%} @keyframes slide16{to{background-position:16px 0}}`,
    live: "optical",
    sun: { spot: "38 38 24", ink: "#d40000", layer: 10, whole: true },
    poster: [
      "2 2 96 96; border-radius:50%; background:repeating-radial-gradient(circle at 50% 50%,#000000 0 3%,#ffffff 3% 6%)",
      "22 22 56 56; border-radius:50%; background:repeating-conic-gradient(#000000 0 10deg,#ffffff 10deg 20deg)",
    ],
  },
  {
    id: "kinetic-typography",
    name: "Kinetic Typography",
    note: "Animated and constantly moving text",
    group: "Experimental",
    c: "#d8ff3e #d8ff3e #c5ee24 #101208 #363b1c #9dbf1a #101208 #101208 #4430ff #d12c6b",
    f: [GROTESK, "Bebas, Impact, sans-serif", CODE],
    r: "0 0 0 0",
    layout: "index",
    vars: {
      bw: "2px",
      weight: 400,
      h1: 1.3,
      h2: 1.5,
      track: "-.02em",
      "shadow-box": none,
      "shadow-key": none,
    },
    css: `& :is(h1,h2){text-transform:uppercase;transform-origin:0 100%} & h1{animation:stretch 3.4s cubic-bezier(.6,0,.3,1) infinite alternate} & h2{animation:lean 2.6s ease-in-out infinite alternate} & .card:hover b{animation:lean .5s ease-in-out infinite alternate} & .btn:hover span{animation:lean .4s infinite alternate}
      @keyframes stretch{from{transform:scaleY(.86) skewX(4deg)}to{transform:scaleY(1.08) skewX(-5deg)}} @keyframes lean{from{transform:skewX(8deg)}to{transform:skewX(-9deg)}}`,
    live: "letters",
    sun: { spot: "70 4 26", ink: "#4430ff", layer: 20, whole: true },
    poem: "MOVE\\AMOVE\\AMOVE\\AMOVE",
    posterCss:
      "font:400 clamp(52px,9.5vw,130px)/.84 Bebas;color:#101208;left:0;top:6%;transform:skewX(-8deg)",
  },
  {
    id: "generative-art",
    name: "Generative Art",
    note: "Algorithmically created visuals",
    group: "Experimental",
    c: "#f6f3ec #fdfbf6 #ffffff #1b1d22 #595c66 #dcd7ca #b2ac9d #d1442f #2a5d84 #c08a12",
    f: [GROTESK, GROTESK, CODE],
    r: "2px 2px 2px 99px",
    vars: {
      weight: 400,
      h1: 0.92,
      mark: '"f(x)"',
      "mark-on": "inline",
      "shadow-box": none,
    },
    css: `& .card:hover{border-color:var(--accent)} & .mark{font-style:italic}`,
    live: "flow",
    sun: { spot: "10 8 24", ink: "#d1442f", layer: 10, whole: true },
    poster: [
      draw(
        `<g fill='none' stroke-width='1.2'>${list(34, (i) => {
          let x = 6,
            y = 6 + i * 5.7,
            path = `M${x} ${n1(y)}`;
          for (let s = 0; s < 32; s++) {
            const turn =
              Math.sin(x * 0.026 + i * 0.05) * 1.1 + Math.cos(y * 0.04) * 0.8;
            x += Math.cos(turn) * 6;
            y += Math.sin(turn) * 6;
            path += `L${n1(x)} ${n1(y)}`;
          }
          return `<path d='${path}' stroke='${["#1b1d22", "#2a5d84", "#d1442f"][i % 3]}'/>`;
        }).join("")}</g>`,
      ),
    ],
  },

  // Interactive
  {
    id: "holographic",
    name: "Holographic",
    note: "Iridescent reflections and spectral highlights",
    group: "Interactive",
    c: "#edeffb #ffffffb3 #ffffff #1c1b3a #525077 #d3d3f0 #aaa8dc #6a4df0 #e0439b #0b8fa3",
    f: [GROTESK, GROTESK, CODE],
    r: "99px 20px 16px 99px",
    page: "linear-gradient(115deg,#ffd9f1,#dfe3ff 25%,#d2fbf4 45%,#fff6cf 62%,#f3d9ff 82%,#d8ecff)",
    vars: {
      h1: 0.88,
      "shadow-card": "0 12px 34px #6a4df02b,inset 0 0 0 1px #ffffffaa",
      "shadow-box": "0 12px 34px #6a4df02b",
    },
    css: `& .card{position:relative} & .card:after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;background:linear-gradient(115deg,#0000 20%,#ff7ad966 35%,#7affea66 50%,#ffe97a66 62%,#0000 78%) calc(50% + var(--tx,0)*90%) 0/250% 100%;mix-blend-mode:color-dodge;opacity:.15;transition:opacity .3s} & .card:hover:after{opacity:.9} & .card:hover{transform:perspective(900px) rotateX(calc(var(--ty,0)*-9deg)) rotateY(calc(var(--tx,0)*11deg))} & .primary{background:linear-gradient(100deg,#6a4df0,#b03bc4 60%,#d1378c);color:#FFFFFF;border-color:#FFFFFF66} & .primary:hover{color:#FFFFFF;filter:saturate(1.3)}`,
    live: "holo",
    sun: { spot: "70 4 24", ink: "#ffe98a #ff9ecb #8ad8ff", layer: 10 },
    poster: [
      "16 8 62 84; border-radius:24px; background:linear-gradient(115deg,#ff9ee0,#a7b4ff 28%,#8df5e6 50%,#fff09a 70%,#e6a4ff); box-shadow:0 26px 50px #6a4df044; rotate:-7deg",
      "28 28 38 38; rotate:-7deg; background:url(alien.svg) center/contain no-repeat; opacity:.75",
    ],
  },
  {
    id: "spatial-ui",
    name: "Spatial UI",
    note: "Floating elements in 3D space",
    group: "Interactive",
    c: "#39404f #ffffff1f #4f586b #ffffff #dde1ea #ffffff38 #ffffff66 #ffffff #9ad1ff #ffc48a",
    f: [SANS, SANS, SANS],
    r: "99px 32px 28px 99px",
    page: "radial-gradient(ellipse 80% 60% at 70% 10%,#6b7488,#0000),radial-gradient(ellipse 70% 60% at 10% 80%,#55485c,#0000),#39404f",
    vars: {
      weight: 600,
      h1: 0.8,
      h2: 0.82,
      "shadow-card":
        "0 30px 60px #0005,inset 0 1px #ffffff66,inset 0 0 0 1px #ffffff1a",
      "shadow-btn": "inset 0 1px #ffffff55",
      "shadow-box": "0 30px 60px #0005,inset 0 1px #ffffff66",
    },
    other: { accent: "#2b3b57", bg: "#e6e9ef" },
    css: `& :is(.card,.cabinet,#postcard,.btn,.hub){backdrop-filter:blur(26px) saturate(1.3)} & #projects{perspective:1400px} & .card{transition:transform .35s,box-shadow .35s} & .card:hover{transform:translateZ(60px) rotateX(calc(var(--ty,0)*-7deg)) rotateY(calc(var(--tx,0)*9deg));box-shadow:0 50px 90px #0007,inset 0 1px #ffffff88}
      & #poster{perspective:900px} & #poster i{transition:transform .2s} & #poster i:nth-of-type(1){transform:rotateY(calc(16deg + var(--px,0)*14deg)) rotateX(calc(var(--py,0)*-10deg))} & #poster i:nth-of-type(2){transform:translateZ(70px) rotateY(calc(-10deg + var(--px,0)*18deg))} & #poster i:nth-of-type(3){transform:translateZ(120px) rotateY(calc(12deg + var(--px,0)*22deg))} & #poster i:nth-of-type(4){transform:translateZ(30px)}`,
    sun: {
      spot: "8 5 22",
      ink: "#ffffff #ffc48a",
      layer: 5,
      smooth: true,
      whole: true,
      moonInk: "#ffffff #9ad1ff",
    },
    poster: [
      `6 14 70 52; border-radius:28px; background:#FFFFFF24 ${svg("<g fill='#ffffff'><rect x='22' y='92' width='70' height='9' rx='4'/><rect x='22' y='110' width='110' height='5' rx='2' opacity='.6'/><rect x='22' y='122' width='90' height='5' rx='2' opacity='.6'/></g><rect x='22' y='30' width='156' height='48' rx='10' fill='#9ad1ff' opacity='.75'/>", 200, 148)} center/100% no-repeat; border:1px solid #FFFFFF77; box-shadow:0 30px 60px #0006; backdrop-filter:blur(14px)`,
      `46 50 46 34; border-radius:24px; background:#FFFFFF3D ${svg("<circle cx='34' cy='40' r='16' fill='#ffc48a'/><g fill='#ffffff'><rect x='62' y='28' width='90' height='9' rx='4'/><rect x='62' y='44' width='64' height='6' rx='3' opacity='.7'/><rect x='18' y='78' width='160' height='8' rx='4' opacity='.4'/><rect x='18' y='78' width='96' height='8' rx='4'/></g>", 200, 148)} center/100% no-repeat; border:1px solid #FFFFFF99; box-shadow:0 34px 60px #0006`,
      "16 72 22 22; border-radius:50%; background:radial-gradient(circle at 32% 26%,#FFFFFF,#9ad1ff 40%,#3a6f9a); box-shadow:0 26px 40px #0007",
      `30 89 44 7; border-radius:99px; background:#FFFFFF33 ${svg("<g fill='#ffffff'><circle cx='40' cy='16' r='6'/><circle cx='80' cy='16' r='6' opacity='.6'/><circle cx='120' cy='16' r='6' opacity='.6'/><circle cx='160' cy='16' r='6' opacity='.6'/></g>", 200, 32)} center/100% no-repeat; border:1px solid #FFFFFF77`,
    ],
  },
  {
    id: "particle-ui",
    name: "Particle UI",
    note: "Interactive particle fields",
    group: "Interactive",
    c: "#06070f #0e1020 #171a30 #f2f5ff #a9b1d0 #252a48 #4c5590 #7aa8ff #ff8fb8 #7ff0d0",
    f: [SANS, GROTESK, CODE],
    r: "99px 16px 14px 99px",
    page: `${tile("<g fill='#7aa8ff'><circle cx='20' cy='30' r='1' opacity='.5'/><circle cx='90' cy='70' r='1.5' opacity='.3'/><circle cx='150' cy='20' r='1' opacity='.4'/><circle cx='60' cy='130' r='1.2' opacity='.4'/><circle cx='170' cy='150' r='1' opacity='.5'/></g>", 200)},radial-gradient(circle at 75% 20%,#151b3d,#06070f 60%)`,
    vars: { weight: 700, h1: 0.88, "shadow-box": "0 0 40px #7aa8ff1f" },
    css: `& .card:hover{border-color:#7aa8ff;box-shadow:0 0 40px #7aa8ff33}`,
    live: "particles",
    sun: { spot: "76 4 20", ink: "#ff8fb8", layer: 10 },
    poster: [
      draw(
        `<g fill='#7aa8ff'>${list(260, (i) => {
          const turn = i * 2.4,
            far = Math.sqrt(i) * 5.4;
          return `<circle cx='${n1(100 + Math.cos(turn) * far)}' cy='${n1(100 + Math.sin(turn) * far)}' r='${n1(0.8 + chance(i) * 1.6)}'/>`;
        }).join("")}</g>`,
      ),
    ],
  },
  {
    id: "wireframe-3d",
    name: "Wireframe 3D",
    note: "Visible mesh geometry",
    group: "Interactive",
    c: "#2c2e33 #36393f #42464e #f3f4f6 #c2c6cf #4d525b #7d8490 #ff9a3c #6cc4ff #8fe388",
    f: [SANS, SANS, CODE],
    r: "4px 6px 4px 4px",
    page: "linear-gradient(#393c43 1px,#0000 1px) 0 0/100% 48px,linear-gradient(90deg,#393c43 1px,#0000 1px) 0 0/48px 100%,#2c2e33",
    vars: {
      weight: 600,
      h1: 0.86,
      mark: '"XYZ"',
      "mark-on": "inline",
      "shadow-box": none,
    },
    css: `& .card:hover{border-color:#ff9a3c;outline:1px solid #ff9a3c} & h1{-webkit-text-fill-color:transparent;-webkit-text-stroke:1.5px var(--text)}`,
    live: "mesh",
    sun: { spot: "4 4 22", ink: "#ff9a3c", layer: 10, smooth: true },
    poster: [
      draw(
        `<g fill='none' stroke='#ff9a3c' stroke-width='1'><circle cx='100' cy='100' r='84'/>${list(5, (i) => `<ellipse cx='100' cy='100' rx='${84 - i * 17}' ry='84'/><ellipse cx='100' cy='100' rx='84' ry='${84 - i * 17}'/>`).join("")}</g>`,
      ),
    ],
  },
  {
    id: "volumetric",
    name: "Volumetric",
    note: "Atmospheric light and depth",
    group: "Interactive",
    c: "#17110d #211913 #2e231b #fff3e4 #cdb8a3 #3e3026 #7a5f49 #ffb469 #ff7f5c #8fc3d9",
    f: [SANS, SANS, SANS],
    r: "8px 14px 12px 99px",
    page: "linear-gradient(104deg,#0000 8%,#ffb46918 12% 17%,#0000 23%,#ffb46914 29% 36%,#0000 43%,#ffb4690d 52% 58%,#0000 64%) fixed,radial-gradient(ellipse at 10% 0,#4a3220,#17110d 62%)",
    vars: {
      weight: 700,
      h1: 0.88,
      "shadow-card": "0 26px 50px #0008,0 0 60px #ffb4690f",
      "shadow-box": "0 26px 50px #0008",
    },
    css: `& h1{text-shadow:0 0 50px #ffb46966} & .card:hover{box-shadow:0 34px 70px #000a,0 0 70px #ffb4693d;border-color:#ffb469} & #live{border-radius:22px}`,
    live: "volume",
    sun: { spot: "36 12 28", ink: "#fff3e4 #ffb469", layer: 10 },
    poster: [
      "0 0 100 100; border-radius:22px; background:repeating-conic-gradient(from 100deg at 50% 26%,#ffb46933 0 7deg,#0000 7deg 19deg),radial-gradient(circle at 50% 26%,#ffb469aa,#4a3220 40%,#17110d)",
      draw(
        "<path fill='#0c0805' d='M0 200v-70h18v-60h16v60h20v20h92v-26h18v-70h18v70h18v76z'/>",
        "0 0 100 100",
        "border-radius:22px",
      ),
    ],
  },
  {
    id: "liquid-metal",
    name: "Liquid Metal",
    note: "Reflective, flowing chrome",
    group: "Interactive",
    c: "#cdd2da #dde1e7 #eceff3 #12151b #3c434f #aab2be #7f8896 #20262f #5a6b86 #8a5a3c",
    f: [SANS, "Righteous, sans-serif", SANS],
    r: "99px 26px 22px 99px",
    page: "linear-gradient(160deg,#eef1f5,#b9c0cb 30%,#dfe3e9 48%,#a9b1bd 74%,#e6e9ee)",
    vars: {
      weight: 400,
      h1: 0.88,
      btn: "#e4e8ed",
      "shadow-card":
        "inset 0 1px #ffffff,inset 0 -2px 6px #7f889666,0 16px 30px #2a324033",
      "shadow-btn":
        "inset 0 1px #ffffff,inset 0 -2px 5px #7f889677,0 4px 10px #2a324033",
      "shadow-box": "inset 0 1px #ffffff,0 16px 30px #2a324033",
      "shadow-key": "inset 0 1px #ffffff,0 3px 8px #2a324033",
    },
    css: `& h1{background:linear-gradient(#5a6372,#12151b 38%,#7c8798 52%,#1b2028 62%,#4a5362);${CLIP}} & .card{background:linear-gradient(150deg,#f3f5f8,#cfd5dd 45%,#e9ecf0)} & .card:hover{transform:translateY(-5px) scale(1.01)}`,
    live: "metal",
    sun: {
      spot: "74 3 22",
      ink: "#ffffff #aeb6c2 #4a5362",
      layer: 10,
      smooth: true,
      moonInk: "#ffffff #aeb6c2 #4a5362",
    },
    poster: [
      "14 20 60 56; border-radius:58% 42% 52% 48%/48% 58% 42% 52%; background:linear-gradient(160deg,#ffffff,#7f8896 28%,#20262f 46%,#e8ebf0 58%,#8b94a2 80%,#ffffff); box-shadow:0 30px 50px #2a324066; animation:sway 6s ease-in-out infinite alternate",
      "56 58 30 30; border-radius:50%; background:linear-gradient(160deg,#ffffff,#7f8896 28%,#20262f 46%,#e8ebf0 58%,#8b94a2); box-shadow:0 20px 30px #2a324066",
    ],
  },
  {
    id: "data-visualization",
    name: "Data Visualization UI",
    note: "Charts, heatmaps, live metrics",
    group: "Interactive",
    c: "#f6f8fb #ffffff #ffffff #14202e #4c5b6e #e0e6ee #b9c4d2 #2563c9 #e07b1a #178a6d",
    f: [SANS, SANS, CODE],
    r: "8px 10px 10px 99px",
    layout: "bento",
    page: "linear-gradient(#e7ecf3 1px,#0000 1px) 0 0/100% 40px,#f6f8fb",
    vars: {
      weight: 600,
      h1: 0.82,
      h2: 0.84,
      "shadow-card": "0 1px 3px #14202e1f",
      "shadow-box": "0 1px 3px #14202e1f",
    },
    css: `& .card:before{content:"";display:block;flex:none;height:5px;background:linear-gradient(90deg,var(--accent) calc(var(--fill,64)*1%),var(--line) 0)} & .card:nth-child(3n+1){--fill:86} & .card:nth-child(3n+2){--fill:47} & .card:nth-child(5n){--fill:72} & .card:hover{border-color:var(--accent);--fill:100}`,
    live: "charts",
    sun: { spot: "78 2 18", ink: "#e07b1a", layer: 10, whole: true },
    poster: [
      "0 0 100 100; border-radius:14px; background:#ffffff; border:1px solid #e0e6ee",
      draw(
        `<g fill='#2563c9'>${list(9, (i) => `<rect x='${20 + i * 18}' y='${150 - chance(i) * 80}' width='11' height='${chance(i) * 80 + 24}'/>`).join("")}</g><path d='M20 90l30-20 30 12 30-34 30 10 34-30' fill='none' stroke='#e07b1a' stroke-width='4'/>`,
      ),
    ],
  },
  {
    id: "modular-dashboard",
    name: "Modular Dashboard",
    note: "Configurable panels you can drag around",
    group: "Interactive",
    c: "#101418 #181e24 #222a32 #edf3f7 #a6b3bf #2a343e #4d5c6a #38c793 #f5a524 #5aa9f8",
    f: [SANS, SANS, CODE],
    r: "8px 12px 12px 6px",
    layout: "bento",
    vars: { weight: 600, h1: 0.8, h2: 0.8, "shadow-box": none },
    css: `& .card{position:relative;cursor:grab} & .card:active{cursor:grabbing} & .card:before{content:"";position:absolute;z-index:3;top:12px;right:12px;width:26px;height:26px;border-radius:7px;background:radial-gradient(circle,#FFFFFF 1.5px,#0000 2px) 2px 2px/7.3px 7.3px,#101418CC} & .card.held{opacity:.4;outline:2px dashed var(--accent)} & .card:hover{border-color:var(--accent)}`,
    sun: { spot: "70 5 21", ink: "#f5a524", layer: 8 },
    poster: [
      "0 0 62 30; border-radius:14px; background:#181e24; border:1px solid #2a343e",
      "66 0 34 30; border-radius:14px; background:#222a32; border:1px solid #2a343e",
      "0 34 30 32; border-radius:14px; background:#181e24; border:1px solid #2a343e",
      "34 34 66 32; border-radius:14px; background:#181e24; border:1px solid #2a343e",
      "0 70 46 30; border-radius:14px; background:#181e24; border:1px solid #2a343e",
      "50 70 50 30; border-radius:14px; border:2px dashed #4d5c6a",
      draw(
        `<path d='M10 48l18-14 16 8 20-22 18 12 30-20' fill='none' stroke='#38c793' stroke-width='3'/><path d='M10 48l18-14 16 8 20-22 18 12 30-20v40H10z' fill='#38c793' opacity='.16'/><circle cx='30' cy='100' r='18' fill='none' stroke='#2a343e' stroke-width='8'/><path d='M30 82a18 18 0 1 1-17 24' fill='none' stroke='#5aa9f8' stroke-width='8'/><g fill='#5aa9f8'>${list(10, (i) => `<rect x='${80 + i * 11}' y='${120 - chance(i + 4) * 34}' width='7' height='${chance(i + 4) * 34 + 4}' rx='1'/>`).join("")}</g><g fill='#a6b3bf'>${list(4, (i) => `<rect x='24' y='${150 + i * 11}' width='${30 + chance(i + 2) * 34}' height='4' rx='2'/>`).join("")}</g><g fill='#38c793'>${list(4, (i) => `<circle cx='14' cy='${152 + i * 11}' r='3'/>`).join("")}</g><path d='M150 162v16M142 170h16' stroke='#4d5c6a' stroke-width='3'/>`,
      ),
    ],
  },
  {
    id: "command-palette",
    name: "Command Palette",
    note: "Keyboard-first interactions",
    group: "Interactive",
    c: "#17171a #1f1f23 #2a2a30 #f5f5f7 #ababb5 #33333a #56565f #ff6363 #6cb2ff #8ee07a",
    f: [SANS, SANS, CODE],
    r: "8px 12px 14px 6px",
    layout: "index",
    page: "radial-gradient(ellipse 50% 30% at 75% 0%,#ff636322,#0000),#17171a",
    vars: {
      weight: 600,
      h1: 0.82,
      h2: 0.84,
      mark: '"⌘"',
      "mark-on": "inline",
      "shadow-btn": "inset 0 -2px #0005",
      "shadow-box": "0 20px 60px #0006",
      "shadow-key": "inset 0 -2px #0005",
    },
    css: `& .location:before{content:"Ctrl K";font:600 13px var(--mono);padding:4px 9px;margin-inline-end:12px;border:1px solid var(--edge);border-bottom-width:3px;border-radius:7px;background:var(--surface);color:var(--text)} & .card:after{content:"↵";position:absolute;right:16px;top:20px;padding:2px 9px;border:1px solid;border-radius:6px;opacity:0} & .card{position:relative} & .card:is(:hover,:focus-visible):after{opacity:1} @media(max-width:900px){& .card:after,& .location:before{display:none}}`,
    sun: { spot: "79 11 14", ink: "#ff6363", layer: 9, smooth: true },
    poster: [
      "0 8 100 82; border-radius:16px; background:#1f1f23; border:1px solid #56565f; box-shadow:0 34px 70px #0009",
      "0 25 100 .4; background:#33333a",
      "4 40 92 11; border-radius:9px; background:#3a3a43",
      draw(
        `<g font-family='Inter, Arial, sans-serif' font-size='8.5' fill='#f5f5f7'><text x='14' y='39' fill='#ababb5'>find something nitin built…</text><text x='34' y='92'>Open project</text><text x='174' y='92' text-anchor='middle' fill='#ababb5'>↵</text><text x='34' y='116'>Change style</text><text x='174' y='116' text-anchor='middle' fill='#ababb5'>T</text><text x='34' y='140'>Play a game</text><text x='174' y='140' text-anchor='middle' fill='#ababb5'>G</text><text x='34' y='164'>Say hello</text><text x='174' y='164' text-anchor='middle' fill='#ababb5'>C</text></g><g fill='none' stroke='#56565f' stroke-width='1.2'><rect x='164' y='82' width='20' height='13' rx='3'/><rect x='164' y='106' width='20' height='13' rx='3'/><rect x='164' y='130' width='20' height='13' rx='3'/><rect x='164' y='154' width='20' height='13' rx='3'/></g><g><rect x='14' y='83' width='11' height='11' rx='3' fill='#ff6363'/><rect x='14' y='107' width='11' height='11' rx='3' fill='#6cb2ff'/><rect x='14' y='131' width='11' height='11' rx='3' fill='#8ee07a'/><rect x='14' y='155' width='11' height='11' rx='3' fill='#f7c948'/></g>`,
      ),
    ],
  },
  {
    id: "immersive-webgl",
    name: "Immersive WebGL",
    note: "Real-time 3D environments",
    group: "Interactive",
    c: "#05070f #0d1120 #171d33 #f3f6ff #aab6d8 #232c4a #4a5b94 #6de1ff #ff7bd5 #ffd166",
    f: [GROTESK, GROTESK, CODE],
    r: "99px 18px 16px 99px",
    page: "radial-gradient(ellipse at 70% 0,#17204a,#0000 55%),radial-gradient(ellipse at 10% 100%,#35124a,#0000 50%),#05070f",
    vars: {
      h1: 0.9,
      "shadow-card": "0 24px 60px #0009",
      "shadow-box": "0 24px 60px #0009",
    },
    css: `& #projects{perspective:1200px} & .card{transition:transform .2s} & .card:hover{transform:rotateX(calc(var(--ty,0)*-15deg)) rotateY(calc(var(--tx,0)*17deg)) translateZ(40px);border-color:#6de1ff;box-shadow:0 40px 80px #000,0 0 40px #6de1ff33} & #live{border-radius:50%}`,
    live: "space",
    sun: { spot: "8 6 20", ink: "#ffd166", layer: 10 },
    poster: [
      "4 4 92 92; border-radius:50%; background:radial-gradient(circle at 34% 28%,#d9f8ff,#6de1ff 26%,#35529a 55%,#0d1120 82%); box-shadow:0 0 70px #6de1ff44",
      "0 40 100 22; border-radius:50%; border:5px solid #ff7bd5; rotate:-18deg",
    ],
  },

  // Nature
  {
    id: "cottagecore",
    name: "Cottagecore",
    note: "Cozy, earthy, handmade aesthetic",
    group: "Nature",
    c: "#f7efdf #fffaf0 #fffaf0 #42342a #6f5b4c #e4d5bd #bda584 #6f7f4a #c0665f #d8a24a",
    f: [GARAMOND, "Patrick, cursive", GARAMOND],
    r: "14px 16px 14px 99px",
    page: "linear-gradient(90deg,#e8c9bd55 50%,#0000 50%) 0 0/36px 36px,linear-gradient(#e8c9bd55 50%,#0000 50%) 0 0/36px 36px,#f7efdf",
    vars: {
      bw: "2px",
      weight: 400,
      h1: 0.96,
      track: "-.02em",
      "shadow-card": "0 4px 0 #e4d5bd",
      "shadow-box": "0 4px 0 #e4d5bd",
    },
    css: `& body{font-size:20px} & :is(.info span,.more,p,li){font-size:max(1em,18px)} & .card{outline:2px dashed #c0665f88;outline-offset:-9px;padding:14px} & .art{border-radius:10px} & .card:hover{rotate:-1deg}`,
    sun: { spot: "70 4 24", ink: "#e9b75f", layer: 1 },
    poster: [
      draw(
        `<path d='M0 140q50-30 100-8t100-10v78H0z' fill='#a9b77c'/><path d='M0 164q60-20 110-4t90-6v46H0z' fill='#7f9155'/><path d='M50 96h92v68H50z' fill='#F4E8CC'/><path d='M36 100q14-46 60-48t60 48q-30-12-60-8t-60 8z' fill='#b98a55'/><path d='M44 92q52-20 104 0M56 78q40-16 80 0' stroke='#9a6e3e' stroke-width='2' fill='none'/><path d='M118 34h14v26l-14-6z' fill='#a8604f'/><path d='M125 28q-8-8 0-14t0-12' stroke='#e4d5bd' stroke-width='4' fill='none' stroke-linecap='round'/><path d='M86 164v-30q0-12 11-12t11 12v30z' fill='#7a4e33'/><circle cx='104' cy='146' r='1.8' fill='#d8a24a'/><g fill='#F6D58A' stroke='#7a4e33' stroke-width='2.5'><rect x='58' y='112' width='18' height='20'/><rect x='118' y='112' width='18' height='20'/></g><path d='M67 112v20M58 122h18M127 112v20M118 122h18' stroke='#7a4e33' stroke-width='1.8'/><path d='M97 164q-6 20-22 36h50q-14-16-14-36z' fill='#e4cfa4'/>${list(
          16,
          (i) => {
            const x = 6 + ((i * 41) % 190),
              y = 172 + chance(i) * 22;
            return x > 72 && x < 124
              ? ""
              : `<path d='M${x} ${n1(y)}v9' stroke='#5b6d38' stroke-width='1.6'/><circle cx='${x}' cy='${n1(y)}' r='3.6' fill='${["#c0665f", "#FFF6E3", "#d8a24a", "#b48ac0"][i % 4]}'/><circle cx='${x}' cy='${n1(y)}' r='1.2' fill='#d8a24a'/>`;
          },
        ).join("")}`,
      ),
    ],
  },
  {
    id: "solarpunk",
    name: "Solarpunk",
    note: "Optimistic green technology and sunlight",
    group: "Nature",
    c: "#eef7dc #fbfff3 #ffffff #17351f #45604a #cfe3b0 #93b870 #2f8f3f #e8a013 #1a9aa0",
    f: [JOST, "Righteous, sans-serif", JOST],
    r: "99px 24px 20px 99px",
    page: "radial-gradient(circle at 82% 4%,#fff0b0,#0000 34%),linear-gradient(#dff3d0,#eef7dc 45%,#d9f0e6)",
    vars: {
      weight: 400,
      h1: 0.88,
      h2: 0.92,
      "shadow-card": "0 10px 26px #2f8f3f26",
      "shadow-box": "0 10px 26px #2f8f3f26",
    },
    css: `& .card:hover{border-color:#e8a013;transform:translateY(-6px)} & #poster i:nth-of-type(n+2){animation:spin 9s linear infinite}`,
    sun: { spot: "4 4 32", ink: "#ffdf6b #e8a013", layer: 1 },
    poster: [
      draw(
        `<path d='M0 158q46-22 98-10t102-8v60H0z' fill='#7fc15e'/><path d='M150 158V56' stroke='#ffffff' stroke-width='5'/><path d='M178 156V90' stroke='#ffffff' stroke-width='4'/><path d='M44 160V84q0-32 30-32t30 32v76z' fill='#cfeee9'/><path d='M44 84q0-32 30-32t30 32z' fill='#8fd8d0'/><path d='M74 52v108M44 90h60M44 114h60M44 138h60' stroke='#ffffff' stroke-width='2.5'/><g fill='#2f8f3f'><circle cx='56' cy='104' r='7'/><circle cx='66' cy='100' r='6'/><circle cx='88' cy='128' r='8'/><circle cx='96' cy='124' r='6'/><circle cx='58' cy='150' r='8'/><circle cx='90' cy='152' r='7'/></g><path d='M108 160v-44h34v44z' fill='#fbfff3'/><path d='M104 118l12-16h34l-8 16z' fill='#1f4f7a'/><path d='M116 102l-6 16M127 102l-4 16M139 102l-6 16M108 110h38' stroke='#8fc5ea' stroke-width='1.4'/><path d='M114 126h8v8h-8zM128 126h8v8h-8zM120 142h10v18h-10z' fill='#e8a013'/><path d='M104 116q-6 12-2 24M144 118q6 14 0 26' stroke='#2f8f3f' stroke-width='4' fill='none'/><path d='M0 176q60-16 110-4t90-8v36H0z' fill='#3f9a48'/><path d='M20 190q20-8 40 0t40 0 40 0 40 0' stroke='#8fe0d8' stroke-width='4' fill='none'/>`,
      ),
      draw(
        `<g fill='#ffffff' stroke='#93b870' stroke-width='3'>${[0, 120, 240].map((a) => `<path d='M100 100q14-40 0-96-12 50 0 96z' transform='rotate(${a} 100 100)'/>`).join("")}</g><circle cx='100' cy='100' r='9' fill='#e8a013'/>`,
        "55 8 40 40",
      ),
      draw(
        `<g fill='#ffffff' stroke='#93b870' stroke-width='4'>${[0, 120, 240].map((a) => `<path d='M100 100q14-40 0-96-12 50 0 96z' transform='rotate(${a + 40} 100 100)'/>`).join("")}</g><circle cx='100' cy='100' r='9' fill='#e8a013'/>`,
        "77 33 24 24",
        "animation-duration:6s",
      ),
    ],
  },
  {
    id: "biophilic",
    name: "Biophilic",
    note: "Natural textures and organic forms",
    group: "Nature",
    c: "#e6e7db #f3f3ea #f8f8f1 #26302a #56615a #cdd0bf #9ba391 #46694f #a9714b #8a9a5b",
    f: [JOST, JOST, JOST],
    r: "26px_10px_26px_10px 60px_18px_60px_18px 40px_14px_40px_14px 99px",
    page: `${svg("<g fill='none' stroke='#c9ccb9' stroke-width='1.5'>" + list(9, (i) => `<path d='M0 ${i * 66}q80-${20 + chance(i) * 50} 180 0t220-10 200 10'/>`).join("") + "</g>", 600, 600)} 0 0/760px,#e6e7db`,
    vars: {
      weight: 400,
      h1: 0.95,
      track: "-.04em",
      "shadow-card": "0 14px 34px #26302a1f",
      "shadow-box": "0 14px 34px #26302a1f",
    },
    css: `& .card{border-color:transparent;transition:border-radius .6s} & .card:hover{border-radius:18px 60px 18px 60px} & #poster i:nth-of-type(2){animation:breeze 5s ease-in-out infinite alternate;transform-origin:50% 100%} @keyframes breeze{from{transform:rotate(-2.5deg)}to{transform:rotate(3deg)}}`,
    sun: { spot: "34 6 34", ink: "#e2b48c", layer: 1 },
    poster: [
      draw(
        `<path d='M10 164c-6-24 20-40 52-38s50-8 80 2 54 30 44 48-60 18-92 18-78-6-84-30z' fill='#b9bfae'/><path d='M22 160c0-16 22-26 48-24s44-6 66 4 38 20 32 32' fill='none' stroke='#9ba391' stroke-width='2'/><path d='M34 162c4-10 18-16 38-14s36-2 52 6' fill='none' stroke='#9ba391' stroke-width='2'/><ellipse cx='136' cy='160' rx='40' ry='18' fill='#7d8577'/><ellipse cx='132' cy='140' rx='30' ry='13' fill='#a7ad9d'/><ellipse cx='136' cy='124' rx='20' ry='9' fill='#c9cdbf'/><ellipse cx='126' cy='154' rx='20' ry='5' fill='#9ba391'/>`,
      ),
      draw(
        fern(64, 164, 118, -34, "#46694F", 11) +
          fern(66, 164, 104, 22, "#5F7F52", 10) +
          fern(60, 166, 74, -56, "#8A9A5B", 8),
      ),
    ],
  },
  {
    id: "fantasy-rpg",
    name: "Fantasy RPG",
    note: "Scrolls, ornate panels, inventory layouts",
    group: "Nature",
    c: "#20160f #2e2016 #3b2a1c #f7e8c8 #cfb58c #4f3a27 #9a7442 #e0a93b #b8462f #5f9e8f",
    f: [GARAMOND, "Cinzel, Georgia, serif", GARAMOND],
    r: "4px 6px 6px 4px",
    page: `${tile("<path d='M0 0h80v40H0zM40 40h80v40H40zM-40 40h80v40h-80z' fill='none' stroke='#33241a' stroke-width='2'/>", 80)},#20160f`,
    layout: "compact",
    vars: {
      bw: "2px",
      h1: 0.78,
      h2: 0.82,
      track: "-.01em",
      "shadow-card":
        "inset 0 0 0 3px #20160f,inset 0 0 0 4px #9a7442,0 8px 18px #0007",
      "shadow-btn": "inset 0 1px #ffffff33,0 3px 6px #0006",
      "shadow-box":
        "inset 0 0 0 4px #20160f,inset 0 0 0 5px #9a7442,0 8px 18px #0007",
    },
    css: `& body{font-size:20px} & :is(.info span,.more,p,li){font-size:max(1em,17px)} & .primary{background:linear-gradient(#f0c766,#b57d22);color:#20160F;border-color:#f7e8c8} & .primary:hover{color:#20160F;filter:brightness(1.1)} & .card{padding:7px} & .card:nth-child(4n+2){border-color:#5f9e8f} & .card:nth-child(4n+3){border-color:#8f6fd1} & .card:nth-child(4n){border-color:#e0a93b} & .card:hover{box-shadow:0 0 26px #e0a93b88;transform:translateY(-4px)} & h2:after{content:"";display:block;height:3px;margin-top:12px;max-width:240px;background:linear-gradient(90deg,#e0a93b,#0000)}`,
    sun: { spot: "40 27 21", ink: "#e0a93b", layer: 2 },
    poster: [
      draw(
        `<path d='M22 26h156v84q-78 10-156 0z' fill='#ead09a'/><path d='M22 26h156v84q-78 10-156 0z' fill='none' stroke='#8a5f2e' stroke-width='2'/><rect x='12' y='14' width='176' height='16' rx='8' fill='#c89a58' stroke='#6d4720' stroke-width='2'/><rect x='12' y='102' width='176' height='16' rx='8' fill='#c89a58' stroke='#6d4720' stroke-width='2'/><path d='M34 92l22-30 14 16 18-26 20 34 14-16 20 22' fill='none' stroke='#8a5f2e' stroke-width='3'/><path d='M44 98q40-10 60-2t52-8' fill='none' stroke='#b8462f' stroke-width='2.5' stroke-dasharray='6 5'/><path d='M154 82l8 8m0-8l-8 8' stroke='#b8462f' stroke-width='3.5'/>`,
      ),
      "0 0 1 1; opacity:0",
      draw(
        list(8, (i) => {
          const x = 13 + (i % 4) * 44,
            y = 126 + Math.floor(i / 4) * 36;
          return `<rect x='${x}' y='${y}' width='40' height='33' rx='3' fill='#2e2016' stroke='${["#9a7442", "#5f9e8f", "#8f6fd1", "#e0a93b"][(i * 3) % 4]}' stroke-width='2.5'/>`;
        }).join("") +
          `<path d='M23 152l17-18 4 0 0 4-17 18zM22 146l8 8' stroke='#dfe5ea' stroke-width='2.5' fill='#dfe5ea'/><path d='M71 134h12v5l7 12q0 5-6 5H70q-6 0-6-5l7-12z' fill='#b8462f' stroke='#f7e8c8' stroke-width='1.5'/><path d='M108 133l14 4 13-4q1 16-13 23-15-7-14-23z' fill='#5f9e8f' stroke='#f7e8c8' stroke-width='1.5'/><path d='M165 134l10 9-10 13-10-13z' fill='#b98cff' stroke='#f7e8c8' stroke-width='1.5'/><circle cx='33' cy='178' r='9' fill='#e0a93b' stroke='#f7e8c8' stroke-width='1.5'/><path d='M66 186q0-16 11-16t11 16z' fill='#c96a4a' stroke='#f7e8c8' stroke-width='1.5'/><path d='M74 186h6v6h-6z' fill='#f7e8c8'/><path d='M112 170h16q6 0 6 6v14h-16q-6 0-6-6z' fill='#7a4e33' stroke='#f7e8c8' stroke-width='1.5'/><path d='M157 188l6-16 4 8 6-8-2 16z' fill='#e0a93b'/>`,
      ),
    ],
  },
  {
    id: "wuxia",
    name: "Wuxia",
    note: "Ink textures, traditional Chinese motifs",
    group: "Nature",
    c: "#ebe5d6 #f3eee1 #f8f4ea #1f2322 #525a57 #d0c8b4 #9a9684 #a62b22 #2f5d5a #b0893e",
    f: [GARAMOND, "Shan, 'Cormorant', cursive", GARAMOND],
    r: "2px 2px 2px 2px",
    page: `${tile("<filter id='p'><feTurbulence type='fractalNoise' baseFrequency='.012 .02' numOctaves='4'/><feColorMatrix values='0 0 0 0 .2 0 0 0 0 .25 0 0 0 0 .24 0 0 0 .8 -.36'/></filter><rect width='500' height='500' filter='url(#p)' opacity='.3'/>", 500)},#ebe5d6`,
    vars: { weight: 400, h1: 1.06, h2: 1.15, track: "0", "shadow-box": none },
    css: `& body{font-size:20px} & :is(.info span,.more,p,li){font-size:max(1em,18px)} & .card{border-width:1px 0;background:#f3eee1} & .primary{box-shadow:inset 0 0 0 3px #a62b22,inset 0 0 0 4px #F3EEE188} & .card:hover{border-color:#a62b22} & #poster i:nth-of-type(2){animation:patrol 16s ease-in-out infinite alternate}`,
    sun: { spot: "50 5 34", ink: "#c2483a", layer: 1 },
    poster: [
      draw(
        `<defs>${[1, 2, 3].map((i) => `<linearGradient id='k${i}' x2='0' y2='1'><stop stop-color='${["#7f8f8b", "#46524f", "#1f2322"][i - 1]}'/><stop offset='1' stop-color='${["#7f8f8b", "#46524f", "#1f2322"][i - 1]}' stop-opacity='.08'/></linearGradient>`).join("")}</defs><path d='M100 150c4-40 8-76 20-84s14 10 22 12 8-30 20-30 20 60 26 102z' fill='url(#k1)'/><path d='M0 160c4-50 14-96 28-100s18 24 28 30 10-20 20-16 24 50 34 86z' fill='url(#k2)'/><path d='M122 180c6-34 16-70 28-74s18 30 30 26 14 12 20 48z' fill='url(#k3)'/><path d='M40 62c4-10 6-8 10-14M72 78c2-8 6-6 8-12' stroke='#1f2322' stroke-width='2' fill='none'/><g fill='#1f2322'><path d='M144 100h20l-3-4 3-5h-20l3 5zM147 91h14l-2-4 2-4h-14l2 4zM150 83h8l-4-9z'/></g><path d='M0 178q100-12 200 0' stroke='#9a9684' stroke-width='1' fill='none'/><g stroke='#1f2322' fill='#1f2322'><path d='M52 184h44q-10 8-22 8t-22-8z'/><path d='M74 184v-14' stroke-width='3'/><path d='M66 172l8-7 8 7z'/><path d='M82 180l22-18' stroke-width='1.2'/></g>`,
      ),
      draw(
        `<defs><linearGradient id='m'><stop stop-color='#ebe5d6' stop-opacity='0'/><stop offset='.5' stop-color='#ebe5d6'/><stop offset='1' stop-color='#ebe5d6' stop-opacity='0'/></linearGradient></defs><rect x='0' y='112' width='200' height='16' rx='8' fill='url(#m)'/><rect x='30' y='140' width='170' height='12' rx='6' fill='url(#m)' opacity='.8'/>`,
      ),
      draw(
        `<g stroke='#2f5d5a' stroke-width='5' fill='none'><path d='M10 200q-2-60 2-96M10 104q0-50 8-104M28 200q2-50 0-80M28 116q-2-40 4-80'/></g><g fill='#2f5d5a'>${[
          [16, 40, 30],
          [18, 52, -20],
          [30, 76, 24],
          [30, 96, -30],
          [14, 90, 150],
          [30, 60, 200],
        ]
          .map(
            ([x, y, a]) =>
              `<path d='M0 0q16-7 34 2-20 6-34-2z' transform='translate(${x} ${y}) rotate(${a})'/>`,
          )
          .join(
            "",
          )}</g><rect x='174' y='150' width='20' height='20' rx='2' fill='#A62B22'/><path d='M179 155h10v4h-10zM179 162h4v4h-4zM185 162h4v4h-4z' fill='#F3EEE1'/>`,
      ),
    ],
  },
  {
    id: "gothic",
    name: "Gothic",
    note: "Dark ornamentation and pointed forms",
    group: "Nature",
    c: "#110d13 #1a141d #251c29 #efe6ea #b8a9b3 #36293b #6d5468 #c2293f #8a7bd1 #c9a45c",
    f: [GARAMOND, "Pirata, Georgia, serif", GARAMOND],
    r: "0 0 0 0",
    page: `${tile("<path d='M40 0q0 26-20 40 20 14 20 40 0-26 20-40-20-14-20-40z' fill='none' stroke='#241a29' stroke-width='1.6'/>", 80)},linear-gradient(#1d1322,#110d13 60%)`,
    vars: {
      weight: 400,
      h1: 1.1,
      h2: 1.2,
      track: "0",
      "shadow-card": "0 14px 34px #000a",
      "shadow-box": "inset 0 0 0 4px #110d13,inset 0 0 0 5px #6d5468",
    },
    css: `& body{font-size:20px} & :is(.info span,.more,p,li){font-size:max(1em,18px)} & .art{clip-path:polygon(0 24%,8% 13%,20% 6%,35% 2%,50% 0,65% 2%,80% 6%,92% 13%,100% 24%,100% 100%,0 100%)} & .card{border-color:#6d5468} & .card:hover{border-color:#c2293f;box-shadow:0 14px 40px #c2293f44}`,
    sun: { spot: "39 25 22", ink: "#c2293f", layer: 9, shape: "ring" },
    poster: [
      draw(
        `<path d='M44 200V92q0-56 56-88 56 32 56 88v108z' fill='#1a141d' stroke='#6d5468' stroke-width='4'/><path d='M54 200V94q0-46 46-76 46 30 46 76v106z' fill='#2b1030'/><circle cx='100' cy='72' r='33' fill='#110d13' stroke='#c9a45c' stroke-width='3'/><g stroke='#c9a45c' stroke-width='1.4'>${list(12, (i) => `<path d='M100 39q6 7 0 14-6-7 0-14z' fill='${["#c2293f", "#8a7bd1", "#c9a45c"][i % 3]}' transform='rotate(${i * 30} 100 72)'/>`).join("")}</g><g stroke='#110d13' stroke-width='3'>${[
          58, 87, 116,
        ]
          .map(
            (x, i) =>
              `<path d='M${x} 200v-62q0-14 13-24 13 10 13 24v62z' fill='${["#5b4a9e", "#9c2036", "#5b4a9e"][i]}'/><path d='M${x + 13} 114v86M${x} 150h26M${x} 174h26' fill='none'/>`,
          )
          .join(
            "",
          )}</g><path d='M20 200V112l10-34 10 34v88zM160 200V112l10-34 10 34v88z' fill='#1a141d' stroke='#6d5468' stroke-width='3'/><path d='M30 78V62M24 68h12M170 78V62M164 68h12' stroke='#6d5468' stroke-width='3'/>`,
      ),
    ],
  },
  {
    id: "art-nouveau",
    name: "Art Nouveau",
    note: "Flowing botanical decoration",
    group: "Nature",
    c: "#f2e8cf #faf4e2 #fdf9ec #33301f #655f45 #dccfa8 #b19a5c #5d7034 #b9603f #2f7a73",
    f: [JOST, "Federo, Georgia, serif", JOST],
    r: "99px 110px_110px_10px_10px 20px 99px",
    vars: {
      bw: "2px",
      weight: 400,
      h1: 0.92,
      h2: 0.98,
      track: "-.02em",
      "shadow-box": "inset 0 0 0 5px #faf4e2,inset 0 0 0 6px #b19a5c",
    },
    css: `& .info{text-align:center} & .card:hover{border-color:#b9603f;box-shadow:0 14px 30px #5d703433} & h2:before{content:"❧ ";color:var(--ink-accent2)}`,
    sun: {
      spot: "30 12 40",
      ink: "#f0c46c",
      layer: 2,
      whole: true,
      shape: "disc",
    },
    poster: [
      draw(
        `<path d='M20 196V88q0-80 80-80t80 80v108z' fill='#cfe0cf' stroke='#b19a5c' stroke-width='5'/><path d='M30 188V90q0-72 70-72t70 72v98z' fill='none' stroke='#b19a5c' stroke-width='1.6'/>`,
      ),
      "0 0 1 1; opacity:0",
      draw(
        `<g fill='none' stroke='#5d7034' stroke-width='4' stroke-linecap='round'><path d='M100 192c-6-40 26-52 10-84'/><path d='M96 192c-50-6-70-50-40-74 18-12 32 10 16 16'/><path d='M104 192c50-6 70-50 44-78-16-14-34 6-18 16'/><path d='M34 190c10-14 26-10 30 0M166 190c-10-14-26-10-30 0'/></g><path d='M110 112c-26-4-34-26-28-44 10 4 14 10 16 18 0-14 4-24 14-32 10 10 12 20 10 32 4-8 10-12 18-14 4 20-6 38-30 40z' fill='#b9603f' stroke='#33301f' stroke-width='2.5'/><path d='M110 108c-4-14-2-26 2-38M110 108c6-10 10-16 18-22M110 108c-8-6-14-14-18-24' stroke='#f7d9b8' stroke-width='1.8' fill='none'/><g fill='#7f9447' stroke='#33301f' stroke-width='2'><path d='M72 172c-26 0-36-16-38-30 20 2 34 12 38 30zM130 170c24-2 34-18 36-32-20 2-34 14-36 32z'/></g><circle cx='72' cy='134' r='7' fill='#b9603f' stroke='#33301f' stroke-width='2'/><circle cx='130' cy='130' r='7' fill='#b9603f' stroke='#33301f' stroke-width='2'/>`,
      ),
    ],
  },
  {
    id: "celestial",
    name: "Celestial",
    note: "Stars, moons, and cosmic gradients",
    group: "Nature",
    c: "#0f1136 #191b4a #24275f #fbf4df #c4c1e2 #31346f #6a6bb0 #f2cf7c #c79bff #8fd0f0",
    f: [GARAMOND, "Poiret, Georgia, serif", GARAMOND],
    r: "99px 100px_100px_16px_16px 20px 99px",
    page: `${tile(
      list(14, (i) =>
        star(
          chance(i) * 290 + 5,
          chance(i + 40) * 290 + 5,
          1.6 + chance(i + 9) * 2.6,
          "#f2cf7c",
          0.25,
          4,
        ).replace("<polygon", "<polygon opacity='.4'"),
      ).join(""),
      300,
    )},linear-gradient(#0b0c2a,#1c1650 45%,#3a2262 80%,#0f1136)`,
    vars: {
      weight: 400,
      h1: 0.98,
      h2: 1.04,
      track: "-.01em",
      "shadow-box": "inset 0 0 0 5px #191b4a,inset 0 0 0 6px #f2cf7c66",
    },
    css: `& body{font-size:20px} & :is(.info span,.more,p,li){font-size:max(1em,18px)} & h1{text-shadow:0 0 34px #f2cf7c55} & .card:hover{border-color:#f2cf7c;box-shadow:0 0 40px #f2cf7c33} & h2:before{content:"✦ ";color:var(--ink-accent)}`,
    live: "stars",
    sun: {
      spot: "36 36 28",
      ink: "#fff3cf #f2cf7c",
      layer: 10,
      shape: "burst",
      moonInk: "#fffaf0 #c4c1e2",
    },
    poster: [
      draw(
        `<g fill='none' stroke='#f2cf7c' stroke-width='1'><circle cx='100' cy='100' r='94'/><circle cx='100' cy='100' r='88'/><circle cx='100' cy='100' r='66'/><circle cx='100' cy='100' r='44'/>${list(24, (i) => `<path d='M100 6v6' transform='rotate(${i * 15} 100 100)'/>`).join("")}</g><circle cx='52' cy='54' r='7' fill='#c79bff'/><circle cx='142' cy='114' r='5' fill='#8fd0f0'/>${star(156, 50, 8, "#f2cf7c", 0.25, 4)}`,
      ),
    ],
  },
  {
    id: "oceanic",
    name: "Oceanic",
    note: "Aquatic colors and flowing shapes",
    group: "Nature",
    c: "#04303f #0a4152 #115468 #eafcff #a9d6de #1c6275 #3f9aac #3fe0d0 #ff9e80 #ffd97a",
    f: [JOST, JOST, JOST],
    r: "99px 28px 24px 99px",
    page: "radial-gradient(ellipse 90% 30% at 60% 0%,#1f8fa3,#0000),linear-gradient(#0d5f73,#04303f 40%,#021c2c)",
    vars: {
      weight: 400,
      h1: 0.95,
      h2: 1,
      track: "-.03em",
      "shadow-card": "0 18px 40px #0005,inset 0 1px #ffffff2e",
      "shadow-box": "0 18px 40px #0005",
    },
    css: `& .card:hover{border-color:#3fe0d0;transform:translateY(-6px)} & .block+.block{border-top:0;background:${svg("<path d='M0 8q30-14 60 0t60 0' fill='none' stroke='#3f9aac' stroke-width='2'/>", 120, 18)} 0 0/120px 18px repeat-x} & #poster i:nth-of-type(3){animation:patrol 11s ease-in-out infinite alternate} & #poster i:nth-of-type(2){animation:pulseUp 5s ease-in-out infinite alternate} @keyframes pulseUp{to{transform:translateY(-7%) scaleY(1.05)}}`,
    sun: { spot: "36 3 26", ink: "#fff6d8 #ffd97a", layer: 1 },
    poster: [
      draw(
        `<defs><linearGradient id='w' x2='0' y2='1'><stop stop-color='#2fb5c4' stop-opacity='.75'/><stop offset='1' stop-color='#032233'/></linearGradient></defs><path d='M0 44q25-14 50 0t50 0 50 0 50 0v156H0z' fill='url(#w)'/><path d='M0 44q25-14 50 0t50 0 50 0 50 0' fill='none' stroke='#bff6f4' stroke-width='3'/><g fill='#ffffff' opacity='.08'><path d='M86 46l-40 154h36l28-154zM124 46l10 154h34L146 46z'/></g><path d='M0 200v-18q40-14 90-4t110-8v30z' fill='#d9b97e'/><g fill='none' stroke-linecap='round' stroke-width='7'><path d='M26 186v-34M26 170q-12-4-12-18M26 164q12-4 12-18' stroke='#ff9e80'/><path d='M170 184q-10-24 0-44t-2-36M184 186q8-22-2-40' stroke='#2e9f78'/></g><g fill='#EAFCFF' opacity='.7'><circle cx='60' cy='120' r='3'/><circle cx='66' cy='104' r='4.5'/><circle cx='58' cy='84' r='3'/><circle cx='150' cy='90' r='4'/><circle cx='156' cy='72' r='3'/></g>`,
        "0 0 100 100",
        "clip-path:inset(0 round 30px)",
      ),
      draw(
        `<path d='M40 100q0-64 60-64t60 64q-15 12-30 0-15 12-30 0-15 12-30 0-15 12-30 0z' fill='#ff9ecf' opacity='.92'/><path d='M56 88q4-36 40-40' stroke='#ffffff' stroke-width='6' fill='none' opacity='.6'/><g fill='none' stroke='#ff9ecf' stroke-width='6' stroke-linecap='round'><path d='M60 108q-14 24 0 44t-4 40M88 110q12 24-2 46t4 38M114 110q-12 24 2 44t-4 40M140 108q14 24 0 44t4 36'/></g>`,
        "52 28 36 42",
      ),
      draw(
        `<g fill='#ffd97a'><path d='M40 100q50-50 110 0-60 50-110 0z'/><path d='M44 100L10 70v60z'/></g><circle cx='122' cy='92' r='7' fill='#04303F'/><path d='M80 78q-10 22 0 44' stroke='#ff9e80' stroke-width='8' fill='none'/>`,
        "28 54 24 24",
      ),
    ],
  },
  {
    id: "botanical",
    name: "Botanical",
    note: "Leaf patterns and natural palettes",
    group: "Nature",
    c: "#f7f8f0 #ffffff #ffffff #1f3326 #53655a #dde4d2 #aebda0 #2f6b45 #b5563f #c79a2e",
    f: ["Georgia, serif", GARAMOND, "Georgia, serif"],
    r: "99px 8px 8px 99px",
    layout: "magazine",
    page: `${tile(
      [
        [40, 120, 80, 12],
        [150, 220, 90, -18],
        [230, 100, 70, 14],
      ]
        .map(([x, y, s, l]) => fern(x, y, s, l, "#e4ebda", 7))
        .join(""),
      260,
    )},#f7f8f0`,
    vars: {
      h1: 1.02,
      h2: 1.12,
      track: "-.03em",
      "shadow-box": "0 10px 30px #1f33261a",
    },
    css: `& .card:hover .art{outline:1px solid var(--accent);outline-offset:8px} & h1{font-style:italic}`,
    sun: { spot: "62 9 22", ink: "#e3b84c", layer: 2 },
    poster: [
      "8 2 84 96; background:#ffffff; border:1px solid #aebda0; box-shadow:0 16px 36px #1f332626",
      "0 0 1 1; opacity:0",
      draw(
        fern(66, 164, 118, -22, "#2f6b45", 12) +
          fern(104, 166, 82, 14, "#5f8f5a", 9) +
          `<path d='M134 166q-4-40 6-66' stroke='#53655a' stroke-width='2' fill='none'/>${list(6, (i) => `<ellipse cx='140' cy='86' rx='6.5' ry='13' fill='#b5563f' transform='rotate(${i * 60} 140 98)'/>`).join("")}<circle cx='140' cy='98' r='6' fill='#c79a2e'/><path d='M133 140q-20-4-22-20 18 2 22 20zM135 130q18-6 18-20-16 4-18 20z' fill='#2f6b45'/><path d='M36 176h128' stroke='#aebda0' stroke-width='1'/>`,
      ),
    ],
    poem: "Pl. XXVI. Frontendia nitinensis",
    posterCss: `font:italic clamp(8px,1.05vw,15px)/1 Georgia;color:#53655a;left:22%;top:91%`,
  },
];
