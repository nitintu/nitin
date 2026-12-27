// Constellation, memory game, shooting stars and the explorer's log. Loaded last.

// Badges. earn() is also called from the other scripts.
const badges = {
  stars: ["Star hunter", "Find the three hidden stars"],
  garden: ["Gardener", "Finish every goal in the pixel garden"],
  bugs: ["Bug squasher", "Score 300 in Bug Invaders"],
  memory: ["Sharp memory", "Clear a round of Logo Match"],
  map: ["Stargazer", "Open a project from the constellation"],
  curious: ["Curious mind", "Look at five different projects"],
  owl: ["Night owl", "Click the sun and switch to moonlight"],
  music: ["Good ears", "Turn on the sound"],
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
const chartPen = chart.getContext("2d");
const caption = map.querySelector("output");
const hint = caption.textContent;
const hues = {
  Enterprise: "#b69aff",
  "AI & tools": "#64e4b0",
  Apps: "#ffbc86",
  Games: "#ff7a8a",
};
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
  // The project grid and menu cover keyboard access, so skip 34 extra tab stops.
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
  mapWidth = 0;
function layOut() {
  const width = chart.clientWidth,
    height = chart.clientHeight;
  if (!width || width === mapWidth) return;
  mapWidth = width;
  chart.width = Math.ceil(width / 3);
  chart.height = Math.ceil(height / 3);
  hubs.forEach((hub, i) => {
    const angle = (i / hubs.length) * Math.PI * 2 - Math.PI / 2;
    hub.x = width / 2 + Math.cos(angle) * (width / 2 - 62);
    hub.y = height / 2 + Math.sin(angle) * (height / 2 - 34);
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
      for (const b of [...nodes, ...hubs]) {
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
  for (const { button, x, y } of [...hubs, ...nodes]) {
    button.style.left = `${Math.round(x)}px`;
    button.style.top = `${Math.round(y)}px`;
  }
  drawMap();
}
function drawMap() {
  if (!chartPen) return;
  chartPen.clearRect(0, 0, chart.width, chart.height);
  for (const node of nodes)
    for (const hub of node.links) {
      const lit = focusOn === node || focusOn === hub;
      const x = node.x / 3,
        y = node.y / 3,
        dx = hub.x / 3 - x,
        dy = hub.y / 3 - y;
      const length = Math.max(Math.abs(dx), Math.abs(dy));
      chartPen.fillStyle = lit ? hues[node.project.category] : "#6d6690";
      chartPen.globalAlpha = lit ? 1 : focusOn ? 0.16 : 0.42;
      for (let i = 0; i < length * drawnIn; i += lit ? 1 : 2)
        chartPen.fillRect(
          Math.round(x + (dx * i) / length),
          Math.round(y + (dy * i) / length),
          1,
          1,
        );
    }
}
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
new ResizeObserver(layOut).observe(chart);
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
      make("img", { src: project.image, alt: "" }, tile);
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
          color: i % 5 ? "#faf9ff" : "#ffbc86",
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
