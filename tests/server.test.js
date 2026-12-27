import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer, resolveStaticPath, startServer } from '../src/server.js';
import { PROFILE } from '../public/data/profile.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

test('resolveStaticPath blocks directory traversal attempts', () => {
  assert.equal(resolveStaticPath(PUBLIC_DIR, '/../package.json'), null);
  assert.equal(resolveStaticPath(PUBLIC_DIR, '/%2e%2e/src/server.js'), null);
  assert.equal(resolveStaticPath(PUBLIC_DIR, '/'), path.join(PUBLIC_DIR, 'index.html'));
  assert.equal(resolveStaticPath(PUBLIC_DIR, '/css/tokens.css'), path.join(PUBLIC_DIR, 'css', 'tokens.css'));
});

test('profile config contains personal sections and projects', () => {
  assert.equal(PROFILE.name, 'Asadullah');
  assert.equal(PROFILE.email, 'l240663@lhr.nu.edu.pk');
  assert.ok(Array.isArray(PROFILE.projects.items) && PROFILE.projects.items.length >= 1);
  assert.ok(Array.isArray(PROFILE.craft.disciplines) && PROFILE.craft.disciplines.length === 4);
  assert.ok(Array.isArray(PROFILE.notes.entries) && PROFILE.notes.entries.length >= 3);
});

test('HTTP server serves HTML shell, assets, ETag 304, health check, and rejects traversal', async () => {
  const server = createServer({ publicDir: PUBLIC_DIR });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    assert.deepEqual(await healthRes.json(), { status: 'ok', service: 'asadullah-site' });

    const homeRes = await fetch(`${baseUrl}/`);
    assert.equal(homeRes.status, 200);
    assert.match(homeRes.headers.get('content-type') || '', /text\/html/);
    assert.equal(homeRes.headers.get('x-frame-options'), 'DENY');
    const html = await homeRes.text();
    assert.match(html, /Asadullah Mansoor — Developer/);

    const etag = homeRes.headers.get('etag');
    assert.ok(etag);
    const cachedRes = await fetch(`${baseUrl}/`, { headers: { 'If-None-Match': etag } });
    assert.equal(cachedRes.status, 304);

    for (const validator of [`"older", ${etag}`, `W/${etag}`, '*']) {
      const conditionalRes = await fetch(`${baseUrl}/`, {
        headers: { 'If-None-Match': validator }
      });
      assert.equal(conditionalRes.status, 304, `Expected 304 for ${validator}`);
    }

    const missingRes = await fetch(`${baseUrl}/css/does-not-exist.css`);
    assert.equal(missingRes.status, 404);

    const traversalStatus = await new Promise((resolve, reject) => {
      const req = http.get({ host: '127.0.0.1', port, path: '/%2e%2e/package.json' }, (res) => {
        res.resume();
        resolve(res.statusCode);
      });
      req.on('error', reject);
    });
    assert.equal(traversalStatus, 403);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('startServer falls back to the next free port when allowPortFallback is enabled', async () => {
  const blocker = createServer({ publicDir: PUBLIC_DIR });
  await new Promise((resolve) => blocker.listen(0, '127.0.0.1', resolve));
  const blockedPort = blocker.address().port;

  let started;
  try {
    await assert.rejects(
      startServer({ host: '127.0.0.1', port: blockedPort, allowPortFallback: false, publicDir: PUBLIC_DIR }),
      { code: 'EADDRINUSE' }
    );

    started = await startServer({
      host: '127.0.0.1',
      port: blockedPort,
      allowPortFallback: true,
      publicDir: PUBLIC_DIR
    });
    assert.ok(started.port > blockedPort);

    const res = await fetch(`http://127.0.0.1:${started.port}/api/health`);
    assert.equal(res.status, 200);
  } finally {
    if (started) {
      await new Promise((resolve) => started.server.close(resolve));
    }
    await new Promise((resolve) => blocker.close(resolve));
  }
});
