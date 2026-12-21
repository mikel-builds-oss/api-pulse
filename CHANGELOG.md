# Changelog

## v0.5.1 (2026-12-21)
- Added `CHANGELOG.md` to track release history.
- Updated CI workflow to use `actions/checkout@v7` across Node.js 22, 24, and 26 LTS.
- Made `test/cli.test.js` read the version dynamically from `package.json`.

## v0.5.0
- Added `src/formatter.js` (`--format table | json | junit | markdown`).
- Added `src/validator.js` (`--validate` pre-flight config checks).
- Added `headerChecks`, exponential retry backoff (`retryDelayMs`), `--watch`, and `--webhook`.
- Added `test/formatter.test.js` and `test/validator.test.js`.

## v0.4.0
- Rewrote `README.md` with badges, CLI options, and OpenAPI examples.
- Added `CONTRIBUTING.md`, `SECURITY.md`, and bug report issue template.

## v0.3.3
- Added `src/openapi.js` (`--init-openapi` and `--base-url`).
- Updated CI matrix to Node.js 22, 24, and 26 LTS.
