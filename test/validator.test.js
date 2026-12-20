import test from 'node:test';
import assert from 'node:assert/strict';
import { validateConfig } from '../src/validator.js';

test('validateConfig accepts valid endpoint arrays', () => {
  const errs = validateConfig([
    { name: 'API', url: 'https://example.com', method: 'GET', expectedStatus: 200 },
  ]);
  assert.equal(errs.length, 0);
});

test('validateConfig catches missing url and invalid method', () => {
  const errs = validateConfig([
    { name: 'Broken', method: 'FETCH' },
  ]);
  assert.equal(errs.length, 2);
});
