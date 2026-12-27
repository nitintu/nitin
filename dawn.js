// The closing scene: a small world to play with, plus the postcard. Loaded after explore.js.
const world = document.querySelector("#dawn");
const land = world.querySelector("canvas");
const paint = land.getContext("2d");
const timeSlider = world.querySelector("#time");
const bubble = world.querySelector(".bubble");
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

// Six sky shades from top to horizon, then far and near hills, for each time of day.
const skies = [
  [
    [9, 10, 22],
    [12, 16, 40],
    [17, 26, 60],
    [27, 42, 86],
    [42, 66, 116],
    [66, 98, 148],
    [24, 29, 64],
    [10, 11, 26],
  ],
  [
    [9, 10, 22],
    [27, 19, 56],
    [62, 34, 92],
    [122, 59, 120],
    [214, 104, 118],
    [255, 188, 134],
    [70, 40, 88],
    [14, 13, 30],
  ],
  [
    [9, 10, 22],
    [27, 42, 98],
    [44, 92, 160],
    [84, 150, 204],
    [150, 206, 226],
    [255, 240, 200],
    [58, 108, 106],
    [22, 52, 50],
  ],
];
const inks = {
  g: "#4fae7b",
  d: "#2c7a63",
  b: "#8a5a44",
  p: "#f4a6ff",
  y: "#ffe08a",
  r: "#ff6b7d",
  w: "#faf9ff",
  o: "#ffae6b",
  c: "#8ecbff",
  s: "#a9a4c9",
};
const seedlings = [
  [".pp.", "pyyp", ".pp.", ".g..", ".gg.", ".g.."],
  [
    "...d...",
    "..ddd..",
    "..dgd..",
    ".ddddd.",
    "..dgd..",
    ".ddgdd.",
    "ddddddd",
    "...b...",
    "...b...",
  ],
  [".rrr.", "rwrrw", "rrrrr", "..w..", "..w.."],
  ["..g..", "..g.g", "g.g.g", "g.ggg", "ggg..", "..g..", "..g.."],
  [".o.o.", ".ooo.", ".ooo.", "..g..", "g.g.g", ".ggg.", "..g.."],
];
const saucer = [
  "....ccc....",
  "...ccwcc...",
  ".sssssssss.",
  "syssyssyssy",
  "..sssssss..",
];

let time = 0,
  steered = false,
  painted = "",
  onScreen = false,
  loop = 0,
  before = 0;
const backdrop = document.createElement("canvas");
const backPen = backdrop.getContext("2d");
const far = (x) => Math.floor(land.height * 0.7 - ridge(x, 1, 0.7) * 9);
const near = (x) => Math.floor(land.height * 0.85 - ridge(x, 4, 0.4) * 7);
const sunSpot = () => ({
  x: Math.round(land.width * 0.7),
  y: Math.round(
    land.height * (time < 0.5 ? 1.15 - time * 1.26 : 0.82 - time * 0.6),
  ),
});
const moonSpot = () => ({
  x: Math.round(land.width * 0.28),
  y: Math.round(land.height * (0.3 + time * 2.6)),
});

function stamp(art, x, y, rows = art.length) {
  for (let row = art.length - rows; row < art.length; row++)
    for (let col = 0; col < art[row].length; col++) {
      const ink = inks[art[row][col]];
      if (!ink) continue;
      paint.fillStyle = ink;
      paint.fillRect(Math.round(x) + col, Math.round(y) + row, 1, 1);
    }
}

// Goals. Finishing them all puts a rainbow over the hills for good.
const goalNames = {
  plant: "Plant 3 things",
  noon: "Bring on midday",
  alien: "Talk to the alien",
  ...(calm.matches ? {} : { rocket: "Launch a firework", ufo: "Catch a UFO" }),
};
const goalList = world.querySelector("#goals");
const reached = new Set((remember("goals") || "").split(" ").filter(Boolean));
const finished = () => Object.keys(goalNames).every((key) => reached.has(key));
function showGoals() {
  goalList.replaceChildren(
    ...Object.entries(goalNames).map(([key, name]) => {
      const item = make("li", { textContent: name });
      if (!reached.has(key)) return item;
      item.className = "done";
      make("span", { textContent: " (done)", className: "quiet" }, item);
      return item;
    }),
  );
}
function achieve(key) {
  if (reached.has(key) || !goalNames[key]) return;
  reached.add(key);
  remember("goals", [...reached].join(" "));
  showGoals();
  painted = "";
  if (finished()) {
    say("★ All goals done. Enjoy the rainbow!", 5000);
    earn("garden");
    blip(523, 659, 784, 1047);
    for (let i = 0; i < 7; i++) setTimeout(launch, i * 260);
  } else {
    say(`★ ${goalNames[key]}: done`);
    blip(660, 880);
  }
}

function paintBackdrop() {
  const { width, height } = land;
  const key = `${Math.round(time * 80)} ${width} ${height}`;
  if (painted === key) return;
  painted = key;
  backdrop.width = width;
  backdrop.height = height;
  const part = time * 2;
  const from = skies[Math.min(1, Math.floor(part))];
  const to = skies[Math.min(1, Math.floor(part)) + 1];
  const blend = part >= 1 ? part - 1 : part;
  const pack = (r, g, b) => (255 << 24) | (b << 16) | (g << 8) | r;
  const colors = from.map((color, i) =>
    pack(...color.map((v, j) => Math.round(v + (to[i][j] - v) * blend))),
  );
  const bow = [
    [255, 107, 125],
    [255, 174, 107],
    [255, 224, 138],
    [100, 228, 176],
    [142, 203, 255],
    [182, 154, 255],
  ].map((color) => pack(...color));
  const sun = sunSpot(),
    moon = moonSpot(),
    rainbow = finished();
  const picture = backPen.createImageData(width, height);
  const cells = new Uint32Array(picture.data.buffer);
  const strength = 2.6 + time * 2.6;
  for (let x = 0; x < width; x++) {
    const farTop = far(x),
      nearTop = near(x);
    for (let y = 0; y < height; y++) {
      let color;
      if (y > nearTop) color = colors[7];
      else if (y > farTop) color = colors[6];
      else {
        const grain = bayer[(y % 4) * 4 + (x % 4)] / 16;
        const toSun = Math.hypot(x - sun.x, y - sun.y);
        const toMoon = Math.hypot(x - moon.x, y - moon.y);
        // The top edge fades out so the scene always meets the dark page.
        const fade = Math.min(1, y / 26);
        const level =
          ((y / height) * strength +
            Math.max(0, 1 - toSun / 110) * 1.3 * Math.min(1, time * 2) +
            Math.max(0, 1 - toMoon / 60) * 0.8) *
            fade +
          grain -
          0.5;
        color = colors[Math.max(0, Math.min(5, Math.floor(level)))];
        const row = y - sun.y;
        const cut = time < 0.8 && row > 2 && row % 5 < Math.min(3, 1 + row / 7);
        if (rainbow && grain < 0.6) {
          const band = Math.floor(
            (Math.hypot(x - width * 0.38, y - height) - height * 0.58) / 2,
          );
          if (band >= 0 && band < 6) color = bow[5 - band];
        }
        if (toMoon < 13 && Math.hypot(x - moon.x - 6, y - moon.y + 4) > 11)
          color = pack(226, 240, 255);
        if (toSun < 19 && !cut)
          color = row < -4 ? pack(255, 247, 196) : pack(255, 202, 146);
      }
      cells[y * width + x] = color;
    }
  }
  backPen.putImageData(picture, 0, 0);
}

// The garden is kept between visits.
let garden = [];
try {
  garden = JSON.parse(remember("garden") || "[]")
    .filter((p) => p.x >= 0 && p.x <= 1 && seedlings[p.kind])
    .slice(-40)
    .map(({ x, kind }) => ({ x, kind, age: 1 }));
} catch {}
const saveGarden = () =>
  remember(
    "garden",
    JSON.stringify(garden.map(({ x, kind }) => ({ x, kind }))),
  );
// Weather: clear, rain or snow. Snow also settles on the ground.
const weathers = ["Clear", "Rain", "Snow"];
let weather = 0;
const weatherButton = world.querySelector("#weather");
weatherButton.onclick = () => {
  weather = (weather + 1) % weathers.length;
  weatherButton.textContent = `Weather: ${weathers[weather]}`;
  blip([523, 392, 659][weather]);
  nudge();
};
function drawWeather(now) {
  const { width, height } = land;
  if (weather === 2) {
    paint.fillStyle = "#e8f1ff";
    for (let x = 0; x < width; x++)
      paint.fillRect(x, near(x) + 1, 1, 2 + ((x * 7) % 3 ? 0 : 1));
  }
  const amount = Math.round(width * (weather === 1 ? 0.5 : 0.35));
  paint.fillStyle = weather === 1 ? "#8ecbff" : "#faf9ff";
  paint.globalAlpha = weather === 1 ? 0.6 : 0.9;
  for (let i = 0; i < amount; i++) {
    const fall = now * (weather === 1 ? 0.11 : 0.014) * (1 + (i % 3) * 0.25);
    const y = Math.floor((i * 47 + fall) % height);
    const drift = weather === 1 ? y * 0.2 : Math.sin(now / 900 + i) * 4;
    const x = Math.floor((((i * 89 - drift) % width) + width) % width);
    if (y < near(x)) paint.fillRect(x, y, 1, weather === 1 ? 3 : 1);
  }
  paint.globalAlpha = 1;
}
let planted = 0;
function plant(x = Math.random() * land.width) {
  garden.push({
    x: clamp(x / land.width),
    kind: Math.floor(Math.random() * seedlings.length),
    age: calm.matches ? 1 : 0,
  });
  garden = garden.slice(-40);
  saveGarden();
  blip(392, 523);
  if (++planted === 3) achieve("plant");
  nudge();
}

let rockets = [],
  embers = [];
function flare(x, y, count, force) {
  const color = palette[Math.floor(Math.random() * palette.length)];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const push = force * (i % 2 ? 1 : 0.55);
    embers.push({
      x,
      y,
      dx: Math.cos(angle) * push,
      dy: Math.sin(angle) * push,
      life: 0.7 + Math.random() * 0.5,
      color: i % 2 ? color : "#faf9ff",
    });
  }
}
function launch(x, y) {
  if (calm.matches) return;
  if (typeof x !== "number") {
    x = land.width * (0.1 + Math.random() * 0.8);
    y = land.height * (0.12 + Math.random() * 0.3);
  }
  rockets.push({ x, y: near(x), top: y });
  achieve("rocket");
  nudge();
}

// The alien walks to the pointer, or wanders when left alone.
const walker = { x: 40, lift: 0, rise: 0, goal: 90, wait: 0, steps: 0 };
const lines = [
  "Hi, human!",
  "Drag the sun. I dare you.",
  "Tap the ground. Things grow.",
  "Three stars are hidden on this page.",
  "Press / for the secret menu.",
  "I also do Bug Invaders.",
  "That postcard won't write itself.",
];
let line = 0,
  bubbleTime = 0;
function talk() {
  bubble.textContent = lines[line++ % lines.length];
  bubble.hidden = false;
  bubbleTime = performance.now() + 3200;
  setTimeout(() => {
    if (performance.now() >= bubbleTime - 50) bubble.hidden = true;
  }, 3200);
  if (!walker.lift && !calm.matches) walker.rise = 62;
  blip(587, 784, 698);
  achieve("alien");
  nudge();
}
let ufo = null,
  ufoWait = 5,
  caught = 0;

function move(dt) {
  walker.wait -= dt;
  if (walker.wait < 0) {
    walker.goal = Math.random() * (land.width - 20);
    walker.wait = 4 + Math.random() * 5;
  }
  const gap = walker.goal - walker.x;
  if (Math.abs(gap) > 1.5) {
    walker.x += Math.sign(gap) * Math.min(Math.abs(gap), 30 * dt);
    walker.steps += dt;
  } else walker.steps = 0;
  walker.x = Math.max(0, Math.min(land.width - 13, walker.x));
  walker.lift = Math.max(0, walker.lift + walker.rise * dt);
  walker.rise = walker.lift ? walker.rise - 190 * dt : 0;

  for (const p of garden) p.age = Math.min(1, p.age + dt * 1.6);
  for (const rocket of rockets) {
    rocket.y -= 95 * dt;
    if (rocket.y > rocket.top) continue;
    rocket.gone = true;
    flare(rocket.x, rocket.y, 26, 34);
    blip(988, 740);
  }
  rockets = rockets.filter((rocket) => !rocket.gone);
  for (const ember of embers) {
    ember.x += ember.dx * dt;
    ember.y += ember.dy * dt;
    ember.dy += 22 * dt;
    ember.life -= dt;
  }
  embers = embers.filter((ember) => ember.life > 0);

  if (ufo) {
    ufo.x += ufo.way * 26 * dt;
    if (ufo.x < -14 || ufo.x > land.width + 14) {
      ufo = null;
      ufoWait = 7 + Math.random() * 7;
    }
  } else if ((ufoWait -= dt) < 0) {
    const way = Math.random() < 0.5 ? 1 : -1;
    ufo = {
      way,
      x: way > 0 ? -12 : land.width + 2,
      y: land.height * (0.2 + Math.random() * 0.2),
    };
  }
}
const ufoY = (now) => ufo.y + Math.round(Math.sin(now / 350) * 3);

function drawWorld(now) {
  if (!paint || !land.width) return;
  paintBackdrop();
  paint.drawImage(backdrop, 0, 0);
  const { width, height } = land;
  const dusk = clamp(1 - time * 2.2);
  if (dusk) {
    for (let i = 0; i < 70; i++) {
      const x = (i * 73) % width,
        y = 6 + ((i * 37) % Math.floor(height * 0.5));
      paint.globalAlpha = dusk * (Math.sin(now / 600 + i) > 0.3 ? 0.9 : 0.35);
      paint.fillStyle = "#d9e6ff";
      paint.fillRect(x, y, 1, 1);
    }
    paint.globalAlpha = 1;
  }
  const day = clamp(time * 2.6 - 1.4);
  if (day) {
    for (let i = 0; i < 4; i++) {
      const x = ((i * 0.31 * width + now / 260) % (width + 40)) - 30;
      const y = height * 0.3 + ((i * 17) % 22);
      paint.globalAlpha = day * 0.85;
      paint.fillStyle = "#eef6ff";
      paint.fillRect(Math.round(x), Math.round(y), 24, 3);
      paint.fillRect(Math.round(x) + 5, Math.round(y) - 3, 12, 3);
    }
    paint.fillStyle = "#12243a";
    for (let i = 0; i < 5; i++) {
      const x = Math.round(((i * 9 + now / 70) % (width + 60)) - 30);
      const y = Math.round(height * 0.42 + Math.abs(i - 2) * 4);
      const flap = Math.floor(now / 180 + i) % 2;
      paint.fillRect(x, y, 1, 1);
      paint.fillRect(x - 2, y - flap, 2, 1);
      paint.fillRect(x + 1, y - flap, 2, 1);
    }
    paint.globalAlpha = 1;
  }
  if (weather) drawWeather(now);
  for (const { x, kind, age } of garden) {
    const art = seedlings[kind];
    const px = Math.round(x * width);
    stamp(
      art,
      px - Math.floor(art[0].length / 2),
      near(px) - art.length + 2,
      Math.max(1, Math.ceil(art.length * age)),
    );
  }
  if (dusk)
    for (let i = 0; i < 14; i++) {
      if (Math.sin(now / 500 + i * 2) < 0) continue;
      const x = ((i * 0.077 + 0.03) * width + Math.sin(now / 1700 + i) * 9) | 0;
      const y = (near(x) - 7 - (i % 5) * 3 + Math.cos(now / 1300 + i) * 4) | 0;
      paint.fillStyle = "#ffe08a";
      paint.fillRect(x, y, 1, 1);
    }

  const foot = near(Math.round(walker.x) + 6);
  const hop = walker.steps ? Math.floor(walker.steps * 7) % 2 : 0;
  const top = Math.round(foot - 10 - walker.lift - hop);
  paint.fillStyle = "#b69aff";
  alienArt.forEach((row, dy) => {
    for (let dx = 0; dx < row.length; dx++)
      if (row[dx] === "#")
        paint.fillRect(Math.round(walker.x) + dx, top + dy, 1, 1);
  });
  if (!bubble.hidden) {
    const scale = land.clientWidth / width;
    const half = bubble.offsetWidth / 2 + 8;
    const middle = (walker.x + 6) * scale;
    bubble.style.left = `${Math.max(half, Math.min(land.clientWidth - half, middle))}px`;
    bubble.style.top = `${land.offsetTop + top * scale - 12}px`;
  }
  if (ufo) stamp(saucer, ufo.x, ufoY(now));
  paint.fillStyle = "#ffe08a";
  for (const { x, y } of rockets)
    paint.fillRect(Math.round(x), Math.round(y), 1, 4);
  for (const { x, y, color, life } of embers) {
    paint.fillStyle = color;
    const size = life > 0.5 ? 2 : 1;
    paint.fillRect(Math.round(x), Math.round(y), size, size);
  }
}

// About 30 frames a second, and only while the scene is on screen.
function live(now) {
  loop = 0;
  if (!onScreen || document.hidden) return;
  if (calm.matches) return drawWorld(0);
  if (now - before > 30) {
    move(Math.min(0.08, (now - before) / 1000));
    before = now;
    drawWorld(now);
  }
  nudge();
}
function nudge() {
  if (!loop && onScreen && !document.hidden) loop = requestAnimationFrame(live);
}

function setTime(value, byHand) {
  if (byHand) steered = true;
  time = clamp(value);
  timeSlider.value = Math.round(time * 100);
  timeSlider.setAttribute(
    "aria-valuetext",
    time < 0.25 ? "Night" : time < 0.7 ? "Sunrise" : "Midday",
  );
  if (byHand && time > 0.95) achieve("noon");
  nudge();
}
// Scrolling raises the sun until the visitor takes over.
function followScroll() {
  if (steered) return;
  const box = land.getBoundingClientRect();
  if (box.top > innerHeight) return;
  setTime(calm.matches ? 0.5 : clamp((innerHeight - box.top) / box.height) / 2);
}
function fit() {
  const width = Math.ceil(land.clientWidth / PIXEL);
  const height = Math.ceil(land.clientHeight / PIXEL);
  if (land.width !== width || land.height !== height) {
    land.width = width;
    land.height = height;
  }
  followScroll();
  nudge();
}

const locate = (event) => {
  const box = land.getBoundingClientRect();
  return {
    x: ((event.clientX - box.left) / box.width) * land.width,
    y: ((event.clientY - box.top) / box.height) * land.height,
  };
};
function thing({ x, y }) {
  const now = performance.now();
  if (ufo && Math.abs(x - ufo.x - 5) < 11 && Math.abs(y - ufoY(now) - 2) < 9)
    return "ufo";
  const feet = near(Math.round(walker.x) + 6) - walker.lift;
  if (Math.abs(x - walker.x - 6) < 10 && y > feet - 15 && y < feet + 4)
    return "alien";
  if (y > far(Math.round(x))) return "ground";
  const sun = sunSpot(),
    moon = moonSpot();
  if (Math.hypot(x - sun.x, y - sun.y) < 21) return "sun";
  if (Math.hypot(x - moon.x, y - moon.y) < 16) return "moon";
  return "sky";
}
let drag = null,
  dragged = false;
land.addEventListener("pointerdown", (event) => {
  dragged = false;
  const what = thing(locate(event));
  if (what !== "sun" && what !== "moon") return;
  drag = { what, y: event.clientY, time };
  dragged = true;
  land.setPointerCapture(event.pointerId);
});
land.addEventListener("pointermove", (event) => {
  const spot = locate(event);
  if (drag) {
    const travel = (drag.y - event.clientY) / land.clientHeight;
    setTime(drag.time + (drag.what === "sun" ? travel : -travel / 2.6), true);
    return;
  }
  walker.goal = spot.x - 6;
  walker.wait = 5;
  const what = thing(spot);
  land.style.cursor =
    what === "sun" || what === "moon"
      ? "grab"
      : what === "sky"
        ? "crosshair"
        : "pointer";
});
const drop = () => (drag = null);
land.addEventListener("pointerup", drop);
land.addEventListener("pointercancel", drop);
// Let a finger drag the sun, while swipes anywhere else still scroll the page.
land.addEventListener(
  "touchstart",
  (event) => {
    const what = thing(locate(event.touches[0]));
    if (what === "sun" || what === "moon") event.preventDefault();
  },
  { passive: false },
);
land.addEventListener("click", (event) => {
  if (dragged) return;
  const spot = locate(event);
  const what = thing(spot);
  if (what === "alien") talk();
  else if (what === "ground") plant(spot.x);
  else if (what === "sky") launch(spot.x, spot.y);
  else if (what === "ufo") {
    flare(ufo.x + 5, ufo.y, 34, 44);
    ufo = null;
    ufoWait = 6;
    caught++;
    if (reached.has("ufo")) say(`★ UFOs caught: ${caught}`);
    blip(1047, 784, 523);
    achieve("ufo");
  }
});

timeSlider.oninput = () => setTime(timeSlider.value / 100, true);
world.querySelector("#seed").onclick = () => plant();
world.querySelector("#chat").onclick = talk;
const fire = world.querySelector("#fire");
fire.onclick = () => launch();
fire.hidden = calm.matches;
world.querySelector("#clear").onclick = () => {
  const old = garden;
  if (!old.length) return say("The garden is already empty");
  garden = [];
  saveGarden();
  nudge();
  say("Garden cleared");
};
commands.push({
  name: "Play in the garden",
  group: "Do",
  run: () => world.scrollIntoView({ block: "end" }),
});

// Postcard: writes an email in the visitor's own mail app.
const postcard = document.querySelector("#postcard");
const note = postcard.querySelector("textarea");
const openers = {
  "A role": "Hi Nitin,\n\nI'd like to talk to you about a role: ",
  "A project": "Hi Nitin,\n\nI have a project in mind: ",
  "Just saying hi": "Hi Nitin,\n\nI had fun on your site! ",
};
postcard.addEventListener("change", (event) => {
  if (event.target.name !== "topic") return;
  // Replace the text only if the visitor has not written their own.
  if (!note.value.trim() || Object.values(openers).includes(note.value))
    note.value = openers[event.target.value];
});
note.value = openers["A role"];
postcard.addEventListener("submit", (event) => {
  event.preventDefault();
  const topic = new FormData(postcard).get("topic");
  const address = `mailto:${email}?subject=${encodeURIComponent(`${topic} (from your portfolio)`)}&body=${encodeURIComponent(note.value)}`;
  const go = () => {
    say("Opening your email app…", 4000);
    location.href = address;
  };
  if (calm.matches) return go();
  const from = postcard.querySelector(".btn").getBoundingClientRect();
  const plane = make(
    "div",
    {
      className: "plane",
      innerHTML:
        '<svg viewBox="0 0 13 9"><path fill="#faf9ff" d="M13 0v1h-1v2h-1v2h-1v2H9v2H8V8H7V7H6V6H4V5H2V4H0V3h3V2h4V1h4V0z"/><path fill="#b69aff" d="M10 2h1v1h-1v1H9v1H8v1H7v1H6V6h1V5h1V4h1V3h1z"/></svg>',
    },
    document.body,
  );
  plane.style.left = `${from.left}px`;
  plane.style.top = `${from.top}px`;
  plane.onanimationend = () => plane.remove();
  blip(523, 659, 784, 988);
  setTimeout(go, 900);
});

showGoals();
new ResizeObserver(fit).observe(land);
new IntersectionObserver(([entry]) => {
  onScreen = entry.isIntersecting;
  nudge();
}).observe(land);
addEventListener("scroll", followScroll, { passive: true });
document.addEventListener("visibilitychange", nudge);
calm.addEventListener("change", () => {
  fire.hidden = calm.matches;
  nudge();
});
fit();
