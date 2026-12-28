// Everyone else who lives in the garden: animals that wander and talk, and all the birds.
// Also holds the sprite painter that the defence game shares. Loaded after dawn.js.
const DARK = "#14142a";
let figures = new Map();
// Sprites are painted once per style and then copied, so a crowd stays cheap to draw.
function figure(art, look = "") {
  const known = figures.get(art) ?? {};
  figures.set(art, known);
  if (known[look]) return known[look];
  const wide = Math.max(...art.map((row) => row.length)),
    k = view.scale;
  const sheet = make("canvas", {
    width: (wide + 2) * k,
    height: (art.length + 2) * k,
  });
  const pen = sheet.getContext("2d");
  pen.scale(k, k);
  const ink = (key) =>
    look.includes("hit")
      ? "#ffffff"
      : look.includes("cold") && key !== "k"
        ? toHex(mixColors(parse(inks[key] ?? garb.alien), [150, 215, 255], 0.6))
        : key === "k"
          ? DARK
          : key === "a"
            ? garb.alien
            : inks[key];
  const cells = art.flatMap((row, y) =>
    [...row].flatMap((key, x) =>
      key === "."
        ? []
        : [[look.includes("flip") ? wide - x : x + 1, y + 1, key]],
    ),
  );
  // A dark rim keeps every creature readable on any sky.
  pen.fillStyle = garb.recipe.brush === "ink" ? garb.outline : DARK;
  const rim = garb.smooth ? 0.7 : 1;
  for (const [x, y] of cells) {
    pen.fillRect(x - rim, y, 1 + rim * 2, 1);
    pen.fillRect(x, y - rim, 1, 1 + rim * 2);
  }
  for (const [x, y, key] of cells) {
    pen.fillStyle = ink(key);
    if (garb.recipe.brush === "soft") {
      pen.beginPath();
      pen.arc(x + 0.5, y + 0.5, 0.78, 0, Math.PI * 2);
      pen.fill();
    } else pen.fillRect(x, y, 1, 1);
  }
  return (known[look] = sheet);
}
// Draws a sprite standing on (x, foot), with x at its middle.
function show(art, x, foot, look) {
  const sheet = figure(art, look),
    wide = sheet.width / view.scale,
    tall = sheet.height / view.scale;
  const snap = garb.smooth ? (v) => v : Math.round;
  paint.drawImage(sheet, snap(x - wide / 2), snap(foot - tall + 1), wide, tall);
}
document.addEventListener("restyle", () => (figures = new Map()));

// Buildings: the greenhouse and the four sentries of the defence game.
const greenhouse = [
  "......rr.rr......",
  "......rrrrr......",
  ".......rrr.......",
  "....ccccccccc....",
  "..ccwccccccccc...",
  ".ccwwccccsccccc..",
  ".cwwcccccscccccc.",
  "ccwccgcccsccgccc.",
  "ccccgggccscgggccc",
  "cccccgcccsccgcccc",
  "ccccggcccsccggccc",
  "sssssssssssssssss",
  "swwwsskkkkksswwws",
  "swwwsskkkkksswwws",
  "sssssskkkykssssss",
  "swwwsskkkkksswwws",
  "sssssskkkkkssssss",
];

// range is a share of the screen width, so every screen gives the same time to shoot.
const sentryTypes = [
  {
    name: "Blaster",
    about: "Fast shots at one target",
    cost: 50,
    damage: 5,
    every: 0.42,
    range: 0.2,
    ink: "y",
    art: [
      "...yyy...",
      "kkkyoy...",
      "...yyy...",
      "....s....",
      "...sss...",
      "..sssss..",
    ],
  },
  {
    name: "Frost",
    about: "Slows down everything near it",
    cost: 60,
    damage: 3,
    every: 0.9,
    range: 0.16,
    ink: "c",
    art: [
      "....c....",
      "..c.c.c..",
      "...cwc...",
      ".ccwwwcc.",
      "...cwc...",
      "..c.c.c..",
      "...sss...",
      "..sssss..",
    ],
  },
  {
    name: "Rocket",
    about: "Slow, but hits a whole group",
    cost: 90,
    damage: 17,
    every: 1.7,
    range: 0.32,
    ink: "r",
    art: [
      "..r.r....",
      ".rrrrr...",
      ".wwwww...",
      "..sssss..",
      "...sksss.",
      "...sssss.",
      "..sssssss",
    ],
  },
  {
    name: "Tesla",
    about: "Lightning jumps between enemies",
    cost: 120,
    damage: 10,
    every: 1,
    range: 0.2,
    ink: "p",
    art: [
      "...ppp...",
      "..pwppp..",
      "..ppppp..",
      "...ppp...",
      "....s....",
      "...ooo...",
      "....s....",
      "...ooo...",
      "..sssss..",
    ],
  },
];

// Every sentry stands on a small brick tower.
const tower = ["sssssssss", ".wsswssw.", ".sswssws.", ".wsswssw.", "sssssssss"];
for (const type of sentryTypes) type.art = [...type.art, ...tower];
const padCount = () => Math.max(4, Math.min(9, Math.floor((view.w - 34) / 30)));
const padSpot = (i, count) =>
  (26 + ((view.w - 34) * (i + 0.5)) / count) / view.w;
// What stands in the garden between games: the last base, or a few examples.
let base = [0, null, 1, null, 2, null, 3, null, 0];
try {
  const kept = JSON.parse(remember("base"));
  if (Array.isArray(kept)) base = kept;
} catch {}
const baseHere = () => {
  const count = padCount();
  return base
    .slice(0, count)
    .map((type, i) => ({ art: sentryTypes[type]?.art, at: padSpot(i, count) }))
    .filter(({ art }) => art);
};

const folk = [
  {
    art: [
      "o.o......",
      "ooo.....o",
      "kok.....o",
      "ooooooooo",
      ".wooooo..",
      ".o.o.o.o.",
    ],
    pace: 15,
    lines: ["Meow. That means hire Nitin.", "I nap on the build server."],
  },
  {
    art: [
      "...y...",
      "...s...",
      "sssssss",
      "skcskcs",
      "sssssss",
      ".sgggs.",
      ".sgggs.",
      ".s...s.",
    ],
    pace: 9,
    lines: ["Beep. Watering plants.", "Zero errors found. Beep."],
  },
  {
    art: [
      "w.w.....",
      "w.w.....",
      "www.....",
      "kwwwwww.",
      "wwwwwwwp",
      ".w..ww..",
    ],
    pace: 24,
    lines: ["Can't stop. Release day!", "Hop, hop, shipped."],
  },
  {
    art: ["a...a", ".aaa.", "akaka", "aaaaa", ".a.a."],
    pace: 17,
    lines: ["My big sibling fights bugs!", "Press Defend. We need help."],
  },
  {
    art: ["y.y..rrr..", ".yy.rrorr.", ".yy.rorrr.", ".yyyyyyyyy"],
    pace: 3,
    lines: ["Slow page? Not on my watch.", "I came for the lettuce."],
  },
  {
    art: ["..bbbb..", ".bobobb.", "kbbbbbbb", "wwbbbbbb", "..o..o.."],
    pace: 11,
    lines: ["Careful, sharp code.", "I only bite bugs."],
  },
];
const folkSpots = [0.55, 0.16, 0.84, 0.34, 0.68, 0.93];
const friends = folk.map((kind, i) => ({
  ...kind,
  at: folkSpots[i],
  goal: folkSpots[i],
  wait: i * 2,
  steps: 0,
  line: 0,
  way: -1,
}));
const friendsHere = () =>
  friends.slice(0, Math.max(2, Math.min(6, Math.round(view.w / 55))));

// Small birds peck at the ground and fly off when somebody comes close.
const robin = {
  sit: ["ro...", "krrs.", ".wrss", "..o.."],
  up: ["s...s", ".srs.", "krrr.", "..w.."],
  down: [".....", "krrr.", ".srs.", "s...s"],
};
const robins = [0.24, 0.47, 0.5, 0.77].map((at) => ({
  at,
  home: at,
  lift: 0,
  away: 0,
  way: 1,
}));
const owl = {
  up: ["b.....b", "bb...bb", ".bykyb.", "..bob.."],
  down: [".......", "..ykyb.", "bbbobbb", "b.....b"],
};
const flocks = [
  { size: 7, pace: 70, high: 0.42, gap: 9, way: 1 },
  { size: 5, pace: 110, high: 0.24, gap: 7, way: -1 },
  { size: 3, pace: 50, high: 0.5, gap: 11, way: 1 },
];
function drawFlocks(now, day) {
  paint.globalAlpha = day;
  paint.fillStyle = DARK;
  for (const { size, pace, high, gap, way } of flocks) {
    const loop = view.w + size * gap + 60;
    const lead = (now / pace + pace * 3) % loop;
    for (let i = 0; i < size; i++) {
      const along = lead - 30 - (size - i) * gap * 0.5;
      const x = Math.round(way > 0 ? along : view.w - along);
      const y = Math.round(
        view.h * high + Math.abs(i - (size - 1) / 2) * 3 * (i % 2 ? 1 : 1.2),
      );
      const flap = Math.floor(now / 180 + i) % 2;
      paint.fillRect(x, y, 1, 1);
      paint.fillRect(x - 2, y - flap, 2, 1);
      paint.fillRect(x + 1, y - flap, 2, 1);
    }
  }
  paint.globalAlpha = 1;
}

let pointerAt = null;
land.addEventListener("pointermove", (event) => {
  pointerAt = locate(event);
});
land.addEventListener("pointerleave", () => (pointerAt = null));

function scare(bird) {
  if (bird.lift || calm.matches) return;
  bird.lift = 0.01;
  bird.way = Math.random() < 0.5 ? 1 : -1;
}
const friendFoot = (x) => near(Math.round(x)) + 2;
extras.push({
  move(dt) {
    const hiding = Boolean(battle);
    for (const friend of friendsHere()) {
      friend.wait -= dt;
      if (hiding) friend.goal = 0.02;
      else if (friend.wait < 0) {
        friend.goal = 0.04 + Math.random() * 0.92;
        friend.wait = 5 + Math.random() * 9;
      }
      const gap = (friend.goal - friend.at) * view.w;
      // Nobody walks away in the middle of a chat.
      if (Math.abs(gap) < 1 || speaker === friend) {
        friend.steps = 0;
        continue;
      }
      friend.way = Math.sign(gap);
      friend.steps += dt * (hiding ? 3 : 1);
      friend.at +=
        (friend.way *
          Math.min(Math.abs(gap), friend.pace * dt * (hiding ? 5 : 1))) /
        view.w;
    }
    for (const bird of robins) {
      const x = bird.at * view.w;
      const close = (other) => Math.abs(other - x) < 9;
      if (
        !bird.lift &&
        !bird.away &&
        (hiding ||
          (pointerAt &&
            close(pointerAt.x) &&
            pointerAt.y > far(Math.round(x))) ||
          (walker.steps && close(walker.x + 6)))
      )
        scare(bird);
      if (bird.lift) {
        bird.lift += dt * 26;
        bird.at += (bird.way * 30 * dt) / view.w;
        if (bird.lift > view.h) {
          bird.lift = 0;
          bird.away = 6 + Math.random() * 8;
        }
      } else if (bird.away && !hiding) {
        bird.away = Math.max(0, bird.away - dt);
        if (!bird.away) bird.at = bird.home;
      }
    }
  },
  back(now) {
    const day = clamp(time * 2.6 - 0.9);
    if (day) drawFlocks(now, day);
    const night = clamp(1 - time * 2.6);
    if (night) {
      paint.globalAlpha = night;
      const x = view.w - ((now / 45 + 40) % (view.w + 60)) + 20;
      show(
        Math.floor(now / 260) % 2 ? owl.up : owl.down,
        x,
        view.h * 0.4 + Math.sin(now / 900) * 6,
      );
      paint.globalAlpha = 1;
    }
  },
  draw(now) {
    show(greenhouse, 9, near(9) + 4);
    if (!battle)
      for (const { art, at } of baseHere()) {
        const x = at * view.w;
        show(art, x, near(Math.round(x)) + 2, "flip");
      }
    for (const bird of robins) {
      if (bird.away) continue;
      const x = bird.at * view.w;
      const pose = bird.lift
        ? Math.floor(now / 110) % 2
          ? "up"
          : "down"
        : "sit";
      const peck = !bird.lift && Math.sin(now / 300 + bird.home * 40) > 0.8;
      show(
        robin[pose],
        x,
        near(Math.round(x)) + 1 - bird.lift + (peck ? 1 : 0),
        bird.way > 0 && bird.lift ? "flip" : "",
      );
    }
    for (const friend of friendsHere()) {
      if (battle && friend.at < 0.05) continue;
      const x = friend.at * view.w;
      const hop = friend.steps ? Math.floor(friend.steps * 6) % 2 : 0;
      show(friend.art, x, friendFoot(x) - hop, friend.way > 0 ? "flip" : "");
    }
  },
  click({ x, y }) {
    if (battle) return false;
    // The greenhouse starts the game, even with an animal at the door.
    const door = near(9) + 5;
    if (x < 18 && y < door && y > door - 18) {
      defend();
      return true;
    }
    const bird = robins.find(
      (b) =>
        !b.away &&
        Math.abs(b.at * view.w - x) < 5 &&
        Math.abs(near(Math.round(x)) - 1 - b.lift - y) < 5,
    );
    if (bird) {
      scare(bird);
      blip(1318, 1568, 1318);
      nudge();
      return true;
    }
    const friend = friendsHere().find((f) => {
      const foot = friendFoot(f.at * view.w);
      return (
        Math.abs(f.at * view.w - x) < 7 &&
        y < foot + 2 &&
        y > foot - f.art.length - 3
      );
    });
    if (!friend) {
      // Clicking a building starts the game.
      const foot = near(Math.round(x)) + 3;
      const hit =
        y < foot &&
        y > foot - 18 &&
        baseHere().some(({ at }) => Math.abs(at * view.w - x) < 6);
      if (hit) defend();
      return hit;
    }
    speak(friend, friend.lines[friend.line++ % friend.lines.length]);
    blip(440 + friend.pace * 12, 660);
    return true;
  },
  // Where a speech bubble should point.
  head(friend) {
    const x = friend.at * view.w;
    return { x, y: friendFoot(x) - friend.art.length };
  },
});

// The defence game is only downloaded when someone wants to play it.
let armoury = null;
function defend() {
  armoury ??= new Promise((done, fail) => {
    const script = make("script", { src: "defend.js" });
    script.onload = done;
    script.onerror = () => {
      script.remove();
      armoury = null;
      fail();
    };
    document.head.append(script);
  });
  return armoury.then(
    () => battle || begin(),
    () => say("The game didn't load. Check your connection and try again."),
  );
}
document.querySelector("#defend").onclick = defend;
commands.push({ name: "Defend the garden", group: "Do", run: defend });
