// Swaps the still sunset for the animated one, which draws in scene.worker.js.
import source from "worker-source";

const hero = document.querySelector("#home");
const stage = document.querySelector(".scene");
const toggle = document.querySelector("#sun");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

function mount() {
  const canvas = document.createElement("canvas");
  // Older browsers keep the still image.
  if (!canvas.transferControlToOffscreen || !window.OffscreenCanvas) return;
  canvas.width = 720;
  canvas.height = 350;
  canvas.style.visibility = "hidden";
  const url = URL.createObjectURL(
    new Blob([source], { type: "text/javascript" }),
  );
  const worker = new Worker(url);
  const show = (on) => {
    canvas.style.visibility = on ? "" : "hidden";
    toggle.hidden = !on;
  };
  worker.onmessage = ({ data }) => {
    if (data === "ready") {
      URL.revokeObjectURL(url);
      try {
        if (localStorage.getItem("night")) toggle.click();
      } catch {}
    }
    show(data !== "lost");
  };
  worker.onerror = (event) => {
    console.warn("Using static landscape", event.message);
    show(false);
  };

  let dark = false,
    onScreen = false;
  const depth = () =>
    Math.min(1, Math.max(0, scrollY / (hero.offsetHeight || 1)));
  const offscreen = canvas.transferControlToOffscreen();
  worker.postMessage(
    { canvas: offscreen, reduced: reduced.matches, scroll: depth() },
    [offscreen],
  );
  const sendVisible = () =>
    worker.postMessage({
      visible:
        onScreen &&
        !document.hidden &&
        !document.documentElement.classList.contains("deep") &&
        !document.documentElement.dataset.style,
    });
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sendVisible();
  }).observe(hero);
  document.addEventListener("visibilitychange", sendVisible);
  document.addEventListener("deep", sendVisible);
  document.addEventListener("restyle", sendVisible);
  reduced.addEventListener("change", () =>
    worker.postMessage({ reduced: reduced.matches }),
  );
  addEventListener(
    "scroll",
    () => onScreen && worker.postMessage({ scroll: depth() }),
    { passive: true },
  );
  hero.addEventListener("pointermove", (event) => {
    const rect = stage.getBoundingClientRect();
    worker.postMessage({
      pointer: {
        x: ((event.clientX - rect.left) / rect.width) * 720 - 360,
        y: 175 - ((event.clientY - rect.top) / rect.height) * 350,
      },
    });
  });
  hero.addEventListener("pointerleave", () =>
    worker.postMessage({ pointer: { x: 999, y: 999 } }),
  );
  toggle.onclick = () => {
    dark = !dark;
    toggle.setAttribute("aria-pressed", String(dark));
    try {
      localStorage.setItem("night", dark ? "1" : "");
    } catch {}
    toggle.dataset.hint = dark ? "Bring back sunset" : "Switch to night";
    worker.postMessage({ dark });
  };
  stage.prepend(canvas);
}
try {
  mount();
} catch (error) {
  console.warn("Using static landscape", error);
}
