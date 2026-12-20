export function fromOpenApi(spec, baseUrlOverride = '') {
  const serverUrl = baseUrlOverride || spec.servers?.[0]?.url || 'http://localhost:3000';
  const targets = [];
  for (const [route, methods] of Object.entries(spec.paths || {})) {
    for (const [method, op] of Object.entries(methods)) {
      const upper = method.toUpperCase();
      if (!['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD'].includes(upper)) continue;
      const okCode = Object.keys(op.responses || {}).find((c) => c.startsWith('2'));
      targets.push({
        name: op.summary || `${upper} ${route}`,
        url: `${serverUrl.replace(/\/$/, '')}${route}`,
        method: upper,
        expectedStatus: okCode ? Number(okCode) : 200,
        timeoutMs: 5000,
      });
    }
  }
  return targets;
}
