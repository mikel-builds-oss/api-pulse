import test from 'node:test';
import assert from 'node:assert/strict';
import { formatJunit, formatMarkdown } from '../src/formatter.js';

const sample = [
  { name: 'Health', ok: true, status: 200, latencyMs: 42, attempts: 1, error: null },
  { name: 'Orders', ok: false, status: 503, latencyMs: 210, attempts: 2, error: 'status 503 != 200' },
];

test('formatJunit produces valid testsuite XML with failure details', () => {
  const xml = formatJunit(sample);
  assert.match(xml, /tests="2" failures="1"/);
  assert.match(xml, /<failure message="status 503 != 200">/);
});

test('formatMarkdown outputs summary header and table rows', () => {
  const md = formatMarkdown(sample);
  assert.match(md, /1\/2 passed/);
  assert.match(md, /\| Health \| PASS \| 200 \| 42ms \|/);
  assert.match(md, /\| Orders \| FAIL \| 503 \| 210ms \|/);
});
