// Central configuration for the Combo Support catalog app.
// Change API_BASE if you move the backend, or point it at a proxy.

// Direct source of the live data (used in production).
const DIRECT = "https://combosupport.in/wp-content/uploads/appdatanew/";

// On localhost we route through the bundled dev proxy (`node server.js`) at /api/,
// which fetches the data server-side so the browser never hits CORS.
const host = location.hostname;
const onLocalhost =
  host === "localhost" || host === "127.0.0.1" || host === "0.0.0.0" ||
  host === "10.0.2.2" || host.endsWith(".local") || location.protocol === "file:";

export const CONFIG = {
  // Reachable from the browser: same origin in production, or the dev proxy locally.
  API_BASE: onLocalhost ? "/api/" : DIRECT,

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
