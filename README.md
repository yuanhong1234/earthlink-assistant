# Earthlink Assistant

A private Telegram executive coordination assistant for Earthlink NTU. Only M0/M1 is implemented: configuration, private-user authentication, polling, three commands, database initialization and health checks. Commitment management and reminders are future work.

Requires Node.js 22+, npm and Git. Run `npm ci` and `npm test`. The development dependency `@google/clasp` is pinned in the lockfile; see the [official guide](https://github.com/google/clasp). Never commit credentials or local clasp configuration.

See [setup](docs/setup.md), [architecture](docs/architecture.md), [schema](docs/schema.md), and [roadmap](docs/roadmap.md). Apps Script code is in `src/`; local tests are in `tests/`.
