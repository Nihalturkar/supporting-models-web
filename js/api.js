// Live data layer. Fetches the catalog straight from CONFIG.API_BASE.
import { CONFIG } from "./config.js";

const url = (path) => CONFIG.API_BASE.replace(/\/?$/, "/") + path;

async function getJSON(path) {
  const res = await fetch(url(path), { headers: { Accept: "application/json" }, cache: "no-store" });
  if (!res.ok) throw new Error(`${path} → HTTP ${res.status}`);
  return res.json();
}

/**
 * Fetch the full catalog live.
 * data.php carries `categories`; the richer `updates` feed comes from updates.php.
 * Returns: { categories, updates, version, source, fetchedAt }
 */
export async function fetchCatalog() {
  // data.php is the big one; updates + version are small and parallel.
  const [data, updates, version] = await Promise.allSettled([
    getJSON(CONFIG.ENDPOINTS.data),
    getJSON(CONFIG.ENDPOINTS.updates),
    getJSON(CONFIG.ENDPOINTS.version),
  ]);

  if (data.status !== "fulfilled") throw data.reason;

  const catalog = {
    categories: data.value.categories || [],
    updates:
      updates.status === "fulfilled" && Array.isArray(updates.value.updates)
        ? updates.value.updates
        : data.value.updates || [],
    version: version.status === "fulfilled" ? version.value.version : data.value.version || "",
    source: CONFIG.API_BASE.replace(/^https?:\/\//, "").replace(/\/$/, ""),
    fetchedAt: Date.now(),
  };

  if (CONFIG.CACHE_LAST_GOOD) {
    try { localStorage.setItem(CONFIG.CACHE_KEY, JSON.stringify(catalog)); } catch (_) {}
  }
  return catalog;
}

/** Last successful live response, if any (used only when a refresh fails). */
export function loadCached() {
  if (!CONFIG.CACHE_LAST_GOOD) return null;
  try {
    const raw = localStorage.getItem(CONFIG.CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) { return null; }
}
