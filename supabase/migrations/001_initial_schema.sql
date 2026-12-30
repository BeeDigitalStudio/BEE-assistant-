-- ============================================================================
-- BEE Assistant — Supabase PostgreSQL Initial Schema
-- Migration: 001_initial_schema.sql
--
-- Tables:
--   1. conversations
--   2. messages
--   3. leads
--   4. knowledge_base
--   5. assistant_settings
--
-- Security:
--   Strict Row Level Security (RLS) is enabled on every table.
--   Public (anon) roles cannot read or modify conversations, messages, leads,
--   or private assistant_settings. Only active knowledge_base entries are
--   publicly readable. Authenticated admins (app_metadata.role = 'admin')
--   receive full management access.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- Helper: automatically maintain updated_at timestamps
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- Helper: check whether the authenticated JWT belongs to an authorized admin
-- Uses app_metadata (server-controlled, never user-editable user_metadata)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin',
    FALSE
  );
$$;

-- ----------------------------------------------------------------------------
-- 1. conversations
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'escalated', 'closed')),
  is_escalated BOOLEAN NOT NULL DEFAULT FALSE,
  escalation_reason TEXT NULL
    CHECK (escalation_reason IS NULL OR char_length(escalation_reason) <= 1000),
  escalated_at TIMESTAMPTZ NULL,
  visitor_name TEXT NULL
    CHECK (visitor_name IS NULL OR char_length(visitor_name) <= 150),
  visitor_email TEXT NULL
    CHECK (
      visitor_email IS NULL
      OR visitor_email ~* '^[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}$'
    ),
  summary TEXT NULL
    CHECK (summary IS NULL OR char_length(summary) <= 2000),
  detected_intent TEXT NULL
    CHECK (detected_intent IS NULL OR char_length(detected_intent) <= 120),
  recommended_services TEXT[] NOT NULL DEFAULT '{}',
  channel TEXT NOT NULL DEFAULT 'web_widget'
    CHECK (channel IN ('web_widget', 'api')),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_conversations_status
  ON public.conversations (status);
CREATE INDEX IF NOT EXISTS idx_conversations_is_escalated
  ON public.conversations (is_escalated) WHERE is_escalated = TRUE;
CREATE INDEX IF NOT EXISTS idx_conversations_last_message_at
  ON public.conversations (last_message_at DESC);

DROP TRIGGER IF EXISTS trg_conversations_updated_at ON public.conversations;
CREATE TRIGGER trg_conversations_updated_at
  BEFORE UPDATE ON public.conversations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. messages
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL
    REFERENCES public.conversations (id) ON DELETE CASCADE,
  role TEXT NOT NULL
    CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL
    CHECK (char_length(content) >= 1 AND char_length(content) <= 8000),
  intent TEXT NULL
    CHECK (intent IS NULL OR char_length(intent) <= 120),
  ai_mode TEXT NULL
    CHECK (
      ai_mode IS NULL
      OR ai_mode IN ('openai', 'knowledge_fallback', 'system', 'quick_action')
    ),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation_created
  ON public.messages (conversation_id, created_at ASC);

DROP TRIGGER IF EXISTS trg_messages_updated_at ON public.messages;
CREATE TRIGGER trg_messages_updated_at
  BEFORE UPDATE ON public.messages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. leads
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NULL
    REFERENCES public.conversations (id) ON DELETE SET NULL,
  full_name TEXT NULL
    CHECK (full_name IS NULL OR char_length(full_name) <= 150),
  business_name TEXT NULL
    CHECK (business_name IS NULL OR char_length(business_name) <= 180),
  email TEXT NULL
    CHECK (
      email IS NULL
      OR email ~* '^[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}$'
    ),
  business_industry TEXT NULL
    CHECK (business_industry IS NULL OR char_length(business_industry) <= 120),
  required_service TEXT NULL
    CHECK (required_service IS NULL OR char_length(required_service) <= 160),
  project_description TEXT NULL
    CHECK (project_description IS NULL OR char_length(project_description) <= 4000),
  existing_website TEXT NULL
    CHECK (existing_website IS NULL OR char_length(existing_website) <= 500),
  budget_range TEXT NULL
    CHECK (budget_range IS NULL OR char_length(budget_range) <= 120),
  project_timeline TEXT NULL
    CHECK (project_timeline IS NULL OR char_length(project_timeline) <= 120),
  lead_score INTEGER NOT NULL DEFAULT 0
    CHECK (lead_score BETWEEN 0 AND 100),
  lead_classification TEXT NOT NULL DEFAULT 'Early-stage inquiry'
    CHECK (
      lead_classification IN (
        'High-priority lead',
        'Potential lead',
        'Early-stage inquiry'
      )
    ),
  score_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'New'
    CHECK (
      status IN ('New', 'Contacted', 'Qualified', 'Proposal Sent', 'Won', 'Lost')
    ),
  internal_notes TEXT NOT NULL DEFAULT ''
    CHECK (char_length(internal_notes) <= 5000),
  source TEXT NOT NULL DEFAULT 'chat_widget'
    CHECK (source IN ('chat_widget', 'inquiry_form', 'manual')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads (status);
CREATE INDEX IF NOT EXISTS idx_leads_required_service ON public.leads (required_service);
CREATE INDEX IF NOT EXISTS idx_leads_lead_score ON public.leads (lead_score DESC);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON public.leads (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_conversation_id ON public.leads (conversation_id);
CREATE INDEX IF NOT EXISTS idx_leads_email_lower ON public.leads (LOWER(email)) WHERE email IS NOT NULL;

DROP TRIGGER IF EXISTS trg_leads_updated_at ON public.leads;
CREATE TRIGGER trg_leads_updated_at
  BEFORE UPDATE ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. knowledge_base
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.knowledge_base (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL
    CHECK (category IN ('service', 'faq', 'business_info', 'policy', 'hosting', 'process')),
  title TEXT NOT NULL
    CHECK (char_length(title) >= 2 AND char_length(title) <= 200),
  content TEXT NOT NULL
    CHECK (char_length(content) >= 5 AND char_length(content) <= 4000),
  keywords TEXT[] NOT NULL DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_knowledge_base_active_category
  ON public.knowledge_base (is_active, category, sort_order ASC);

DROP TRIGGER IF EXISTS trg_knowledge_base_updated_at ON public.knowledge_base;
CREATE TRIGGER trg_knowledge_base_updated_at
  BEFORE UPDATE ON public.knowledge_base
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. assistant_settings
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.assistant_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key TEXT NOT NULL UNIQUE DEFAULT 'default'
    CHECK (setting_key = 'default'),
  welcome_message TEXT NOT NULL
    CHECK (char_length(welcome_message) >= 5 AND char_length(welcome_message) <= 1000),
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  availability_message TEXT NOT NULL DEFAULT 'Online — typically responds immediately.'
    CHECK (char_length(availability_message) <= 250),
  business_name TEXT NOT NULL DEFAULT 'BEE Digital Studio'
    CHECK (char_length(business_name) <= 150),
  business_tagline TEXT NOT NULL DEFAULT 'Creative Technology & Digital Craft'
    CHECK (char_length(business_tagline) <= 200),
  business_email TEXT NULL
    CHECK (
      business_email IS NULL
      OR business_email ~* '^[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}$'
    ),
  business_website TEXT NULL
    CHECK (business_website IS NULL OR char_length(business_website) <= 300),
  notification_email TEXT NULL
    CHECK (
      notification_email IS NULL
      OR notification_email ~* '^[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}$'
    ),
  notify_on_new_lead BOOLEAN NOT NULL DEFAULT TRUE,
  notify_on_escalation BOOLEAN NOT NULL DEFAULT TRUE,
  retention_days INTEGER NOT NULL DEFAULT 365
    CHECK (retention_days BETWEEN 30 AND 3650),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_assistant_settings_updated_at ON public.assistant_settings;
CREATE TRIGGER trg_assistant_settings_updated_at
  BEFORE UPDATE ON public.assistant_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_base ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assistant_settings ENABLE ROW LEVEL SECURITY;

-- conversations: admins only (visitors interact exclusively via verified Express API)
DROP POLICY IF EXISTS conversations_admin_all ON public.conversations;
CREATE POLICY conversations_admin_all ON public.conversations
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- messages: admins only
DROP POLICY IF EXISTS messages_admin_all ON public.messages;
CREATE POLICY messages_admin_all ON public.messages
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- leads: admins only
DROP POLICY IF EXISTS leads_admin_all ON public.leads;
CREATE POLICY leads_admin_all ON public.leads
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- knowledge_base: public can read active entries only; admins have full access
DROP POLICY IF EXISTS knowledge_base_public_read_active ON public.knowledge_base;
CREATE POLICY knowledge_base_public_read_active ON public.knowledge_base
  FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE);

DROP POLICY IF EXISTS knowledge_base_admin_all ON public.knowledge_base;
CREATE POLICY knowledge_base_admin_all ON public.knowledge_base
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- assistant_settings: admins only (public safe subset served via Express API)
DROP POLICY IF EXISTS assistant_settings_admin_all ON public.assistant_settings;
CREATE POLICY assistant_settings_admin_all ON public.assistant_settings
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
