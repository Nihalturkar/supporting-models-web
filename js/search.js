// Flat search index over every model entry.
import { cleanName } from "./model.js";

/** Build a flat index: one record per model, with a lowercase haystack. */
export function buildIndex(catalog) {
  const index = [];
  catalog.categories.forEach((c, ci) => {
    const catName = cleanName(c.name);
    (c.brands || []).forEach((b, bi) => {
      const brandName = cleanName(b.name);
      (b.models || []).forEach((model) => {
        index.push({
          ci, bi, catName, brandName, model,
          hay: (model + " " + b.name + " " + c.name).toLowerCase(),
        });
      });
    });
  });
  return index;
}

/** Return up to `limit` records whose haystack contains the query. */
export function search(index, query, limit = 400) {
  const q = query.toLowerCase();
  const out = [];
  for (let i = 0; i < index.length && out.length < limit; i++) {
    if (index[i].hay.indexOf(q) > -1) out.push(index[i]);
  }
  return out;
}
