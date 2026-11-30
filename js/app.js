// App entry: load live data, wire up the router, search, theme and refresh.
import { CONFIG } from "./config.js";
import { fetchCatalog, loadCached } from "./api.js";
import { buildIndex } from "./search.js";
import { viewHome, viewCategory, viewBrand, viewSearch, expandedUpdates } from "./views.js";

const app = document.getElementById("app");
const qEl = document.getElementById("q");
const clearBtn = document.getElementById("clearBtn");
const searchWrap = document.getElementById("searchWrap");
const refreshBtn = document.getElementById("refreshBtn");
const progress = document.getElementById("progress");
const banner = document.getElementById("banner");

let CATALOG = null;
let INDEX = [];

/* ---------- theme ---------- */
try {
  const t = localStorage.getItem(CONFIG.THEME_KEY);
  if (t) document.documentElement.setAttribute("data-theme", t);
} catch (_) {}
document.getElementById("themeBtn").addEventListener("click", () => {
  const cur = document.documentElement.getAttribute("data-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme:dark)").matches;
  const next = cur ? (cur === "dark" ? "light" : "dark") : (prefersDark ? "light" : "dark");
  document.documentElement.setAttribute("data-theme", next);
  try { localStorage.setItem(CONFIG.THEME_KEY, next); } catch (_) {}
});

/* ---------- banners ---------- */
function showBanner(kind, html) {
  banner.className = "banner " + kind;
  banner.innerHTML = html;
  banner.hidden = false;
}
function hideBanner() { banner.hidden = true; }

/* ---------- router ---------- */
function render() {
  if (!CATALOG) return;
  const q = qEl.value.trim();
  if (q.length >= 2) { app.innerHTML = viewSearch(CATALOG, INDEX, q); return; }

  const hash = location.hash.replace(/^#/, "");
  let m;
  if (!hash || hash === "home") app.innerHTML = viewHome(CATALOG);
  else if ((m = hash.match(/^c(\d+)b(\d+)$/))) app.innerHTML = viewBrand(CATALOG, +m[1], +m[2]);
  else if ((m = hash.match(/^c(\d+)$/))) app.innerHTML = viewCategory(CATALOG, +m[1]);
  else app.innerHTML = viewHome(CATALOG);
}

function go(hash) {
  if (location.hash === hash) render();
  else location.hash = hash;
}

/* ---------- data loading ---------- */
async function load(isRefresh) {
  progress.hidden = false;
  refreshBtn.classList.add("spin");
  try {
    CATALOG = await fetchCatalog();
    INDEX = buildIndex(CATALOG);
    hideBanner();
    render();
  } catch (err) {
    const cached = loadCached();
    if (cached) {
      CATALOG = cached;
      INDEX = buildIndex(CATALOG);
      render();
      showBanner("warn",
        `<span>⚠️ <b>Live fetch failed.</b> Showing last saved data${cached.fetchedAt ? " from " + new Date(cached.fetchedAt).toLocaleString() : ""}.</span>` +
        `<button id="retryBtn" type="button">Retry</button>`);
    } else {
      app.innerHTML =
        `<div class="empty"><div class="big">⚠️</div><b>Couldn’t load the live catalog.</b><br>` +
        `<small>${esc(err.message || err)}</small><br>` +
        `This usually means the data server isn’t reachable or isn’t sending CORS headers (see README).` +
        `<br><button id="retryBtn2" type="button">Try again</button></div>`;
    }
  } finally {
    progress.hidden = true;
    refreshBtn.classList.remove("spin");
  }
}

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

/* ---------- events ---------- */
let searchT;
qEl.addEventListener("input", () => {
  searchWrap.classList.toggle("has-val", !!qEl.value);
  clearTimeout(searchT);
  searchT = setTimeout(render, 120);
});
clearBtn.addEventListener("click", () => {
  qEl.value = ""; searchWrap.classList.remove("has-val"); qEl.focus(); render();
});
window.addEventListener("hashchange", () => {
  if (qEl.value.trim().length >= 2) { qEl.value = ""; searchWrap.classList.remove("has-val"); }
  render(); window.scrollTo(0, 0);
});
refreshBtn.addEventListener("click", () => load(true));

// Delegated clicks: navigation, expand-updates, retry.
document.addEventListener("click", (e) => {
  const retry = e.target.closest("#retryBtn, #retryBtn2");
  if (retry) { load(true); return; }

  const upd = e.target.closest("[data-all-updates]");
  if (upd) {
    const box = document.getElementById("upd");
    if (box) box.innerHTML = expandedUpdates(CATALOG);
    upd.remove();
    return;
  }

  const el = e.target.closest("[data-go]");
  if (el) {
    if (qEl.value.trim()) { qEl.value = ""; searchWrap.classList.remove("has-val"); }
    go(el.getAttribute("data-go"));
  }
});

load(false);
