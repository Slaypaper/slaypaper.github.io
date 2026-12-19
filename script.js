// ---- CUSTOMIZE HERE ------------------------------------------------------
// Edit, add, or remove feature announcements. Each one becomes a slide.
const FEATURES = [
  { tag: "New", icon: "✨", title: "Welcome to Slaypaper", text: "Beta v0.1 is live. This is a placeholder announcement you can edit.", gradient: "linear-gradient(135deg,#3a1c8f,#c4306f)" },
  { tag: "Coming soon", icon: "🚀", title: "Big features on the way", text: "Describe an upcoming feature here. Short and punchy works best.", gradient: "linear-gradient(135deg,#0f4c81,#7c5cff)" },
  { tag: "Update", icon: "🛠️", title: "Under construction", text: "We're building things out. Expect changes, rough edges, and fast progress.", gradient: "linear-gradient(135deg,#7a2a14,#e8a13a)" },
  { tag: "Community", icon: "💬", title: "Your feedback matters", text: "Tell us what you want to see next. Add a link or contact here later.", gradient: "linear-gradient(135deg,#0d6b57,#2bb3a3)" },
];
const CHANGELOG = [
  { version: "Beta v0.1", date: "2026-12-19", notes: ["Moved to Beta", "Big hero-style feature carousel at the top", "Light and dark mode", "Logo in the top left", "Version and changelog section"] },
  { version: "Alpha v1", date: "2026-12-19", notes: ["First template build", "Auto-scrolling feature announcements", "Colour themes and font setting"] },
];
const AUTO_SCROLL_MS = 5000; // time per slide
// --------------------------------------------------------------------------

const track = document.getElementById("track");
const dotsEl = document.getElementById("dots");
const bar = document.getElementById("bar");
const pauseBtn = document.getElementById("pause");
const carousel = document.getElementById("carousel");

let index = 0, paused = false, elapsed = 0, last = performance.now();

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
  if (!paused) {
    elapsed += dt;
    if (elapsed >= AUTO_SCROLL_MS) go(index + 1);
  }
  bar.style.width = (elapsed / AUTO_SCROLL_MS) * 100 + "%";
  requestAnimationFrame(tick);
}

document.getElementById("prev").onclick = () => go(index - 1);
document.getElementById("next").onclick = () => go(index + 1);
pauseBtn.onclick = () => {
  paused = !paused;
  pauseBtn.innerHTML = paused ? "&#9654;" : "&#10073;&#10073;";
  pauseBtn.setAttribute("aria-label", paused ? "Resume auto scroll" : "Pause auto scroll");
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
carousel.addEventListener("mouseenter", () => { if (!pauseBtn.dataset.manual) paused = true; });
carousel.addEventListener("mouseleave", () => { if (pauseBtn.innerHTML.includes("10073")) paused = false; });

document.getElementById("year").textContent = new Date().getFullYear();
go(0);
requestAnimationFrame(tick);

// ---- Settings: colour theme + font (saved in this browser) ---------------
const THEMES = {
  Sunset: { accent: "#ff4d8d", accent2: "#7c5cff" },
  Ocean:  { accent: "#22d3ee", accent2: "#3b82f6" },
  Forest: { accent: "#34d399", accent2: "#84cc16" },
  Candy:  { accent: "#f472b6", accent2: "#fb923c" },
  Mono:   { accent: "#9ca3af", accent2: "#4b5563" },
};
const root = document.documentElement;
const swatches = document.getElementById("swatches");
const settings = document.getElementById("settings");
const settingsBtn = document.getElementById("settingsBtn");
const save = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const load = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };

function applyTheme(name) {
  const t = THEMES[name] || THEMES.Sunset;
  root.style.setProperty("--accent", t.accent);
  root.style.setProperty("--accent2", t.accent2);
  [...swatches.children].forEach((b) => b.classList.toggle("active", b.title === name));
  save("theme", name);
}
function applyFont(f) {
  root.dataset.font = f;
  document.querySelectorAll("#fonts button").forEach((b) => b.classList.toggle("active", b.dataset.font === f));
  save("font", f);
}
Object.entries(THEMES).forEach(([name, t]) => {
  const b = document.createElement("button");
  b.title = name; b.setAttribute("aria-label", name + " theme");
  b.style.background = `linear-gradient(135deg, ${t.accent}, ${t.accent2})`;
  b.onclick = () => applyTheme(name);
  swatches.appendChild(b);
});
document.querySelectorAll("#fonts button").forEach((b) => (b.onclick = () => applyFont(b.dataset.font)));
settingsBtn.onclick = () => {
  settings.hidden = !settings.hidden;
  settingsBtn.setAttribute("aria-expanded", String(!settings.hidden));
};
function applyMode(m) {
  root.dataset.mode = m;
  document.querySelectorAll("#modes button").forEach((b) => b.classList.toggle("active", b.dataset.mode === m));
  save("mode", m);
}
document.querySelectorAll("#modes button").forEach((b) => (b.onclick = () => applyMode(b.dataset.mode)));
applyMode(load("mode") || "dark");
applyTheme(load("theme") || "Sunset");
applyFont(load("font") || "google");

// ---- Changelog -----------------------------------------------------------
const clEl = document.getElementById("changelogList");
CHANGELOG.forEach((c) => {
  const d = document.createElement("div");
  d.className = "card cl";
  const h = document.createElement("h3");
  h.textContent = c.version + " \u00b7 " + c.date;
  const ul = document.createElement("ul");
  c.notes.forEach((n) => { const li = document.createElement("li"); li.textContent = n; ul.appendChild(li); });
  d.append(h, ul);
  clEl.appendChild(d);
});
