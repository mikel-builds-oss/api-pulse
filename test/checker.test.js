import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { checkEndpoint, interpolateEnv } from '../src/checker.js';

function startTestServer(handler) {
  return new Promise((resolve) => {
    const server = http.createServer(handler);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({
        url: `http://127.0.0.1:${port}`,
        close: () => new Promise((r) => server.close(r)),
      });
    });
  });
}

test('interpolateEnv replaces ${VAR} placeholders recursively', () => {
  const input = {
    url: 'https://example.com/${STAGE}/health',
    headers: { Authorization: 'Bearer ${SECRET_TOKEN}' },
  };
  const out = interpolateEnv(input, { STAGE: 'prod', SECRET_TOKEN: 'abc123' });
  assert.equal(out.url, 'https://example.com/prod/health');
  assert.equal(out.headers.Authorization, 'Bearer abc123');
});

test('checkEndpoint passes valid status and nested JSON assertions', async () => {
  const srv = await startTestServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', meta: { version: 3 } }));
  });

  try {
    const result = await checkEndpoint({
      name: 'Local Health',
      url: srv.url,
      expectedStatus: 200,
      jsonChecks: [
        { path: 'status', equals: 'ok' },
        { path: 'meta.version', exists: true },
      ],
    });
    assert.equal(result.ok, true);
    assert.equal(result.status, 200);
    assert.equal(result.error, null);
  } finally {
    await srv.close();
  }
});

test('checkEndpoint retries flaky endpoints until success', async () => {
  let calls = 0;
  const srv = await startTestServer((req, res) => {
    calls += 1;
    res.writeHead(calls < 2 ? 503 : 200);
    res.end('ok');
  });

  try {
    const result = await checkEndpoint({
      url: srv.url,
      expectedStatus: 200,
      retries: 2,
    });
    assert.equal(result.ok, true);
    assert.equal(result.attempts, 2);
  } finally {
    await srv.close();
  }
});

test('checkEndpoint fails when JSON assertion mismatches', async () => {
  const srv = await startTestServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'degraded' }));
  });

  try {
    const result = await checkEndpoint({
      url: srv.url,
      jsonChecks: [{ path: 'status', equals: 'ok' }],
    });
    assert.equal(result.ok, false);
    assert.match(result.error, /expected "status" === "ok"/);
  } finally {
    await srv.close();
  }
});
