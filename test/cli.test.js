import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8').replace(/^\uFEFF/, ''),
);

test('CLI --help prints usage and exits 0', () => {
  const out = execFileSync(process.execPath, ['src/cli.js', '--help'], { encoding: 'utf8' });
  assert.match(out, /Usage: api-pulse/);
  assert.match(out, /--concurrency/);
});

test('CLI --version prints current package.json version', () => {
  const out = execFileSync(process.execPath, ['src/cli.js', '--version'], { encoding: 'utf8' }).trim();
  assert.equal(out, pkg.version);
});
