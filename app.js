const projects = [
  {
    name: "VIMP",
    summary: "Vendor invoice management and review.",
    stack: "Angular · Keycloak · SAP",
    type: "Professional",
    detail:
      "I built interfaces for matching invoices to purchase orders and reviewing OCR results line by line. Reviewers can correct amounts, check recalculated totals and filter invoices by status. Larger exports run in the background and arrive by email.",
  },
  {
    name: "Tectraxis",
    summary: "An offline AI engineering workspace.",
    stack: "Python · Git",
    type: "Personal · In development",
    detail:
      "I designed a platform for running specialized coding agents offline. Each agent works in an isolated Git worktree. Typed permissions define which tools it can use and where a person needs to approve an action. The modules are at different stages of implementation.",
  },
  {
    name: "ApplyPilot",
    summary: "A local-first workspace for job applications.",
    stack: "Angular · FastAPI · Playwright",
    type: "Personal",
    detail:
      "I built a workspace for finding jobs, managing résumé versions and preparing applications. It stores browser state locally, encrypts credentials and gives the applicant control over submission.",
  },
  {
    name: "DocuFlow",
    summary: "Document workflows connected to email.",
    stack: "Angular · Azure Blob Storage",
    type: "Professional",
    detail:
      "I contributed to the document management interface, connecting email-based workflows to documents stored in Azure Blob Storage.",
  },
  {
    name: "Chatbot UI",
    summary: "An interface for asynchronous AI requests.",
    stack: "TypeScript · REST APIs",
    type: "Personal · Prototype",
    detail:
      "I built a frontend concept for AI requests that take time to complete. The interface submits a request and polls for status updates so the user can follow its progress.",
  },
  {
    name: "TraceKit Logger",
    summary: "A browser extension for debugging locally.",
    stack: "Chrome extension · DevTools",
    type: "Personal",
    detail:
      "The extension captures console output, network activity and screenshots in the browser. These records give developers context for a bug report while keeping the debugging workflow local.",
  },
  {
    name: "Site operations",
    summary: "Safety, quality and daily progress portals.",
    stack: "Angular · Signals · REST APIs",
    type: "Professional",
    detail:
      "I developed configurable forms for permits, incidents, audits and daily progress reports. I connected the forms to approval flows, bulk imports and role-specific KPI dashboards.",
  },
  {
    name: "AI Design Studio",
    summary: "From uploaded documents to structured designs.",
    stack: "React · TypeScript · FastAPI",
    type: "Pilot",
    detail:
      "I developed the React interface for a pilot that ingests documents and generates structured designs. The workflow validates the generated data against a schema before export.",
  },
  {
    name: "Fan4Ever",
    summary: "A real-time badminton platform.",
    stack: "Vue.js · WebSockets",
    type: "Professional",
    detail:
      "I contributed Vue components that combine data from REST endpoints with live WebSocket updates for a badminton platform.",
  },
];

const designs = [
  '<path d="M23 43h114v70H23zM34 43V29h91v14M45 29V15h69v14M23 43l57 41 57-41" stroke-width="4"/>',
  '<path d="M24 20h112v72H74l-30 22V92H24z" stroke-width="4"/><path d="M56 57h1m22 0h1m22 0h1" stroke-width="10"/>',
  '<rect x="16" y="22" width="128" height="89" rx="10" stroke-width="4"/><path d="M16 44h128M36 61l17 15-17 15m33 0h28" stroke-width="4"/>',
  '<path d="M20 107h120M36 85V59m30 26V26m30 59V46m30 39V12" stroke-width="10"/>',
  '<path d="m80 12 59 32-59 32-59-32zM21 65l59 32 59-32M21 86l59 32 59-32" stroke-width="4"/>',
  '<ellipse cx="91" cy="51" rx="35" ry="44" transform="rotate(42 91 51)" stroke-width="5"/><path d="M64 80l-37 38M58 54l32 28M70 34l38 34M90 20l32 28M63 69l43-49M77 81l44-50" stroke-width="4"/>',
];
const palette = [
  ["#211941", "#815ad9"],
  ["#0c2537", "#198fac"],
  ["#341b39", "#df6d76"],
];
const grid = document.querySelector("#projects");
const dialog = document.querySelector("dialog");

function showProject(project) {
  dialog.querySelector("small").textContent = project.type;
  dialog.querySelector("h3").textContent = project.name;
  dialog.querySelector("p").textContent = project.detail;
  dialog.querySelector("strong").textContent = project.stack;
  dialog.showModal();
}
dialog.querySelector("button").onclick = () => dialog.close();
dialog.addEventListener("click", (event) => {
  if (event.target === dialog && !dialog.matches(":hover")) dialog.close();
});

function renderProjects(all) {
  grid.replaceChildren(
    ...projects.slice(0, all ? projects.length : 3).map((project, i) => {
      const card = document.createElement("button");
      card.className = "card";
      card.setAttribute("aria-haspopup", "dialog");
      const [base, glow] = palette[i % palette.length];
      card.style.setProperty("--base", base);
      card.style.setProperty("--glow", glow);
      card.innerHTML = `<span class="art">${i < 3 ? `<img src="art/cover${i}.png" alt="">` : `<svg aria-hidden="true" viewBox="0 0 160 130" stroke="white">${designs[i - 3]}</svg>`}</span>
      <span class="info"><b>${project.name}<svg><use href="#arrow"/></svg></b>
      <span>${project.summary}</span><small>${project.stack}</small></span>`;
      card.onclick = () => showProject(project);
      return card;
    }),
  );
}
renderProjects(false);
const expand = document.querySelector("#expand");
expand.onclick = () => {
  const all = expand.getAttribute("aria-expanded") === "false";
  expand.setAttribute("aria-expanded", String(all));
  expand.firstChild.textContent = all ? "Show less " : "View all projects ";
  renderProjects(all);
};

const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
});
function updateClock() {
  document.querySelector(".location time").textContent =
    clock.format(new Date()) + " IST";
}
updateClock();
setInterval(updateClock, 10000);

// Generate a quiet, looping ambient arpeggio only after a user gesture.
const sound = document.querySelector("#audio");
let context,
  timer,
  step = 0;
function playNote() {
  const notes = [146.83, 220, 293.66, 329.63, 440, 369.99, 220, 293.66];
  const wave = context.createOscillator();
  const volume = context.createGain();
  const now = context.currentTime;
  wave.frequency.value = notes[step++ % notes.length];
  volume.gain.setValueAtTime(0, now);
  volume.gain.linearRampToValueAtTime(0.055, now + 0.15);
  volume.gain.exponentialRampToValueAtTime(0.0001, now + 3);
  wave.connect(volume).connect(context.destination);
  wave.start();
  wave.stop(now + 3);
}
sound.onclick = () => {
  if (context) {
    clearInterval(timer);
    context.close();
    context = null;
  } else {
    context = new AudioContext();
    playNote();
    timer = setInterval(playNote, 650);
  }
  sound.setAttribute("aria-pressed", String(Boolean(context)));
  sound.querySelector("span").textContent = context ? "Sound on" : "Sound off";
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden && context) sound.click();
});
