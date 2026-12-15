# api-pulse

[![CI](https://github.com/mikel-builds-oss/api-pulse/actions/workflows/ci.yml/badge.svg)](https://github.com/mikel-builds-oss/api-pulse/actions/workflows/ci.yml)

Zero-dependency Node.js CLI to monitor HTTP endpoints with status checks, latency budgets, retries, JSON assertions, and machine-readable output.

## Usage

```bash
npm start

node src/cli.js ./my-apis.json --concurrency 3 --jsonnpm start