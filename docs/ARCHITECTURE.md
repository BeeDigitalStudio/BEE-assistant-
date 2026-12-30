# BEE Assistant — System Architecture

## 1. Overview
**BEE Assistant** is a production-oriented, AI-powered customer support and lead generation platform built for **BEE Digital Studio**. It consists of three decoupled tiers:

1. **Client (`client/`)**: React + Vite + Tailwind CSS + Axios + Zod single-page application hosting both:
   - The **BEE Digital Studio** luxury showcase website with the floating **BEE Assistant** chat widget (`/`).
   - The protected **Administrator Dashboard** (`/admin`) for lead qualification tracking, escalated conversations, knowledge management, and assistant settings.
2. **Server (`server/`)**: Modular Express.js REST API implementing Zod validation, Helmet security headers, CORS restrictions, tiered rate limiting, HMAC-signed visitor session tokens, Supabase JWT + admin role verification, server-side deterministic lead scoring, prompt-injection sanitization, and OpenAI structured JSON integration.
3. **Database & Auth (`supabase/`)**: Supabase PostgreSQL with UUID primary keys, relational integrity, updated_at triggers, indexes, check constraints, and strict Row Level Security (RLS), paired with Supabase Auth for administrators.

## 2. Repository Layout

```text
assistant/
├── package.json
├── README.md
├── docs/
│   ├── ARCHITECTURE.md
│   ├── API.md
│   └── DEPLOYMENT.md
├── supabase/
│   └── migrations/
│       ├── 001_initial_schema.sql
│       └── 002_seed_data.sql
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── src/
│   │   ├── config/          # env, logger, supabase, openai
│   │   ├── controllers/     # HTTP handlers
│   │   ├── middleware/      # securityHeaders, rateLimiter, validate, auth, visitorSession, errorHandler
│   │   ├── prompts/         # Grounded system prompt & guardrails
│   │   ├── repositories/    # Supabase + explicit test/dev memory adapters
│   │   ├── routes/          # Express route definitions
│   │   ├── services/        # chat, ai, lead, knowledge, settings, analytics, notification
│   │   ├── utils/           # ApiError, asyncHandler, sanitize, leadScoring, sessionToken
│   │   ├── validators/      # Zod request/response schemas
│   │   ├── app.js
│   │   └── server.js
│   └── tests/               # Node test runner + Supertest integration/security tests
└── client/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── vercel.json
    └── src/
        ├── api/             # Axios client & domain API modules
        ├── components/      # common, showcase, chat, admin
        ├── config/          # brand tokens, env validation
        ├── hooks/           # useChat, useAuth
        ├── schemas/         # Zod schemas
        ├── utils/           # formatters, session storage
        └── tests/           # Vitest unit/component tests
```

## 3. Security & Data Access Model

- **Zero secrets in frontend**: `OPENAI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `SESSION_SIGNING_SECRET` live exclusively on the backend.
- **Visitor session isolation**: `POST /api/chat/session` issues a random UUID `sessionId` and an HMAC-SHA256 signed `sessionToken`. Both `POST /api/chat/message`, `POST /api/chat/escalate`, and `GET /api/chat/history/:id` verify the token matches `:id` using timing-safe comparison.
- **Server-side lead scoring**: The backend ignores any client-submitted `score`, `classification`, `role`, or `isAdmin` fields. Qualification scores (0–100) and explanations are computed exclusively in `server/src/utils/leadScoring.js`.
- **Supabase RLS**: Public (`anon`) roles have zero read/write access to `conversations`, `messages`, `leads`, or private `assistant_settings`. Only active rows in `knowledge_base` are readable by `anon`. Admin routes require a valid Supabase Auth JWT whose `app_metadata.role === 'admin'` (or whose email is in the server-side `ADMIN_EMAILS` allowlist).
- **Prompt injection & guardrails**: Incoming messages are normalized, stripped of control characters, checked for common override/secret-exfiltration patterns, and wrapped in delimited user blocks. The OpenAI response is validated with Zod and post-checked to ensure no sensitive secrets leak.
- **Honest integration states**: When `OPENAI_API_KEY` is unconfigured, the AI service explicitly flags responses as `mode: "knowledge_fallback"` using approved knowledge-base entries rather than fabricating answers. When `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY` are unconfigured in production, the server fails closed (`503`/startup error). Explicit non-persistent memory mode is only enabled for local dev (`ALLOW_IN_MEMORY_FALLBACK=true`) or automated tests (`NODE_ENV=test`), and is surfaced in `/api/health`.

## 4. Phased Execution Plan

| Phase | Scope | Status |
|---|---|---|
| 1 | Project initialization, architecture docs, tooling | In Progress |
| 2 | Supabase PostgreSQL schema, constraints, indexes, RLS, seed data | Pending |
| 3 | Modular Express backend, middleware, repositories, REST API | Pending |
| 4 | OpenAI structured integration, knowledge engine, handover detection | Pending |
| 5 | Floating luxury BEE Assistant chat widget & BEE showcase site | Pending |
| 6 | Protected Administrator Dashboard (Overview, Leads, Conversations, KB, Settings) | Pending |
| 7 | Automated testing, security audit, production build & deployment docs | Pending |
