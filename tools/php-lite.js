/*
 * php-lite: lets LOCAL STAGING assemble pages from /partials the way the live
 * server's PHP does. It understands only the few PHP commands the pages and
 * partials use, and stops with a clear error on anything else (so a page that
 * would behave differently on live is caught here first):
 *
 *   <?php $name = 'text'; ?>                 set a text setting
 *   <?php $name = ['a', 'b']; ?>             set a list
 *   <?php $name = $other ?? 'text'; ?>      use $other if the page set it, else 'text'
 *   <?php include __DIR__ . '/partials/header.php'; ?>   (also require / _once)
 *   <?= $name ?>                             print a setting
 *   <?= cur('key') ?>                        ' aria-current="page"' if key is in $current
 *   // comments and slash-star comments
 *
 * partials/_init.php is real PHP for the live server (cache headers + cur());
 * here it is skipped and cur() is built in.
 *
 * Use from the terminal to see an assembled page:
 *   node tools/php-lite.js about.html
 */

const fs = require('fs');
const path = require('path');

const STR = String.raw`'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"`;

function unquote(s) {
  const q = s[0];
  const body = s.slice(1, -1);
  return q === "'" ? body.replace(/\\(['\\])/g, '$1') : body.replace(/\\(["\\$])/g, '$1').replace(/\\n/g, '\n');
}

function fail(file, msg) {
  throw new Error(`php-lite: ${msg} (in ${path.relative(process.cwd(), file)})`);
}

function evalPath(expr, file) {
  // __DIR__ . '/x/y.php'   or   '/abs/path' (rare)
  const tok = new RegExp(`\\s*(__DIR__|${STR})\\s*(\\.|$)`, 'y');
  let out = '';
  let m;
  while (tok.lastIndex < expr.length && (m = tok.exec(expr))) {
    out += m[1] === '__DIR__' ? path.dirname(file) : unquote(m[1]);
    if (!m[2]) break;
  }
  if (!m || tok.lastIndex < expr.trim().length) fail(file, `cannot read include path: ${expr}`);
  return path.normalize(out);
}

function runStatements(code, file, vars, out, depth) {
  code = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/[^\n]*/g, '$1');
  // split on ; outside quotes
  const stmts = [];
  let cur = '';
  const re = new RegExp(`${STR}|;|[^'";]+`, 'g');
  let m;
  while ((m = re.exec(code))) {
    if (m[0] === ';') { stmts.push(cur.trim()); cur = ''; } else cur += m[0];
  }
  if (cur.trim()) stmts.push(cur.trim());

  for (const st of stmts) {
    if (!st) continue;
    let mm;
    if ((mm = st.match(new RegExp(`^\\$(\\w+)\\s*=\\s*(${STR})$`)))) {
      vars[mm[1]] = unquote(mm[2]);
    } else if ((mm = st.match(new RegExp(`^\\$(\\w+)\\s*=\\s*\\$(\\w+)\\s*\\?\\?\\s*(${STR})$`)))) {
      // $a = $b ?? 'default';  (page-level override with a fallback)
      vars[mm[1]] = mm[2] in vars ? vars[mm[2]] : unquote(mm[3]);
    } else if ((mm = st.match(/^\$(\w+)\s*=\s*\[([\s\S]*)\]$/))) {
      const items = mm[2].match(new RegExp(STR, 'g')) || [];
      const rest = mm[2].replace(new RegExp(STR, 'g'), '').replace(/[\s,]/g, '');
      if (rest) fail(file, `unsupported list: ${st}`);
      vars[mm[1]] = items.map(unquote);
    } else if ((mm = st.match(/^(?:include|require)(?:_once)?\s*\(?\s*([\s\S]+?)\s*\)?$/))) {
      const target = evalPath(mm[1], file);
      if (path.basename(target) === '_init.php') { // live-only setup; copy its defaults
        if (!Array.isArray(vars.current)) vars.current = [];
        if (!('home' in vars)) vars.home = '/';
        continue;
      }
      if (!fs.existsSync(target)) fail(file, `included file not found: ${target}`);
      out.push(render(target, vars, depth + 1));
    } else {
      fail(file, `unsupported PHP: ${st}`);
    }
  }
}

function echoExpr(expr, file, vars) {
  expr = expr.trim().replace(/;$/, '').trim();
  let mm;
  if ((mm = expr.match(/^\$(\w+)$/))) {
    if (!(mm[1] in vars)) fail(file, `setting $${mm[1]} is not set`);
    return String(vars[mm[1]]);
  }
  if ((mm = expr.match(new RegExp(`^cur\\(\\s*(${STR})\\s*\\)$`)))) {
    const list = vars.current || [];
    return list.includes(unquote(mm[1])) ? ' aria-current="page"' : '';
  }
  fail(file, `unsupported <?= ${expr} ?>`);
}

function render(file, vars = {}, depth = 0) {
  if (depth > 10) fail(file, 'includes nested too deep');
  const src = fs.readFileSync(file, 'utf8');
  const out = [];
  let i = 0;
  const tag = /<\?(php\b|=)([\s\S]*?)\?>(\n)?/g;
  let m;
  while ((m = tag.exec(src))) {
    out.push(src.slice(i, m.index));
    if (m[1] === '=') {
      out.push(echoExpr(m[2], file, vars)); // like PHP, a newline right after ?> is dropped
    } else {
      runStatements(m[2], file, vars, out, depth);
    }
    i = m.index + m[0].length;
  }
  out.push(src.slice(i));
  return out.join('');
}

module.exports = { render };

if (require.main === module) {
  const file = process.argv[2];
  if (!file) { console.error('usage: node tools/php-lite.js <page.html>'); process.exit(1); }
  process.stdout.write(render(path.resolve(file)));
}
