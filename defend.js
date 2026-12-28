// Garden defence: the alien shoots, sentries help, and bugs, birds and bosses come in waves.
// Downloaded the first time someone presses Defend. Uses the scene in dawn.js and
// the sprite painter in friends.js.
// cross: seconds to walk over the whole screen. fly: height as a share of the scene.
const foes = {
  bug: {
    hp: 14,
    cross: 21,
    coins: 7,
    points: 10,
    art: [
      [
        "..r...r..",
        "...r.r...",
        "..rrrrr..",
        "r.kwrkw.r",
        ".rrrrrrr.",
        "r.rrrrr.r",
        "..r...r..",
      ],
      [
        "..r...r..",
        "...r.r...",
        "r.rrrrr.r",
        ".rkwrkwr.",
        "..rrrrr..",
        ".rrrrrrr.",
        ".r.....r.",
      ],
    ],
  },
  bird: {
    hp: 11,
    cross: 16,
    fly: 0.3,
    coins: 8,
    points: 20,
    art: [
      ["....oo...", "...ooo...", ".oooooo.o", "ywkooooo.", "..oooo..."],
      [
        ".........",
        ".oooooo.o",
        "ywkooooo.",
        "..oooo...",
        "...ooo...",
        "....oo...",
      ],
    ],
  },
  runner: {
    hp: 8,
    cross: 11,
    coins: 6,
    points: 15,
    art: [
      [".yyyy.", "ykykyy", "yyyyyy", ".yyyy.", ".y..y."],
      [".yyyy.", "ykykyy", "yyyyyy", ".yyyy.", "y....y"],
    ],
  },
  beetle: {
    hp: 58,
    cross: 34,
    coins: 15,
    points: 35,
    art: [
      [
        "....ddddd...",
        "..ddgdddgd..",
        ".dddddkdddd.",
        "wdgdddkddgdd",
        "kwdddgkddddd",
        "wwdddddddddd",
        "..k..k..k..",
      ],
      [
        "....ddddd...",
        "..ddgdddgd..",
        ".dddddkdddd.",
        "wdgdddkddgdd",
        "kwdddgkddddd",
        "wwdddddddddd",
        ".k..k..k...",
      ],
    ],
  },
  spitter: {
    hp: 24,
    cross: 26,
    coins: 13,
    points: 30,
    shoots: 3.6,
    art: [
      [
        "...ppp...",
        "..ppppp..",
        ".pkwpkwp.",
        ".ppppppp.",
        "kkppppp..",
        "..ppppp..",
        ".p.p.p.p.",
      ],
      [
        "...ppp...",
        "..ppppp..",
        ".pkwpkwp.",
        ".ppppppp.",
        "kkppppp..",
        "..ppppp..",
        "..p.p.p..",
      ],
    ],
  },
  moth: {
    hp: 30,
    cross: 24,
    fly: 0.42,
    coins: 14,
    points: 35,
    shoots: 4.4,
    art: [
      [
        "pp.....pp",
        "pppk.kppp",
        ".ppsssp..",
        "..wsssp..",
        "..psssp..",
        "...sss...",
        "....s....",
      ],
      [
        ".........",
        "...k.k...",
        "..psssp..",
        ".ppsssppp",
        "pppsssppp",
        "pp.sss.pp",
        "....s....",
      ],
    ],
  },
  megabug: {
    boss: "Mega Bug",
    hp: 330,
    cross: 62,
    coins: 80,
    points: 300,
    calls: "runner",
    art: [
      [
        "...r.........r...",
        "....r.......r....",
        ".....rrrrrrr.....",
        "...rrrrrrrrrrr...",
        "..rrkkrrrrrkkrr..",
        "r.rrwkkrrrkkwrr.r",
        "rrrrwwkrrrkwwrrrr",
        ".rrrrrrrrrrrrrrr.",
        "..rrrkkkkkkkrrr..",
        "r.rrrwkwkwkwrrr.r",
        ".rrrrrkkkkkrrrrr.",
        "..rrrrrrrrrrrrr..",
        "..r..r.....r..r..",
      ],
    ],
  },
  storm: {
    boss: "Storm UFO",
    hp: 390,
    cross: 58,
    fly: 0.4,
    coins: 90,
    points: 400,
    shoots: 1.9,
    art: [
      [
        ".......ccccc.......",
        ".....ccwccccc......",
        "....ccwccaccccc....",
        "....cccakakcccc....",
        "...sssssssssssss...",
        ".sssssssssssssssss.",
        "sysssyssssyssssysss",
        ".sssssssssssssssss.",
        "...kkkkkkkkkkkkk...",
        "......yy...yy......",
      ],
    ],
  },
  deadline: {
    boss: "The Deadline",
    hp: 480,
    cross: 66,
    coins: 110,
    points: 500,
    rage: true,
    shoots: 3,
    art: [
      [
        "..oo.......oo..",
        ".oooo.sss.oooo.",
        "..o.sssssss.o..",
        "...sswwwwwss...",
        "..sswwwkwwwss..",
        "..swwwwkwwwws..",
        "..swwwwkkkwws..",
        "..swwwwwwwwws..",
        "..sswrwwwrwss..",
        "...sswrrrwss...",
        "....sssssss....",
        "...ss.....ss...",
        "..kkk.....kkk..",
      ],
    ],
  },
};
const bosses = ["megabug", "storm", "deadline"];
const BOSS_EVERY = 4;

const hud = make("div", { className: "fight wrap", hidden: true });
hud.innerHTML = `<div class="boss" hidden><b></b><i><s></s></i></div>
  <p class="report" role="status"></p>
  <div class="stats">
    <span>Score <output id="f-score">0</output></span>
    <span>Best <output id="f-best">0</output></span>
    <span>Wave <output id="f-wave">1</output></span>
    <span>Lives <output id="f-lives">10</output></span>
    <span class="coins">Coins <output id="f-coins">0</output></span>
  </div>
  <div class="shop" role="group" aria-label="Sentry to build"></div>
  <div class="orders">
    <button id="f-power"></button>
    <button id="f-birds"></button>
    <button id="f-next">Next wave</button>
    <button id="f-speed" aria-pressed="false">Speed ×2</button>
    <button id="f-pause" aria-pressed="false">Pause</button>
    <button id="f-leave">Leave</button>
  </div>`;
// Everything about the game sits under the scene, so nothing covers the fight.
land.after(hud);
const padLayer = make("div", { className: "pads" }, world);
const bossBar = hud.querySelector(".boss");
const report = hud.querySelector(".report");
const tell = (words) => (report.textContent = words);
const plate = make("div", { className: "plate", hidden: true }, world);
const part = (id) => hud.querySelector(`#f-${id}`);
const shop = hud.querySelector(".shop");
const choice = make("div", { className: "choice", hidden: true }, world);
const label = (element, text) => {
  // Compared with what was asked for, since the page may show a translation.
  if (element.asked === text) return;
  element.asked = element.textContent = text;
};

let chosen = 0;
sentryTypes.forEach((type, i) => {
  const button = make("button", {}, shop);
  type.icon = make("canvas", { width: 44, height: 44 }, button);
  type.icon.setAttribute("aria-hidden", "true");
  const text = make("span", {}, button);
  make("b", { textContent: type.name }, text);
  make("small", { textContent: type.about }, text);
  make("em", { textContent: type.cost }, button);
  button.onclick = () => pick(i);
});
function pick(i) {
  chosen = i;
  [...shop.children].forEach((button, j) =>
    button.setAttribute("aria-pressed", String(i === j)),
  );
  closeChoice();
  paintHud();
}
function drawIcons() {
  for (const { art, icon } of sentryTypes) {
    const pen = icon.getContext("2d"),
      sheet = figure(art);
    const k = Math.min(44 / sheet.width, 44 / sheet.height);
    const size = garb.smooth ? k : Math.floor(k) || k;
    pen.imageSmoothingEnabled = garb.smooth;
    pen.clearRect(0, 0, 44, 44);
    pen.drawImage(
      sheet,
      (44 - sheet.width * size) / 2,
      44 - sheet.height * size,
      sheet.width * size,
      sheet.height * size,
    );
  }
}

const topScore = () => Number(remember("defend-best")) || 0;
const costOf = (sentry) =>
  Math.round((sentryTypes[sentry.type].cost * (0.4 + sentry.level * 0.5)) / 5) *
  5;
const worth = (sentry) => Math.round((sentry.paid * 0.6) / 5) * 5;
const powerCost = () => 40 + battle.power * 45;
const BIRD_WAIT = 25;
const MAX_LEVEL = 4;
// Small screens fit fewer sentries, so their enemies are weaker.
const toughness = () =>
  (0.6 + 0.04 * battle.pads.length) *
  (1 + 0.27 * (battle.wave - 1) + 0.06 * (battle.wave - 1) ** 2);

function layPads() {
  const count = padCount();
  const old = battle.pads;
  battle.pads = Array.from({ length: count }, (_, i) => {
    const pad = old[i] ?? { sentry: null };
    pad.at = padSpot(i, count);
    return pad;
  });
  // A narrower window gives back the price of sentries that no longer fit.
  for (const { sentry } of old.slice(count))
    if (sentry) battle.coins += sentry.paid;
  padLayer.replaceChildren(
    ...battle.pads.map((pad, i) => {
      pad.button = make("button", { onclick: () => usePad(i) });
      return pad.button;
    }),
  );
  placePads();
}
function placePads() {
  const k = land.clientWidth / view.w;
  padLayer.style.top = choice.style.top = `${land.offsetTop}px`;
  // Many styles draw the scene narrower than the page.
  for (const layer of [padLayer, plate]) {
    layer.style.left = `${land.offsetLeft}px`;
    layer.style.width = `${land.clientWidth}px`;
  }
  plate.style.top = `${land.offsetTop}px`;
  plate.style.height = `${land.clientHeight}px`;
  const wide = Math.min(20, (view.w - 34) / battle.pads.length - 1);
  for (const pad of battle.pads) {
    const x = pad.at * view.w;
    pad.button.style.cssText = `left:${(x - wide / 2) * k}px;width:${wide * k}px;top:${(near(Math.round(x)) - 16) * k}px;height:${19 * k}px`;
  }
  paintHud();
}
function usePad(i) {
  const pad = battle.pads[i];
  if (battle.over) return;
  if (pad.sentry) return choice.pad === pad ? closeChoice() : openChoice(pad);
  const type = sentryTypes[chosen];
  if (battle.coins < type.cost) {
    blip(180, 140);
    return tell(`Not enough coins. This one costs ${type.cost}.`);
  }
  battle.coins -= type.cost;
  pad.sentry = {
    type: chosen,
    level: 1,
    paid: type.cost,
    wait: 0,
    stun: 0,
    kick: 0,
  };
  battle.built++;
  blip(330, 440, 587);
  closeChoice();
  paintHud();
}
function openChoice(pad) {
  closeChoice();
  choice.pad = pad;
  const { sentry } = pad;
  const upgrade = make("button", {}, choice);
  if (sentry.level >= MAX_LEVEL) {
    upgrade.textContent = "Top level";
    upgrade.disabled = true;
  } else upgrade.textContent = `Upgrade for ${costOf(sentry)}`;
  upgrade.onclick = () => {
    const cost = costOf(sentry);
    if (battle.coins < cost) {
      blip(180, 140);
      return tell(`Not enough coins. This one costs ${cost}.`);
    }
    battle.coins -= cost;
    sentry.paid += cost;
    sentry.level++;
    blip(440, 587, 784);
    paintHud();
    closeChoice();
    pad.button.focus({ preventScroll: true });
  };
  make(
    "button",
    {
      textContent: `Sell for ${worth(sentry)}`,
      onclick() {
        battle.coins += worth(sentry);
        pad.sentry = null;
        blip(440, 330);
        closeChoice();
        paintHud();
        pad.button.focus({ preventScroll: true });
      },
    },
    choice,
  );
  choice.hidden = false;
  const k = land.clientWidth / view.w,
    half = choice.offsetWidth / 2 + 8,
    x = pad.at * view.w;
  choice.style.left = `${land.offsetLeft + Math.max(half, Math.min(land.clientWidth - half, x * k))}px`;
  choice.style.top = `${land.offsetTop + (near(Math.round(x)) - 20) * k}px`;
  // The buttons sit right after the scene, so the keyboard reaches them next.
  upgrade.disabled || upgrade.focus({ preventScroll: true });
}
function closeChoice() {
  choice.hidden = true;
  choice.pad = null;
  choice.replaceChildren();
}

function paintHud() {
  if (!battle) return;
  label(part("score"), String(battle.score));
  label(part("best"), String(Math.max(topScore(), battle.score)));
  label(part("wave"), String(battle.wave));
  label(part("lives"), String(Math.max(0, battle.lives)));
  label(part("coins"), String(battle.coins));
  part("lives").parentElement.classList.toggle("low", battle.lives <= 3);
  label(part("power"), `Stronger alien: ${powerCost()}`);
  part("power").classList.toggle("poor", battle.coins < powerCost());
  const wait = Math.ceil(battle.birds);
  label(part("birds"), wait > 0 ? `Birds ready in ${wait}` : "Call the birds");
  part("birds").classList.toggle("poor", wait > 0);
  part("next").disabled = !battle.rest;
  [...shop.children].forEach((button, i) =>
    button.classList.toggle("poor", battle.coins < sentryTypes[i].cost),
  );
  battle.pads.forEach(({ button, sentry }, i) => {
    const name = sentry
      ? `${sentryTypes[sentry.type].name}, level ${sentry.level}`
      : `Build ${sentryTypes[chosen].name} on spot ${i + 1}`;
    if (button.asked !== name)
      button.setAttribute("aria-label", (button.asked = name));
    button.classList.toggle("free", !sentry);
    button.classList.toggle(
      "poor",
      !sentry && battle.coins < sentryTypes[chosen].cost,
    );
  });
}

// The controls and the ground matter most, so short windows cut off sky, not buttons.
function showField() {
  const last = hud.querySelector(".orders").getBoundingClientRect().bottom;
  scrollBy({ top: last + 14 - innerHeight, behavior: "instant" });
}
function begin() {
  battle = {
    score: 0,
    coins: 130,
    lives: 10,
    wave: 1,
    rest: 9,
    queue: [],
    foes: [],
    shots: [],
    bolts: [],
    zaps: [],
    helpers: [],
    pads: [],
    power: 1,
    birds: 0,
    wait: 0,
    aim: null,
    built: 0,
    shake: 0,
    speed: 1,
    record: topScore(),
    paused: false,
    over: false,
  };
  world.classList.add("battle");
  makeRoom();
  hud.hidden = false;
  plate.hidden = bossBar.hidden = true;
  bubble.hidden = true;
  part("speed").setAttribute("aria-pressed", "false");
  setPause(false);
  drawIcons();
  layPads();
  pick(0);
  // One Blaster is there from the start, to show what a building looks like.
  battle.pads[0].sentry = {
    type: 0,
    level: 1,
    paid: sentryTypes[0].cost,
    wait: 0,
    stun: 0,
    kick: 0,
  };
  paintHud();
  walker.goal = 24;
  walker.wait = 1e9;
  ufo = null;
  requestAnimationFrame(() => showField());
  tell("Tap a square on the ground to build a sentry");
  blip(392, 523, 659);
  nudge();
}
function leave() {
  if (!battle) return;
  keepBest();
  keepBase();
  battle = null;
  steering.clear();
  closeChoice();
  world.classList.remove("battle");
  makeRoom();
  hud.hidden = plate.hidden = bossBar.hidden = true;
  padLayer.replaceChildren();
  walker.wait = 0;
  document.querySelector("#defend").focus({ preventScroll: true });
  nudge();
}
function keepBest() {
  if (battle.score > topScore()) remember("defend-best", battle.score);
}
// The garden keeps showing what was built, after the game too.
function keepBase() {
  if (!battle.pads.some((pad) => pad.sentry)) return;
  base = battle.pads.map((pad) => pad.sentry?.type ?? null);
  remember("base", JSON.stringify(base));
}
function setPause(on) {
  battle.paused = on;
  part("pause").setAttribute("aria-pressed", String(on));
  part("pause").textContent = on ? "Continue" : "Pause";
}
function lose() {
  const record = battle.score > battle.record;
  keepBest();
  keepBase();
  battle.over = true;
  closeChoice();
  bossBar.hidden = true;
  plate.replaceChildren();
  const card = make("div", {}, plate);
  card.setAttribute("role", "status");
  make("b", { textContent: "The garden fell" }, card);
  make(
    "p",
    {
      textContent: `You scored ${battle.score} and reached wave ${battle.wave}.`,
    },
    card,
  );
  if (record) make("p", { textContent: "★ New best score!" }, card);
  const again = make(
    "button",
    { textContent: "Try again", onclick: begin },
    card,
  );
  make("button", { textContent: "Back to the garden", onclick: leave }, card);
  plate.hidden = false;
  again.focus({ preventScroll: true });
  blip(392, 330, 262, 196);
}

function callWave() {
  const { wave } = battle;
  const known = ["bug"];
  if (wave > 1) known.push("bird");
  if (wave > 2) known.push("runner", "bug");
  if (wave > 4) known.push("beetle", "bird");
  if (wave > 5) known.push("spitter");
  if (wave > 6) known.push("moth", "beetle");
  const count = Math.round(4 + wave * 1.9);
  const gap = Math.max(0.5, 1.7 - wave * 0.07);
  battle.queue = Array.from({ length: count }, (_, i) => ({
    kind: known[Math.floor(Math.random() * known.length)],
    wait: i ? gap * (0.6 + Math.random() * 0.8) : 0,
  }));
  if (wave % BOSS_EVERY === 0) {
    const kind = bosses[(wave / BOSS_EVERY - 1) % bosses.length];
    battle.queue.splice(Math.floor(count / 2), 0, { kind, wait: 2 });
    tell(`Boss incoming: ${foes[kind].boss}`);
    blip(196, 185, 175, 165);
  } else tell(`Wave ${wave}`);
  battle.rest = 0;
}
function spawn(kind, x = view.w + 8) {
  const type = foes[kind];
  const hp = type.hp * toughness();
  battle.foes.push({
    kind,
    type,
    x,
    hp,
    full: hp,
    age: Math.random() * 6,
    cold: 0,
    hit: 0,
    spit: (type.shoots ?? 0) * (0.5 + Math.random() * 0.5),
    call: 5,
    lane: Math.random() * 4,
  });
  if (type.boss) {
    bossBar.hidden = false;
    label(bossBar.firstChild, type.boss);
  }
}
const tallOf = (foe) => foe.type.art[0].length;
function footOf(foe) {
  const ground = near(Math.round(foe.x)) + 4 + foe.lane;
  if (!foe.type.fly) return ground;
  // Flyers dive at the greenhouse at the very end.
  const dive = clamp(1 - (foe.x - 14) / (view.w * 0.16));
  return (
    ground -
    view.h * foe.type.fly * (1 - dive * 0.7) +
    Math.sin(foe.age * 2.4) * 4
  );
}
const middleOf = (foe) => footOf(foe) - tallOf(foe) / 2;

function hurt(foe, damage) {
  if (foe.hp <= 0) return;
  foe.hp -= damage;
  foe.hit = 0.07;
  if (foe.hp > 0) return;
  const { type } = foe;
  battle.score += type.points;
  battle.coins += type.coins;
  puff(foe.x, middleOf(foe), type.boss ? 46 : 9, type.boss ? 46 : 20);
  blip(type.boss ? 1047 : 520 + Math.random() * 160);
  if (!type.boss) return;
  battle.shake = 0.5;
  tell(`★ ${type.boss} is down! +${type.coins} coins`);
  earn("defender");
}
function puff(x, y, count, force) {
  if (!calm.matches) flare(x, y, count, force);
}
const alienTop = () => near(Math.round(walker.x) + 6) - 8 - walker.lift;
// The alien's own bullets fly straight, towards the pointer or the closest enemy.
function shoot(target) {
  const from = { x: walker.x + 6, y: alienTop() };
  const reach = Math.hypot(target.x - from.x, target.y - from.y) || 1;
  const speed = 170;
  battle.shots.push({
    ...from,
    dx: ((target.x - from.x) / reach) * speed,
    dy: ((target.y - from.y) / reach) * speed,
    damage: 2 + battle.power * 2,
    ink: "w",
    size: battle.power > 3 ? 3 : 2,
    life: 3,
  });
}
function strike(pad, sentry, targets) {
  const type = sentryTypes[sentry.type];
  const damage = type.damage * 1.65 ** (sentry.level - 1);
  const x = pad.at * view.w,
    y = near(Math.round(x)) - type.art.length + 3;
  sentry.wait = type.every;
  sentry.kick = 0.12;
  if (type.name === "Frost") {
    for (const foe of targets) {
      foe.cold = 1.5 + sentry.level * 0.2;
      hurt(foe, damage);
    }
    battle.zaps.push({ ring: type.range * view.w, x, y, life: 0.35, ink: "c" });
  } else if (type.name === "Tesla") {
    const points = [[x, y]];
    for (const foe of targets.slice(0, 2 + sentry.level)) {
      points.push([foe.x, middleOf(foe)]);
      hurt(foe, damage);
    }
    battle.zaps.push({ points, life: 0.16, ink: "p" });
  } else
    battle.shots.push({
      x,
      y,
      dx: 0,
      dy: 0,
      target: targets[0],
      damage,
      splash: type.name === "Rocket" ? Math.max(11, view.w * 0.06) : 0,
      speed: type.name === "Rocket" ? 95 : 190,
      ink: type.ink,
      size: type.name === "Rocket" ? 3 : 2,
      life: 3,
    });
}
function callBirds() {
  if (battle.birds > 0 || battle.over || battle.paused) return;
  battle.birds = BIRD_WAIT;
  for (let i = 0; i < 9; i++)
    battle.helpers.push({
      x: -8 - i * 9,
      y: view.h * (0.2 + (i % 3) * 0.07),
      drop: 0.2 + Math.random() * 0.4,
      age: i,
    });
  blip(1047, 1319, 1568, 1319);
  paintHud();
}

const steering = new Set();
function fightOn(dt) {
  const b = battle;
  if (steering.has("ArrowLeft")) walker.goal = walker.x - 6;
  else if (steering.has("ArrowRight")) walker.goal = walker.x + 6;
  walker.wait = 1e9;

  // Waves
  if (b.rest) {
    b.rest = Math.max(0, b.rest - dt);
    if (!b.rest) callWave();
  } else if (b.queue.length) {
    if ((b.queue[0].wait -= dt) <= 0) spawn(b.queue.shift().kind);
  } else if (!b.foes.length) {
    b.score += b.wave * 25;
    b.coins += 20 + b.wave * 4;
    tell(`★ Wave ${b.wave} cleared`);
    blip(523, 659, 784);
    b.wave++;
    b.rest = 7;
    keepBest();
  }

  // Enemies
  for (const foe of b.foes) {
    const { type } = foe;
    foe.age += dt;
    foe.hit -= dt;
    foe.cold = Math.max(0, foe.cold - dt);
    const haste = type.rage ? 1 + (1 - foe.hp / foe.full) * 1.3 : 1;
    foe.x -=
      (view.w / type.cross) *
      haste *
      (foe.cold ? (type.boss ? 0.75 : 0.5) : 1) *
      dt;
    if (type.shoots && foe.x < view.w && (foe.spit -= dt) < 0) {
      foe.spit = type.shoots;
      const built = b.pads.filter((pad) => pad.sentry && !pad.sentry.stun);
      const pad = built[Math.floor(Math.random() * built.length)];
      if (pad)
        b.bolts.push({
          x: foe.x,
          y: middleOf(foe),
          pad,
          stun: type.boss ? 3 : 2.2,
        });
    }
    if (type.calls && foe.x < view.w && (foe.call -= dt) < 0) {
      foe.call = 5;
      spawn(type.calls, foe.x - 6);
    }
    if (foe.x < 13) {
      foe.hp = -1;
      b.lives -= type.boss ? 5 : 1;
      b.shake = 0.3;
      puff(12, near(12) - 6, 12, 18);
      blip(160, 120);
    }
  }
  b.foes = b.foes.filter((foe) => foe.hp > 0);
  if (b.lives <= 0) return lose();

  // The alien
  b.wait -= dt;
  if (b.wait <= 0) {
    if (b.aim) {
      shoot(b.aim);
      b.wait = 0.17;
    } else {
      const foe = b.foes
        .filter((f) => f.x < view.w)
        .sort((p, q) => Math.abs(p.x - walker.x) - Math.abs(q.x - walker.x))[0];
      if (foe && Math.abs(foe.x - walker.x) < Math.max(50, view.w * 0.4)) {
        // Aim a little ahead of where it walks.
        const time = Math.abs(foe.x - walker.x) / 170;
        shoot({
          x: foe.x - (view.w / foe.type.cross) * time,
          y: middleOf(foe),
        });
        b.wait = 0.36;
      }
    }
  }

  // Sentries aim at whoever is closest to the greenhouse.
  for (const pad of b.pads) {
    const { sentry } = pad;
    if (!sentry) continue;
    sentry.kick -= dt;
    sentry.stun = Math.max(0, sentry.stun - dt);
    sentry.wait -= dt;
    if (sentry.stun || sentry.wait > 0) continue;
    const range = sentryTypes[sentry.type].range * (1 + 0.06 * sentry.level);
    const targets = b.foes
      .filter(
        (foe) =>
          foe.hp > 0 &&
          foe.x < view.w &&
          Math.abs(foe.x / view.w - pad.at) < range,
      )
      .sort((p, q) => p.x - q.x);
    if (targets.length) strike(pad, sentry, targets);
  }

  // Shots
  for (const shot of b.shots) {
    shot.life -= dt;
    const { target } = shot;
    if (target) {
      if (target.hp <= 0 && !shot.splash) shot.target = null;
      const to = { x: target.x, y: middleOf(target) };
      const reach = Math.hypot(to.x - shot.x, to.y - shot.y) || 1;
      shot.dx = ((to.x - shot.x) / reach) * shot.speed;
      shot.dy = ((to.y - shot.y) / reach) * shot.speed;
    }
    // Small steps, so fast bullets can't jump over anyone.
    for (let i = 0; i < 3 && shot.life > 0; i++) {
      shot.x += (shot.dx * dt) / 3;
      shot.y += (shot.dy * dt) / 3;
      const foe = b.foes.find(
        (f) =>
          f.hp > 0 &&
          Math.abs(f.x - shot.x) < f.type.art[0][0].length / 2 + 1.5 &&
          Math.abs(middleOf(f) - shot.y) < tallOf(f) / 2 + 1.5,
      );
      if (!foe) continue;
      shot.life = 0;
      if (!shot.splash) hurt(foe, shot.damage);
      else {
        puff(shot.x, shot.y, 12, 26);
        for (const f of b.foes)
          if (Math.hypot(f.x - shot.x, middleOf(f) - shot.y) < shot.splash)
            hurt(f, shot.damage);
      }
    }
    if (shot.y > view.h || shot.x < -5 || shot.x > view.w + 12) shot.life = 0;
  }
  b.shots = b.shots.filter((shot) => shot.life > 0);

  // Enemy bolts switch a sentry off for a moment.
  for (const bolt of b.bolts) {
    const x = bolt.pad.at * view.w,
      y = near(Math.round(x)) - 4;
    const reach = Math.hypot(x - bolt.x, y - bolt.y) || 1,
      step = 62 * dt;
    if (reach < step + 1) {
      bolt.done = true;
      if (bolt.pad.sentry) bolt.pad.sentry.stun = bolt.stun;
      puff(x, y, 6, 12);
    }
    bolt.x += ((x - bolt.x) / reach) * step;
    bolt.y += ((y - bolt.y) / reach) * step;
  }
  b.bolts = b.bolts.filter((bolt) => !bolt.done);
  for (const zap of b.zaps) zap.life -= dt;
  b.zaps = b.zaps.filter((zap) => zap.life > 0);

  // Friendly birds
  b.birds = Math.max(0, b.birds - dt);
  for (const bird of b.helpers) {
    bird.x += view.w * 0.3 * dt;
    bird.age += dt;
    if (bird.x < 10 || (bird.drop -= dt) > 0) continue;
    bird.drop = 0.45;
    b.shots.push({
      x: bird.x,
      y: bird.y + 4,
      dx: 0,
      dy: 75,
      damage: 7 * toughness(),
      splash: Math.max(8, view.w * 0.03),
      ink: "g",
      size: 2,
      life: 3,
    });
  }
  b.helpers = b.helpers.filter((bird) => bird.x < view.w + 10);
  b.shake = Math.max(0, b.shake - dt);

  const boss = b.foes.find((foe) => foe.type.boss);
  bossBar.hidden = !boss;
  if (boss) {
    label(bossBar.firstChild, boss.type.boss);
    bossBar.querySelector("s").style.width = `${(boss.hp / boss.full) * 100}%`;
  }
}

// The floating menu button makes room while the fight is on screen.
let inSight = true;
const makeRoom = () =>
  root.classList.toggle("fighting", Boolean(battle) && inSight);
new IntersectionObserver(
  ([entry]) => {
    inSight = entry.isIntersecting;
    makeRoom();
  },
  { threshold: 0.3 },
).observe(land);

let shownWide = 0;
extras.push({
  move(dt) {
    if (!battle) return;
    // No visitor UFO in the middle of a fight, and no wandering.
    ufoWait = 6;
    if (battle.paused || battle.over) {
      walker.goal = walker.x;
      return;
    }
    for (let i = 0; i < battle.speed && !battle.over; i++) fightOn(dt);
    paintHud();
  },
  back() {
    if (!battle) return;
    if (shownWide !== `${view.w} ${view.h}`) {
      shownWide = `${view.w} ${view.h}`;
      layPads();
    }
    if (battle.shake && !calm.matches)
      paint.translate(Math.random() * 2 - 1, Math.random() * 2 - 1);
  },
  draw(now) {
    if (!battle) return;
    for (const pad of battle.pads) {
      const { sentry } = pad;
      if (!sentry) {
        // A faint preview of what a tap would build here
        const spot = Math.round(pad.at * view.w);
        paint.globalAlpha = 0.6;
        show(sentryTypes[chosen].art, spot, near(spot) + 1, "flip");
        paint.globalAlpha = 1;
        continue;
      }
      const x = pad.at * view.w,
        foot = near(Math.round(x)) + 2;
      show(
        sentryTypes[sentry.type].art,
        x + (sentry.kick > 0 ? 1 : 0),
        foot,
        // Facing the enemy, who comes from the right.
        sentry.stun ? "flipcold" : "flip",
      );
      paint.fillStyle = inks.y;
      for (let i = 0; i < sentry.level; i++)
        paint.fillRect(Math.round(x) - sentry.level + i * 2, foot + 2, 1, 1);
      if (sentry.stun && Math.floor(now / 120) % 2) {
        paint.fillStyle = "#ffffff";
        paint.fillRect(Math.round(x) - 4, foot - 14, 1, 2);
        paint.fillRect(Math.round(x) + 4, foot - 12, 1, 2);
      }
    }
    if (choice.pad?.sentry) {
      const { at, sentry } = choice.pad;
      const reach =
        sentryTypes[sentry.type].range * (1 + 0.06 * sentry.level) * view.w;
      paint.fillStyle = "#ffffff";
      for (const side of [-1, 1]) {
        const x = Math.round(at * view.w + side * reach);
        for (let y = 0; y < 12; y += 3) paint.fillRect(x, near(x) - y, 1, 2);
      }
    }
  },
  front(now) {
    if (!battle) return;
    for (const foe of [...battle.foes].sort((p, q) => p.lane - q.lane)) {
      const { art, boss } = foe.type;
      const foot = footOf(foe);
      const frame = art[Math.floor(foe.age * 6) % art.length];
      const bounce = boss && !foe.type.fly ? Math.floor(foe.age * 3) % 2 : 0;
      show(
        frame,
        foe.x,
        foot - bounce,
        foe.hit > 0 && !calm.matches ? "hit" : foe.cold ? "cold" : "",
      );
      if (boss || foe.hp >= foe.full) continue;
      const wide = 8,
        x = Math.round(foe.x - wide / 2),
        y = Math.round(foot - tallOf(foe) - 3);
      paint.fillStyle = DARK;
      paint.fillRect(x - 1, y - 1, wide + 2, 3);
      paint.fillStyle = inks.g;
      paint.fillRect(
        x,
        y,
        Math.max(1, Math.round((foe.hp / foe.full) * wide)),
        1,
      );
    }
    for (const bird of battle.helpers)
      show(
        Math.floor(bird.age * 8) % 2 ? robin.up : robin.down,
        bird.x,
        bird.y,
        "flip",
      );
    for (const { x, y, ink, size, dx, dy } of battle.shots) {
      const px = Math.round(x),
        py = Math.round(y);
      paint.fillStyle = DARK;
      paint.fillRect(px - 1, py - 1, size + 2, size + 2);
      paint.fillStyle = inks[ink];
      paint.globalAlpha = 0.5;
      paint.fillRect(
        Math.round(x - dx * 0.018),
        Math.round(y - dy * 0.018),
        size,
        size,
      );
      paint.globalAlpha = 1;
      paint.fillRect(px, py, size, size);
    }
    for (const { x, y } of battle.bolts) {
      paint.fillStyle = DARK;
      paint.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 5);
      paint.fillStyle = Math.floor(now / 90) % 2 ? inks.r : inks.y;
      paint.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3);
    }
    for (const { points, ring, x, y, life, ink } of battle.zaps) {
      paint.strokeStyle = inks[ink];
      paint.lineWidth = 1;
      paint.beginPath();
      if (ring) {
        paint.globalAlpha = clamp(life * 2.2);
        paint.ellipse(x, y + 6, ring * (1 - life), 8 * (1 - life), 0, 0, 7);
      } else
        points.forEach(([px, py], i) => {
          if (!i) return paint.moveTo(px, py);
          const [ax, ay] = points[i - 1];
          for (let k = 1; k < 5; k++)
            paint.lineTo(
              ax + ((px - ax) * k) / 5 + (Math.random() - 0.5) * 5,
              ay + ((py - ay) * k) / 5 + (Math.random() - 0.5) * 5,
            );
          paint.lineTo(px, py);
        });
      paint.stroke();
      paint.globalAlpha = 1;
    }
    paint.setTransform(view.scale, 0, 0, view.scale, 0, 0);
  },
  // Clicks shoot, they don't plant flowers, while the fight is on.
  click() {
    if (!battle) return false;
    closeChoice();
    return true;
  },
});

// Hold the pointer down to aim by hand.
land.addEventListener("pointerdown", (event) => {
  if (!battle || battle.over || battle.paused) return;
  battle.aim = locate(event);
  if (battle.wait > 0.17) battle.wait = 0;
});
land.addEventListener("pointermove", (event) => {
  if (battle?.aim) battle.aim = locate(event);
});
for (const type of ["pointerup", "pointercancel"])
  addEventListener(type, () => {
    if (!battle?.aim) return;
    // A quick tap still fires once.
    if (battle.wait <= 0) shoot(battle.aim);
    battle.aim = null;
  });

document.addEventListener("keydown", (event) => {
  if (!battle || battle.over || !onScreen || event.ctrlKey || event.metaKey)
    return;
  if (event.altKey || document.querySelector("dialog[open]")) return;
  if (event.target.closest?.("input, textarea, select")) return;
  const key = event.key;
  if (key === "ArrowLeft" || key === "ArrowRight") steering.add(key);
  else if ("1234".includes(key)) pick(Number(key) - 1);
  else if (key.toLowerCase() === "p") part("pause").click();
  else if (key.toLowerCase() === "b") callBirds();
  else if (key.toLowerCase() === "n") part("next").click();
  else if (key === "Escape" && choice.pad) {
    const { button } = choice.pad;
    closeChoice();
    button.focus({ preventScroll: true });
  } else return;
  event.preventDefault();
});
document.addEventListener("keyup", (event) => steering.delete(event.key));
addEventListener("blur", () => steering.clear());

part("power").onclick = () => {
  const cost = powerCost();
  if (battle.over) return;
  if (battle.coins < cost)
    return tell(`Not enough coins. This one costs ${cost}.`);
  battle.coins -= cost;
  battle.power++;
  blip(523, 698, 880);
  paintHud();
};
part("birds").onclick = callBirds;
part("next").onclick = () => {
  if (!battle.rest || battle.over || battle.paused) return;
  // Brave players are paid for the time they skip.
  battle.coins += Math.floor(battle.rest) * 2;
  battle.rest = 0;
  callWave();
  paintHud();
};
part("speed").onclick = () => {
  battle.speed = battle.speed === 1 ? 2 : 1;
  part("speed").setAttribute("aria-pressed", String(battle.speed === 2));
};
part("pause").onclick = () => !battle.over && setPause(!battle.paused);
part("leave").onclick = leave;
document.addEventListener("restyle", () => {
  if (!battle) return;
  // The other listeners have to dress the garden first.
  setTimeout(() => {
    drawIcons();
    placePads();
  });
});
