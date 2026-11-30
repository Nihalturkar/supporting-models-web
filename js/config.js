// Central configuration for the Combo Support catalog app.
// Change API_BASE if you move the backend, or point it at a proxy.

// Direct source of the live data (used in production).
const DIRECT = "https://combosupport.in/wp-content/uploads/appdatanew/";

// Everywhere except combosupport.in itself, we go through a same-origin "/api/" proxy
// so the browser never makes a cross-origin request (CORS can't block it):
//   • local dev     → server.js proxies /api/*
//   • Netlify/Vercel → netlify.toml / vercel rewrite proxies /api/*
// Only when the page is served from combosupport.in do we fetch the data directly.
const host = location.hostname;
const onDataHost = host === "combosupport.in" || host.endsWith(".combosupport.in");

export const CONFIG = {
  // Reachable from the browser: the proxy by default, direct on the data's own host.
  API_BASE: onDataHost ? DIRECT : "/api/",

  ENDPOINTS: {
    data: "data.php",        // { categories:[...], updates:[...] }
    updates: "updates.php",  // { updates:[...] }
    version: "version.json", // { version:"1.76" }
  },

  // Keep the last successful live response in localStorage, so a failed refresh
  // can fall back to it instead of an empty screen. Set to false to disable.
  CACHE_LAST_GOOD: true,
  CACHE_KEY: "cs_last_good_v1",
  THEME_KEY: "cs_theme",
};
