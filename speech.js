// Reads the page aloud with the voices already on the visitor's device. Loaded last.
const mouth = window.speechSynthesis;
const player = make(
  "div",
  { id: "player", hidden: true, role: "group", ariaLabel: "Read aloud" },
  document.body,
);
player.innerHTML = `<button aria-label="Previous">←</button><button class="hold">Pause</button><button aria-label="Next">→</button><span class="at" aria-hidden="true"></span><label>Speed <select class="pace"><option>0.75</option><option selected>1</option><option>1.25</option><option>1.5</option><option>2</option></select></label><label class="who">Voice <select translate="no"></select></label><button class="close" aria-label="Stop">×</button>`;
const [backButton, holdButton, nextButton] = player.querySelectorAll("button");
const paceBox = player.querySelector(".pace");
const voiceBox = player.querySelector(".who select");
let queue3 = [],
  spot3 = 0,
  part3 = 0,
  holding = false,
  reading = null,
  readTurn = 0;

const READABLE =
  "h1, h2, h3, h4, p, li, caption, .role, .hello, .card, .bio time, .bio strong";
function wordsOf(element) {
  if (element.matches(".card"))
    return [".info > b", ".summary"]
      .map((part) => element.querySelector(part)?.textContent.trim())
      .filter(Boolean)
      .join(". ");
  const copy = element.cloneNode(true);
  copy
    .querySelectorAll("svg, [aria-hidden=true]")
    .forEach((part) => part.remove());
  return copy.textContent
    .replace(/[★↑↓_👋]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}
// The open project if there is one, otherwise everything from here to the end of the page.
function gather() {
  const open = document.querySelector("dialog[open]");
  const inside = open ?? document.querySelector("main");
  const all = [...inside.querySelectorAll(READABLE)].filter(
    (element) =>
      element.checkVisibility() &&
      !element.closest("#dawn, pre, [aria-hidden=true], .quiet") &&
      !element.parentElement.closest(READABLE) &&
      /\p{L}/u.test(wordsOf(element)),
  );
  const first = open
    ? 0
    : all.findIndex((e) => e.getBoundingClientRect().bottom > 90);
  return { all, first: Math.max(0, first) };
}
// Browsers cut off long speeches, so each block is read in short pieces.
function pieces(text) {
  const out = [];
  for (const sentence of text.match(/[^.!?。！？।]+[.!?。！？।]*\s*/gu) ?? [
    text,
  ])
    if (out.length && out.at(-1).length + sentence.length < 180)
      out[out.length - 1] += sentence;
    else out.push(sentence);
  return out;
}

const voicesFor = (code) =>
  mouth
    .getVoices()
    .filter(
      (voice) =>
        voice.lang.toLowerCase().replace("_", "-").split("-")[0] === code,
    )
    // Voices that work on the device come first.
    .sort((a, b) => b.localService - a.localService);
function fillVoices() {
  const chosen = remember(`voice-${tongue}`);
  const list = voicesFor(tongue);
  voiceBox.replaceChildren(
    ...list.map((voice) =>
      make("option", {
        value: voice.voiceURI,
        textContent: voice.name.replace(/^Microsoft | Online.*$| - .*$/g, ""),
        selected: voice.voiceURI === chosen,
      }),
    ),
  );
  player.querySelector(".who").hidden = list.length < 2;
  return list;
}
function followText(element) {
  reading?.classList.remove("reading");
  reading = element;
  if (!element) return;
  element.classList.add("reading");
  const box = element.getBoundingClientRect();
  if (box.top < 80 || box.bottom > innerHeight - 110)
    element.scrollIntoView({
      block: box.height > innerHeight * 0.6 ? "start" : "center",
      behavior: calm.matches ? "instant" : "smooth",
    });
}
function utter() {
  const turnNow = ++readTurn;
  mouth.cancel();
  while (queue3[spot3] && !queue3[spot3].isConnected) spot3++;
  const element = queue3[spot3];
  if (!element) return stopReading();
  followText(element);
  player.querySelector(".at").textContent = `${spot3 + 1}/${queue3.length}`;
  const parts = pieces(wordsOf(element));
  const speech = new SpeechSynthesisUtterance(parts[part3] ?? parts[0]);
  const voice =
    voicesFor(tongue).find((v) => v.voiceURI === voiceBox.value) ??
    voicesFor(tongue)[0];
  if (voice) speech.voice = voice;
  speech.lang = voice?.lang ?? root.lang;
  speech.rate = Number(paceBox.value);
  speech.onend = () => {
    if (turnNow !== readTurn || holding) return;
    if (++part3 >= parts.length) {
      part3 = 0;
      spot3++;
    }
    utter();
  };
  speech.onerror = ({ error }) => {
    if (turnNow !== readTurn || error === "interrupted" || error === "canceled")
      return;
    stopReading();
    say("This device has no voice for this language.", 5000);
  };
  mouth.speak(speech);
}
function skipTo(step) {
  spot3 = Math.max(0, Math.min(queue3.length - 1, spot3 + step));
  part3 = 0;
  setHold(false);
  utter();
}
function setHold(on) {
  holding = on;
  holdButton.textContent = on ? "Continue" : "Pause";
}
function stopReading() {
  readTurn++;
  mouth?.cancel();
  followText(null);
  player.hidden = true;
  setHold(false);
}
// Some browsers list their voices only a moment after the page asks.
const voicesReady = () =>
  new Promise((done) => {
    if (mouth.getVoices().length) return done();
    mouth.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 1200);
  });
async function readAloud() {
  if (!player.hidden) return stopReading();
  if (!mouth) return say("This device has no voice for this language.", 5000);
  if (tonguePanel.matches(":popover-open")) tonguePanel.hidePopover();
  await voicesReady();
  if (!fillVoices().length)
    return say("This device has no voice for this language.", 5000);
  const { all, first } = gather();
  if (!all.length) return;
  queue3 = all;
  spot3 = first;
  part3 = 0;
  // Inside an open project the player has to sit in that window to stay clickable.
  (document.querySelector("dialog[open]") ?? document.body).append(player);
  player.hidden = false;
  // The music and the voice would talk over each other.
  if (context) sound.click();
  setHold(false);
  utter();
}
holdButton.onclick = () => {
  setHold(!holding);
  // Starting the sentence again works everywhere, unlike the browser's own resume.
  if (holding) {
    readTurn++;
    mouth.cancel();
  } else utter();
};
backButton.onclick = () => skipTo(-1);
nextButton.onclick = () => skipTo(1);
player.querySelector(".close").onclick = stopReading;
paceBox.value = remember("pace") ?? "1";
if (!paceBox.value) paceBox.value = "1";
paceBox.onchange = () => {
  remember("pace", paceBox.value);
  if (!holding) utter();
};
voiceBox.onchange = () => {
  remember(`voice-${tongue}`, voiceBox.value);
  if (!holding) utter();
};

const listen = tonguePanel.querySelector(".listen");
make(
  "button",
  {
    className: "btn primary",
    textContent: "Read this page",
    onclick: readAloud,
  },
  listen,
);
commands.push({
  name: "Read the page aloud",
  group: "Do",
  run: () => setTimeout(readAloud),
});
document.addEventListener("keydown", (event) => {
  if (event.key.toLowerCase() !== "r" || event.repeat) return;
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.target.closest?.("input, textarea, select")) return;
  if (root.classList.contains("deep")) return;
  readAloud();
});
document.addEventListener("tongue", () => player.hidden || stopReading());
document.addEventListener("deep", () => player.hidden || stopReading());
document.addEventListener("close", () => player.hidden || stopReading(), true);
addEventListener("pagehide", () => mouth?.cancel());
if (mouth) mouth.cancel();
