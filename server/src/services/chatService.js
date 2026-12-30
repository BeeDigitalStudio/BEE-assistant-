import { env } from '../config/env.js';
import { getStore } from '../repositories/dataStore.js';
import { notFound } from '../utils/ApiError.js';
import { sanitizePlainLine, sanitizeText } from '../utils/sanitize.js';
import { signSessionToken } from '../utils/sessionToken.js';
import { generateAssistantResponse } from './aiService.js';
import { listPublicKnowledge } from './knowledgeService.js';
import { syncExtractedLeadFromChat } from './leadService.js';
import { sendNotification } from './notificationService.js';
import { getPublicSettings } from './settingsService.js';

export async function createChatSession({ channel = 'web_widget' } = {}) {
  const store = getStore();
  const [conversation, publicSettings] = await Promise.all([
    store.createConversation({ channel }),
    getPublicSettings(),
  ]);

  const welcomeMessage = await store.createMessage({
    conversation_id: conversation.id,
    role: 'assistant',
    content: publicSettings.welcomeMessage,
    intent: 'welcome',
    ai_mode: 'system',
    metadata: { quickActions: publicSettings.quickActions },
  });

  const sessionToken = signSessionToken(conversation.id);

  return {
    sessionId: conversation.id,
    sessionToken,
    status: conversation.status,
    isEscalated: conversation.is_escalated,
    assistant: publicSettings,
    aiConfigured: env.isOpenAiConfigured,
    messages: [welcomeMessage],
  };
}

export async function processChatMessage({ sessionId, message, quickAction }) {
  const store = getStore();
  const conversation = await store.getConversationById(sessionId);
  if (!conversation) throw notFound('Chat session not found.');

  const cleanedMessage = sanitizeText(message, 2000);
  const [history, knowledgeEntries, settings] = await Promise.all([
    store.getMessagesByConversationId(sessionId, { limit: 20 }),
    listPublicKnowledge(),
    store.getSettings(),
  ]);

  const aiResult = await generateAssistantResponse({
    message: cleanedMessage,
    history,
    knowledgeEntries,
    settings,
  });

  // Never store raw passwords or card numbers if caught by credential guard
  const storedUserContent = aiResult.redactVisitorMessage
    ? '[Message redacted for your security — please never share passwords or payment details.]'
    : cleanedMessage;

  const userMessage = await store.createMessage({
    conversation_id: sessionId,
    role: 'user',
    content: storedUserContent,
    intent: aiResult.intent,
    ai_mode: quickAction ? 'quick_action' : null,
    metadata: quickAction ? { quickAction: sanitizePlainLine(quickAction, 120) } : {},
  });

  const assistantMessage = await store.createMessage({
    conversation_id: sessionId,
    role: 'assistant',
    content: aiResult.reply,
    intent: aiResult.intent,
    ai_mode: aiResult.mode,
    metadata: {
      recommendedServices: aiResult.recommendedServices,
      suggestedQuickReplies: aiResult.suggestedQuickReplies,
      openInquiryForm: aiResult.openInquiryForm,
      shouldEscalate: aiResult.shouldEscalate,
    },
  });

  const mergedServices = Array.from(
    new Set([...(conversation.recommended_services || []), ...(aiResult.recommendedServices || [])])
  ).slice(0, 6);

  const convPatch = {
    detected_intent: aiResult.intent,
    recommended_services: mergedServices,
    summary: aiResult.conversationSummary || conversation.summary,
  };

  if (aiResult.extractedLead?.fullName && !conversation.visitor_name) {
    convPatch.visitor_name = sanitizePlainLine(aiResult.extractedLead.fullName, 150);
  }
  if (aiResult.extractedLead?.email && !conversation.visitor_email) {
    convPatch.visitor_email = sanitizePlainLine(aiResult.extractedLead.email, 200).toLowerCase();
  }

  let newlyEscalated = false;
  if (aiResult.shouldEscalate && !conversation.is_escalated) {
    newlyEscalated = true;
    convPatch.is_escalated = true;
    convPatch.status = 'escalated';
    convPatch.escalation_reason = sanitizePlainLine(
      aiResult.escalationReason || 'Escalated for human assistance.',
      500
    );
    convPatch.escalated_at = new Date().toISOString();
  }

  const updatedConversation = await store.updateConversation(sessionId, convPatch);

  // Best-effort progressive lead sync (never fails chat turn)
  if (!aiResult.redactVisitorMessage) {
    try {
      await syncExtractedLeadFromChat(sessionId, aiResult.extractedLead);
    } catch {
      // Do not break chat UX if background lead sync rejects malformed extracted email
    }
  }

  if (newlyEscalated && settings?.notify_on_escalation) {
    await sendNotification('escalation', {
      conversationId: sessionId,
      reason: convPatch.escalation_reason,
      intent: aiResult.intent,
    });
  }

  return {
    userMessage,
    assistantMessage,
    conversation: {
      id: updatedConversation.id,
      status: updatedConversation.status,
      isEscalated: updatedConversation.is_escalated,
      escalationReason: updatedConversation.escalation_reason,
      recommendedServices: updatedConversation.recommended_services,
    },
    aiMeta: {
      mode: aiResult.mode,
      intent: aiResult.intent,
      openInquiryForm: aiResult.openInquiryForm,
      suggestedQuickReplies: aiResult.suggestedQuickReplies,
      shouldEscalate: aiResult.shouldEscalate,
    },
  };
}

export async function getChatHistory(sessionId) {
  const store = getStore();
  const conversation = await store.getConversationById(sessionId);
  if (!conversation) throw notFound('Chat session not found.');

  const messages = await store.getMessagesByConversationId(sessionId, { limit: 150 });
  return {
    sessionId: conversation.id,
    status: conversation.status,
    isEscalated: conversation.is_escalated,
    escalationReason: conversation.escalation_reason,
    recommendedServices: conversation.recommended_services,
    messages,
  };
}

export async function escalateConversation({ sessionId, reason, visitorName, visitorEmail }) {
  const store = getStore();
  const conversation = await store.getConversationById(sessionId);
  if (!conversation) throw notFound('Chat session not found.');

  const cleanedReason = sanitizePlainLine(reason || 'Visitor requested human assistance.', 500);
  const patch = {
    status: 'escalated',
    is_escalated: true,
    escalation_reason: cleanedReason,
    escalated_at: new Date().toISOString(),
  };
  if (visitorName) patch.visitor_name = sanitizePlainLine(visitorName, 150);
  if (visitorEmail) patch.visitor_email = sanitizePlainLine(visitorEmail, 200).toLowerCase();

  const updated = await store.updateConversation(sessionId, patch);

  const systemMessage = await store.createMessage({
    conversation_id: sessionId,
    role: 'assistant',
    content:
      'Your request has been escalated to the BEE Digital Studio team. A specialist will review your conversation and follow up with you shortly.',
    intent: 'human_handover',
    ai_mode: 'system',
    metadata: { escalated: true },
  });

  const settings = await store.getSettings();
  if (settings?.notify_on_escalation) {
    await sendNotification('escalation', {
      conversationId: sessionId,
      reason: cleanedReason,
    });
  }

  return {
    conversation: {
      id: updated.id,
      status: updated.status,
      isEscalated: updated.is_escalated,
      escalationReason: updated.escalation_reason,
    },
    systemMessage,
  };
}

// Admin helpers
export async function listConversationsAdmin(filters) {
  return getStore().listConversations(filters);
}

export async function getConversationAdmin(id) {
  const store = getStore();
  const conversation = await store.getConversationById(id);
  if (!conversation) throw notFound('Conversation not found.');

  const [messages, lead] = await Promise.all([
    store.getMessagesByConversationId(id, { limit: 200 }),
    store.getLeadByConversationId(id),
  ]);

  return { conversation, messages, lead };
}

export async function updateConversationAdmin(id, patch) {
  const updated = await getStore().updateConversation(id, patch);
  if (!updated) throw notFound('Conversation not found.');
  return updated;
}
