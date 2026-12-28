// Parallax for the page: shapes drift behind it, artwork slides inside its frame and
// headings float, each at its own speed. Skipped when reduced motion is on.
const driftLayer = make("div", { id: "drift" });
driftLayer.setAttribute("aria-hidden", "true");
document.body.prepend(driftLayer);
// Mostly down the two margins, so the shapes stay out from behind the text.
// Built on the first scroll, to keep the first view light.
let drifters = [];
function makeDrifters() {
  drifters = Array.from({ length: 14 }, (_, i) => {
    const depth = 1 + (i % 3);
    const size = [26, 54, 110][depth - 1] + ((i * 17) % 20);
    const element = make("i", {}, driftLayer);
    element.style.width = element.style.height = `${size}px`;
    element.style.left = `${i % 2 ? 90 + ((i * 5) % 9) : ((i * 7) % 9) - 3}%`;
    return { element, depth, size, start: ((i * 0.37) % 1) * 1.2 };
  });
}

const heroArt = document.querySelector("#poster");
const inView = new Set();
const watcher = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries)
      if (isIntersecting) inView.add(target);
      else inView.delete(target);
    glide();
  },
  { rootMargin: "80px" },
);
document
  .querySelectorAll("main h2, article time, .number, #starmap > p")
  .forEach((element) => watcher.observe(element));
function watchArt() {
  for (const element of inView)
    if (!element.isConnected) inView.delete(element);
  grid.querySelectorAll(".art img").forEach((image) => {
    // Slide only as far as the spare picture at the edges allows.
    image.style.scale = "1.12";
    watcher.observe(image);
  });
}
new MutationObserver(watchArt).observe(grid, { childList: true });
watchArt();

let smoothY = scrollY,
  gliding = 0;
function moveLayers() {
  gliding = 0;
  if (!root.classList.contains("fx") || root.classList.contains("deep")) return;
  smoothY += (scrollY - smoothY) * 0.16;
  if (Math.abs(scrollY - smoothY) < 0.4) smoothY = scrollY;
  const tall = innerHeight;
  // Read every position first, then write, so the page is laid out only once.
  const moves = [...inView].map((element) => {
    const frame = element.tagName === "IMG" ? element.parentElement : element;
    const box = frame.getBoundingClientRect();
    return [element, (box.top + box.height / 2) / tall - 0.5, box.height];
  });
  for (const { element, depth, size, start } of drifters) {
    const room = tall + size * 2;
    const y =
      ((((start * tall - smoothY * depth * 0.17) % room) + room) % room) - size;
    element.style.transform = `translate3d(0,${y.toFixed(1)}px,0) rotate(${(smoothY * 0.05 * (depth - 1.5)).toFixed(1)}deg)`;
  }
  for (const [element, at, height] of moves) {
    const amount = Math.max(-0.7, Math.min(0.7, at));
    const reach =
      element.tagName === "IMG"
        ? height * -0.07
        : element.tagName === "H2"
          ? 34
          : 16;
    element.style.translate = `0 ${(amount * reach).toFixed(1)}px`;
  }
  heroArt.style.setProperty("--sy", (smoothY / tall) * 5);
  heroArt.style.translate = `0 ${(smoothY * 0.22).toFixed(1)}px`;
  if (smoothY !== scrollY) glide();
}
function glide() {
  if (!gliding) gliding = requestAnimationFrame(moveLayers);
}
addEventListener("scroll", makeDrifters, { once: true, passive: true });
addEventListener("scroll", glide, { passive: true });
addEventListener("resize", glide);
document.addEventListener("deep", glide);
document.addEventListener("restyle", glide);
calm.addEventListener("change", () => {
  if (!calm.matches) return glide();
  for (const element of [...inView, heroArt]) element.style.translate = "";
  heroArt.style.removeProperty("--sy");
});
glide();
