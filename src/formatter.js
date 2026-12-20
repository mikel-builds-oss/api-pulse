import fs from 'node:fs';

function escapeXml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function formatJunit(results) {
  const failures = results.filter((r) => !r.ok).length;
  const totalTime = (results.reduce((sum, r) => sum + (r.latencyMs || 0), 0) / 1000).toFixed(3);
  const cases = results.map((r) => {
    const time = ((r.latencyMs || 0) / 1000).toFixed(3);
    const name = escapeXml(r.name);
    if (r.ok) {
      return `    <testcase classname="api-pulse" name="${name}" time="${time}" />`;
    }
    const msg = escapeXml(r.error || 'Check failed');
    return [
      `    <testcase classname="api-pulse" name="${name}" time="${time}">`,
      `      <failure message="${msg}">${msg}</failure>`,
      `    </testcase>`,
    ].join('\n');
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<testsuite name="api-pulse" tests="${results.length}" failures="${failures}" time="${totalTime}">`,
    ...cases,
    '</testsuite>',
  ].join('\n');
}

export function formatMarkdown(results) {
  const passed = results.filter((r) => r.ok).length;
  const header = `### api-pulse Report (${passed}/${results.length} passed)\n\n| Endpoint | Result | Status | Latency | Attempts | Error |\n| :--- | :---: | :---: | :---: | :---: | :--- |`;
  const rows = results.map((r) => {
    const status = r.status ?? 'ERR';
    const result = r.ok ? 'PASS' : 'FAIL';
    const err = r.error ? r.error.replaceAll('|', '\\|') : '';
    return `| ${r.name} | ${result} | ${status} | ${r.latencyMs}ms | ${r.attempts} | ${err} |`;
  });
  return [header, ...rows].join('\n');
}
