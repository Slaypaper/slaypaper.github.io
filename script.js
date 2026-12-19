// ---- CUSTOMIZE HERE ------------------------------------------------------
// Feature announcements: each entry becomes one slide.
const FEATURES = [
  { tag: "Welcome", icon: "📰", title: "Welcome to Slaypaper", text: "Our newspaper's new website. We're still building it, so check back for news, updates and announcements.", gradient: "linear-gradient(135deg,#1b1a2b,#7c5cff)" },
  { tag: "Current version", icon: "🏷️", title: "Beta v0.2", text: "Details and the Changelog now each have their own page, and the update notes are easier to read.", gradient: "linear-gradient(135deg,#3a1c8f,#c4306f)" },
  { tag: "Look", icon: "🎨", title: "Make it look your way", text: "Open the settings button at the top to pick light, dark or your device's mode, a colour theme and a font.", gradient: "linear-gradient(135deg,#0f4c81,#7c5cff)" },
  { tag: "Updates", icon: "📋", title: "See what's new", text: "The Changelog shows the latest update, and you can browse every past version from there.", gradient: "linear-gradient(135deg,#0d6b57,#2bb3a3)" },
  { tag: "Status", icon: "🚧", title: "Still under construction", text: "Slaypaper is in Beta. Some things will change or break while we keep building.", gradient: "linear-gradient(135deg,#7a2a14,#e8a13a)" },
];
const AUTO_SCROLL_MS = 5000; // time per slide
// --------------------------------------------------------------------------

const track = document.getElementById("track");
const dotsEl = document.getElementById("dots");
const bar = document.getElementById("bar");
const pauseBtn = document.getElementById("pause");
const carousel = document.getElementById("carousel");

let index = 0, manualPause = false, hoverPause = false, elapsed = 0, last = performance.now();

FEATURES.forEach((f, i) => {
  const s = document.createElement("article");
  s.className = "slide";
  s.dataset.icon = f.icon;
  s.style.setProperty("--g", f.gradient);
  s.innerHTML = `<span class="tag"></span><h3></h3><p></p>`;
  s.querySelector(".tag").textContent = f.tag;
  s.querySelector("h3").textContent = f.title;
  s.querySelector("p").textContent = f.text;
  track.appendChild(s);

  const d = document.createElement("button");
  d.setAttribute("aria-label", `Go to feature ${i + 1}`);
  d.onclick = () => go(i);
  dotsEl.appendChild(d);
});

function go(i) {
  index = (i + FEATURES.length) % FEATURES.length;
  track.style.transform = `translateX(-${index * 100}%)`;
  [...dotsEl.children].forEach((d, n) => d.classList.toggle("active", n === index));
  elapsed = 0;
}

function tick(now) {
  const dt = now - last; last = now;
  if (!manualPause && !hoverPause) {
    elapsed += dt;
    if (elapsed >= AUTO_SCROLL_MS) go(index + 1);
  }
  bar.style.width = (elapsed / AUTO_SCROLL_MS) * 100 + "%";
  requestAnimationFrame(tick);
}

document.getElementById("prev").onclick = () => go(index - 1);
document.getElementById("next").onclick = () => go(index + 1);
pauseBtn.onclick = () => {
  manualPause = !manualPause;
  pauseBtn.textContent = manualPause ? "\u25B6" : "\u2759\u2759";
  pauseBtn.setAttribute("aria-label", manualPause ? "Resume auto scroll" : "Pause auto scroll");
};
carousel.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") go(index - 1);
  if (e.key === "ArrowRight") go(index + 1);
});
// Arrow keys also work anywhere on the page (unless typing in a field)
document.addEventListener("keydown", (e) => {
  if (e.target.closest && e.target.closest("input, textarea")) return;
  if (e.target === carousel) return;
  if (e.key === "ArrowLeft") go(index - 1);
  if (e.key === "ArrowRight") go(index + 1);
});
// Touch swipe
let startX = null;
carousel.addEventListener("touchstart", (e) => (startX = e.touches[0].clientX), { passive: true });
carousel.addEventListener("touchend", (e) => {
  if (startX === null) return;
  const dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
  startX = null;
});
// Pause while hovering
carousel.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hoverPause = true; });
carousel.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { hoverPause = false; elapsed = Math.min(elapsed, AUTO_SCROLL_MS * 0.5); } });

go(0);
requestAnimationFrame(tick);

