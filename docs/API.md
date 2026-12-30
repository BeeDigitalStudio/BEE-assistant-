# BEE Assistant — REST API Reference

Base URL: `/api`

## Public Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | None | Service health & honest integration status (`storage`, `supabase`, `openai`, `notifications`) |
| `POST` | `/api/chat/session` | None | Create conversation session, persist welcome message, return `{ sessionId, sessionToken, assistant, messages }` |
| `POST` | `/api/chat/message` | `X-Chat-Token` | Send visitor message; runs safety guards, knowledge retrieval, OpenAI (or fallback), lead sync, and escalation check |
| `GET` | `/api/chat/history/:id` | `X-Chat-Token` | Retrieve messages & escalation state for the caller's own session UUID |
| `POST` | `/api/chat/escalate` | `X-Chat-Token` | Explicitly escalate conversation for human follow-up |
| `POST` | `/api/leads` | Optional `X-Chat-Token` | Submit project inquiry; computes score (0–100) and classification server-side |
| `GET` | `/api/knowledge` | None | Return active approved knowledge base entries |
| `GET` | `/api/knowledge/settings` | None | Return public-safe welcome message, availability, studio identity, and quick actions |

## Protected Administrator Endpoints

Every `/api/admin/*` route requires `Authorization: Bearer <supabase-access-token>` belonging to a user with `app_metadata.role === 'admin'` (or listed in `ADMIN_EMAILS`).

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/admin/analytics` | KPI counts, average score, conversion rates, breakdowns, recent items |
| `GET` | `/api/admin/leads` | Paginated leads with `search`, `service`, `status`, `classification` filters |
| `GET` | `/api/admin/leads/:id` | Lead profile, score explanation, linked conversation summary & transcript |
| `PATCH` | `/api/admin/leads/:id` | Update lead `status` and `internal_notes` |
| `GET` | `/api/admin/conversations` | List conversations (`escalated=true`, `status`, pagination) |
| `GET` | `/api/admin/conversations/:id` | Conversation detail, messages, and linked lead |
| `PATCH` | `/api/admin/conversations/:id` | Update conversation `status` / resolve escalation |
| `GET` | `/api/admin/knowledge` | List all knowledge entries (active and disabled) |
| `POST` | `/api/admin/knowledge` | Create a knowledge base entry |
| `PATCH` | `/api/admin/knowledge/:id` | Update content, category, keywords, order, or enable/disable |
| `DELETE` | `/api/admin/knowledge/:id` | Remove a knowledge base entry |
| `GET` | `/api/admin/settings` | Retrieve full assistant settings |
| `PATCH` | `/api/admin/settings` | Update welcome message, availability, studio metadata, notifications, retention |
