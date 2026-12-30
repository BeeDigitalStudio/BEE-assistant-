# BEE Assistant — BEE Digital Studio

Production-ready AI-powered website customer support, lead qualification, and administrator dashboard built for **BEE Digital Studio**.

## Key Features

- **Luxury Brand Showcase & Floating Chat Widget** (`/`): Minimal dark-emerald and gold aesthetic (`#101713`, `#19251E`, `#D6B66E`, `#426B50`, `#F5F2E9`, `#A6AEA5`), responsive across desktop, tablet, and mobile, with keyboard navigation, typing indicators, timestamps, quick replies, session persistence, graceful error handling, and an optional progressive project inquiry drawer.
- **Grounded AI Engine**: Server-side OpenAI integration (`gpt-4o-mini` configurable) using structured JSON responses validated with Zod, strictly constrained to approved BEE Digital Studio knowledge. Includes prompt-injection blocking, credential-leak protection, single-question lead discovery, automatic human handover detection, and a transparent `knowledge_fallback` mode when `OPENAI_API_KEY` is not yet configured.
- **Deterministic Lead Qualification (0–100)**: Server-authoritative scoring (service 20, business 15, budget 15, timeline 15, contact 20, description 15) with classifications (`High-priority lead`, `Potential lead`, `Early-stage inquiry`) and itemized score explanations persisted in PostgreSQL.
- **Protected Admin Dashboard** (`/admin`): Supabase Auth login, KPI overview, searchable/filterable leads pipeline with status updates and internal notes, conversation transcripts with escalated-only filter & resolution controls, Knowledge Base CRUD (with enable/disable toggle), and Assistant Settings.
- **Supabase PostgreSQL & RLS**: Complete schema with UUID keys, foreign keys, indexes, constraints, `updated_at` triggers, and strict Row Level Security.

## Quick Start (Local Development)

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment Variables
Copy the example files and fill in your credentials:
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```
- **With Supabase + OpenAI**: Paste your credentials into `server/.env` and public Supabase keys into `client/.env`, and run `supabase/migrations/001_initial_schema.sql` and `002_seed_data.sql` in Supabase.
- **Local UI preview without credentials**: Set `ALLOW_IN_MEMORY_FALLBACK=true` in `server/.env` (development only — ignored in production). The chat widget will use the seeded BEE Digital Studio knowledge base and explicitly report `storage: "memory"` and `openai: "not_configured"` via `/api/health`.

### 3. Run Backend & Frontend
```bash
# Terminal 1 (http://localhost:5000)
npm run dev:server

# Terminal 2 (http://localhost:5173)
npm run dev:client
```

### 4. Run Tests & Production Build
```bash
npm test
npm run build
```

## Documentation
- [Architecture](docs/ARCHITECTURE.md)
- [REST API Reference](docs/API.md)
- [Deployment Guide](docs/DEPLOYMENT.md)

## Security Highlights
- Zero API keys or privileged credentials in frontend code.
- HMAC-SHA256 signed visitor session tokens prevent cross-conversation access (IDOR).
- Server-side lead scoring ignores any client-submitted score or status.
- Admin routes enforce Supabase Auth JWT + server-controlled `app_metadata.role === 'admin'`.
- Helmet headers, strict CORS, tiered rate limiting, Zod validation, and structured redacted logging.
