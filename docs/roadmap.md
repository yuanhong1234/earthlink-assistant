# Roadmap and acceptance

- M0: repository, security decisions, setup, schemas and local test harness; review and run tests.
- M1: configuration, authenticated private polling, commands, initialization and health checks; test locally and manually in a development project.
- M2: seed the 14 confirmed portfolio names and manage workstreams; test uniqueness and persistence.
- M3: structured capture of commitments, personal actions, check-ins and deadlines; test validation and manual fallback.
- M4: milestone progression and explicit resolution; test transitions and audit history.
- M5: briefings, urgent reminders, snoozes and persistent overdue/missed items; test time boundaries and repeats.
- M6: optional AI interpretation with confirmation and fallback; test failure, privacy and cost limits.

## M0/M1 acceptance (development)

The live results below were reported by the project owner; local automated tests use mocks and do not establish live behavior.

- [x] Repository foundation, documentation and local automated tests.
- [x] Script Properties configured, Telegram user ID retrieved and authorized.
- [x] Database initialized and health check passed.
- [x] `/start`, `/help` and `/ping` passed in development.
- [x] One-minute development polling trigger and automatic Telegram delivery passed.
- [x] Deployed source matches the local six files; temporary `diagnoseConfig` is absent (read-only comparison).
- [ ] Initialize twice with existing records and confirm preservation in the live spreadsheet.
- [ ] Verify unauthorized private, group and callback interactions in the live environment.
- [ ] Verify retry suppression, delivery failure recovery and lock contention in the live environment.
- [ ] Verify sanitized execution logs and development/production isolation in the live environment.
- [ ] Review actual account quotas and monitor sustained trigger usage.

The owner resolved a configuration error caused by an incomplete authorized-user property. Do not record property values in the repository. M2 remains outside this milestone.
