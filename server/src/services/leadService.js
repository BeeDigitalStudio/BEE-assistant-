import { getStore } from '../repositories/dataStore.js';
import { notFound } from '../utils/ApiError.js';
import { calculateLeadScore } from '../utils/leadScoring.js';
import {
  sanitizeOptionalUrl,
  sanitizePlainLine,
  sanitizeText,
} from '../utils/sanitize.js';
import { sendNotification } from './notificationService.js';

function normalizeEmail(value) {
  const cleaned = sanitizePlainLine(value, 200).toLowerCase();
  if (!cleaned) return null;
  return /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(cleaned) ? cleaned : null;
}

/**
 * Creates or enriches a lead record. Score and classification are ALWAYS
 * recomputed server-side — any client-supplied score is ignored.
 */
export async function submitLead(input) {
  const store = getStore();

  const existingLead = input.conversationId
    ? await store.getLeadByConversationId(input.conversationId)
    : null;

  const candidate = {
    conversation_id: input.conversationId || existingLead?.conversation_id || null,
    full_name: sanitizePlainLine(input.fullName, 150) || existingLead?.full_name || null,
    business_name: sanitizePlainLine(input.businessName, 180) || existingLead?.business_name || null,
    email: normalizeEmail(input.email) || existingLead?.email || null,
    business_industry:
      sanitizePlainLine(input.businessIndustry, 120) || existingLead?.business_industry || null,
    required_service:
      sanitizePlainLine(input.requiredService, 160) || existingLead?.required_service || null,
    project_description:
      sanitizeText(input.projectDescription, 4000) || existingLead?.project_description || null,
    existing_website:
      sanitizeOptionalUrl(input.existingWebsite) || existingLead?.existing_website || null,
    budget_range: sanitizePlainLine(input.budgetRange, 120) || existingLead?.budget_range || null,
    project_timeline:
      sanitizePlainLine(input.projectTimeline, 120) || existingLead?.project_timeline || null,
    source: input.source || existingLead?.source || 'inquiry_form',
  };

  const scoring = calculateLeadScore(candidate);

  const payload = {
    ...candidate,
    lead_score: scoring.leadScore,
    lead_classification: scoring.classification,
    score_breakdown: scoring.breakdown,
  };

  let saved;
  if (existingLead) {
    saved = await store.updateLead(existingLead.id, payload);
  } else {
    saved = await store.createLead({ ...payload, status: 'New', internal_notes: '' });
  }

  // Keep conversation metadata linked with visitor identity if present
  if (candidate.conversation_id) {
    const convPatch = {};
    if (candidate.full_name) convPatch.visitor_name = candidate.full_name;
    if (candidate.email) convPatch.visitor_email = candidate.email;
    if (Object.keys(convPatch).length > 0) {
      await store.updateConversation(candidate.conversation_id, convPatch);
    }
  }

  const settings = await store.getSettings();
  if (settings?.notify_on_new_lead && !existingLead) {
    await sendNotification('new_lead', {
      id: saved.id,
      leadScore: saved.lead_score,
      classification: saved.lead_classification,
      requiredService: saved.required_service,
      businessName: saved.business_name,
    });
  }

  return saved;
}

/**
 * Quietly enriches/updates an associated lead from structured AI extraction
 * during a conversation without overwriting explicitly submitted fields.
 */
export async function syncExtractedLeadFromChat(conversationId, extracted = {}) {
  if (!conversationId || !extracted || typeof extracted !== 'object') return null;

  const hasAnySignal = Object.values(extracted).some(
    (v) => typeof v === 'string' && v.trim().length > 1
  );
  if (!hasAnySignal) return null;

  const store = getStore();
  const existing = await store.getLeadByConversationId(conversationId);

  const merged = {
    conversation_id: conversationId,
    full_name: existing?.full_name || sanitizePlainLine(extracted.fullName, 150) || null,
    business_name:
      existing?.business_name || sanitizePlainLine(extracted.businessName, 180) || null,
    email: existing?.email || normalizeEmail(extracted.email) || null,
    business_industry:
      existing?.business_industry || sanitizePlainLine(extracted.businessIndustry, 120) || null,
    required_service:
      existing?.required_service || sanitizePlainLine(extracted.requiredService, 160) || null,
    project_description:
      existing?.project_description || sanitizeText(extracted.projectDescription, 4000) || null,
    existing_website:
      existing?.existing_website || sanitizeOptionalUrl(extracted.existingWebsite) || null,
    budget_range:
      existing?.budget_range || sanitizePlainLine(extracted.budgetRange, 120) || null,
    project_timeline:
      existing?.project_timeline || sanitizePlainLine(extracted.projectTimeline, 120) || null,
    source: existing?.source || 'chat_widget',
  };

  const scoring = calculateLeadScore(merged);
  const payload = {
    ...merged,
    lead_score: scoring.leadScore,
    lead_classification: scoring.classification,
    score_breakdown: scoring.breakdown,
  };

  if (existing) {
    return store.updateLead(existing.id, payload);
  }
  return store.createLead({ ...payload, status: 'New', internal_notes: '' });
}

export async function listLeads(filters) {
  return getStore().listLeads(filters);
}

export async function getLeadDetails(id) {
  const store = getStore();
  const lead = await store.getLeadById(id);
  if (!lead) throw notFound('Lead not found.');

  let conversation = null;
  let messages = [];
  if (lead.conversation_id) {
    conversation = await store.getConversationById(lead.conversation_id);
    if (conversation) {
      messages = await store.getMessagesByConversationId(conversation.id, { limit: 150 });
    }
  }

  return { lead, conversation, messages };
}

export async function updateLeadAdmin(id, input) {
  const patch = {};
  if (input.status !== undefined) patch.status = input.status;
  if (input.internal_notes !== undefined) {
    patch.internal_notes = sanitizeText(input.internal_notes, 5000);
  }

  const updated = await getStore().updateLead(id, patch);
  if (!updated) throw notFound('Lead not found.');
  return updated;
}
