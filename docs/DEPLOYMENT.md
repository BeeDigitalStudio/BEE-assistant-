# BEE Assistant — Deployment Guide

## 1. Supabase (Database & Admin Authentication)

1. Create a new Supabase project.
2. In the **SQL Editor**, run:
   - [001_initial_schema.sql](../supabase/migrations/001_initial_schema.sql)
   - [002_seed_data.sql](../supabase/migrations/002_seed_data.sql)
3. Under **Authentication → Users**, create your administrator account(s).
4. Grant admin authorization via server-controlled `app_metadata` (never `user_metadata`):
   ```sql
   UPDATE auth.users
   SET raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}'::jsonb
   WHERE email = 'admin@yourdomain.com';
   ```
   (Optionally also list the email in `ADMIN_EMAILS` on the backend.)
5. Copy **Project URL**, **anon public key**, and **service_role key** (backend only!).

## 2. Backend Deployment (Render / Railway / Node.js Host)

- **Root directory**: `server`
- **Build command**: `npm install`
- **Start command**: `npm start`
- **Required environment variables**:
  - `NODE_ENV=production`
  - `PORT=5000` (or provider default)
  - `CLIENT_ORIGIN=https://your-vercel-domain.vercel.app`
  - `SESSION_SIGNING_SECRET=<64-char random hex>`
  - `SUPABASE_URL=...`
  - `SUPABASE_SERVICE_ROLE_KEY=...`
  - `SUPABASE_ANON_KEY=...`
  - `OPENAI_API_KEY=...`
  - `OPENAI_MODEL=gpt-4o-mini`
  - `ALLOW_IN_MEMORY_FALLBACK=false`
- Optional: `NOTIFICATION_WEBHOOK_URL` for Slack/Zapier/custom webhook alerts on new leads & escalations.
- Verify deployment via `GET https://your-api-domain/api/health`.

## 3. Frontend Deployment (Vercel)

- **Root directory**: `client`
- **Framework preset**: Vite
- **Build command**: `npm run build`
- **Output directory**: `dist`
- **SPA rewrites & security headers**: Included in `client/vercel.json`.
- **Environment variables (public only!)**:
  - `VITE_API_BASE_URL=https://your-api-domain/api`
  - `VITE_SUPABASE_URL=...`
  - `VITE_SUPABASE_ANON_KEY=...`

> **Security check**: Never add `OPENAI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, or `SESSION_SIGNING_SECRET` to Vercel/frontend environment variables.
