// Serves the built site the way Cloudflare does (src/_headers, src/_redirects, addresses without .html), for a look at it on this
// computer: node site/tools/serve.mjs, or npm run dev. PORT changes the port. check.mjs uses the same server.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
export const D = path.join(import.meta.dirname, '../dist');
const TYPE = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.xml': 'application/xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const headers = Object.fromEntries(fs.readFileSync(D + '/_headers', 'utf8').split('\n\n')[1].split('\n').filter(l => l.startsWith('  '))
  .map(l => [l.slice(2, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]).filter(([k]) => k !== 'Strict-Transport-Security'));
export const moved = new Map(fs.readFileSync(D + '/_redirects', 'utf8').split('\n').filter(l => l.startsWith('/')).map(l => l.split(' ')));
const decode = u => { try { return decodeURIComponent(u); } catch { return '/%'; } };

export const server = http.createServer((q, r) => {
  const u = decode(q.url.split('?')[0]);
  const to = moved.get(u) ?? (/\/index\.html$/.test(u) ? u.slice(0, -10) : u.endsWith('.html') ? u.slice(0, -5) : /^\/(fr|en)$/.test(u) ? u + '/' : null);
  if (to) return r.writeHead(307, { location: encodeURI(to) }).end();
  const f = [u.endsWith('/') ? u + 'index.html' : u, u + '.html'].map(x => path.join(D, x)).find(x => x.startsWith(D + path.sep) && fs.existsSync(x) && fs.statSync(x).isFile());
  r.writeHead(f ? 200 : 404, { ...headers, 'content-type': TYPE[path.extname(f ?? '404.html')] ?? 'text/plain' }).end(fs.readFileSync(f ?? D + '/404.html'));
});

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 3000);
  server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${port} is taken. Choose another one: PORT=${port + 1} npm run dev` : e.message); process.exit(1); });
  server.listen(port, '127.0.0.1', () => console.log(`The site is on http://localhost:${port} (Ctrl+C stops it)`));
}
