// Builds the settings panel and applies saved look-and-feel on every page.
(function () {
  const panel = document.createElement("aside");
  panel.id = "settings"; panel.className = "settings"; 
  panel.innerHTML = `
    <h3>Settings</h3>
    <p class="label">Mode</p>
    <div class="fonts" id="modes">
      <button data-mode="light">&#9728; Light</button>
      <button data-mode="dark">&#9790; Dark</button>
      <button data-mode="device">&#128187; Device</button>
    </div>
    <p class="label">Colour theme</p>
    <div class="swatches" id="swatches"></div>
    <p class="label">Font</p>
    <div class="fonts" id="fonts">
      <button data-font="google">Google Sans</button>
      <button data-font="times">Times New Roman</button>
    </div>`;
  document.body.appendChild(panel);
  const yr = document.getElementById("year");
  if (yr) yr.textContent = new Date().getFullYear();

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
function setOpen(open) {
  settings.classList.toggle("open", open);
  settingsBtn.setAttribute("aria-expanded", String(open));
}
settingsBtn.onclick = (e) => { e.stopPropagation(); setOpen(!settings.classList.contains("open")); };
// click anywhere outside the panel closes it; clicks inside keep it open
document.addEventListener("click", (e) => {
  if (!settings.contains(e.target)) setOpen(false);
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
let modeChoice = "light";
function applyMode(choice) {
  modeChoice = choice;
  const m = choice === "device" ? (darkQuery.matches ? "dark" : "light") : choice;
  root.dataset.mode = m;
  document.querySelectorAll("#modes button").forEach((b) => b.classList.toggle("active", b.dataset.mode === choice));
  save("mode", choice);
}
document.querySelectorAll("#modes button").forEach((b) => (b.onclick = () => applyMode(b.dataset.mode)));
darkQuery.addEventListener("change", () => { if (modeChoice === "device") applyMode("device"); });
applyMode(load("mode") || "light");
applyTheme(load("theme") || "Sunset");
applyFont(load("font") || "google");



  // ---- Page transitions: wipe across, then reveal the new page --------------
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const html = document.documentElement;
  if (html.classList.contains("is-entering")) {
    try { sessionStorage.removeItem("pt"); } catch (e) {}
    requestAnimationFrame(() => requestAnimationFrame(() => {
      html.classList.remove("is-entering");
      html.classList.add("is-revealing");
      setTimeout(() => html.classList.remove("is-revealing"), 700);
    }));
  }
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) html.classList.remove("is-leaving", "is-entering", "is-revealing");
  });
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || reduce || e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== "_self") return;
    if (a.hasAttribute("download")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return; // same page / #anchor
    e.preventDefault();
    try { sessionStorage.setItem("pt", "1"); } catch (err) {}
    html.classList.add("is-leaving");
    setTimeout(() => { location.href = a.href; }, 450);
  });
})();
