export function interpolateEnv(value, env = process.env) {
  if (typeof value === 'string') {
    return value.replace(/\$\{([A-Z0-9_]+)\}/gi, (_, key) => env[key] ?? '');
  }
  if (Array.isArray(value)) {
    return value.map((item) => interpolateEnv(item, env));
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, interpolateEnv(v, env)]),
    );
  }
  return value;
}

function getByPath(obj, dotPath) {
  if (!obj || typeof obj !== 'object' || !dotPath) return undefined;
  return dotPath.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
}

function evaluateJsonChecks(body, jsonChecks = []) {
  const failures = [];
  for (const check of jsonChecks) {
    const actual = getByPath(body, check.path);
    if (check.exists && actual === undefined) {
      failures.push(`missing "${check.path}"`);
    }
    if ('equals' in check && actual !== check.equals) {
      failures.push(`expected "${check.path}" === ${JSON.stringify(check.equals)}, got ${JSON.stringify(actual)}`);
    }
  }
  return failures;
}

function evaluateHeaderChecks(headers, headerChecks = {}) {
  const failures = [];
  for (const [key, expected] of Object.entries(headerChecks)) {
    const actual = headers.get(key.toLowerCase());
    if (actual === null) {
      failures.push(`missing header "${key}"`);
    } else if (!actual.toLowerCase().includes(String(expected).toLowerCase())) {
      failures.push(`header "${key}" ("${actual}") does not include "${expected}"`);
    }
  }
  return failures;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function attemptRequest(target) {
  const {
    url,
    method = 'GET',
    headers = {},
    body,
    expectedStatus = 200,
    maxLatencyMs = null,
    timeoutMs = 5000,
    jsonChecks = [],
    headerChecks = {},
  } = target;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const start = performance.now();

  try {
    const options = { method, headers, signal: controller.signal };
    if (body !== undefined && method !== 'GET' && method !== 'HEAD') {
      options.body = typeof body === 'string' ? body : JSON.stringify(body);
    }

    const response = await fetch(url, options);
    const latencyMs = Math.round(performance.now() - start);
    const reasons = [];

    if (response.status !== expectedStatus) {
      reasons.push(`status ${response.status} != ${expectedStatus}`);
    }
    if (typeof maxLatencyMs === 'number' && latencyMs > maxLatencyMs) {
      reasons.push(`latency ${latencyMs}ms > budget ${maxLatencyMs}ms`);
    }
    reasons.push(...evaluateHeaderChecks(response.headers, headerChecks));

    if (jsonChecks.length > 0) {
      const text = await response.text();
      try {
        const parsed = JSON.parse(text);
        reasons.push(...evaluateJsonChecks(parsed, jsonChecks));
      } catch {
        reasons.push('response body is not valid JSON');
      }
    }

    return {
      ok: reasons.length === 0,
      status: response.status,
      latencyMs,
      error: reasons.length ? reasons.join('; ') : null,
    };
  } catch (err) {
    const latencyMs = Math.round(performance.now() - start);
    return {
      ok: false,
      status: null,
      latencyMs,
      error: err.name === 'AbortError' ? `timed out after ${timeoutMs}ms` : err.message,
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function checkEndpoint(rawTarget, env = process.env) {
  const target = interpolateEnv(rawTarget, env);
  const name = target.name || target.url;
  const retries = Math.max(0, Number(target.retries ?? 0));
  const retryDelayMs = Math.max(0, Number(target.retryDelayMs ?? 150));
  let attemptsUsed = 0;
  let lastResult = null;

  for (let i = 0; i <= retries; i += 1) {
    attemptsUsed = i + 1;
    lastResult = await attemptRequest(target);
    if (lastResult.ok) break;
    if (i < retries && retryDelayMs > 0) {
      await sleep(retryDelayMs * (2 ** i));
    }
  }

  return {
    name,
    url: target.url,
    attempts: attemptsUsed,
    ...lastResult,
  };
}
