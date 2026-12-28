// Constellation, memory game, shooting stars and the explorer's log. Loaded last.

// Badges. earn() is also called from the other scripts.
const badges = {
  stars: ["Star hunter", "Find the three hidden stars"],
  garden: ["Gardener", "Finish every goal in the pixel garden"],
  defender: ["Defender", "Beat a boss in the garden"],
  bugs: ["Bug squasher", "Score 300 in Bug Invaders"],
  memory: ["Sharp memory", "Clear a round of Logo Match"],
  map: ["Stargazer", "Open a project from the constellation"],
  curious: ["Curious mind", "Look at five different projects"],
  owl: ["Night owl", "Click the sun and switch to moonlight"],
  music: ["Good ears", "Turn on the sound"],
  shifter: ["Shape shifter", "Try ten different page styles"],
  gems: ["Gem hunter", "Collect every gem in the 3D world"],
  deep: ["Space traveller", "Fly to the end of the 3D world"],
  ...(calm.matches ? {} : { wish: ["Wish maker", "Click the sky at the top"] }),
};
const earned = new Set((remember("badges") || "").split(" ").filter(Boolean));
const logbook = document.querySelector("#log");
function showBadges() {
  const ids = Object.keys(badges);
  const total = ids.filter((id) => earned.has(id)).length;
  document.querySelector("#badge-count").textContent =
    `${total} of ${ids.length} badges earned.`;
  logbook.querySelector(".fill").style.width = `${(total / ids.length) * 100}%`;
  logbook.querySelector("ul").replaceChildren(
    ...ids.map((id) => {
      const item = make("li", { className: earned.has(id) ? "won" : "" });
      make("img", { src: "alien.svg", alt: "", width: 39, height: 33 }, item);
      const text = make("div", {}, item);
      make("b", { textContent: badges[id][0] }, text);
      make("span", { textContent: badges[id][1] }, text);
      if (earned.has(id))
        make("span", { className: "quiet", textContent: "Earned" }, text);
      return item;
    }),
  );
}
function earn(id) {
  if (earned.has(id) || !badges[id]) return;
  earned.add(id);
  remember("badges", [...earned].join(" "));
  showBadges();
  // Let any message about the action itself show first.
  setTimeout(() => {
    say(`★ Badge earned: ${badges[id][0]}`, 3600);
    blip(659, 784, 1047);
  }, 1500);
}
function openLog() {
  showBadges();
  logbook.showModal();
}
document.querySelector("#open-log").onclick = openLog;
closable(logbook);

const visited = new Set();
dialog.addEventListener("project", ({ detail }) => {
  visited.add(detail.name);
  if (visited.size >= 5) earn("curious");
});
document.querySelector("#sun").addEventListener("click", ({ isTrusted }) => {
  const on =
    document.querySelector("#sun").getAttribute("aria-pressed") === "true";
  if (isTrusted && on) earn("owl");
});
sound.addEventListener("click", () => context && earn("music"));
if (finished()) earn("garden");

// Constellation: tools sit around the edge, and each project hangs between its tools.
const map = document.querySelector("#starmap");
const area = map.querySelector(".map-area");
const chart = area.querySelector("canvas");
const chartPen = chart.getContext("2d", SMALL);
const caption = map.querySelector("output");
const hint = caption.textContent;
const hues = {
  Enterprise: "#b69aff",
  "AI & tools": "#64e4b0",
  Apps: "#ffbc86",
  Games: "#ff7a8a",
};
const firstHues = { ...hues };
const uses = {};
for (const project of projects)
  for (const tool of project.stack.split(" · "))
    (uses[tool] ??= []).push(project);
const hubs = Object.keys(uses)
  .filter((tool) => uses[tool].length > 2)
  .map((tool) => {
    const button = make(
      "button",
      { className: "hub", textContent: tool },
      area,
    );
    button.setAttribute(
      "aria-label",
      `${tool}, show ${uses[tool].length} projects`,
    );
    button.onclick = () => showTool(tool);
    return { tool, button, x: 0, y: 0 };
  });
const nodes = projects.map((project) => {
  // The project grid and menu cover keyboard access, so skip the extra tab stops.
  const button = make("button", { className: "node", tabIndex: -1 }, area);
  button.setAttribute("aria-label", project.name);
  button.style.setProperty("--hue", hues[project.category]);
  button.onclick = () => {
    earn("map");
    showProject(project);
  };
  const links = hubs.filter(({ tool }) => uses[tool].includes(project));
  return { project, button, links, x: 0, y: 0 };
});
const legend = map.querySelector(".legend");
for (const [name, color] of Object.entries(hues)) {
  const item = make("span", { textContent: name }, legend);
  item.style.setProperty("--hue", color);
}

let focusOn = null,
  drawnIn = 0,
  mapWidth = 0,
  sketch = recipeOf(),
  threadInk = "#6d6690";
// Where the tools sit, as fractions of the map from -1 to 1. Each style has its own plan.
const plans = {
  ring: (t) => [Math.sin(t * 6.283), -Math.cos(t * 6.283)],
  orbit: (t, i) => {
    const reach = i % 2 ? 1 : 0.55;
    return [Math.sin(t * 6.283) * reach, -Math.cos(t * 6.283) * reach];
  },
  grid: (t, i, n) => {
    const across = Math.ceil(Math.sqrt(n));
    return [
      ((i % across) / (across - 1)) * 2 - 1,
      (Math.floor(i / across) / Math.max(1, Math.ceil(n / across) - 1)) * 2 - 1,
    ];
  },
  spiral: (t) => [
    Math.sin(t * 11) * (0.25 + t * 0.75),
    Math.cos(t * 11) * (0.25 + t * 0.75),
  ],
  wave: (t) => [t * 2.15 - 1, Math.sin(t * 9) * 0.85],
  arc: (t, i, n) => {
    const at = (i / (n - 1)) * Math.PI;
    return [-Math.cos(at), 0.9 - Math.sin(at) * 1.8];
  },
  columns: (t, i, n) => [i % 2 ? 0.85 : -0.85, (i / (n - 1)) * 2 - 1],
  rays: (t, i) => {
    const reach = [1, 0.62, 0.82][i % 3];
    return [Math.cos(t * 6.283) * reach, Math.sin(t * 6.283) * reach];
  },
  diagonal: (t, i, n) => {
    const at = (i / (n - 1)) * 2 - 1;
    return [at, clampPlan(at * 0.6 + (i % 2 ? 0.4 : -0.4))];
  },
};
const clampPlan = (value) => Math.max(-1, Math.min(1, value));
// Offsets from the pointer, the scroll position and any star being dragged.
const lean = { x: 0, y: 0, goalX: 0, goalY: 0 };
let grabbed = null,
  drifting = 0;
const items = [...hubs, ...nodes];
items.forEach((item, i) =>
  Object.assign(item, { ox: 0, oy: 0, depth: item.tool ? 0.5 : 1 + (i % 3) }),
);
const spotX = (item) => item.x + item.ox + lean.x * item.depth;
const spotY = (item) => item.y + item.oy + lean.y * item.depth;

function layOut(force) {
  const width = chart.clientWidth,
    height = chart.clientHeight;
  if (!width || (force !== true && width === mapWidth)) return;
  mapWidth = width;
  const fine = sketch.link === "dots" ? 1 / 3 : 1;
  chart.width = Math.ceil(width * fine);
  chart.height = Math.ceil(height * fine);
  hubs.forEach((hub, i) => {
    const plan = width < 600 ? "columns" : sketch.net;
    const [across, down] = plans[plan](i / hubs.length, i, hubs.length);
    hub.x = width / 2 + across * (width / 2 - 70);
    hub.y = height / 2 + down * (height / 2 - 40);
  });
  nodes.forEach((node, i) => {
    const spin = i * 2.4;
    const reach = 20 + (i % 7) * 9;
    const middle = (axis, size) =>
      node.links.length
        ? node.links.reduce((sum, hub) => sum + hub[axis], 0) /
          node.links.length
        : size / 2;
    // Pull towards the centre so single-tool projects don't sit on their label.
    node.x =
      width / 2 +
      (middle("x", width) - width / 2) * 0.68 +
      Math.cos(spin) * reach;
    node.y =
      height / 2 +
      (middle("y", height) - height / 2) * 0.68 +
      Math.sin(spin) * reach;
  });
  const room = width < 600 ? 36 : 46;
  for (let pass = 0; pass < 160; pass++)
    for (const a of nodes) {
      for (const b of items) {
        if (a === b) continue;
        const wide = b.tool ? 1.7 : 1;
        const dx = (a.x - b.x) / wide || 0.1,
          dy = a.y - b.y || 0.1;
        const gap = Math.hypot(dx, dy);
        if (gap >= room) continue;
        a.x += (dx / gap) * (room - gap) * 0.4;
        a.y += (dy / gap) * (room - gap) * 0.4;
      }
      a.x = Math.max(16, Math.min(width - 16, a.x));
      a.y = Math.max(16, Math.min(height - 16, a.y));
    }
  placeMap();
}
function placeMap() {
  for (const item of items) {
    item.button.style.left = `${spotX(item).toFixed(1)}px`;
    item.button.style.top = `${spotY(item).toFixed(1)}px`;
  }
  drawMap();
}
// One thread, drawn the way the style draws lines.
function thread(pen, x, y, dx, dy, lit) {
  const { link } = sketch;
  if (link === "dots") {
    const length = Math.max(Math.abs(dx), Math.abs(dy)) / 3;
    for (let i = 0; i < length; i += lit ? 1 : 2)
      pen.fillRect(
        Math.round((x + (dx * i) / length) / 3),
        Math.round((y + (dy * i) / length) / 3),
        1,
        1,
      );
    return;
  }
  pen.setLineDash(link === "dash" ? [7, 6] : []);
  pen.lineWidth = (lit ? 2.5 : 1.2) * (link === "double" ? 0.7 : 1);
  pen.beginPath();
  if (link === "curve") {
    pen.moveTo(x, y);
    pen.quadraticCurveTo(
      x + dx * 0.5 - dy * 0.22,
      y + dy * 0.5 + dx * 0.22,
      x + dx,
      y + dy,
    );
  } else if (link === "elbow") {
    pen.moveTo(x, y);
    pen.lineTo(x + dx, y);
    pen.lineTo(x + dx, y + dy);
  } else if (link === "double" || link === "sketch") {
    const length = Math.hypot(dx, dy) || 1;
    const [px, py] = [(-dy / length) * 2.5, (dx / length) * 2.5];
    for (const side of [-1, 1]) {
      const bend = link === "sketch" ? side * 2.6 : side;
      pen.moveTo(x + px * side, y + py * side);
      pen.quadraticCurveTo(
        x + dx / 2 + px * bend,
        y + dy / 2 + py * bend,
        x + dx + px * (link === "sketch" ? -side : side),
        y + dy + py * (link === "sketch" ? -side : side),
      );
    }
  } else {
    pen.moveTo(x, y);
    pen.lineTo(x + dx, y + dy);
  }
  pen.stroke();
}
function drawMap() {
  if (!chartPen) return;
  chartPen.clearRect(0, 0, chart.width, chart.height);
  for (const node of nodes)
    for (const hub of node.links) {
      const lit =
        focusOn === node ||
        focusOn === hub ||
        grabbed?.item === node ||
        grabbed?.item === hub;
      const x = spotX(node),
        y = spotY(node);
      chartPen.fillStyle = chartPen.strokeStyle = lit
        ? hues[node.project.category]
        : threadInk;
      chartPen.globalAlpha = lit ? 1 : focusOn ? 0.16 : 0.42;
      thread(
        chartPen,
        x,
        y,
        (spotX(hub) - x) * drawnIn,
        (spotY(hub) - y) * drawnIn,
        lit,
      );
    }
}
// Follow the pointer and the scroll, and spring dragged stars back home.
function drift() {
  drifting = 0;
  lean.x += (lean.goalX - lean.x) * 0.14;
  lean.y += (lean.goalY - lean.y) * 0.14;
  let busy =
    Math.abs(lean.goalX - lean.x) + Math.abs(lean.goalY - lean.y) > 0.05;
  for (const item of items) {
    if (item === grabbed?.item || (!item.ox && !item.oy)) continue;
    item.vx = ((item.vx ?? 0) - item.ox * 0.09) * 0.84;
    item.vy = ((item.vy ?? 0) - item.oy * 0.09) * 0.84;
    item.ox += item.vx;
    item.oy += item.vy;
    if (Math.abs(item.ox) + Math.abs(item.oy) + Math.abs(item.vx) < 0.3)
      item.ox = item.oy = item.vx = item.vy = 0;
    busy = true;
  }
  placeMap();
  if (busy) stir();
}
function stir() {
  if (!drifting) drifting = requestAnimationFrame(drift);
}
area.addEventListener("pointermove", (event) => {
  if (grabbed) {
    const dx = event.clientX - grabbed.x,
      dy = event.clientY - grabbed.y;
    if (!grabbed.moved && Math.hypot(dx, dy) < 6) return;
    if (!grabbed.moved) grabbed.item.button.setPointerCapture(event.pointerId);
    grabbed.moved = true;
    grabbed.item.ox = grabbed.fromX + dx;
    grabbed.item.oy = grabbed.fromY + dy;
    // Neighbours are tugged along a little.
    for (const other of grabbed.item.links ?? nodes)
      if (grabbed.item.links || other.links.includes(grabbed.item)) {
        other.ox += (dx * 0.25 - other.ox) * 0.2;
        other.oy += (dy * 0.25 - other.oy) * 0.2;
      }
    return stir();
  }
  if (calm.matches || event.pointerType === "touch") return;
  const box = area.getBoundingClientRect();
  lean.goalX = ((event.clientX - box.left) / box.width - 0.5) * -14;
  stir();
});
area.addEventListener("pointerleave", () => {
  lean.goalX = 0;
  stir();
});
for (const item of items) {
  item.button.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch" || event.button) return;
    grabbed = {
      item,
      x: event.clientX,
      y: event.clientY,
      fromX: item.ox,
      fromY: item.oy,
      moved: false,
    };
  });
  // A drag shouldn't also open the project.
  item.button.addEventListener(
    "click",
    (event) => {
      if (!item.dragged) return;
      item.dragged = false;
      event.stopImmediatePropagation();
      event.preventDefault();
    },
    true,
  );
}
for (const ending of ["pointerup", "pointercancel"])
  addEventListener(ending, () => {
    if (!grabbed) return;
    const { item, moved } = grabbed;
    grabbed = null;
    item.dragged = moved;
    setTimeout(() => (item.dragged = false));
    if (calm.matches) for (const each of items) each.ox = each.oy = 0;
    if (moved) blip(494, 659);
    stir();
  });
addEventListener(
  "scroll",
  () => {
    if (calm.matches) return;
    const box = area.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) return;
    lean.goalY = ((box.top + box.height / 2) / innerHeight - 0.5) * 22;
    stir();
  },
  { passive: true },
);
// Colours, plan and line style follow the page style.
function restyleMap() {
  const skin = skinNow();
  sketch = skin.recipe;
  const own = categoryHues(skin);
  Object.entries(firstHues).forEach(([name, first], i) => {
    hues[name] = skin.original ? first : own[i % own.length];
    legend.children[i].style.setProperty("--hue", hues[name]);
  });
  for (const { button, project } of nodes)
    button.style.setProperty("--hue", hues[project.category]);
  threadInk = skin.original
    ? "#6d6690"
    : toHex(mixColors(skin.text, skin.bg, 0.35));
  chart.style.imageRendering = sketch.link === "dots" ? "" : "auto";
  root.dataset.node = sketch.node;
  layOut(true);
}
document.addEventListener("restyle", restyleMap);
function light(target) {
  focusOn = target;
  const near = (item) =>
    !target ||
    item === target ||
    item.links?.includes(target) ||
    target.links?.includes(item);
  for (const item of [...hubs, ...nodes])
    item.button.classList.toggle("dim", !near(item));
  caption.textContent = !target
    ? hint
    : target.project
      ? `${target.project.name}: ${target.project.summary}`
      : `${target.tool}: ${uses[target.tool].length} projects`;
  drawMap();
}
for (const item of [...hubs, ...nodes]) {
  item.button.onpointerenter = item.button.onfocus = () => light(item);
  item.button.onpointerleave = item.button.onblur = () => light(null);
}
function growLines() {
  drawnIn = calm.matches ? 1 : Math.min(1, drawnIn + 0.04);
  drawMap();
  if (drawnIn < 1) requestAnimationFrame(growLines);
}
new ResizeObserver(() => layOut()).observe(chart);
const arrival = new IntersectionObserver(
  ([entry]) => {
    if (!entry.isIntersecting) return;
    arrival.disconnect();
    growLines();
  },
  { threshold: 0.3 },
);
arrival.observe(chart);

// Logo Match: find the pairs of project logos.
const match = document.querySelector("#match");
const board = match.querySelector(".board");
const news = match.querySelector(".news");
const [movesText, fewestText] = match.querySelectorAll("output");
let up = [],
  moves = 0,
  pairs = 0,
  dealt = 0,
  fewest = Number(remember("fewest")) || 0;
const shuffle = (list) => {
  const deck = [...list];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
};
function turnCard(tile, open) {
  tile.classList.toggle("open", open);
  tile.setAttribute(
    "aria-label",
    open ? tile.project.name : `Card ${tile.number}, face down`,
  );
}
function deal() {
  const round = ++dealt;
  const picks = shuffle(projects).slice(0, 6);
  up = [];
  moves = pairs = 0;
  movesText.textContent = 0;
  fewestText.textContent = fewest || "–";
  news.textContent = "Find the six pairs.";
  board.replaceChildren(
    ...shuffle([...picks, ...picks]).map((project, i) => {
      const tile = make("button", { className: "tile" });
      tile.project = project;
      tile.number = i + 1;
      make("img", { src: artFor(project), alt: "" }, tile);
      turnCard(tile, false);
      tile.onclick = () => {
        if (tile.classList.contains("open") || up.length > 1) return;
        turnCard(tile, true);
        up.push(tile);
        blip(440 + i * 20);
        if (up.length < 2) return;
        movesText.textContent = ++moves;
        const [a, b] = up;
        if (a.project !== b.project) {
          setTimeout(() => {
            if (round !== dealt) return;
            turnCard(a, false);
            turnCard(b, false);
            up = [];
          }, 850);
          return;
        }
        up = [];
        a.classList.add("paired");
        b.classList.add("paired");
        news.textContent = `${project.name}: ${project.summary}`;
        blip(659, 880);
        if (++pairs === 6) win();
      };
      return tile;
    }),
  );
}
function win() {
  const record = !fewest || moves < fewest;
  if (record) remember("fewest", (fewest = moves));
  fewestText.textContent = fewest;
  news.textContent = `Cleared in ${moves} moves${record ? ", a new best" : ""}! Pick a logo to see the project.`;
  blip(523, 659, 784, 1047);
  earn("memory");
  for (const tile of board.children)
    tile.onclick = () => {
      match.close();
      showProject(tile.project);
    };
}
function openMatch() {
  deal();
  match.showModal();
}
document.querySelector("#open-match").onclick = openMatch;
match.querySelector(".deal").onclick = deal;
closable(match);

// Click the hero sky to send a shooting star across it.
document.querySelector(".scene").addEventListener("click", (event) => {
  if (event.target.closest("button") || calm.matches) return;
  const slope = 0.35 + Math.random() * 0.25;
  for (let i = 0; i < 26; i++)
    setTimeout(() => {
      for (let j = 0; j < 2; j++)
        particles.push({
          x: event.clientX / PIXEL - i * 3 - j * 1.5,
          y: event.clientY / PIXEL + (i * 3 + j * 1.5) * slope,
          dx: 0,
          dy: -0.02,
          life: 0.45,
          turn: i,
          kind: { size: 1.1 - i * 0.02, drag: 1, spin: 6 },
          color: spark.colors.at(i % 5 ? -1 : 1),
        });
      sparks.hidden = false;
      wake();
    }, i * 16);
  blip(1319, 1047, 784);
  earn("wish");
});

commands.push(
  { name: "Play Logo Match", group: "Do", run: openMatch },
  { name: "Explorer's log and badges", group: "Do", run: openLog },
  {
    name: "Project constellation",
    group: "Go to",
    run: () => map.scrollIntoView(),
  },
);
showBadges();

// 3D world: Three.js downloads only when someone turns this on.
const deep = document.querySelector("#deep");
const deepSwitch = document.querySelector("#to-3d");
let deepScript;
function loadDeep() {
  deepScript ??= new Promise((resolve, reject) => {
    const script = make("script", { src: "world.min.js" });
    script.onload = resolve;
    script.onerror = () => {
      deepScript = null;
      script.remove();
      reject(new Error("The 3D world could not be downloaded"));
    };
    document.body.append(script);
  });
  return deepScript;
}
const setDeep = (on) => {
  root.classList.toggle("deep", on);
  deepSwitch.setAttribute("aria-checked", String(on));
  document.dispatchEvent(new Event("deep"));
};
async function enterDeep() {
  if (deep.open || deepSwitch.classList.contains("loading")) return;
  deepSwitch.classList.add("loading");
  say("Loading the 3D world…", 8000);
  try {
    await loadDeep();
    await deepWorld.enter();
    setDeep(true);
    setAddress("#3d");
    say(calm.matches ? "Scroll to travel" : "Scroll to fly. Click everything.");
    blip(262, 392, 523, 784);
  } catch (error) {
    console.warn(error);
    say("The 3D world can't run in this browser", 4000);
  }
  deepSwitch.classList.remove("loading");
}
deepSwitch.onclick = enterDeep;
deep.querySelector("#to-2d").onclick = () => deep.close();
deep.addEventListener("close", () => {
  setDeep(false);
  setAddress("");
});
// Start the download early once someone shows interest.
deepSwitch.addEventListener("pointerenter", () => loadDeep().catch(() => {}), {
  once: true,
});
commands.push({ name: "Enter the 3D world", group: "Do", run: enterDeep });
if (location.hash === "#3d") enterDeep();
