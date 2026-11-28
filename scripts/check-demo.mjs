import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const { default: worker } = await import(pathToFileURL(path.resolve('dist/server/index.js')));
const fetch = (route, method = 'GET') => worker.fetch(new Request('https://demo.test' + route, { method }));
const html = readFileSync('output/demo-web/index.html');
for (const route of ['/', '/trip', '/expense?id=example', '/new-trip', '/currencies', '/onboarding', '/onboarding/home', '/onboarding/location', '/onboarding/offline']) {
  const response = await fetch(route);
  assert.equal(response.status, 200, route);
  assert.equal(response.headers.get('Cross-Origin-Embedder-Policy'), 'credentialless');
  assert.equal(response.headers.get('Cross-Origin-Opener-Policy'), 'same-origin');
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), html, route);
}
let count = 0;
async function checkAssets(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) await checkAssets(filename);
    else {
      const route = '/' + path.relative('output/demo-web', filename).split(path.sep).join('/');
      const response = await fetch(route);
      assert.equal(response.status, 200, route);
      assert.deepEqual(Buffer.from(await response.arrayBuffer()), readFileSync(filename), route);
      if (route.endsWith('.wasm')) assert.equal(response.headers.get('Content-Type'), 'application/wasm');
      count++;
    }
  }
}
await checkAssets('output/demo-web');
assert.equal((await fetch('/missing.js')).status, 404);
assert.equal((await fetch('/trip', 'POST')).status, 405);
assert.equal(await (await fetch('/trip', 'HEAD')).text(), '');
console.log(`Demo checks passed: SPA routes, isolation headers, ${count} assets, 404/405, and HEAD.`);
