import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

// Sites' static hosting does not forward _headers. Serve the export through
// a Worker so SQLite's isolation headers are present on every response.
const web = 'output/demo-web';
rmSync(web, { recursive: true, force: true });
execFileSync('npx', ['expo', 'export', '--platform', 'web', '--output-dir', web], { stdio: 'inherit' });
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.wasm': 'application/wasm', '.ttf': 'font/ttf', '.png': 'image/png', '.ico': 'image/x-icon' };
const assets = {};
function collect(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) collect(filename);
    else if (!entry.name.startsWith('_headers') && !entry.name.startsWith('_redirects')) {
      assets['/' + path.relative(web, filename).split(path.sep).join('/')] = [
        types[path.extname(filename)] ?? 'application/octet-stream',
        readFileSync(filename).toString('base64'),
      ];
    }
  }
}
collect(web);
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/server', { recursive: true });
writeFileSync('dist/server/index.js', `
const assets = ${JSON.stringify(assets)};
export default {
  fetch(request) {
    const headers = new Headers({
      'Cross-Origin-Embedder-Policy': 'credentialless',
      'Cross-Origin-Opener-Policy': 'same-origin',
      'X-Content-Type-Options': 'nosniff',
    });
    if (!['GET', 'HEAD'].includes(request.method)) {
      headers.set('Allow', 'GET, HEAD');
      return new Response(null, { status: 405, headers });
    }
    const pathname = new URL(request.url).pathname;
    // Only application routes get the SPA fallback; missing assets must be 404.
    const route = /^\\/(?:trip|expense|new-trip|currencies|onboarding(?:\\/(?:home|location|offline))?)?\\/?$/.test(pathname);
    const asset = assets[pathname] ?? (route ? assets['/index.html'] : null);
    if (!asset) return new Response('Not found', { status: 404, headers });
    headers.set('Content-Type', asset[0]);
    headers.set('Cache-Control', pathname.startsWith('/_expo/') || pathname.startsWith('/assets/')
      ? 'public, max-age=31536000, immutable' : 'no-cache');
    const body = request.method === 'HEAD' ? null : Uint8Array.from(atob(asset[1]), c => c.charCodeAt(0));
    return new Response(body, { headers });
  },
};
`);
console.log(`Built demo Worker with ${Object.keys(assets).length} embedded assets.`);
