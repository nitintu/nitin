// Languages. The page is written in English and translated where it stands, so every
// script can keep using English. Loaded near the end, after all other text exists.
// tools/build.mjs turns lang/*.txt into the lang/*.js files loaded here.
const tongues = {
  en: "English",
  hi: "हिन्दी",
  ml: "മലയാളം",
  ta: "தமிழ்",
  kn: "ಕನ್ನಡ",
  ar: "العربية",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
  ja: "日本語",
  zh: "中文",
};
// Languages without a file of their own. The browser translates them on the device if it can.
const moreTongues =
  "bn bg cs da nl el fi gu he hu id it ko lt mr no pl pt pa ro ru sk sl sv te th tr uk ur vi".split(
    " ",
  );
const RTL = ["ar", "he", "ur"];
const nameOf = (code) => {
  if (tongues[code]) return tongues[code];
  try {
    return new Intl.DisplayNames([code], { type: "language" }).of(code);
  } catch {
    return code;
  }
};
const knownTongue = (code) =>
  Boolean(tongues[code]) || moreTongues.includes(code);

let tongue = "en",
  phrases = new Map(),
  shapesOf = [],
  onDevice = null;
const loadedTongues = {};
// Called by each lang/*.js file.
function addTongue(code, pairs) {
  loadedTongues[code] = pairs;
}
function loadTongue(code) {
  if (loadedTongues[code]) return Promise.resolve();
  return new Promise((done, fail) => {
    const script = make("script", { src: `lang/${code}.js` });
    script.onload = () => done(script.remove());
    script.onerror = () => fail(script.remove());
    document.head.append(script);
  });
}

// Finds a translation, or returns nothing.
function lookup(text) {
  const exact = phrases.get(text);
  if (exact !== undefined) return exact;
  if (text.startsWith("★ ")) {
    const rest = lookup(text.slice(2));
    return rest && `★ ${rest}`;
  }
  // "Enterprise 14", "Wave 3"
  const counted = text.match(/^(.+?) (\d+)$/);
  if (counted && phrases.has(counted[1]))
    return `${phrases.get(counted[1])} ${counted[2]}`;
  // "Personal · Prototype"
  if (text.includes(" · ")) {
    const parts = text.split(" · ");
    if (parts.some((part) => phrases.has(part)))
      return parts.map((part) => phrases.get(part) ?? part).join(" · ");
  }
  for (const [pattern, reply] of shapesOf) {
    const found = text.match(pattern);
    if (!found) continue;
    let i = 1;
    return reply.replace(/\{\}/g, () => {
      const word = found[i++];
      return phrases.get(word) ?? word;
    });
  }
}
function t(text) {
  if (tongue === "en") return text;
  return lookup(text.replace(/\s+/g, " ").trim()) ?? text;
}

// What each text node and attribute said in English, and what it says now.
const spoken = new WeakMap();
const SKIP =
  "script, style, pre, kbd, code, textarea, [translate=no], .thumbs, .look, .area, .card b, .card small, .legal";
const WORDS = ["aria-label", "placeholder", "title", "data-hint"];
const wanted = new Map();
function render(raw, put) {
  const text = raw.replace(/\s+/g, " ").trim();
  if (tongue === "en" || !/\p{L}{2}/u.test(text)) return raw;
  const words = lookup(text);
  if (words !== undefined)
    return raw.match(/^\s*/)[0] + words + raw.match(/\s*$/)[0];
  if (onDevice) {
    if (!wanted.has(text)) wanted.set(text, []);
    wanted.get(text).push(put);
    translateRest();
  }
  return raw;
}
function turnText(node) {
  const parent = node.parentElement;
  if (!parent || !node.data.trim() || parent.closest(SKIP)) return;
  const past = spoken.get(node);
  const raw = past && past.now === node.data ? past.raw : node.data;
  const put = () => {
    const now = render(raw, put);
    spoken.set(node, { raw, now });
    if (node.data !== now) node.data = now;
  };
  put();
}
function turnAttributes(element) {
  if (element.closest("[translate=no]")) return;
  const past = spoken.get(element) ?? {};
  for (const name of WORDS) {
    const said = element.getAttribute(name);
    if (!said) continue;
    const raw = past[name]?.now === said ? past[name].raw : said;
    const put = () => {
      const now = render(raw, put);
      past[name] = { raw, now };
      if (element.getAttribute(name) !== now) element.setAttribute(name, now);
    };
    put();
  }
  spoken.set(element, past);
}
function retell(place) {
  if (place.nodeType === Node.TEXT_NODE) return turnText(place);
  if (place.nodeType !== Node.ELEMENT_NODE || place.closest("script, style"))
    return;
  turnAttributes(place);
  const walk = document.createTreeWalker(
    place,
    NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
  );
  while (walk.nextNode()) {
    const node = walk.currentNode;
    if (node.nodeType === Node.TEXT_NODE) turnText(node);
    else if (WORDS.some((name) => node.hasAttribute(name)))
      turnAttributes(node);
  }
}
// Text that scripts write later is translated before it is painted.
const listener = new MutationObserver((changes) => {
  for (const { type, target, addedNodes } of changes)
    if (type === "childList") addedNodes.forEach(retell);
    else if (type === "attributes") turnAttributes(target);
    else turnText(target);
});

// Chrome and Edge can translate on the device. Nothing is sent anywhere.
let translating = false;
const machine = new Map();
async function translateRest() {
  if (translating) return;
  translating = true;
  await null;
  while (wanted.size && onDevice) {
    const [text, puts] = wanted.entries().next().value;
    const worker = onDevice;
    let words = machine.get(text);
    try {
      words ??= await worker.translate(text);
    } catch {
      words = text;
    }
    wanted.delete(text);
    if (worker !== onDevice) continue;
    machine.set(text, words);
    phrases.set(text, words);
    puts.forEach((put) => put());
  }
  translating = false;
}
const canTranslate = async (code) => {
  try {
    const state = await self.Translator?.availability({
      sourceLanguage: "en",
      targetLanguage: code,
    });
    return Boolean(state) && state !== "unavailable";
  } catch {
    return false;
  }
};
async function startDevice(code) {
  const worker = await self.Translator.create({
    sourceLanguage: "en",
    targetLanguage: code,
    monitor(m) {
      m.addEventListener("downloadprogress", ({ loaded }) => {
        if (loaded < 1)
          say(`${nameOf(code)}: ${Math.round(loaded * 100)}%`, 6000);
      });
    },
  });
  machine.clear();
  wanted.clear();
  return worker;
}

const tonguePanel = document.querySelector("#tongue");
const tongueButton = document.querySelector("#open-tongue");
let tongueTurn = 0;
async function speakTongue(code, byHand) {
  if (!knownTongue(code)) return;
  const turnNow = ++tongueTurn;
  let worker = null;
  try {
    if (moreTongues.includes(code)) worker = await startDevice(code);
    else if (code !== "en") await loadTongue(code);
  } catch {
    if (turnNow === tongueTurn)
      say("That language couldn't be loaded. Try again.");
    return;
  }
  // Someone may have picked another language in the meantime.
  if (turnNow !== tongueTurn) return worker?.destroy?.();
  onDevice?.destroy?.();
  onDevice = worker;
  tongue = code;
  const pairs = loadedTongues[code] ?? [];
  phrases = new Map(pairs);
  shapesOf = pairs
    .filter(([from]) => from.includes("{}"))
    .map(([from, to]) => [
      new RegExp(
        `^${from
          .split("{}")
          .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
          .join("(.+?)")}$`,
      ),
      to,
    ]);
  root.lang = code === "zh" ? "zh-Hans" : code;
  root.dir = RTL.includes(code) ? "rtl" : "ltr";
  if (code === "en") listener.disconnect();
  retell(document.body);
  if (code !== "en")
    listener.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: WORDS,
    });
  tongueButton.querySelector("span").textContent = code.toUpperCase();
  if (byHand) {
    remember("tongue", code);
    const url = new URL(location.href);
    if (code === "en") url.searchParams.delete("lang");
    else url.searchParams.set("lang", code);
    try {
      history.replaceState(history.state, "", url);
    } catch {}
    blip(523, 659);
  }
  dressTonguePanel();
  document.dispatchEvent(new Event("tongue"));
}

function dressTonguePanel() {
  tonguePanel
    .querySelectorAll("[data-tongue]")
    .forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.tongue === tongue),
      ),
    );
  const rest = tonguePanel.querySelector(".rest");
  rest.hidden = tongue === "en" || moreTongues.includes(tongue);
  const button = rest.querySelector("button");
  button.hidden = true;
  if (rest.hidden || onDevice) return;
  const asked = tongue;
  canTranslate(asked).then((able) => {
    if (asked === tongue && !onDevice) button.hidden = !able;
  });
}
tonguePanel.innerHTML = `<div class="bar now"><b>Language</b><button class="close" aria-label="Close menu">×</button></div>
  <div class="pane">
    <div class="listen"></div>
    <h3>Language</h3>
    <div class="tongues"></div>
    <div class="rest"><p>Project details are in English.</p><button hidden>Translate the rest on this device</button></div>
    <h3>More languages</h3>
    <p class="how"></p>
    <div class="tongues more"></div>
  </div>`;
const tongueList = tonguePanel.querySelector(".tongues");
const tongueMore = tonguePanel.querySelector(".more");
for (const code of Object.keys(tongues)) {
  const button = make(
    "button",
    { textContent: tongues[code], lang: code, translate: false },
    tongueList,
  );
  button.dataset.tongue = code;
  button.onclick = () => speakTongue(code, true);
}
tonguePanel.querySelector(".rest button").onclick = async (event) => {
  event.target.hidden = true;
  const code = tongue;
  try {
    const worker = await startDevice(code);
    if (code !== tongue) return worker.destroy?.();
    onDevice = worker;
    retell(document.body);
  } catch {
    say("That language couldn't be loaded. Try again.");
  }
};
let moreReady = false;
async function fillMore() {
  if (moreReady) return;
  moreReady = true;
  // Some browsers never answer, so they get a moment and then the links appear.
  const slow = new Promise((done) => setTimeout(done, 1500, false));
  const able = await Promise.all(
    moreTongues.map((code) => Promise.race([canTranslate(code), slow])),
  );
  const onThis = able.some(Boolean);
  tonguePanel.querySelector(".how").textContent = onThis
    ? "Translated by your browser, on this device"
    : "Opens Google Translate in a new tab";
  moreTongues.forEach((code, i) => {
    if (onThis && !able[i]) return;
    const props = { textContent: nameOf(code), lang: code, translate: false };
    if (!onThis)
      return make(
        "a",
        {
          ...props,
          target: "_blank",
          rel: "noreferrer",
          href: `https://translate.google.com/translate?sl=en&tl=${code}&u=${encodeURIComponent("https://nitintu.github.io/")}`,
        },
        tongueMore,
      );
    const button = make("button", props, tongueMore);
    button.dataset.tongue = code;
    button.onclick = () => speakTongue(code, true);
  });
  dressTonguePanel();
}
tonguePanel.addEventListener("toggle", ({ newState }) => {
  const open = newState === "open";
  tongueButton.setAttribute("aria-expanded", String(open));
  if (open) fillMore();
});
tonguePanel.querySelector(".close").onclick = () => tonguePanel.hidePopover();
tongueButton.popoverTargetElement = tonguePanel;
commands.push({
  name: "Language",
  group: "Do",
  words: Object.values(tongues).join(" "),
  run: () => setTimeout(() => tonguePanel.showPopover()),
});

// The address decides first, then the last choice, then the browser's own language.
(() => {
  const asked = new URLSearchParams(location.search).get("lang");
  const saved = remember("tongue");
  const own = (navigator.languages ?? [])
    .map((code) => code.split("-")[0])
    .find((code) => tongues[code]);
  const first = [asked, saved, own].find((code) => code && knownTongue(code));
  // A browser translator needs a click before it starts, so only bundled files load here.
  if (first && first !== "en" && tongues[first]) speakTongue(first);
})();
