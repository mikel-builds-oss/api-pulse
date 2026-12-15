#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { checkEndpoint } from './checker.js';

function parseArgs(argv) {
  const args = argv.slice(2);
  let configPath = 'endpoints.example.json';
  let jsonOutput = false;
  let concurrency = 5;

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--json') {
      jsonOutput = true;
    } else if (arg === '--concurrency' && args[i + 1]) {
      concurrency = Math.max(1, Number(args[i + 1]) || 5);
      i += 1;
    } else if (!arg.startsWith('-')) {
      configPath = arg;
    }
  }

  return { configPath, jsonOutput, concurrency };
}

async function runWithConcurrency(items, limit, worker) {
  const results = new Array(items.length);
  let nextIndex = 0;

  async function next() {
    while (nextIndex < items.length) {
      const current = nextIndex;
      nextIndex += 1;
      results[current] = await worker(items[current]);
    }
  }

  const runners = Array.from({ length: Math.min(limit, items.length) }, next);
  await Promise.all(runners);
  return results;
}

const { configPath, jsonOutput, concurrency } = parseArgs(process.argv);

try {
  const raw = await readFile(configPath, 'utf8');
  const targets = JSON.parse(raw);

  if (!Array.isArray(targets) || targets.length === 0) {
    console.error('Config must be a non-empty JSON array of endpoints.');
    process.exit(1);
  }

  const results = await runWithConcurrency(targets, concurrency, checkEndpoint);
  const passed = results.filter((r) => r.ok).length;
  const failed = results.length - passed;

  if (jsonOutput) {
    console.log(JSON.stringify({ passed, failed, total: results.length, results }, null, 2));
  } else {
    console.table(
      results.map((r) => ({
        Name: r.name,
        Status: r.ok ? 'PASS' : 'FAIL',
        HTTP: r.status ?? '-',
        Latency: `${r.latencyMs}ms`,
        Tries: r.attempts,
        Details: r.error ?? 'OK',
      })),
    );
    console.log(`Summary: ${passed}/${results.length} passed, ${failed} failed.`);
  }

  process.exit(failed > 0 ? 1 : 0);
} catch (err) {
  console.error(`Failed to run check: ${err.message}`);
  process.exit(1);
}