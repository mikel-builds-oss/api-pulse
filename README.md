# api-pulse

[![CI](https://github.com/mikel-builds-oss/api-pulse/actions/workflows/ci.yml/badge.svg)](https://github.com/mikel-builds-oss/api-pulse/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%3E%3D22.0.0-brightgreen.svg)](https://nodejs.org)

Zero-dependency Node.js CLI for API health checks, latency budgets, JSON assertions, environment variable interpolation, and OpenAPI 3.x config generation.

## Features

- **Zero external dependencies:** Uses only native Node.js 22+ APIs (`fetch`, `AbortController`, `node:util` `parseArgs`, `node:test`, `performance.now()`).
- **OpenAPI 3.x importer:** Generate a ready-to-run config directly from any OpenAPI JSON spec with `--init-openapi`.
- **Assertions & budgets:** Check expected HTTP status codes, max latency (`maxLatencyMs`), and nested JSON dot-paths (`jsonChecks`).
- **Secret-safe configs:** Interpolate `${VAR_NAME}` environment variables inside URLs, headers, and bodies.
- **CI-ready:** Supports retries, timeouts, `--concurrency`, machine-readable `--json` output, and exit codes (`0` pass, `1` fail).

## Quick Start

```bash
git clone [https://github.com/mikel-builds-oss/api-pulse.git](https://github.com/mikel-builds-oss/api-pulse.git)
cd api-pulse
npm start
```

Generate a config from an OpenAPI 3.x spec:

```bash
node src/cli.js --init-openapi openapi.json --base-url [https://api.example.com](https://api.example.com) > endpoints.json
```

Run tests:

```bash
npm test
```

## CLI Options

```bash
api-pulse [config-file] [options]

  -c, --concurrency <n>       Max parallel requests (default: 5)
      --json                  Output machine-readable JSON
      --init-openapi <file>   Generate config from an OpenAPI 3.x JSON file
      --base-url <url>        Override base URL for --init-openapi
  -v, --version               Show version number
  -h, --help                  Show help message
```

## Contributing & Security

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).

## License

MIT
