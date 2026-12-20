const ALLOWED_METHODS = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']);

export function validateConfig(targets) {
  const errors = [];
  if (!Array.isArray(targets)) {
    return ['Config root must be a JSON array of endpoint objects.'];
  }
  targets.forEach((t, i) => {
    const label = t?.name || `index ${i}`;
    if (!t || typeof t !== 'object') {
      errors.push(`[${label}] Must be an object.`);
      return;
    }
    if (!t.url || typeof t.url !== 'string') {
      errors.push(`[${label}] Missing required string "url".`);
    }
    if (t.method && !ALLOWED_METHODS.has(String(t.method).toUpperCase())) {
      errors.push(`[${label}] Invalid HTTP method "${t.method}".`);
    }
    if (t.expectedStatus !== undefined && typeof t.expectedStatus !== 'number') {
      errors.push(`[${label}] "expectedStatus" must be a number.`);
    }
    if (t.maxLatencyMs !== undefined && t.maxLatencyMs !== null && typeof t.maxLatencyMs !== 'number') {
      errors.push(`[${label}] "maxLatencyMs" must be a number.`);
    }
    if (t.headerChecks !== undefined && (typeof t.headerChecks !== 'object' || Array.isArray(t.headerChecks))) {
      errors.push(`[${label}] "headerChecks" must be an object of header: expectedSubstring.`);
    }
  });
  return errors;
}
