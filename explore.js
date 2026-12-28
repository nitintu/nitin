// Command menu, project search and links, and the arcade game. Loaded after motion.js.

// Remember small preferences. Storage can be blocked, so failure is harmless.
function remember(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch {}
  return null;
}

async function copy(text, message) {
  try {
    await navigator.clipboard.writeText(text);
    say(`★ ${message}`);
    blip(660, 880);
  } catch {
    say(`Couldn't copy. Here it is: ${text}`, 6000);
  }
}
const email = "nitintharayil2000@gmail.com";
document.querySelector("#copy").onclick = () => copy(email, "Email copied");

function showAll() {
  if (expand.getAttribute("aria-expanded") === "false") expand.click();
  document.querySelector("#work").scrollIntoView();
}

// Project details: step through the visible list, and keep a shareable link.
const slug = (project) =>
  project.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const pager = dialog.querySelector(".pager");
const [previous, following, share] = pager.querySelectorAll("button");
let opened;
function setAddress(hash) {
  try {
    history.replaceState(null, "", hash || location.pathname + location.search);
  } catch {}
}
dialog.addEventListener("project", ({ detail: project }) => {
  opened = project;
  const list = shown.includes(project) ? shown : projects;
  pager.querySelector("span").textContent =
    `${list.indexOf(project) + 1} / ${list.length}`;
  previous.disabled = following.disabled = list.length < 2;
  setAddress(`#project/${slug(project)}`);
  const stack = dialog.querySelector("strong");
  stack.replaceChildren(
    ...project.stack.split(" · ").map((tool) => {
      const chip = make("button", { textContent: tool });
      chip.setAttribute("aria-label", `Show projects using ${tool}`);
      chip.onclick = () => {
        dialog.close();
        showTool(tool);
      };
      return chip;
    }),
  );
});
function turn(step) {
  const list = shown.includes(opened) ? shown : projects;
  if (list.length < 2) return;
  showProject(list[(list.indexOf(opened) + step + list.length) % list.length]);
  blip(step > 0 ? 660 : 520);
}
previous.onclick = () => turn(-1);
following.onclick = () => turn(1);
share.onclick = async () => {
  await copy(location.href, "Project link copied");
  // The toast sits behind an open dialog, so confirm on the button too.
  share.textContent = "Done";
  setTimeout(() => (share.textContent = "Copy link"), 1600);
};
dialog.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") turn(-1);
  if (event.key === "ArrowRight") turn(1);
});
dialog.addEventListener("close", () =>
  setAddress(root.classList.contains("deep") ? "#3d" : ""),
);
function openLinked() {
  const project = projects.find((p) => location.hash === `#project/${slug(p)}`);
  if (project) showProject(project);
}
addEventListener("hashchange", openLinked);

// Command menu
const menu = document.querySelector("#menu");
const query = menu.querySelector("input");
const results = menu.querySelector("[role=listbox]");
const jump = (section) => () => section.scrollIntoView();
const commands = [
  ...sections.map((section, i) => ({
    name: stops[i].textContent,
    group: "Go to",
    run: jump(section),
  })),
  { name: "Play Bug Invaders", group: "Do", run: () => openGame() },
  {
    name: "Surprise me with a project",
    group: "Do",
    run: () =>
      showProject(projects[Math.floor(Math.random() * projects.length)]),
  },
  {
    name: "Switch sunset / moonlight",
    group: "Do",
    run: () => {
      const sun = document.querySelector("#sun");
      if (sun.hidden) return say("Moonlight needs WebGL in this browser");
      sun.click();
      say(
        sun.getAttribute("aria-pressed") === "true"
          ? "☾ Moonlight on"
          : "☀ Sunset restored",
      );
    },
  },
  { name: "Turn sound on / off", group: "Do", run: () => sound.click() },
  {
    name: "Copy email address",
    group: "Do",
    run: () => copy(email, "Email copied"),
  },
  {
    name: "Download resume",
    group: "Do",
    run: () => document.querySelector("#resume").click(),
  },
  {
    name: "Browse all projects",
    group: "Do",
    run: showAll,
  },
  ...projects.map((project) => ({
    name: project.name,
    group: "Project",
    words: `${project.summary} ${project.stack} ${project.category}`,
    project,
    run: () => showProject(project),
  })),
];
let options = [],
  active = 0;
function highlight(index) {
  active = (index + options.length) % options.length || 0;
  [...results.children].forEach((row, i) =>
    row.setAttribute("aria-selected", String(i === active)),
  );
  const row = results.children[active];
  if (options.length) {
    query.setAttribute("aria-activedescendant", row.id);
    row.scrollIntoView({ block: "nearest", behavior: "instant" });
  } else query.removeAttribute("aria-activedescendant");
}
function choose(index) {
  const command = options[index];
  if (!command) return;
  menu.close();
  command.run();
  blip(523, 784);
}
function search() {
  const words = query.value.toLowerCase().split(/\s+/).filter(Boolean);
  const score = ({ name, words: extra = "", group }) => {
    // Works in English and in the language on screen.
    const title = `${t(name)} ${name}`.toLowerCase();
    const all = `${title} ${extra} ${group}`.toLowerCase();
    if (!words.every((word) => all.includes(word))) return 0;
    return words.length && title.startsWith(words[0])
      ? 3
      : words.every((word) => title.includes(word))
        ? 2
        : 1;
  };
  options = commands
    .filter(score)
    .sort((a, b) => (words.length ? score(b) - score(a) : 0));
  results.replaceChildren(
    ...options.map((command, i) => {
      const row = make("div", { id: `option-${i}` });
      row.setAttribute("role", "option");
      if (command.project)
        make(
          "img",
          { src: artFor(command.project), alt: "", loading: "lazy" },
          row,
        );
      else make("i", {}, row);
      make("span", { textContent: command.name }, row);
      make("em", { textContent: command.group }, row);
      row.onclick = () => choose(i);
      row.onpointermove = () => active !== i && highlight(i);
      return row;
    }),
  );
  menu.querySelector(".none").hidden = options.length > 0;
  highlight(0);
}
function openMenu() {
  if (document.querySelector("dialog[open]")) return;
  query.value = "";
  menu.showModal();
  search();
  blip(440);
}
query.oninput = search;
query.onkeydown = (event) => {
  if (event.key === "ArrowDown") highlight(active + 1);
  else if (event.key === "ArrowUp") highlight(active - 1);
  else if (event.key === "Enter") choose(active);
  else return;
  event.preventDefault();
};
document.querySelector("#open-menu").onclick = openMenu;
document.addEventListener("keydown", (event) => {
  const typing = event.target.closest?.("input, textarea");
  const slash = event.key === "/" && !typing;
  const k = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k";
  if (!slash && !k) return;
  event.preventDefault();
  if (menu.open) menu.close();
  else openMenu();
});

// Bug Invaders: the alien fires by itself, the player only has to move.
const game = document.querySelector("#game");
const screen2d = game.querySelector("canvas");
const pen = screen2d.getContext("2d", SMALL);
const start = game.querySelector(".start");
const banner = game.querySelector(".banner");
const [scoreText, bestText, livesText] = game.querySelectorAll("output");
const W = 160,
  H = 180;
const alienArt = [
  "..#.......#..",
  "...#.....#...",
  "....#####....",
  "..#########..",
  ".###########.",
  "###..###..###",
  "###..###..###",
  "##.#######.##",
  "##.#######.##",
  "..#.......#..",
  "..###...###..",
];
const bugArt = [
  "..#...#..",
  "...#.#...",
  "..#####..",
  "#.#.#.#.#",
  ".#######.",
  "#.#####.#",
  "..#...#..",
];
const bugColors = ["#ff7a8a", "#ffbc86", "#64e4b0", "#8ecbff", "#f4a6ff"];
let play = null,
  best = Number(remember("best")) || 0,
  gameFrame = 0,
  gameLast = 0;
const held = new Set();

function sprite(art, x, y, color) {
  pen.fillStyle = color;
  art.forEach((row, dy) => {
    for (let dx = 0; dx < row.length; dx++)
      if (row[dx] === "#")
        pen.fillRect(Math.round(x) + dx, Math.round(y) + dy, 1, 1);
  });
}
function newWave(wave) {
  const rows = Math.min(5, 2 + wave);
  return Array.from({ length: rows * 7 }, (_, i) => ({
    x: 14 + (i % 7) * 16,
    y: 12 + Math.floor(i / 7) * 11,
    color: bugColors[Math.floor(i / 7)],
  }));
}
function startGame() {
  play = {
    x: W / 2 - 6,
    aim: null,
    bugs: newWave(1),
    shots: [],
    drops: [],
    bits: [],
    wave: 1,
    lives: 3,
    score: 0,
    way: 1,
    reload: 0,
    safe: 0,
  };
  start.hidden = true;
  banner.textContent = "";
  screen2d.focus();
  blip(330, 440, 660);
  gameLast = performance.now();
  cancelAnimationFrame(gameFrame);
  gameFrame = requestAnimationFrame(gameTick);
}
function endGame() {
  const record = play.score > best;
  if (play.score >= 300) earn("bugs");
  if (record) remember("best", (best = play.score));
  banner.textContent = record
    ? `New best: ${play.score}`
    : `Game over. Score ${play.score}`;
  play = null;
  held.clear();
  start.textContent = "Play again";
  start.hidden = false;
  start.focus();
  blip(330, 247, 165);
}
function pop(x, y, color) {
  for (let i = 0; i < 9; i++)
    play.bits.push({
      x,
      y,
      dx: (Math.random() - 0.5) * 90,
      dy: (Math.random() - 0.5) * 90,
      life: 0.4,
      color,
    });
}
function advance(dt) {
  const g = play;
  const steer = held.has("right") - held.has("left");
  if (steer) {
    g.aim = null;
    g.x += steer * 105 * dt;
  } else if (g.aim !== null) {
    const gap = g.aim - 6 - g.x;
    g.x += Math.sign(gap) * Math.min(Math.abs(gap), 190 * dt);
  }
  g.x = Math.max(2, Math.min(W - 15, g.x));
  g.safe = Math.max(0, g.safe - dt);
  g.reload -= dt;
  if (g.reload <= 0) {
    g.reload = 0.34;
    g.shots.push({ x: g.x + 6, y: H - 17 });
  }

  const pace = 9 + g.wave * 4 + 26 / Math.sqrt(g.bugs.length);
  for (const bug of g.bugs) bug.x += g.way * pace * dt;
  const left = Math.min(...g.bugs.map((bug) => bug.x));
  const right = Math.max(...g.bugs.map((bug) => bug.x)) + 9;
  if ((g.way > 0 && right > W - 3) || (g.way < 0 && left < 3)) {
    g.way *= -1;
    for (const bug of g.bugs) bug.y += 5;
  }
  if (Math.random() < dt * (0.45 + g.wave * 0.2)) {
    const bug = g.bugs[Math.floor(Math.random() * g.bugs.length)];
    g.drops.push({ x: bug.x + 4, y: bug.y + 8 });
  }
  for (const shot of g.shots) {
    shot.y -= 130 * dt;
    const hit = g.bugs.findIndex(
      (bug) =>
        shot.x >= bug.x - 1 &&
        shot.x <= bug.x + 9 &&
        shot.y >= bug.y - 1 &&
        shot.y <= bug.y + 7,
    );
    if (hit < 0) continue;
    const [bug] = g.bugs.splice(hit, 1);
    shot.y = -99;
    g.score += 10 * g.wave;
    pop(bug.x + 4, bug.y + 3, bug.color);
    blip(880);
  }
  g.shots = g.shots.filter((shot) => shot.y > -4);
  for (const drop of g.drops) {
    drop.y += (48 + g.wave * 5) * dt;
    if (
      !g.safe &&
      drop.x >= g.x &&
      drop.x <= g.x + 13 &&
      drop.y >= H - 14 &&
      drop.y <= H - 3
    ) {
      drop.y = H + 9;
      g.lives--;
      g.safe = 1.5;
      pop(g.x + 6, H - 9, "#b69aff");
      blip(196);
    }
  }
  g.drops = g.drops.filter((drop) => drop.y < H);
  for (const bit of g.bits) {
    bit.x += bit.dx * dt;
    bit.y += bit.dy * dt;
    bit.life -= dt;
  }
  g.bits = g.bits.filter((bit) => bit.life > 0);
  if (!g.bugs.length) {
    g.wave++;
    g.bugs = newWave(g.wave);
    g.drops = [];
    g.way = 1;
    blip(523, 659, 784);
  }
  return g.lives > 0 && !g.bugs.some((bug) => bug.y > H - 24);
}
function drawGame() {
  if (!pen) return;
  ["#090a16", "#120f28", "#1f1642", "#3b2159", "#6b3570"].forEach(
    (color, i) => {
      pen.fillStyle = color;
      pen.fillRect(0, [0, 60, 105, 135, 155][i], W, H);
    },
  );
  for (let i = 0; i < 40; i++) {
    pen.fillStyle = i % 3 ? "#54497d" : "#b9a9e8";
    pen.fillRect((i * 67) % W, (i * 41) % 130, 1, 1);
  }
  pen.fillStyle = "#0e0d1e";
  for (let x = 0; x < W; x++) {
    const height = 10 + Math.round(ridge(x * 2, 3, 0.6) * 5);
    pen.fillRect(x, H - height, 1, height);
  }
  const bugs = play ? play.bugs : newWave(2);
  for (const bug of bugs) sprite(bugArt, bug.x, bug.y, bug.color);
  const blink = play && play.safe && Math.floor(play.safe * 10) % 2;
  if (!blink) sprite(alienArt, play ? play.x : W / 2 - 6, H - 14, "#b69aff");
  if (play) {
    pen.fillStyle = "#faf9ff";
    for (const { x, y } of play.shots)
      pen.fillRect(Math.round(x), Math.round(y), 1, 4);
    pen.fillStyle = "#ff7a8a";
    for (const { x, y } of play.drops)
      pen.fillRect(Math.round(x), Math.round(y), 2, 4);
    for (const { x, y, color } of play.bits) {
      pen.fillStyle = color;
      pen.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
  }
  scoreText.textContent = play ? play.score : 0;
  bestText.textContent = best;
  livesText.textContent = play ? "♥".repeat(Math.max(0, play.lives)) : "♥♥♥";
}
function gameTick(now) {
  if (!play || !game.open) return;
  const dt = Math.min(0.04, (now - gameLast) / 1000);
  gameLast = now;
  const alive = advance(dt);
  drawGame();
  if (alive) gameFrame = requestAnimationFrame(gameTick);
  else endGame();
}
function openGame() {
  play = null;
  banner.textContent = "Clear the bugs";
  start.textContent = "Start";
  start.hidden = false;
  game.showModal();
  start.focus();
  drawGame();
}
start.onclick = startGame;
const keys = { ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right" };
game.addEventListener("keydown", (event) => {
  if (!keys[event.key]) return;
  held.add(keys[event.key]);
  event.preventDefault();
});
game.addEventListener("keyup", (event) => held.delete(keys[event.key]));
addEventListener("blur", () => held.clear());
screen2d.addEventListener("pointermove", (event) => {
  if (!play) return;
  const box = screen2d.getBoundingClientRect();
  play.aim = ((event.clientX - box.left) / box.width) * W;
});
game.addEventListener("close", () => {
  play = null;
  held.clear();
  cancelAnimationFrame(gameFrame);
});
document.querySelector("#play").onclick = openGame;

function closable(panel) {
  panel.querySelector(".close").onclick = () => panel.close();
  // A press on the backdrop targets the dialog itself, outside its box.
  panel.addEventListener("pointerdown", (event) => {
    const box = panel.getBoundingClientRect();
    const inside =
      event.clientX >= box.left &&
      event.clientX <= box.right &&
      event.clientY >= box.top &&
      event.clientY <= box.bottom;
    if (event.target === panel && !inside) panel.close();
  });
}
closable(menu);
closable(game);
openLinked();
