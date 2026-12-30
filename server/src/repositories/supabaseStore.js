import { getSupabaseAdminClient } from '../config/supabase.js';
import { ApiError } from '../utils/ApiError.js';
import { DEFAULT_SETTINGS } from './seedData.js';

function handleDbError(error, operation) {
  if (!error) return;
  if (error.code === 'PGRST116') return; // row not found on single()
  throw new ApiError(500, `Database operation failed: ${operation}.`, {
    code: 'DATABASE_ERROR',
    details: error.code,
  });
}

function escapePostgrestLike(value) {
  return String(value).replace(/[%_,()]/g, ' ').trim();
}

export function createSupabaseStore() {
  const client = () => {
    const db = getSupabaseAdminClient();
    if (!db) {
      throw new ApiError(503, 'Supabase database is not configured.', {
        code: 'SUPABASE_NOT_CONFIGURED',
      });
    }
    return db;
  };

  return {
    mode: 'supabase',

    // --- Conversations ---
    async createConversation(payload = {}) {
      const { data, error } = await client()
        .from('conversations')
        .insert({
          status: payload.status || 'active',
          is_escalated: Boolean(payload.is_escalated),
          escalation_reason: payload.escalation_reason ?? null,
          escalated_at: payload.escalated_at ?? null,
          visitor_name: payload.visitor_name ?? null,
          visitor_email: payload.visitor_email ?? null,
          summary: payload.summary ?? null,
          detected_intent: payload.detected_intent ?? null,
          recommended_services: payload.recommended_services || [],
          channel: payload.channel || 'web_widget',
          metadata: payload.metadata || {},
        })
        .select('*')
        .single();
      handleDbError(error, 'createConversation');
      return data;
    },

    async getConversationById(id) {
      const { data, error } = await client()
        .from('conversations')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      handleDbError(error, 'getConversationById');
      return data || null;
    },

    async updateConversation(id, patch) {
      const { data, error } = await client()
        .from('conversations')
        .update(patch)
        .eq('id', id)
        .select('*')
        .maybeSingle();
      handleDbError(error, 'updateConversation');
      return data || null;
    },

    async listConversations({ status, escalatedOnly, page = 1, limit = 25 } = {}) {
      let query = client()
        .from('conversations')
        .select('*', { count: 'exact' })
        .order('last_message_at', { ascending: false });

      if (status) query = query.eq('status', status);
      if (escalatedOnly) query = query.eq('is_escalated', true);

      const from = (page - 1) * limit;
      const to = from + limit - 1;
      const { data, error, count } = await query.range(from, to);
      handleDbError(error, 'listConversations');
      return { items: data || [], total: count || 0, page, limit };
    },

    // --- Messages ---
    async createMessage(payload) {
      const { data, error } = await client()
        .from('messages')
        .insert({
          conversation_id: payload.conversation_id,
          role: payload.role,
          content: payload.content,
          intent: payload.intent ?? null,
          ai_mode: payload.ai_mode ?? null,
          metadata: payload.metadata || {},
        })
        .select('*')
        .single();
      handleDbError(error, 'createMessage');

      await client()
        .from('conversations')
        .update({ last_message_at: data.created_at })
        .eq('id', payload.conversation_id);

      return data;
    },

    async getMessagesByConversationId(conversationId, { limit = 100 } = {}) {
      const { data, error } = await client()
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true })
        .limit(limit);
      handleDbError(error, 'getMessagesByConversationId');
      return data || [];
    },

    async countMessagesByConversation(conversationId) {
      const { count, error } = await client()
        .from('messages')
        .select('id', { count: 'exact', head: true })
        .eq('conversation_id', conversationId);
      handleDbError(error, 'countMessagesByConversation');
      return count || 0;
    },

    // --- Leads ---
    async createLead(payload) {
      const { data, error } = await client()
        .from('leads')
        .insert(payload)
        .select('*')
        .single();
      handleDbError(error, 'createLead');
      return data;
    },

    async getLeadById(id) {
      const { data, error } = await client()
        .from('leads')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      handleDbError(error, 'getLeadById');
      return data || null;
    },

    async getLeadByConversationId(conversationId) {
      const { data, error } = await client()
        .from('leads')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      handleDbError(error, 'getLeadByConversationId');
      return data || null;
    },

    async updateLead(id, patch) {
      const { data, error } = await client()
        .from('leads')
        .update(patch)
        .eq('id', id)
        .select('*')
        .maybeSingle();
      handleDbError(error, 'updateLead');
      return data || null;
    },

    async listLeads({ search, service, status, classification, page = 1, limit = 25 } = {}) {
      let query = client()
        .from('leads')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false });

      if (status) query = query.eq('status', status);
      if (classification) query = query.eq('lead_classification', classification);
      if (service) query = query.ilike('required_service', `%${escapePostgrestLike(service)}%`);
      if (search) {
        const q = escapePostgrestLike(search);
        if (q) {
          query = query.or(
            `full_name.ilike.%${q}%,business_name.ilike.%${q}%,email.ilike.%${q}%,required_service.ilike.%${q}%`
          );
        }
      }

      const from = (page - 1) * limit;
      const to = from + limit - 1;
      const { data, error, count } = await query.range(from, to);
      handleDbError(error, 'listLeads');
      return { items: data || [], total: count || 0, page, limit };
    },

    async getAllLeadsForAnalytics() {
      const { data, error } = await client()
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });
      handleDbError(error, 'getAllLeadsForAnalytics');
      return data || [];
    },

    async getAllConversationsForAnalytics() {
      const { data, error } = await client()
        .from('conversations')
        .select('*')
        .order('last_message_at', { ascending: false });
      handleDbError(error, 'getAllConversationsForAnalytics');
      return data || [];
    },

    // --- Knowledge Base ---
    async listKnowledge({ activeOnly = false, category } = {}) {
      let query = client()
        .from('knowledge_base')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('title', { ascending: true });
      if (activeOnly) query = query.eq('is_active', true);
      if (category) query = query.eq('category', category);
      const { data, error } = await query;
      handleDbError(error, 'listKnowledge');
      return data || [];
    },

    async getKnowledgeById(id) {
      const { data, error } = await client()
        .from('knowledge_base')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      handleDbError(error, 'getKnowledgeById');
      return data || null;
    },

    async createKnowledge(payload) {
      const { data, error } = await client()
        .from('knowledge_base')
        .insert(payload)
        .select('*')
        .single();
      handleDbError(error, 'createKnowledge');
      return data;
    },

    async updateKnowledge(id, patch) {
      const { data, error } = await client()
        .from('knowledge_base')
        .update(patch)
        .eq('id', id)
        .select('*')
        .maybeSingle();
      handleDbError(error, 'updateKnowledge');
      return data || null;
    },

    async deleteKnowledge(id) {
      const { error } = await client().from('knowledge_base').delete().eq('id', id);
      handleDbError(error, 'deleteKnowledge');
      return true;
    },

    // --- Assistant Settings ---
    async getSettings() {
      const { data, error } = await client()
        .from('assistant_settings')
        .select('*')
        .eq('setting_key', 'default')
        .maybeSingle();
      handleDbError(error, 'getSettings');
      return data || { ...DEFAULT_SETTINGS };
    },

    async updateSettings(patch) {
      const existing = await this.getSettings();
      if (!existing?.created_at) {
        const { data, error } = await client()
          .from('assistant_settings')
          .insert({
            ...DEFAULT_SETTINGS,
            ...patch,
            setting_key: 'default',
          })
          .select('*')
          .single();
        handleDbError(error, 'updateSettings.insert');
        return data;
      }

      const { data, error } = await client()
        .from('assistant_settings')
        .update(patch)
        .eq('setting_key', 'default')
        .select('*')
        .single();
      handleDbError(error, 'updateSettings');
      return data;
    },
  };
}
