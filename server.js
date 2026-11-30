// Zero-dependency dev server for local use.
//   node server.js   →   http://localhost:5173
//
// It does two jobs:
//   1. serves the static files (index.html, css, js, assets)
//   2. proxies  /api/<endpoint>  to the Combo Support server, server-side,
//      so the browser never makes a cross-origin request and CORS can't block it.
//
// In production on combosupport.in you don't need this — the page is same-origin
// with the data. This is only to make `localhost` work during development.

const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 5173;
const ROOT = __dirname;
const UPSTREAM = "https://combosupport.in/wp-content/uploads/appdatanew/";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

function proxy(reqPath, res) {
  const target = UPSTREAM + reqPath.replace(/^\/api\//, "");
  https.get(target, { headers: { Accept: "application/json", "User-Agent": "combosupport-dev" } }, (up) => {
    res.writeHead(up.statusCode || 502, {
      "Content-Type": up.headers["content-type"] || "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-store",
    });
    up.pipe(res);
  }).on("error", (e) => {
    res.writeHead(502, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "proxy failed", detail: e.message }));
  });
}

function serveStatic(reqPath, res) {
  let rel = decodeURIComponent(reqPath.split("?")[0]);
  if (rel === "/") rel = "/index.html";
  const file = path.join(ROOT, path.normalize(rel));
  if (!file.startsWith(ROOT)) { res.writeHead(403); res.end("Forbidden"); return; }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404, { "Content-Type": "text/plain" }); res.end("Not found: " + rel); return; }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream" });
    res.end(buf);
  });
}

http.createServer((req, res) => {
  if (req.url.startsWith("/api/")) proxy(req.url, res);
  else serveStatic(req.url, res);
}).listen(PORT, () => {
  console.log(`Combo Support dev server → http://localhost:${PORT}`);
  console.log(`Proxying /api/* → ${UPSTREAM}`);
});
