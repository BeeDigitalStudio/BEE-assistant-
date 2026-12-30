import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createChatSession,
  escalateChat,
  fetchChatHistory,
  sendChatMessage,
} from '../api/chatApi.js';
import { extractApiError } from '../api/client.js';
import { submitProjectInquiry } from '../api/leadApi.js';
import { BRAND } from '../config/brand.js';
import { messageInputSchema } from '../schemas/forms.js';
import { clearSavedSession, loadSavedSession, saveSession } from '../utils/session.js';

export function useChat() {
  const [sessionId, setSessionId] = useState(null);
  const [sessionToken, setSessionToken] = useState(null);
  const [messages, setMessages] = useState([]);
  const [quickReplies, setQuickReplies] = useState(BRAND.quickActions);
  const [assistantInfo, setAssistantInfo] = useState({
    businessName: BRAND.name,
    businessTagline: BRAND.tagline,
    isAvailable: true,
    availabilityMessage: 'Online — ready to help your business grow',
  });
  const [isEscalated, setIsEscalated] = useState(false);
  const [escalationReason, setEscalationReason] = useState(null);
  const [isInitializing, setIsInitializing] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isSubmittingLead, setIsSubmittingLead] = useState(false);
  const [showInquiryForm, setShowInquiryForm] = useState(false);
  const [inquirySuccess, setInquirySuccess] = useState(null);
  const [error, setError] = useState(null);
  const [aiMode, setAiMode] = useState(null);
  const initializedRef = useRef(false);

  const bootstrapNewSession = useCallback(async () => {
    const data = await createChatSession();
    setSessionId(data.sessionId);
    setSessionToken(data.sessionToken);
    saveSession({ sessionId: data.sessionId, sessionToken: data.sessionToken });
    setMessages(data.messages || []);
    setIsEscalated(Boolean(data.isEscalated));
    setEscalationReason(null);
    setAiMode(data.aiConfigured ? 'openai' : 'knowledge_fallback');
    if (data.assistant) {
      setAssistantInfo({
        businessName: data.assistant.businessName || BRAND.name,
        businessTagline: data.assistant.businessTagline || BRAND.tagline,
        isAvailable: data.assistant.isAvailable ?? true,
        availabilityMessage:
          data.assistant.availabilityMessage || 'Online — ready to help your business grow',
      });
      setQuickReplies(data.assistant.quickActions || BRAND.quickActions);
    }
  }, []);

  const ensureSession = useCallback(async () => {
    if (initializedRef.current || isInitializing) return;
    initializedRef.current = true;
    setIsInitializing(true);
    setError(null);

    try {
      const saved = loadSavedSession();
      if (saved) {
        try {
          const history = await fetchChatHistory(saved);
          setSessionId(saved.sessionId);
          setSessionToken(saved.sessionToken);
          setMessages(history.messages || []);
          setIsEscalated(Boolean(history.isEscalated));
          setEscalationReason(history.escalationReason || null);
          const lastAssistant = [...(history.messages || [])]
            .reverse()
            .find((m) => m.role === 'assistant');
          if (lastAssistant?.metadata?.suggestedQuickReplies?.length) {
            setQuickReplies(lastAssistant.metadata.suggestedQuickReplies);
          } else if (lastAssistant?.metadata?.quickActions?.length) {
            setQuickReplies(lastAssistant.metadata.quickActions);
          }
          setIsInitializing(false);
          return;
        } catch {
          clearSavedSession();
        }
      }
      await bootstrapNewSession();
    } catch (err) {
      initializedRef.current = false;
      setError(extractApiError(err, 'Unable to start chat session. Please retry.'));
    } finally {
      setIsInitializing(false);
    }
  }, [bootstrapNewSession, isInitializing]);

  const sendMessage = useCallback(
    async (rawText, { quickAction } = {}) => {
      if (rawText === 'Open project inquiry form') {
        setShowInquiryForm(true);
        return;
      }

      const parsed = messageInputSchema.safeParse(rawText);
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message || 'Invalid message.');
        return;
      }

      const text = parsed.data;
      if (!sessionId || !sessionToken) {
        setError('Chat session is not ready yet. Please wait a moment and retry.');
        return;
      }

      setError(null);
      setIsSending(true);

      const optimisticId = `temp-${Date.now()}`;
      const optimisticMsg = {
        id: optimisticId,
        role: 'user',
        content: text,
        created_at: new Date().toISOString(),
        optimistic: true,
      };
      setMessages((prev) => [...prev, optimisticMsg]);

      try {
        const result = await sendChatMessage({
          sessionId,
          sessionToken,
          message: text,
          quickAction,
        });

        setMessages((prev) => [
          ...prev.filter((m) => m.id !== optimisticId),
          result.userMessage,
          result.assistantMessage,
        ]);

        if (result.conversation?.isEscalated) {
          setIsEscalated(true);
          setEscalationReason(result.conversation.escalationReason || null);
        }

        if (result.aiMeta?.suggestedQuickReplies?.length) {
          setQuickReplies(result.aiMeta.suggestedQuickReplies);
        } else {
          setQuickReplies([]);
        }

        if (result.aiMeta?.mode) {
          setAiMode(result.aiMeta.mode);
        }

        if (result.aiMeta?.openInquiryForm) {
          setShowInquiryForm(true);
        }
      } catch (err) {
        setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
        setError(extractApiError(err, 'Message failed to send. Please try again.'));
      } finally {
        setIsSending(false);
      }
    },
    [sessionId, sessionToken]
  );

  const requestHumanHandover = useCallback(
    async (reason = 'Visitor requested to speak directly with the BEE Digital Studio team.') => {
      if (!sessionId || !sessionToken) return;
      setError(null);
      setIsSending(true);
      try {
        const result = await escalateChat({ sessionId, sessionToken, reason });
        setIsEscalated(true);
        setEscalationReason(result.conversation?.escalationReason || reason);
        if (result.systemMessage) {
          setMessages((prev) => [...prev, result.systemMessage]);
        }
        setShowInquiryForm(true);
      } catch (err) {
        setError(extractApiError(err, 'Unable to escalate right now. Please submit an inquiry.'));
      } finally {
        setIsSending(false);
      }
    },
    [sessionId, sessionToken]
  );

  const submitInquiry = useCallback(
    async (formValues) => {
      setIsSubmittingLead(true);
      setError(null);
      setInquirySuccess(null);
      try {
        const data = await submitProjectInquiry(
          {
            ...formValues,
            conversationId: sessionId || undefined,
            source: 'chat_widget',
          },
          sessionToken
        );
        setInquirySuccess(data.message);
        setShowInquiryForm(false);
        setMessages((prev) => [
          ...prev,
          {
            id: `inquiry-${Date.now()}`,
            role: 'assistant',
            content:
              'Thank you — your project inquiry has been securely saved for the BEE Digital Studio team. A specialist will review your brief and follow up soon.',
            intent: 'lead_submitted',
            created_at: new Date().toISOString(),
          },
        ]);
        return { ok: true, data };
      } catch (err) {
        const message = extractApiError(err, 'Unable to submit your inquiry right now.');
        setError(message);
        return { ok: false, error: message };
      } finally {
        setIsSubmittingLead(false);
      }
    },
    [sessionId, sessionToken]
  );

  const resetConversation = useCallback(async () => {
    clearSavedSession();
    initializedRef.current = true;
    setIsInitializing(true);
    setError(null);
    setShowInquiryForm(false);
    setInquirySuccess(null);
    try {
      await bootstrapNewSession();
    } catch (err) {
      setError(extractApiError(err, 'Unable to reset conversation.'));
    } finally {
      setIsInitializing(false);
    }
  }, [bootstrapNewSession]);

  useEffect(() => {
    // Allow graceful recovery when user closes error
  }, [error]);

  return {
    sessionId,
    messages,
    quickReplies,
    assistantInfo,
    isEscalated,
    escalationReason,
    isInitializing,
    isSending,
    isSubmittingLead,
    showInquiryForm,
    setShowInquiryForm,
    inquirySuccess,
    error,
    setError,
    aiMode,
    ensureSession,
    sendMessage,
    requestHumanHandover,
    submitInquiry,
    resetConversation,
  };
}
