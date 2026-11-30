# Combo Support Catalog

A lightweight **vanilla** web app for browsing the Combo Support mobile-repair spare-parts
catalog. It fetches data **live** from the Combo Support server — no build step, no framework,
no bundled data.

- Browse by **category → brand → model**
- **Instant search** across every model, brand and category
- **Compatibility chips** — models joined with `=` are shown as interchangeable, with a
  `✓ verified` badge
- **Latest additions** feed
- **Dark / light** theme, fully responsive, shareable URLs (each category/brand has its own `#` link)

---

## Project structure

```
combosupport-catalog/
├── index.html          # markup + font/style/script links
├── css/
│   └── styles.css      # all styles + light/dark tokens
├── js/
│   ├── config.js       # API base URL + endpoints (edit this to repoint)
│   ├── api.js          # live fetch layer (+ last-good fallback)
│   ├── model.js        # parsing helpers (names, model strings)
│   ├── search.js       # flat search index
│   ├── views.js        # view renderers (home / category / brand / search)
│   └── app.js          # router, events, theme, refresh, init
├── assets/
│   └── favicon.svg
└── README.md
```

## Data source

The app reads three endpoints under the base in [`js/config.js`](js/config.js):

| Endpoint      | Returns                              |
|---------------|--------------------------------------|
| `data.php`    | `{ categories: [...], updates: [...] }` |
| `updates.php` | `{ updates: [ "...", ... ] }`        |
| `version.json`| `{ "version": "1.76" }`              |

To point the app at a different server or a proxy, change `API_BASE` in `js/config.js`.

---

## Running it

Because the app uses ES modules and `fetch`, open it through a **web server**, not by
double-clicking `index.html` (a `file://` page can't load modules or fetch).

```bash
# any one of these, from the project folder:
python -m http.server 5173        # then open http://localhost:5173
# or
npx serve .
# or
php -S localhost:5173
```

### ⚠️ CORS — important

The live endpoints on `combosupport.in` currently **do not send CORS headers**. That means:

- ✅ **If you host this app on `combosupport.in` itself** (same origin), live fetch works with
  zero changes.
- ❌ **If you host it on any other domain** (or run it on `localhost`), the browser will block
  the cross-origin fetch.

**Fix (if you control the server):** allow the data folder to be read cross-origin. For Apache,
add an `.htaccess` in `wp-content/uploads/appdatanew/`:

```apache
<IfModule mod_headers.c>
    Header set Access-Control-Allow-Origin "*"
</IfModule>
```

Or set the same header in Nginx / your CDN. After that, the app runs from any origin.

**No server access?** Put a tiny proxy in front (e.g. a Cloudflare Worker or a small PHP/Node
script that fetches the endpoint and adds the header), then set its URL as `API_BASE`.

---

## Deploying

It's static — drop the folder on any host:

- **Same domain (recommended):** upload to a subfolder of `combosupport.in`, e.g.
  `combosupport.in/catalog/`. Live data works immediately.
- **Netlify / Vercel / GitHub Pages / Cloudflare Pages:** deploy the folder as-is, but enable
  CORS on the data server first (see above).

No environment variables, no secrets — everything is public catalog data.
