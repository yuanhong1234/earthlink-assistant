# Database schema

Headers are listed in order. IDs are stable opaque strings, never row numbers; future writers should generate UUIDs and enforce uniqueness. Dates are ISO 8601 UTC strings. Relationships and constraints are application-enforced design contracts for future writers, not validation implemented in M1. Initialization creates missing sheets and headers and checks existing headers without overwriting records. Back up before migrations.

| Sheet | Fields: type and constraints |
|---|---|
| Users | id: UUID PK; telegram_user_id: unique required decimal string; created_at: timestamp |
| Portfolios | id: UUID PK; name: required unique text; created_at: timestamp |
| Workstreams | id: UUID PK; portfolio_id: required FK Portfolios.id; name: required text; status: text; created_at: timestamp |
| Commitments | id: UUID PK; workstream_id: optional FK Workstreams.id; type: required enum commitment/personal_action/check_in/deadline; description: required text; status: required text; due_at, next_checkin_at: optional timestamps; created_at, updated_at: timestamps |
| ReminderLog | id: UUID PK; commitment_id: FK Commitments.id; kind: text; sent_at: timestamp; outcome: text |
| ActivityLog | id: UUID PK; event: sanitized event code; occurred_at: timestamp |
| Sessions | id: UUID PK; user_id: FK Users.id; state: text; expires_at: timestamp |
| Settings | key: unique text PK; value: text; updated_at: timestamp; no credentials |
| ProcessedUpdates | update_id: Telegram decimal string, unique PK; processed_at: timestamp |

Only ProcessedUpdates is written by M1; other tables are empty placeholders. Escape untrusted strings before sheet writes, including whitespace followed by `=`, `+`, `-`, or `@`.
