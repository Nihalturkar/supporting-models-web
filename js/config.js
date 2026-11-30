// Central configuration for the Combo Support catalog app.
// Change API_BASE if you move the backend, or point it at a proxy.

export const CONFIG = {
  // Source of the live data. Must be reachable from the browser (same origin,
  // or a server that sends CORS headers — see README).
  API_BASE: "https://combosupport.in/wp-content/uploads/appdatanew/",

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
