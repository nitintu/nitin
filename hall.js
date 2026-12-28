// Hall of Styles: a photograph of every look, as a wall all around you, a spiral or a grid.
const hallOf = (() => {
  const count = STYLES.length;
  const tall = (id) => `art/styles/${id}-tall.webp`;
  const loop = (value, size) => ((value % size) + size) % size;
  // Striding through the list by a prime keeps neighbours different and reaches every style.
  const stride = 37;

  const photo = (src, width, height, parent) =>
    make(
      "img",
      { loading: "lazy", decoding: "async", width, height, alt: "", src },
      parent,
    );

  // Run a drawing function only while its host is on screen.
  function whileSeen(host, step) {
    let last = 0,
      frame = 0;
    const tick = (now) => {
      step(Math.min(50, now - last) / 16.7);
      last = now;
      frame = requestAnimationFrame(tick);
    };
    new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }).observe(host);
  }

  // Columns run up and down in turn. `push` hurries them, from scrolling or dragging.
  function wall(host, pick) {
    const slope = make("div", { className: "slope" }, host);
    let columns = [],
      push = 0,
      over = null,
      lean = [0, 0],
      leaning = [0, 0],
      wide = 0;
    function fill() {
      const size = innerWidth < 760 ? 118 : 184;
      const needed = Math.min(14, Math.ceil((host.clientWidth * 1.3) / size));
      if (!needed || needed === wide) return;
      wide = needed;
      columns = Array.from({ length: needed }, (_, i) => ({
        ids: [],
        y: i * 137,
        pace: (i % 2 ? -1 : 1) * (0.45 + ((i * 7) % 5) * 0.11),
      }));
      STYLES.forEach((_, i) =>
        columns[i % needed].ids.push(STYLES[(i * stride) % count].id),
      );
      slope.replaceChildren(
        ...columns.map((column) => {
          const strip = make("div", { className: "strand" });
          while (column.ids.length < 6)
            column.ids.push(
              STYLES[(column.ids.length * 19 + needed) % count].id,
            );
          for (const id of [...column.ids, ...column.ids]) {
            const card = make("span", { className: "look" }, strip);
            card.dataset.id = id;
            awaitImage(photo(tall(id), 260, 507, card));
          }
          column.strip = strip;
          return strip;
        }),
      );
      lights();
      measure();
      move(0);
    }
    function measure() {
      if (!host.clientWidth) return;
      for (const column of columns)
        column.size =
          column.strip.children[column.ids.length].offsetTop -
          column.strip.children[0].offsetTop;
    }
    function move(time) {
      const drift = calm.matches ? 0 : time;
      push *= 0.92 ** time;
      leaning = leaning.map((v, i) => v + (lean[i] - v) * 0.06 * time);
      slope.style.setProperty("--lx", leaning[0].toFixed(3));
      slope.style.setProperty("--ly", leaning[1].toFixed(3));
      for (const column of columns) {
        const slow = over === column.strip ? 0 : 1;
        column.y +=
          column.pace * drift * slow + push * time * (column.pace < 0 ? -1 : 1);
        column.strip.style.transform = `translate3d(0,${-loop(column.y, column.size)}px,0)`;
      }
    }
    function lights() {
      for (const card of slope.querySelectorAll(".look"))
        card.classList.toggle("lit", card.dataset.id === look.style);
    }
    new ResizeObserver(() => {
      fill();
      measure();
    }).observe(host);
    fill();
    whileSeen(host, (time) => wide && move(time));
    host.addEventListener("pointermove", (event) => {
      over =
        event.pointerType === "mouse" ? event.target.closest(".strand") : null;
      if (!calm.matches)
        lean = [
          event.clientX / innerWidth - 0.5,
          event.clientY / innerHeight - 0.5,
        ];
    });
    host.addEventListener("pointerleave", () => {
      over = null;
      lean = [0, 0];
    });
    host.addEventListener("click", (event) => {
      const card = event.target.closest(".look");
      if (card) pick(card.dataset.id);
    });
    return {
      push: (by) => (push = clamp(push + by, -40, 40)),
      lights,
    };
  }

  // The full-screen wall: 20 columns stand in a circle around the visitor. It can be spun
  // all the way round, moved up and down, and thrown.
  function room(host, pick) {
    const around = 20;
    const drum = make("div", { className: "drum" }, host);
    const columns = Array.from({ length: around }, (_, i) => ({
      ids: [],
      y: i * 137,
      pace: (i % 2 ? -1 : 1) * (0.4 + ((i * 7) % 5) * 0.1),
    }));
    STYLES.forEach((_, i) =>
      columns[i % around].ids.push(STYLES[(i * stride) % count].id),
    );
    for (const column of columns) {
      column.strip = make("div", { className: "strand" }, drum);
      for (const id of [...column.ids, ...column.ids]) {
        const card = make("span", { className: "look" }, column.strip);
        card.dataset.id = id;
        awaitImage(photo(tall(id), 260, 507, card));
      }
    }
    let radius = 0,
      spin = 0,
      // Speeds left over from a throw or the wheel: degrees and pixels per frame
      whirl = 0,
      slide = 0,
      over = null,
      holding = false,
      aim = null;
    const degrees = (px) => (px * 180) / Math.PI / radius;
    function measure() {
      if (!host.clientWidth) return;
      const wide = clamp(host.clientWidth / 7, 118, 240);
      drum.style.setProperty("--w", `${wide}px`);
      radius = ((wide + 16) * around) / (Math.PI * 2);
      for (const column of columns) {
        column.row =
          column.strip.children[1].offsetTop -
          column.strip.children[0].offsetTop;
        column.size = column.row * column.ids.length;
      }
    }
    const short = (value, size) => loop(value + size / 2, size) - size / 2;
    function find(id) {
      const at = columns.findIndex((column) => column.ids.includes(id));
      const column = columns[at];
      const middle = (column.ids.indexOf(id) + 0.5) * column.row - 8;
      return {
        column,
        angle: (-at * 360) / around,
        y: middle - host.clientHeight / 2,
      };
    }
    function move(time) {
      const idle = calm.matches || holding ? 0 : time;
      if (aim) {
        const ease = calm.matches ? 1 : 1 - 0.87 ** time;
        spin += short(aim.angle - spin, 360) * ease;
        aim.column.y += short(aim.y - aim.column.y, aim.column.size) * ease;
      } else {
        spin += whirl * time + (over ? 0 : 0.035 * idle);
        whirl *= 0.95 ** time;
        slide *= 0.95 ** time;
      }
      columns.forEach((column, i) => {
        if (aim?.column !== column) {
          column.y += slide * time;
          if (over !== column.strip) column.y += column.pace * idle;
        }
        const angle = short((i * 360) / around + spin, 360);
        // Whatever stands beside or behind the visitor is out of sight.
        const deep = radius * (1 - Math.cos((angle * Math.PI) / 180));
        const seen = Math.abs(angle) < 88 && deep < 1150;
        column.strip.style.visibility = seen ? "visible" : "hidden";
        column.strip.style.transform = `translateZ(${radius}px) rotateY(${angle}deg) translate3d(0,${-loop(column.y, column.size)}px,${-radius}px)`;
      });
    }
    new ResizeObserver(measure).observe(host);
    measure();
    whileSeen(host, (time) => radius && move(time));
    host.addEventListener("pointermove", (event) => {
      over =
        event.pointerType === "mouse" ? event.target.closest(".strand") : null;
    });
    host.addEventListener("pointerleave", () => (over = null));
    host.addEventListener("click", (event) => {
      const card = event.target.closest(".look");
      if (card) pick(card.dataset.id);
    });
    return {
      drag(dx, dy) {
        aim = null;
        holding = true;
        whirl = slide = 0;
        spin -= degrees(dx);
        for (const column of columns) column.y -= dy;
      },
      // Let go with the speed the hand had, in pixels per frame.
      drop(vx, vy) {
        holding = false;
        if (calm.matches) return;
        whirl = clamp(-degrees(vx), -9, 9);
        slide = clamp(-vy, -90, 90);
      },
      wheel(dx, dy) {
        aim = null;
        if (calm.matches) {
          spin += degrees(dx);
          for (const column of columns) column.y += dy;
        } else {
          whirl = clamp(whirl + degrees(dx) * 0.05, -9, 9);
          slide = clamp(slide + dy * 0.05, -90, 90);
        }
      },
      face(id, now) {
        if (!radius) return;
        const spot = find(id);
        if (!now) return (aim = spot);
        aim = null;
        whirl = slide = 0;
        spin = spot.angle;
        spot.column.y = spot.y;
      },
    };
  }

  // The band on the page. Scrolling the page hurries the wall along.
  function band(host) {
    const running = wall(host, (id) => {
      wear({ style: id, layout: null, card: null, effect: null });
      say(styleOf(id).name);
    });
    let last = scrollY;
    addEventListener(
      "scroll",
      () => {
        if (!calm.matches) running.push((scrollY - last) * 0.02);
        last = scrollY;
      },
      { passive: true },
    );
    addEventListener("restyle", running.lights);
  }

  // The full-screen hall.
  const gallery = document.querySelector("#gallery");
  const stage = gallery.querySelector(".show");
  const views = [...gallery.querySelectorAll(".views button")];
  const plate = gallery.querySelector(".label");
  const wallView = make("div", { className: "wall" }, null);
  const ring = make("div", { className: "ring" }, null);
  const rows = make("div", { className: "looks" }, null);
  let view = "wall",
    chosen = 0,
    spun = 0,
    big = null;

  function choose(index, quietly) {
    chosen = loop(index, count);
    const { id, name, note } = STYLES[chosen];
    plate.querySelector("b").textContent = name;
    plate.querySelector("small").textContent = note;
    plate.querySelector("i").textContent = `${chosen + 1} / ${count}`;
    if (!quietly) blip(440 + chosen * 6);
    for (const card of wallView.querySelectorAll(".look"))
      card.classList.toggle("lit", card.dataset.id === id);
  }
  function put(id) {
    gallery.close();
    wear({ style: id, layout: null, card: null, effect: null });
    say(styleOf(id).name);
  }

  function buildRing() {
    STYLES.forEach(({ id }, i) => {
      const card = make("span", { className: "look" }, ring);
      awaitImage(photo(tall(id), 260, 507, card));
      card.onclick = () => {
        if (dragged) return;
        if (i === chosen) put(id);
        else turnTo(i);
      };
    });
    whileSeen(ring, (time) => {
      spun +=
        (target - spun) *
        (calm.matches ? 1 : Math.min(1, (held ? 0.4 : 0.12) * time));
      const size = ring.firstChild.offsetWidth;
      const radius = size * 2.6;
      [...ring.children].forEach((card, i) => {
        // How far along the spiral this card is from the one in front.
        const away = loop(i - spun + count / 2, count) - count / 2;
        const far = Math.abs(away);
        card.style.visibility = far > 20 ? "hidden" : "visible";
        if (far > 20) return;
        const angle = away * 25;
        card.style.transform = `translateZ(${-radius}px) rotateY(${angle}deg) translate3d(0,${away * size * 0.13}px,${radius}px)`;
        card.style.filter = `brightness(${(0.42 + 0.58 * Math.max(0, Math.cos((angle * Math.PI) / 180))).toFixed(2)})`;
        card.classList.toggle("lit", i === chosen);
      });
    });
  }
  let target = 0;
  function turnTo(index) {
    // Take the short way round.
    target += loop(index - target + count / 2, count) - count / 2;
    choose(index);
  }

  function buildGrid() {
    const other = { light: "dark", dark: "light" };
    for (const group of new Set(STYLES.map((style) => style.group))) {
      make("h3", { textContent: group }, rows);
      const list = make("div", {}, rows);
      for (const { id, name, note, mode, group: own } of STYLES) {
        if (own !== group) continue;
        const card = make("button", { className: "look", value: id }, list);
        const frame = make("span", { className: "frame" }, card);
        const side = (which) => {
          const image = photo(
            `art/styles/${id}-${which}.webp`,
            480,
            300,
            frame,
          );
          awaitImage(image);
          return image;
        };
        side(mode);
        // Pointing at a card shows its other mode as well.
        const turnOver = () => {
          if (!frame.children[1]) side(other[mode]).classList.add("back");
        };
        card.onpointerenter = card.onfocus = turnOver;
        make("b", { textContent: name }, card);
        make("small", { textContent: note }, card);
        card.onclick = () => put(id);
      }
    }
  }

  function show(next) {
    view = next;
    for (const button of views)
      button.setAttribute("aria-pressed", String(button.value === view));
    gallery.dataset.view = view;
    const host = { wall: wallView, ring, grid: rows }[view];
    stage.replaceChildren(host);
    stage.setAttribute("aria-hidden", String(view !== "grid"));
    if (view === "ring" && !ring.firstChild) buildRing();
    if (view === "grid") {
      if (!rows.firstChild) buildGrid();
      for (const card of rows.querySelectorAll(".look"))
        card.classList.toggle("lit", card.value === look.style);
      rows.scrollTop = 0;
    }
    if (view === "wall") {
      big ??= room(wallView, (id) => {
        if (dragged) return;
        if (id === STYLES[chosen].id) put(id);
        else pickOut(STYLES.findIndex((style) => style.id === id));
      });
      big.face(STYLES[chosen].id, true);
    }
    if (view === "ring") {
      target = spun = chosen;
    }
    choose(chosen, true);
  }
  // Bring a style to the front of the wall.
  function pickOut(index) {
    choose(index);
    big.face(STYLES[chosen].id);
  }
  const step = (by) => (view === "ring" ? turnTo : pickOut)(chosen + by);

  views.forEach((button) => (button.onclick = () => show(button.value)));
  gallery.querySelector(".close").onclick = () => gallery.close();
  plate.querySelector(".wear").onclick = () => put(STYLES[chosen].id);
  const [before, after] = plate.querySelectorAll(".turn");
  before.onclick = () => step(-1);
  after.onclick = () => step(1);
  gallery.addEventListener("keydown", (event) => {
    if (view === "grid") return;
    const by = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[
      event.key
    ];
    if (!by) return;
    event.preventDefault();
    step(by);
  });

  // The wheel, a drag or a throw moves the wall and the spiral.
  let held = null,
    dragged = false,
    settle = 0;
  const reach = () => ring.firstChild.offsetWidth * 0.6;
  function roll(cards) {
    target += cards;
    const near = loop(Math.round(target), count);
    if (near !== chosen) choose(near);
  }
  const rest = () => (target = Math.round(target));
  stage.addEventListener(
    "wheel",
    (event) => {
      if (view === "grid" || event.ctrlKey) return;
      event.preventDefault();
      // Some browsers count in lines instead of pixels.
      const unit = event.deltaMode ? 32 : 1;
      let dx = event.deltaX * unit,
        dy = event.deltaY * unit;
      if (event.shiftKey && !dx) [dx, dy] = [dy, 0];
      if (view === "wall") return big.wheel(dx, dy);
      roll(clamp((dx + dy) / 110, -3, 3));
      clearTimeout(settle);
      settle = setTimeout(rest, 160);
    },
    { passive: false },
  );
  stage.addEventListener("pointerdown", (event) => {
    if (view === "grid" || event.button || !event.isPrimary) return;
    clearTimeout(settle);
    dragged = false;
    held = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      at: event.timeStamp,
      vx: 0,
      vy: 0,
    };
  });
  addEventListener("pointermove", (event) => {
    if (held?.id !== event.pointerId) return;
    const dx = event.clientX - held.x,
      dy = event.clientY - held.y;
    if (!dragged && Math.hypot(dx, dy) < 6) return;
    dragged = true;
    stage.classList.add("held");
    const time = Math.max(1, event.timeStamp - held.at) / 16.7;
    const mix = Math.min(1, 0.35 * time);
    held.vx += (dx / time - held.vx) * mix;
    held.vy += (dy / time - held.vy) * mix;
    held.x = event.clientX;
    held.y = event.clientY;
    held.at = event.timeStamp;
    if (view === "wall") big.drag(dx, dy);
    else roll(-(dx + dy) / reach());
  });
  for (const end of ["pointerup", "pointercancel"])
    addEventListener(end, (event) => {
      if (held?.id !== event.pointerId) return;
      const { vx, vy, at } = held;
      held = null;
      stage.classList.remove("held");
      if (!dragged) return;
      // A hand that stopped before letting go isn't throwing.
      const thrown = event.timeStamp - at < 90 ? 1 : 0;
      if (view === "wall") return big.drop(vx * thrown, vy * thrown);
      if (!calm.matches)
        roll(clamp((-(vx + vy) * thrown * 16) / reach(), -18, 18));
      rest();
    });

  function enter() {
    chosen = STYLES.findIndex((style) => style.id === look.style);
    closeDrawer();
    if (!gallery.open) gallery.showModal();
    show(view);
  }
  return { band, enter };
})();
