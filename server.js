// Honeymoon planner: local server at http://localhost:4748, bound to 127.0.0.1 only.
// Serves the same site GitHub Pages does, plus local-only data the public copy never has:
//   /local/bookings.json  private/bookings.json (what's booked, totals, when it charges, cancel-by dates)
//   /fh/api/...           the wedding & honeymoon fund in Finance Hub (http://127.0.0.1:4747), through a short
//                         allowlist. The Money tab is the fund's only screen; Finance Hub keeps the data.
// No dependencies: plain Node. Run with `node server.js`, or install the background service with
// scripts/install-autostart.sh.
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number(process.env.PORT || 4748);
const HOST = '127.0.0.1';
const ROOT = __dirname;
const BOOKINGS = path.join(ROOT, 'private', 'bookings.json');
const FINANCE_HUB_PORT = 4747;
// What the Money tab may ask Finance Hub for. Anything else gets a 404.
const FH_ROUTES = [
  ['GET', /^\/api\/funds\/wedding-honeymoon$/],
  ['GET', /^\/api\/transactions$/],
  ['POST', /^\/api\/funds\/wedding-honeymoon\/(transactions|ignore)$/],
  ['POST', /^\/api\/fund-entries\/\d+\/received$/],
  ['PATCH', /^\/api\/fund-entries\/\d+$/],
  ['DELETE', /^\/api\/fund-entries\/\d+$/],
  ['DELETE', /^\/api\/fund-transactions\/[^/]+$/],
];
// Only answer to our own address: blocks other sites (DNS rebinding) from reading the private feeds.
const ALLOWED_HOSTS = new Set([`127.0.0.1:${PORT}`, `localhost:${PORT}`]);
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
};

function send(res, status, body, type, headers) {
  res.writeHead(status, { 'Content-Type': type || 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff', ...headers });
  res.end(body);
}
const json = (res, status, obj) => send(res, status, JSON.stringify(obj), 'application/json; charset=utf-8', { 'Cache-Control': 'no-store' });

// Pass an allowed request through to Finance Hub, server to server. Finance Hub only answers to
// Host localhost:4747 and wants X-Finance-Hub on changes; we add both here. Changes from the page must
// carry X-Planner: 1, which another website can't send without a preflight this server never approves.
function financeHub(req, res, url) {
  const p = url.pathname.slice('/fh'.length);
  if (!FH_ROUTES.some(([m, re]) => m === req.method && re.test(p))) return json(res, 404, { error: 'Not available from the planner' });
  if (req.method !== 'GET' && req.headers['x-planner'] !== '1') return json(res, 403, { error: 'Forbidden' });
  const chunks = [];
  let size = 0;
  req.on('data', (c) => { size += c.length; if (size > 65536) req.destroy(); else chunks.push(c); });
  req.on('end', () => {
    const body = Buffer.concat(chunks);
    const out = http.request({
      host: '127.0.0.1', port: FINANCE_HUB_PORT, method: req.method, path: p + url.search, timeout: 15000,
      headers: { Host: `localhost:${FINANCE_HUB_PORT}`, 'X-Finance-Hub': '1', 'Content-Type': 'application/json', 'Content-Length': body.length },
    }, (r) => {
      res.writeHead(r.statusCode, { 'Content-Type': r.headers['content-type'] || 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      r.pipe(res);
    });
    out.on('timeout', () => out.destroy(new Error('timeout')));
    out.on('error', () => { if (!res.headersSent) json(res, 502, { error: 'Finance Hub is not reachable at localhost:4747' }); else res.end(); });
    out.end(body);
  });
}

// The site's own files: top level only, known types only. Never dotfiles, private/, scripts/, logs/ or notes.
function serveFile(res, pathname) {
  let name;
  try { name = decodeURIComponent(pathname.slice(1)) || 'index.html'; } catch { return send(res, 400, 'Bad request'); }
  if (name.includes('/') || name.includes('\\') || name.startsWith('.')) return send(res, 404, 'Not found');
  const ext = path.extname(name).toLowerCase();
  if (!TYPES[ext]) return send(res, 404, 'Not found');
  fs.readFile(path.join(ROOT, name), (err, buf) => {
    if (err) return send(res, 404, 'Not found');
    send(res, 200, buf, TYPES[ext], { 'Cache-Control': ext === '.html' ? 'no-store' : 'max-age=3600' });
  });
}

const server = http.createServer((req, res) => {
  if (!ALLOWED_HOSTS.has(req.headers.host || '')) return send(res, 403, 'Forbidden');
  const url = new URL(req.url, 'http://localhost');
  const { pathname } = url;
  if (pathname.startsWith('/fh/')) return financeHub(req, res, url);
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed');
  if (pathname === '/local/status') return json(res, 200, { ok: true });
  if (pathname === '/local/bookings.json') {
    return fs.readFile(BOOKINGS, 'utf8', (err, s) => {
      if (err) return json(res, 404, { error: 'private/bookings.json not found' });
      try { json(res, 200, JSON.parse(s)); } catch (e) { json(res, 500, { error: `private/bookings.json is not valid JSON: ${e.message}` }); }
    });
  }
  serveFile(res, pathname);
});

server.listen(PORT, HOST, () => console.log(`${new Date().toISOString()} Honeymoon planner at http://localhost:${PORT}`));
