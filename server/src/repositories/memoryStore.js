import crypto from 'node:crypto';
import { APPROVED_KNOWLEDGE_SEED, DEFAULT_SETTINGS } from './seedData.js';

function nowIso() {
  return new Date().toISOString();
}

export function createMemoryStore() {
  const conversations = new Map();
  const messages = new Map(); // id -> msg
  const leads = new Map();
  const knowledge = new Map();

  for (const item of APPROVED_KNOWLEDGE_SEED) {
    const ts = nowIso();
    knowledge.set(item.id, { ...item, created_at: ts, updated_at: ts });
  }

  let settings = { ...DEFAULT_SETTINGS, created_at: nowIso(), updated_at: nowIso() };

  const sortByDateDesc = (arr, field = 'created_at') =>
    [...arr].sort((a, b) => new Date(b[field]) - new Date(a[field]));

  const sortByDateAsc = (arr, field = 'created_at') =>
    [...arr].sort((a, b) => new Date(a[field]) - new Date(b[field]));

  return {
    mode: 'memory',

    // Reset helper used in automated tests
    _reset() {
      conversations.clear();
      messages.clear();
      leads.clear();
      knowledge.clear();
      for (const item of APPROVED_KNOWLEDGE_SEED) {
        const ts = nowIso();
        knowledge.set(item.id, { ...item, created_at: ts, updated_at: ts });
      }
      settings = { ...DEFAULT_SETTINGS, created_at: nowIso(), updated_at: nowIso() };
    },

    // --- Conversations ---
    async createConversation(payload = {}) {
      const id = crypto.randomUUID();
      const ts = nowIso();
      const row = {
        id,
        status: payload.status || 'active',
        is_escalated: Boolean(payload.is_escalated),
        escalation_reason: payload.escalation_reason ?? null,
        escalated_at: payload.escalated_at ?? null,
        visitor_name: payload.visitor_name ?? null,
        visitor_email: payload.visitor_email ?? null,
        summary: payload.summary ?? null,
        detected_intent: payload.detected_intent ?? null,
        recommended_services: Array.isArray(payload.recommended_services)
          ? [...payload.recommended_services]
          : [],
        channel: payload.channel || 'web_widget',
        metadata: payload.metadata ? { ...payload.metadata } : {},
        last_message_at: ts,
        created_at: ts,
        updated_at: ts,
      };
      conversations.set(id, row);
      return { ...row };
    },

    async getConversationById(id) {
      const row = conversations.get(id);
      return row ? { ...row } : null;
    },

    async updateConversation(id, patch) {
      const existing = conversations.get(id);
      if (!existing) return null;
      const updated = {
        ...existing,
        ...patch,
        id: existing.id,
        updated_at: nowIso(),
      };
      conversations.set(id, updated);
      return { ...updated };
    },

    async listConversations({ status, escalatedOnly, page = 1, limit = 25 } = {}) {
      let rows = Array.from(conversations.values());
      if (status) rows = rows.filter((c) => c.status === status);
      if (escalatedOnly) rows = rows.filter((c) => c.is_escalated);
      rows = sortByDateDesc(rows, 'last_message_at');
      const total = rows.length;
      const offset = (page - 1) * limit;
      return {
        items: rows.slice(offset, offset + limit).map((c) => ({ ...c })),
        total,
        page,
        limit,
      };
    },

    // --- Messages ---
    async createMessage(payload) {
      const id = crypto.randomUUID();
      const ts = nowIso();
      const row = {
        id,
        conversation_id: payload.conversation_id,
        role: payload.role,
        content: payload.content,
        intent: payload.intent ?? null,
        ai_mode: payload.ai_mode ?? null,
        metadata: payload.metadata ? { ...payload.metadata } : {},
        created_at: ts,
        updated_at: ts,
      };
      messages.set(id, row);
      const conv = conversations.get(payload.conversation_id);
      if (conv) {
        conversations.set(conv.id, { ...conv, last_message_at: ts, updated_at: ts });
      }
      return { ...row };
    },

    async getMessagesByConversationId(conversationId, { limit = 100 } = {}) {
      const rows = Array.from(messages.values()).filter(
        (m) => m.conversation_id === conversationId
      );
      return sortByDateAsc(rows, 'created_at')
        .slice(-limit)
        .map((m) => ({ ...m }));
    },

    async countMessagesByConversation(conversationId) {
      let count = 0;
      for (const m of messages.values()) {
        if (m.conversation_id === conversationId) count += 1;
      }
      return count;
    },

    // --- Leads ---
    async createLead(payload) {
      const id = crypto.randomUUID();
      const ts = nowIso();
      const row = {
        id,
        conversation_id: payload.conversation_id ?? null,
        full_name: payload.full_name ?? null,
        business_name: payload.business_name ?? null,
        email: payload.email ?? null,
        business_industry: payload.business_industry ?? null,
        required_service: payload.required_service ?? null,
        project_description: payload.project_description ?? null,
        existing_website: payload.existing_website ?? null,
        budget_range: payload.budget_range ?? null,
        project_timeline: payload.project_timeline ?? null,
        lead_score: payload.lead_score ?? 0,
        lead_classification: payload.lead_classification || 'Early-stage inquiry',
        score_breakdown: payload.score_breakdown ?? {},
        status: payload.status || 'New',
        internal_notes: payload.internal_notes || '',
        source: payload.source || 'chat_widget',
        created_at: ts,
        updated_at: ts,
      };
      leads.set(id, row);
      return { ...row };
    },

    async getLeadById(id) {
      const row = leads.get(id);
      return row ? { ...row } : null;
    },

    async getLeadByConversationId(conversationId) {
      for (const lead of leads.values()) {
        if (lead.conversation_id === conversationId) return { ...lead };
      }
      return null;
    },

    async updateLead(id, patch) {
      const existing = leads.get(id);
      if (!existing) return null;
      const updated = {
        ...existing,
        ...patch,
        id: existing.id,
        updated_at: nowIso(),
      };
      leads.set(id, updated);
      return { ...updated };
    },

    async listLeads({ search, service, status, classification, page = 1, limit = 25 } = {}) {
      let rows = Array.from(leads.values());
      if (status) rows = rows.filter((l) => l.status === status);
      if (classification) {
        rows = rows.filter((l) => l.lead_classification === classification);
      }
      if (service) {
        const needle = service.toLowerCase();
        rows = rows.filter((l) =>
          (l.required_service || '').toLowerCase().includes(needle)
        );
      }
      if (search) {
        const q = search.toLowerCase();
        rows = rows.filter((l) =>
          [
            l.full_name,
            l.business_name,
            l.email,
            l.required_service,
            l.business_industry,
            l.project_description,
          ].some((v) => (v || '').toLowerCase().includes(q))
        );
      }
      rows = sortByDateDesc(rows, 'created_at');
      const total = rows.length;
      const offset = (page - 1) * limit;
      return {
        items: rows.slice(offset, offset + limit).map((l) => ({ ...l })),
        total,
        page,
        limit,
      };
    },

    async getAllLeadsForAnalytics() {
      return sortByDateDesc(Array.from(leads.values()), 'created_at').map((l) => ({ ...l }));
    },

    async getAllConversationsForAnalytics() {
      return sortByDateDesc(Array.from(conversations.values()), 'last_message_at').map(
        (c) => ({ ...c })
      );
    },

    // --- Knowledge Base ---
    async listKnowledge({ activeOnly = false, category } = {}) {
      let rows = Array.from(knowledge.values());
      if (activeOnly) rows = rows.filter((k) => k.is_active);
      if (category) rows = rows.filter((k) => k.category === category);
      rows.sort((a, b) => a.sort_order - b.sort_order || a.title.localeCompare(b.title));
      return rows.map((k) => ({ ...k }));
    },

    async getKnowledgeById(id) {
      const row = knowledge.get(id);
      return row ? { ...row } : null;
    },

    async createKnowledge(payload) {
      const id = crypto.randomUUID();
      const ts = nowIso();
      const row = {
        id,
        category: payload.category,
        title: payload.title,
        content: payload.content,
        keywords: Array.isArray(payload.keywords) ? [...payload.keywords] : [],
        is_active: payload.is_active ?? true,
        sort_order: payload.sort_order ?? 100,
        created_at: ts,
        updated_at: ts,
      };
      knowledge.set(id, row);
      return { ...row };
    },

    async updateKnowledge(id, patch) {
      const existing = knowledge.get(id);
      if (!existing) return null;
      const updated = {
        ...existing,
        ...patch,
        id: existing.id,
        updated_at: nowIso(),
      };
      knowledge.set(id, updated);
      return { ...updated };
    },

    async deleteKnowledge(id) {
      return knowledge.delete(id);
    },

    // --- Assistant Settings ---
    async getSettings() {
      return { ...settings };
    },

    async updateSettings(patch) {
      settings = {
        ...settings,
        ...patch,
        id: settings.id,
        setting_key: 'default',
        updated_at: nowIso(),
      };
      return { ...settings };
    },
  };
}
