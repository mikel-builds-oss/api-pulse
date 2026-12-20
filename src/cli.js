#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { readFile } from 'node:fs/promises';
import { checkEndpoint } from './checker.js';
import { fromOpenApi } from './openapi.js';
import { formatJunit, formatMarkdown } from './formatter.js';
import { validateConfig } from './validator.js';

const pkg = JSON.parse(
  (await readFile(new URL('../package.json', import.meta.url), 'utf8')).replace(/^\uFEFF/, ''),
);

const { values, positionals } = parseArgs({
  options: {
    help: { type: 'boolean', short: 'h', default: false },
    version: { type: 'boolean', short: 'v', default: false },
    json: { type: 'boolean', default: false },
    format: { type: 'string', short: 'f', default: 'table' },
    concurrency: { type: 'string', short: 'c', default: '5' },
    validate: { type: 'boolean', default: false },
    watch: { type: 'string', short: 'w' },
    webhook: { type: 'string' },
    'init-openapi': { type: 'string' },
    'base-url': { type: 'string', default: '' },
  },
  allowPositionals: true,
});

if (values.help) {
  console.log(`api-pulse v${pkg.version}

Usage: api-pulse [config-file] [options]

Options:
  -c, --concurrency <n>       Max parallel requests (default: 5)
  -f, --format <type>         Output format: table | json | junit | markdown
      --json                  Shortcut for --format json
      --validate              Validate config JSON without making requests
  -w, --watch <seconds>       Re-run checks every N seconds
      --webhook <url>         POST JSON summary to webhook when checks fail
      --init-openapi <file>   Generate config from an OpenAPI 3.x JSON file
      --base-url <url>        Override base URL for --init-openapi
  -v, --version               Show version number
  -h, --help                  Show this help message`);
  process.exit(0);
}

if (values.version) {
  console.log(pkg.version);
  process.exit(0);
}

if (values['init-openapi']) {
  try {
    const spec = JSON.parse(await readFile(values['init-openapi'], 'utf8'));
    console.log(JSON.stringify(fromOpenApi(spec, values['base-url']), null, 2));
    process.exit(0);
  } catch (err) {
    console.error(`Failed to read OpenAPI spec: ${err.message}`);
    process.exit(1);
  }
}

const configPath = positionals[0] || 'endpoints.example.json';
const concurrency = Math.max(1, Number(values.concurrency) || 5);
const outputFormat = values.json ? 'json' : values.format.toLowerCase();

let targets;
try {
  const raw = await readFile(configPath, 'utf8');
  targets = JSON.parse(raw.replace(/^\uFEFF/, ''));
} catch (err) {
  console.error(`Failed to read config "${configPath}": ${err.message}`);
  process.exit(1);
}

const validationErrors = validateConfig(targets);
if (validationErrors.length > 0) {
  console.error('Config validation failed:');
  for (const msg of validationErrors) console.error(`  - ${msg}`);
  process.exit(1);
}

if (values.validate) {
  console.log(`Config "${configPath}" is valid (${targets.length} endpoints).`);
  process.exit(0);
}

async function runOnce() {
  const results = [];
  for (let i = 0; i < targets.length; i += concurrency) {
    const batch = targets.slice(i, i + concurrency);
    results.push(...(await Promise.all(batch.map((t) => checkEndpoint(t)))));
  }

  if (outputFormat === 'json') {
    console.log(JSON.stringify(results, null, 2));
  } else if (outputFormat === 'junit') {
    console.log(formatJunit(results));
  } else if (outputFormat === 'markdown') {
    console.log(formatMarkdown(results));
  } else {
    console.table(results.map(({ name, ok, status, latencyMs, attempts, error }) => ({
      name,
      ok: ok ? 'PASS' : 'FAIL',
      status: status ?? 'ERR',
      latencyMs,
      attempts,
      error: error ?? '',
    })));
  }

  const failed = results.filter((r) => !r.ok);
  if (failed.length > 0 && values.webhook) {
    try {
      await fetch(values.webhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'api-pulse',
          version: pkg.version,
          total: results.length,
          failed: failed.length,
          failures: failed,
        }),
      });
    } catch (err) {
      console.error(`Webhook delivery failed: ${err.message}`);
    }
  }

  return failed.length === 0;
}

if (values.watch) {
  const seconds = Math.max(1, Number(values.watch) || 10);
  console.log(`Watching ${targets.length} endpoints every ${seconds}s (Ctrl+C to stop)...`);
  while (true) {
    await runOnce();
    await new Promise((r) => setTimeout(r, seconds * 1000));
  }
} else {
  const allOk = await runOnce();
  process.exit(allOk ? 0 : 1);
}
