#!/usr/bin/env node
/*
 * Local staging server for basiltechsolutions.com
 * ------------------------------------------------
 * Preview the site on your Mac before uploading it to live.
 *
 *   Start:  node tools/staging-server.js        (or double-click tools/Start Staging.command)
 *   Open:   http://localhost:8000
 *   Stop:   Ctrl + C
 *
 * It copies the rules in .htaccess, so links behave like the live site:
 *   /about         -> serves about.html
 *   /about.html    -> 301 to /about
 *   /about/        -> 301 to /about
 *   /index(.html)  -> 301 to /
 *   /landing/...   -> 301 to /shopify-development/
 *   //shopify-dev  -> 301 to /shopify-dev (double slashes collapsed)
 *   unknown pages  -> 404.html
 *
 * FORMS ARE FAKED. Nothing is emailed, saved to the database or sent to the
 * Google Sheet. Submissions to handlers/*.php get a "success" reply and are
 * printed in this terminal, so you can test the form flow safely.
 *
 * PAGES ARE ASSEMBLED like on live: <?php include ... ?> lines pull in the shared
 * header, footer, forms etc. from /partials (tools/php-lite.js). Not for
 * shopify-development/, which is served exactly as stored.
 *
 * No install needed: it only uses Node's built-in modules.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
// Main-site pages are assembled from /partials like the live server's PHP does
// (see tools/php-lite.js). shopify-development/ is served exactly as stored.
const { render: renderPhp } = require('./php-lite');
const RAW_HTML_DIR = path.join(ROOT, 'shopify-development') + path.sep;
const USA_HTML_DIR = path.join(ROOT, 'shopify-development-usa') + path.sep;
const PORT = Number(process.env.PORT) || 8000;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

// Never served (same idea as the "BLOCK SENSITIVE" section of .htaccess, plus local-only folders)
const BLOCKED = /(^|\/)(\.env.*|\.user\.ini|php\.ini|\.git|\.vscode|\.claude|\.htaccess|tools|partials)(\/|$)/i;

// Fake replies for the PHP form handlers
const FAKE_HANDLERS = {
  'mail.php': { type: 'text/plain; charset=utf-8', body: 'Message sent successfully.' },
  'landing-consultation.php': { type: 'text/plain; charset=utf-8', body: 'Message sent successfully.' },
  'newsletter.php': {
    type: 'application/json; charset=utf-8',
    body: JSON.stringify({ status: 'success', message: 'Thank you for subscribing!' }),
  },
};

const isFile = (p) => { try { return fs.statSync(p).isFile(); } catch { return false; } };
const isDir = (p) => { try { return fs.statSync(p).isDirectory(); } catch { return false; } };

function redirect(res, location, query) {
  res.writeHead(301, { Location: location + (query || '') });
  res.end();
}

// Tracking that must never run locally (it would count test visits and fake
// Google Ads conversions in the LIVE accounts). Only the served copy is changed;
// the files on disk are untouched.
const TRACKING_HOSTS = /(www\.)?(googletagmanager\.com|google-analytics\.com|googleadservices\.com|connect\.facebook\.net|static\.hotjar\.com|www\.clarity\.ms)/gi;

const STAGING_BADGE = `
<div style="position:fixed;left:12px;bottom:12px;z-index:2147483647;background:#d92d20;color:#fff;
font:600 12px/1.2 system-ui,sans-serif;padding:7px 10px;border-radius:6px;box-shadow:0 2px 8px rgba(0,0,0,.25);
pointer-events:none">LOCAL STAGING · forms &amp; tracking off</div>`;

function sendFile(res, file, status = 200) {
  const ext = path.extname(file).toLowerCase();
  const headers = { 'Content-Type': TYPES[ext] || 'application/octet-stream' };
  // Always load the newest file on refresh (like the live .htaccess does for html/css/js)
  if (['.html', '.htm', '.css', '.js'].includes(ext)) headers['Cache-Control'] = 'no-cache, no-store, must-revalidate';

  if (ext === '.html' || ext === '.htm') {
    let html;
    try {
      html = file.startsWith(RAW_HTML_DIR) || file.startsWith(USA_HTML_DIR) ? fs.readFileSync(file, 'utf8') : renderPhp(file);
    } catch (err) {
      console.error('\n  ' + err.message);
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Page could not be assembled (local staging):\n\n' + err.message);
    }
    html = html.replace(TRACKING_HOSTS, 'tracking-blocked.invalid');
    html = html.includes('</body>') ? html.replace('</body>', STAGING_BADGE + '</body>') : html + STAGING_BADGE;
    res.writeHead(status, headers);
    return res.end(html);
  }

  res.writeHead(status, headers);
  fs.createReadStream(file).pipe(res);
}

function notFound(res) {
  const page = path.join(ROOT, '404.html');
  if (isFile(page)) return sendFile(res, page, 404);
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('404 Not Found');
}

function fakeForm(req, res, name) {
  let body = '';
  req.on('data', (chunk) => { body += chunk; if (body.length > 1e6) req.destroy(); });
  req.on('end', () => {
    const reply = FAKE_HANDLERS[name];
    console.log(`\n  [FAKE FORM] ${req.method} ${name} (nothing was sent or saved)`);
    if (body) console.log('  ' + summarize(body, req.headers['content-type'] || ''));
    if (!reply) {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('OK (local staging: PHP is not run)');
    }
    res.writeHead(200, { 'Content-Type': reply.type });
    res.end(reply.body);
  });
}

// Show form fields readably in the terminal (handles urlencoded and multipart/FormData)
function summarize(body, type) {
  try {
    if (type.includes('application/x-www-form-urlencoded')) {
      return JSON.stringify(Object.fromEntries(new URLSearchParams(body)));
    }
    if (type.includes('multipart/form-data')) {
      const fields = {};
      const re = /name="([^"]+)"\r\n\r\n([\s\S]*?)\r\n--/g;
      let m;
      while ((m = re.exec(body))) fields[m[1]] = m[2];
      return JSON.stringify(fields);
    }
  } catch { /* fall through */ }
  return body.slice(0, 500);
}

const server = http.createServer((req, res) => {
  // Double slashes in the path: //shopify-dev -> /shopify-dev (301, like .htaccess)
  const rawPath = req.url.split('?')[0];
  if (/\/\/+/.test(rawPath)) {
    const q = req.url.slice(rawPath.length);
    return redirect(res, rawPath.replace(/\/\/+/g, '/'), q);
  }
  const url = new URL(req.url, 'http://localhost');
  const query = url.search;
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { return notFound(res); }
  const rel = pathname.replace(/^\/+/, ''); // like Apache's per-directory match (no leading slash)

  if (BLOCKED.test(rel) || rel.split('/').includes('..')) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    return res.end('403 Forbidden');
  }

  // Fake PHP form handlers (anywhere under a handlers/ folder, e.g. /handlers/mail.php or /blog/handlers/mail.php)
  const php = rel.match(/(?:^|\/)handlers\/([^/]+\.php)$/i);
  if (php) return fakeForm(req, res, php[1].toLowerCase());
  if (/\.php$/i.test(rel)) return fakeForm(req, res, path.basename(rel).toLowerCase());


  // /index or /index.html -> /
  if (/^index(\.html)?$/i.test(rel)) return redirect(res, '/', query);

  // /landing and /landing/... -> /shopify-development/
  if (/^landing(\/.*)?$/.test(rel)) return redirect(res, '/shopify-development/', query);

  // Dedicated USA landing folder, with a canonical URL without a trailing slash.
  if (/^shopify-development\/shopify-development-usa(?:\.html)?\/?$/.test(rel)
      || /^shopify-development-usa\/(?:index(?:\.html)?)?\/?$/.test(rel)) {
    return redirect(res, '/shopify-development-usa', query);
  }
  if (rel === 'shopify-development-usa') {
    return sendFile(res, path.join(USA_HTML_DIR, 'index.html'));
  }

  // Renamed service page (11 Nov 2026): old slugs -> /ecommerce-growth-marketing
  if (/^(shopify-cro-growth|shopify-marketing-cro)(\.html)?\/?$/.test(rel)) return redirect(res, '/ecommerce-growth-marketing', query);

  // /about.html -> /about
  // (Google Search Console verification files are served as-is, like on live)
  if (/\.html$/i.test(rel) && !/^google[0-9a-f]+\.html$/i.test(rel)) return redirect(res, '/' + rel.replace(/\.html$/i, ''), query);

  const target = path.join(ROOT, rel);

  // /about/ -> /about (only when it is not a real folder)
  if (/.+\/$/.test(rel) && !isDir(target)) return redirect(res, '/' + rel.replace(/\/+$/, ''), query);

  // Clean URL: /about -> about.html
  if (rel && !isDir(target) && isFile(target + '.html')) return sendFile(res, target + '.html');

  // Folders: /blog -> /blog/ then blog/index.html (Apache does the same)
  if (isDir(target)) {
    if (rel && !pathname.endsWith('/')) return redirect(res, pathname + '/', query);
    const index = path.join(target, 'index.html');
    if (isFile(index)) return sendFile(res, index);
    res.writeHead(403, { 'Content-Type': 'text/plain' }); // Options -Indexes
    return res.end('403 Forbidden');
  }

  if (isFile(target)) return sendFile(res, target);
  return notFound(res);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n  Port ${PORT} is already in use. Staging may already be running at http://localhost:${PORT}`);
    console.error(`  Or start on another port:  PORT=8001 node tools/staging-server.js\n`);
  } else {
    console.error(err);
  }
  process.exit(1);
});

server.listen(PORT, () => {
  console.log('\n  Local staging is running');
  console.log(`  Open:  http://localhost:${PORT}`);
  console.log('  Forms are faked: nothing is emailed or saved.');
  console.log('  Stop:  Ctrl + C\n');
});
