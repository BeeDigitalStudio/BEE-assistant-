import { AlertCircle, ClipboardList, Loader2 } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useChat } from '../../hooks/useChat.js';
import { ChatHeader } from './ChatHeader.jsx';
import { ChatInput } from './ChatInput.jsx';
import { ChatLauncher } from './ChatLauncher.jsx';
import { HandoverBanner } from './HandoverBanner.jsx';
import { InquiryDrawer } from './InquiryDrawer.jsx';
import { MessageBubble } from './MessageBubble.jsx';
import { QuickReplies } from './QuickReplies.jsx';
import { TypingIndicator } from './TypingIndicator.jsx';

export function ChatWidget({ isOpen, onToggle, onClose, externalPrompt, onConsumeExternalPrompt }) {
  const {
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
    error,
    setError,
    aiMode,
    ensureSession,
    sendMessage,
    requestHumanHandover,
    submitInquiry,
    resetConversation,
  } = useChat();

  const endRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      ensureSession();
    }
  }, [isOpen, ensureSession]);

  useEffect(() => {
    if (isOpen && externalPrompt && !isInitializing && messages.length > 0) {
      sendMessage(externalPrompt, { quickAction: externalPrompt });
      onConsumeExternalPrompt?.();
    }
  }, [isOpen, externalPrompt, isInitializing, messages.length, sendMessage, onConsumeExternalPrompt]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isSending, isOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        if (showInquiryForm) {
          setShowInquiryForm(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, showInquiryForm, setShowInquiryForm, onClose]);

  return (
    <>
      {isOpen && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label="BEE Assistant chat"
          className="fixed inset-x-3 bottom-20 top-auto z-50 flex h-[min(640px,calc(100dvh-6.5rem))] flex-col overflow-hidden rounded-2xl border border-bee-border bg-bee-bg shadow-luxury animate-widget-in sm:inset-x-auto sm:bottom-24 sm:right-6 sm:w-[396px]"
        >
          <ChatHeader
            businessName={assistantInfo.businessName}
            isAvailable={assistantInfo.isAvailable}
            isEscalated={isEscalated}
            onMinimize={onClose}
            onClose={onClose}
            onReset={resetConversation}
            onRequestHuman={() => requestHumanHandover()}
          />

          {isEscalated && (
            <HandoverBanner
              reason={escalationReason}
              onOpenInquiry={() => setShowInquiryForm(true)}
            />
          )}

          {error && (
            <div
              role="alert"
              className="mx-4 mt-2 flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs text-red-200"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="flex-1">{error}</span>
              <button
                type="button"
                onClick={() => setError(null)}
                className="text-[11px] font-semibold underline hover:text-white"
              >
                Dismiss
              </button>
            </div>
          )}

          <div
            className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4"
            aria-live="polite"
            aria-relevant="additions"
          >
            {isInitializing ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-xs text-bee-muted">
                <Loader2 className="h-5 w-5 animate-spin text-bee-gold" />
                <span>Connecting to BEE Assistant...</span>
              </div>
            ) : (
              <>
                {messages.map((msg) => (
                  <MessageBubble key={msg.id} message={msg} />
                ))}
                {isSending && <TypingIndicator />}
                <div ref={endRef} />
              </>
            )}
          </div>

          {!isInitializing && quickReplies.length > 0 && (
            <QuickReplies
              actions={quickReplies}
              disabled={isSending}
              onSelect={(label) => sendMessage(label, { quickAction: label })}
            />
          )}

          <div className="flex items-center justify-between border-t border-bee-borderSubtle/70 bg-bee-surface/60 px-4 py-1.5">
            <button
              type="button"
              onClick={() => setShowInquiryForm(true)}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-bee-gold transition-colors hover:text-bee-goldHover focus-gold"
            >
              <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
              Submit project inquiry
            </button>
            {aiMode === 'knowledge_fallback' && (
              <span className="text-[10px] text-bee-muted/80" title="Configure OPENAI_API_KEY on the backend to enable live GPT responses.">
                Knowledge mode
              </span>
            )}
          </div>

          <ChatInput disabled={isInitializing || isSending} onSend={(txt) => sendMessage(txt)} />

          {showInquiryForm && (
            <InquiryDrawer
              isSubmitting={isSubmittingLead}
              onSubmit={submitInquiry}
              onClose={() => setShowInquiryForm(false)}
            />
          )}
        </section>
      )}

      <ChatLauncher isOpen={isOpen} onClick={onToggle} />
    </>
  );
}
