// Helpers for parsing the catalog's string formats.

/** Strip a leading "5. " / "5) " numbering from a category or brand name. */
export function cleanName(name) {
  return String(name).replace(/^\s*\d+\s*[.)]\s*/, "").trim();
}

/** HTML-escape. */
export function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

/** Wrap matches of `hi` in <mark>. `text` must already be escaped. */
export function highlight(text, hi) {
  if (!hi) return text;
  try {
    const re = new RegExp("(" + hi.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig");
    return text.replace(re, "<mark>$1</mark>");
  } catch (_) { return text; }
}

/**
 * Parse one model entry, e.g.  "4. Redmi 10C = Redmi 10 2022 = Poco C40 ✅"
 * → { num:"4", verified:true, parts:[...], header:false, text:"..." }
 * Header rows look like "📱 Universal Tempered Glass List 📱".
 */
export function parseModel(raw) {
  let s = String(raw).trim();
  const verified = /[✅✔]/.test(s);
  s = s.replace(/[✅✔️]/g, "").trim();
  const header = /📱/.test(raw) || (/\blist\b/i.test(raw) && s.indexOf("=") === -1 && !/\d/.test(raw));
  let num = null;
  const m = s.match(/^(\d+)\s*[.)]\s*/);
  if (m) { num = m[1]; s = s.slice(m[0].length); }
  const parts = s.split("=").map((x) => x.trim()).filter(Boolean);
  return { num, verified, parts, header, text: s.replace(/📱/g, "").trim() };
}

/** Count model entries in a category. */
export function countModels(cat) {
  return (cat.brands || []).reduce((n, b) => n + (b.models || []).length, 0);
}
