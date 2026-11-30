// View rendering. Each function returns an HTML string; app.js injects it.
import { esc, highlight, parseModel, cleanName, countModels } from "./model.js";
import { search } from "./search.js";

function footer(cat) {
  const when = cat.fetchedAt ? new Date(cat.fetchedAt).toLocaleString() : "";
  return `<div class="footer">Live data from <b>${esc(cat.source || "combosupport.in")}</b>` +
    (cat.version ? ` · v${esc(cat.version)}` : "") +
    (when ? ` · fetched ${esc(when)}` : "") +
    `.<br>Models grouped with “=” are interchangeable; <b>✓ verified</b> marks a confirmed match.</div>`;
}

function crumbs(parts) {
  let h = '<nav class="crumbs">';
  parts.forEach((p, i) => {
    if (i) h += '<span class="sep">/</span>';
    if (p.hash != null) h += `<button data-go="${esc(p.hash)}">${esc(p.label)}</button>`;
    else h += `<span class="cur">${esc(p.label)}</span>`;
  });
  return h + "</nav>";
}

function renderModel(raw, hi) {
  const p = parseModel(raw);
  if (p.header) return `<div class="mhead">📱 ${highlight(esc(p.text || raw), hi)}</div>`;
  let out = '<div class="mcard"><div class="top">';
  if (p.num) out += `<span class="mnum">${esc(p.num)}</span>`;
  if (p.parts.length > 1) {
    out += '<div class="chips">';
    p.parts.forEach((pt, i) => { out += `<span class="chip${i ? " eq" : ""}">${highlight(esc(pt), hi)}</span>`; });
    out += "</div>";
  } else {
    out += `<span class="single">${highlight(esc(p.parts[0] || p.text), hi)}</span>`;
  }
  if (p.verified) out += '<span class="vbadge">✓ verified</span>';
  out += "</div>";
  if (p.parts.length > 1) out += `<div class="eqnote">${p.parts.length} compatible / interchangeable</div>`;
  return out + "</div>";
}

function updItem(u) {
  let s = String(u), dt = "";
  const m = s.match(/\b(add|added)?\s*(\d{1,2}\/\d{1,2}\/\d{2,4})\s*$/i);
  if (m) { dt = m[2]; s = s.slice(0, m.index).replace(/\b(add|added)\s*$/i, "").trim(); }
  return `<div class="uitem"><span>🆕 ${esc(s)}</span>${dt ? `<span class="dt">${esc(dt)}</span>` : ""}</div>`;
}

export function viewHome(cat) {
  const cats = cat.categories;
  const nBrands = cats.reduce((n, c) => n + (c.brands || []).length, 0);
  const nModels = cats.reduce((n, c) => n + countModels(c), 0);
  let h = crumbs([{ label: "Home" }]);
  h += '<h1 class="ptitle">Mobile repair parts</h1>';
  h += `<p class="sub">Browse spare-parts compatibility by category, or search ${nModels.toLocaleString()} entries instantly.</p>`;
  h += '<div class="stats">' +
    `<div class="stat"><div class="n">${cats.length}</div><div class="l">Categories</div></div>` +
    `<div class="stat"><div class="n">${nBrands}</div><div class="l">Brands / types</div></div>` +
    `<div class="stat"><div class="n">${nModels.toLocaleString()}</div><div class="l">Models</div></div>` +
    "</div>";

  const ups = cat.updates || [];
  if (ups.length) {
    h += `<div class="eyebrow">Latest additions <span class="tag">${ups.length}</span></div>`;
    h += '<div class="upd" id="upd">';
    ups.slice(0, 6).forEach((u) => { h += updItem(u); });
    h += "</div>";
    if (ups.length > 6) h += `<button class="more" id="moreUpd" data-all-updates="1">Show all ${ups.length} updates ↓</button>`;
  }

  h += '<div class="eyebrow">Categories</div><div class="grid">';
  cats.forEach((c, i) => {
    h += `<button class="card" data-go="#c${i}">` +
      `<span class="ico">${esc(cleanName(c.name).slice(0, 2).toUpperCase())}</span>` +
      `<span class="mid"><span class="nm">${esc(cleanName(c.name))}</span>` +
      `<span class="mt">${(c.brands || []).length} brands · ${countModels(c)} models</span></span>` +
      '<span class="arw">›</span></button>';
  });
  h += "</div>" + footer(cat);
  return h;
}

export function expandedUpdates(cat) {
  return (cat.updates || []).map(updItem).join("");
}

export function viewCategory(cat, ci) {
  const c = cat.categories[ci];
  if (!c) return viewHome(cat);
  let h = crumbs([{ label: "Home", hash: "#home" }, { label: cleanName(c.name) }]);
  h += `<h2 class="ptitle">${esc(cleanName(c.name))}</h2>`;
  h += `<p class="sub">${(c.brands || []).length} brands · ${countModels(c)} model entries</p>`;
  h += '<div class="rows">';
  (c.brands || []).forEach((b, bi) => {
    h += `<button class="row" data-go="#c${ci}b${bi}">` +
      `<span class="nm">${esc(cleanName(b.name))}</span>` +
      `<span class="ct">${(b.models || []).length}</span>` +
      '<span class="arw">›</span></button>';
  });
  h += "</div>" + footer(cat);
  return h;
}

export function viewBrand(cat, ci, bi) {
  const c = cat.categories[ci];
  if (!c) return viewHome(cat);
  const b = (c.brands || [])[bi];
  if (!b) return viewCategory(cat, ci);
  let h = crumbs([
    { label: "Home", hash: "#home" },
    { label: cleanName(c.name), hash: "#c" + ci },
    { label: cleanName(b.name) },
  ]);
  h += `<h2 class="ptitle">${esc(cleanName(b.name))}</h2>`;
  h += `<p class="sub">${esc(cleanName(c.name))} · ${(b.models || []).length} entries</p>`;
  h += '<div class="models">';
  (b.models || []).forEach((mm) => { h += renderModel(mm, null); });
  return h + "</div>" + footer(cat);
}

export function viewSearch(cat, index, query) {
  const res = search(index, query);
  let h = crumbs([{ label: "Home", hash: "#home" }, { label: "Search" }]);
  h += `<h2 class="ptitle">“${esc(query)}”</h2>`;
  if (!res.length) {
    return h + `<div class="empty"><div class="big">🔍</div>No matches for <b>${esc(query)}</b>.<br>Try a model name, brand, or part type.</div>`;
  }
  h += `<p class="rmeta">${res.length}${res.length === 400 ? "+" : ""} match${res.length > 1 ? "es" : ""}</p>`;
  let lastKey = "";
  h += '<div class="models">';
  res.forEach((r) => {
    const key = r.ci + "|" + r.bi;
    if (key !== lastKey) {
      lastKey = key;
      h += `<div class="rgroup"><div class="rg-cb" data-go="#c${r.ci}b${r.bi}">` +
        `${esc(r.catName)} › <b>${esc(r.brandName)}</b></div></div>`;
    }
    h += renderModel(r.model, query);
  });
  return h + "</div>" + footer(cat);
}
