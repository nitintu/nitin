// Scroll effects and small interactions. Loaded after app.js and shares its globals.
const root = document.documentElement;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const setMotion = () => root.classList.toggle("fx", !calm.matches);
setMotion();
calm.addEventListener("change", setMotion);

const clamp = (value) => Math.min(1, Math.max(0, value));
const PIXEL = 4;

function make(tag, props, parent) {
  const element = Object.assign(document.createElement(tag), props);
  parent?.append(element);
  return element;
}

function blip(...notes) {
  if (!context) return;
  notes.forEach((frequency, i) => {
    const wave = context.createOscillator();
    const volume = context.createGain();
    const start = context.currentTime + i * 0.08;
    wave.type = "square";
    wave.frequency.value = frequency;
    volume.gain.setValueAtTime(0.03, start);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.12);
    wave.connect(volume).connect(context.destination);
    wave.start(start);
    wave.stop(start + 0.13);
  });
}

// Reveal content once as it enters.
const entrances = new IntersectionObserver(
  (entries) => {
    entries
      .filter((entry) => entry.isIntersecting)
      .forEach(({ target }, i) => {
        entrances.unobserve(target);
        target.style.setProperty("--delay", `${i * 90}ms`);
        target.classList.add("in");
      });
  },
  { rootMargin: "0px 0px -8%" },
);
function reveal(elements) {
  for (const element of elements) {
    element.classList.add("reveal");
    entrances.observe(element);
  }
}
reveal(document.querySelectorAll("h2, article, .bio > div, footer > a"));
reveal(grid.children);
new MutationObserver(() => reveal(grid.children)).observe(grid, {
  childList: true,
});

function showTool(tool) {
  const matches = projects.filter((p) => p.stack.split(" · ").includes(tool));
  if (expand.getAttribute("aria-expanded") === "false") expand.click();
  filterProjects("All");
  filters.children[0].setAttribute("aria-pressed", "false");
  const tag = make("button", { textContent: `${tool} ×`, id: "tool" });
  tag.setAttribute("aria-pressed", "true");
  tag.setAttribute("aria-label", `Clear ${tool} filter`);
  tag.onclick = () => {
    filterProjects("All");
    filters.children[0].focus();
  };
  filters.append(tag);
  browse(matches);
  document.querySelector("#work").scrollIntoView();
  tag.focus({ preventScroll: true });
  blip(440, 660);
}

// Turn the toolkit into chips. A chip shows the projects built with that tool.
const toolkit = document.querySelector("#toolkit");
const chips = toolkit.textContent.split("·").map((text) => {
  const tool = text.trim();
  const matches = projects.filter((p) => p.stack.split(" · ").includes(tool));
  if (!matches.length) return make("span", { textContent: tool });
  const chip = make("button", { textContent: tool });
  make("i", { textContent: matches.length }, chip);
  chip.setAttribute(
    "aria-label",
    `Show ${matches.length} ${tool} ${matches.length > 1 ? "projects" : "project"}`,
  );
  chip.onclick = () => showTool(tool);
  return chip;
});
toolkit.replaceChildren(...chips);

// Side rail: the alien travels down the page and each square is a section.
const sections = [
  ...document.querySelectorAll("main > section, main > footer"),
];
const rail = make("div", { id: "rail" }, document.body);
rail.setAttribute("role", "navigation");
rail.setAttribute("aria-label", "Sections");
const stops = sections.map((section) => {
  const name = section.id[0].toUpperCase() + section.id.slice(1);
  const link = make("a", { href: `#${section.id}` }, rail);
  make("span", { textContent: name }, link);
  return link;
});
make("img", { src: "alien.svg", alt: "" }, rail);

// Pixel sky behind the page. Stars drift at three depths and streak with speed.
const sky = make("canvas", { id: "sky" }, null);
document.body.prepend(sky);
const skyBrush = sky.getContext("2d");
const stars = Array.from({ length: 150 }, (_, i) => ({
  x: Math.random(),
  y: Math.random(),
  depth: 1 + (i % 3),
  phase: Math.random() * 6,
}));
let speed = 0,
  hush = 0;
// Work, Experience and the build notes are for reading, so effects step back there.
const quiet = new Set(["work", "experience", "built"]);
function drawSky(now) {
  const { width, height } = sky;
  skyBrush.clearRect(0, 0, width, height);
  const amount = Math.min(stars.length, Math.round(width * 0.4));
  for (const { x, y, depth, phase } of stars.slice(0, amount)) {
    const travel = (scrollY / PIXEL) * depth * 0.12;
    const top = (((y * height - travel) % height) + height) % height;
    const streak =
      1 + Math.round(Math.min(26, Math.abs(speed) * 0.09) * depth * (1 - hush));
    skyBrush.globalAlpha =
      (depth * 0.12 + (Math.sin(now / 700 + phase) > 0.6 ? 0.18 : 0)) *
      (1 - hush * 0.7);
    skyBrush.fillStyle = depth === 3 ? "#d9ccff" : "#8a78c4";
    skyBrush.fillRect(Math.floor(x * width), Math.floor(top), 1, streak);
  }
}

// Bursts of square particles, drawn above the page only while they are alive.
const sparks = make("canvas", { id: "sparks", hidden: true }, document.body);
const sparkBrush = sparks.getContext("2d");
const palette = ["#b69aff", "#ffbc86", "#ff7a8a", "#64e4b0", "#faf9ff"];
let particles = [];
function burst(x, y, count, power = 1) {
  if (calm.matches || !sparkBrush) return;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const force = (0.3 + Math.random()) * power;
    particles.push({
      x: x / PIXEL,
      y: y / PIXEL,
      dx: Math.cos(angle) * force,
      dy: Math.sin(angle) * force - 0.5 * power,
      life: 0.5 + Math.random() * 0.5,
      color: palette[Math.floor(Math.random() * palette.length)],
    });
  }
  sparks.hidden = false;
  wake();
}
function drawSparks(dt) {
  const beat = dt * 60;
  sparkBrush.clearRect(0, 0, sparks.width, sparks.height);
  particles = particles.filter((p) => (p.life -= dt) > 0);
  for (const p of particles) {
    p.x += p.dx * beat;
    p.y += p.dy * beat;
    p.dy += 0.05 * beat;
    const size = p.life > 0.4 ? 2 : 1;
    sparkBrush.fillStyle = p.color;
    sparkBrush.fillRect(Math.floor(p.x), Math.floor(p.y), size, size);
  }
  sparks.hidden = !particles.length;
}
document.addEventListener("pointerdown", (event) => {
  if (!event.target.closest?.("#work, #experience, #built, dialog"))
    burst(event.clientX, event.clientY, 9, 0.8);
});

// Hill outline shared by the game and the closing scene.
const ridge = (x, seed, rough) =>
  Math.sin(x * 0.021 + seed) * 0.5 +
  Math.sin(x * 0.057 + seed * 2.3) * 0.3 +
  Math.abs(((x * 0.09 + seed) % 2) - 1) * rough;

// Hidden stars, only in the playful sections.
const hiding = sections.filter((section) => !quiet.has(section.id));
const toast = make("div", { id: "toast" }, document.body);
toast.setAttribute("role", "status");
toast.popover = "manual";
let found = 0,
  toastTimer;
function say(message, time = 2600) {
  toast.textContent = message;
  // Reopening the popover lifts the message above any open dialog.
  if (toast.showPopover) {
    if (toast.matches(":popover-open")) toast.hidePopover();
    toast.showPopover();
  }
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), time);
}
hiding.forEach((section) => {
  const star = make(
    "button",
    {
      className: "star",
      innerHTML:
        '<svg viewBox="0 0 9 9"><path d="M4 0h1v2h1v1h2v1h1v1H8v1H6v1H5v2H4V7H3V6H1V5H0V4h1V3h2V2h1z"/></svg>',
    },
    section.id === "home" ? document.querySelector(".scene") : section,
  );
  star.setAttribute("aria-label", "Collect hidden star");
  star.onclick = () => {
    found++;
    const box = star.getBoundingClientRect();
    burst(box.left + 12, box.top + 12, 26, 1.3);
    stops[sections.indexOf(section)].classList.add("found");
    star.remove();
    const done = found === hiding.length;
    say(
      done
        ? "★ All 3 stars found. Thanks for exploring!"
        : `★ ${found} of ${hiding.length} stars found`,
      done ? 6000 : 2600,
    );
    blip(...(done ? [523, 659, 784, 1047] : [660, 880]));
    if (done) earn("stars");
    if (done)
      for (let i = 0; i < 9; i++)
        setTimeout(
          () =>
            burst(
              innerWidth * (0.1 + Math.random() * 0.8),
              innerHeight * (0.15 + Math.random() * 0.45),
              38,
              1.8,
            ),
          i * 260,
        );
  };
});

// One update per scrolled frame.
const links = [...document.querySelectorAll("header nav a")];
const intro = document.querySelector(".intro");
function update() {
  const range = root.scrollHeight - innerHeight;
  const progress = range > 0 ? clamp(scrollY / range) : 0;
  const middle = innerHeight * 0.45;
  let current = sections.findLastIndex(
    (section) => section.getBoundingClientRect().top <= middle,
  );
  if (progress > 0.995) current = sections.length - 1;
  current = Math.max(0, current);
  hushed = quiet.has(sections[current].id);
  stops.forEach((stop, i) => {
    if (i === current) stop.setAttribute("aria-current", "true");
    else stop.removeAttribute("aria-current");
  });
  links.forEach((link) => {
    if (link.hash === `#${sections[current].id}`)
      link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  // The rail spaces sections evenly, so move the alien between their squares.
  const top = sections[current].getBoundingClientRect().top;
  const next = sections[current + 1]?.getBoundingClientRect().top;
  const part = next === undefined ? 0 : clamp((middle - top) / (next - top));
  const place = scrollY < 2 ? 0 : (current + part) / (sections.length - 1);
  rail.style.setProperty("--place", Math.round(clamp(place) * 60) / 60);
  rail.style.setProperty("--page", Math.round(progress * 50) / 50);
  intro.style.setProperty(
    "--leave",
    calm.matches ? 0 : clamp(scrollY / sections[0].offsetHeight),
  );
}
function resize() {
  for (const canvas of [sky, sparks]) {
    canvas.width = Math.ceil(innerWidth / PIXEL);
    canvas.height = Math.ceil(innerHeight / PIXEL);
  }
  dirty = true;
  wake();
}

// Idle stars tick at about 12 frames a second. Scrolling and bursts run at full rate.
let hushed = false,
  dirty = true,
  frame = 0,
  last = 0,
  lastSky = 0,
  lastScroll = scrollY;
function tick(now) {
  frame = 0;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  speed = calm.matches ? 0 : speed * 0.82 + (scrollY - lastScroll) * 0.18;
  if (Math.abs(speed) < 0.3) speed = 0;
  lastScroll = scrollY;
  hush += (hushed - hush) * (calm.matches ? 1 : 0.08);
  if (skyBrush && (dirty || speed || now - lastSky > 80)) {
    lastSky = now;
    drawSky(calm.matches ? 0 : now);
  }
  if (dirty) {
    dirty = false;
    update();
  }
  if (particles.length) drawSparks(dt);
  if (!calm.matches) wake();
}
function wake() {
  if (!frame && !document.hidden) frame = requestAnimationFrame(tick);
}
const refresh = () => {
  dirty = true;
  wake();
};
addEventListener("scroll", refresh, { passive: true });
addEventListener("resize", resize);
document.addEventListener("visibilitychange", wake);
calm.addEventListener("change", refresh);
new ResizeObserver(refresh).observe(document.body);
resize();
