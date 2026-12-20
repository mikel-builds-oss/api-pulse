import test from 'node:test';
import assert from 'node:assert/strict';
import { fromOpenApi } from '../src/openapi.js';

test('fromOpenApi converts OpenAPI paths into api-pulse targets', () => {
  const spec = {
    servers: [{ url: 'https://api.example.com' }],
    paths: {
      '/health': { get: { summary: 'Health', responses: { '200': {} } } },
      '/items': { post: { summary: 'Create item', responses: { '201': {} } } },
    },
  };
  const targets = fromOpenApi(spec);
  assert.equal(targets.length, 2);
  assert.equal(targets[0].url, 'https://api.example.com/health');
  assert.equal(targets[1].expectedStatus, 201);
});
