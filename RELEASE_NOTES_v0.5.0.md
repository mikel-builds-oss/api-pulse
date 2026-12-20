## What's New in v0.5.0

This release adds reporting formats, config validation, and live monitoring features while keeping `api-pulse` zero-dependency on built-in Node.js 22+ APIs.

### Highlights
- **JUnit & Markdown output (`--format`):** Added `src/formatter.js` with `junit` XML output for CI test runners and `markdown` tables for summaries or pull requests, alongside `table` and `json`.
- **Config validation (`--validate`):** Added `src/validator.js` to check endpoint configs for missing URLs, invalid HTTP methods, and bad field types before making network requests.
- **Header checks & retry backoff:** Upgraded `src/checker.js` to validate response headers (`headerChecks`) and space out retries using exponential backoff (`retryDelayMs`).
- **Watch mode & failure webhooks (`--watch`, `--webhook`):** Added continuous polling with `--watch <seconds>` and optional JSON failure notifications via `--webhook <url>`.
- **More tests:** Added unit tests in `test/formatter.test.js` and `test/validator.test.js`.

### Quick Examples

```bash
# Validate a config file before running checks
node src/cli.js --validate endpoints.example.json

# Run checks and emit a Markdown summary
node src/cli.js endpoints.example.json --format markdown

# Poll every 15 seconds and post failures to a webhook
node src/cli.js endpoints.example.json --watch 15 --webhook [https://example.com/hook](https://example.com/hook)
```

**Full Changelog:** https://github.com/mikel-builds-oss/api-pulse/compare/v0.4.0...v0.5.0
