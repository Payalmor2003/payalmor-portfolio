import { useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Bot, RotateCcw, Send, Sparkles, User, X } from 'lucide-react';
import { suggestedQuestions } from '../data/chat';
import { ChatNotConfiguredError, sendChatMessage, streamChatResponse } from './api';
import type { ChatMessage } from './types';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

interface ChatWidgetProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

let messageIdCounter = 0;
const nextMessageId = () => {
  messageIdCounter += 1;
  return `msg-${messageIdCounter}`;
};

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hi! I'm Payal AI — an assistant trained on Payal's professional journey. Ask me about her experience, projects, or skills.",
};

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-1 py-2" aria-label="Payal AI is typing">
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent-cyan [animation-delay:-0.3s]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent-cyan [animation-delay:-0.15s]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent-cyan" />
    </div>
  );
}

export function ChatWidget({ isOpen, onOpen, onClose }: ChatWidgetProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const resetConversation = () => {
    abortRef.current?.abort();
    setMessages([WELCOME_MESSAGE]);
    setIsSending(false);
  };

  const submitMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;

    const userMessage: ChatMessage = { id: nextMessageId(), role: 'user', content: trimmed };
    const history = [...messages, userMessage];
    setMessages(history);
    setInput('');
    setIsSending(true);

    const assistantId = nextMessageId();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      let streamedAny = false;
      setMessages((prev) => [
        ...prev,
        { id: assistantId, role: 'assistant', content: '', isStreaming: true },
      ]);

      try {
        await streamChatResponse(
          history,
          (token) => {
            streamedAny = true;
            setMessages((prev) =>
              prev.map((message) =>
                message.id === assistantId ? { ...message, content: message.content + token } : message
              )
            );
          },
          controller.signal
        );
      } catch (streamError) {
        if (streamError instanceof ChatNotConfiguredError) throw streamError;
        if (controller.signal.aborted) return;
        if (streamedAny) throw streamError;

        // Streaming failed before any tokens arrived — fall back to the
        // non-streaming endpoint instead of surfacing a broken bubble.
        const reply = await sendChatMessage(history, controller.signal);
        setMessages((prev) =>
          prev.map((message) =>
            message.id === assistantId ? { ...message, content: reply, isStreaming: false } : message
          )
        );
        return;
      }

      setMessages((prev) =>
        prev.map((message) => (message.id === assistantId ? { ...message, isStreaming: false } : message))
      );
    } catch (error) {
      const fallbackMessage =
        error instanceof ChatNotConfiguredError
          ? error.message
          : 'Payal AI is unreachable right now. Please check back soon or use the contact form.';

      setMessages((prev) => {
        const withoutEmpty = prev.filter((message) => message.id !== assistantId || message.content);
        return [
          ...withoutEmpty,
          { id: assistantId, role: 'assistant', content: fallbackMessage, isError: true },
        ];
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submitMessage(input);
  };

  return (
    <>
      <motion.button
        type="button"
        onClick={isOpen ? onClose : onOpen}
        aria-label={isOpen ? 'Close Ask Payal AI chat' : 'Open Ask Payal AI chat'}
        aria-expanded={isOpen}
        whileHover={prefersReducedMotion ? undefined : { scale: 1.06 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
        className="focus-ring fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-gradient-to-r from-accent-blue to-accent-purple px-4 py-3 text-sm font-semibold text-white shadow-glow sm:bottom-7 sm:right-7"
      >
        {isOpen ? <X size={18} /> : <Sparkles size={18} />}
        <span className="hidden sm:inline">{isOpen ? 'Close' : 'Ask Payal AI'}</span>
      </motion.button>

      <AnimatePresence>
        {isOpen ? (
          <motion.div
            role="dialog"
            aria-modal="false"
            aria-label="Ask Payal AI chat panel"
            initial={prefersReducedMotion ? undefined : { opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="glass-panel fixed bottom-[5.5rem] right-4 left-4 z-50 flex max-h-[75vh] flex-col overflow-hidden sm:left-auto sm:right-7 sm:w-[26rem] sm:bottom-28"
          >
            <header className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Bot size={16} className="text-accent-cyan" aria-hidden="true" />
                  Ask Payal AI
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  An intelligent assistant trained on my professional journey.
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={resetConversation}
                  aria-label="Reset conversation"
                  className="focus-ring rounded-full p-2 text-slate-400 hover:text-accent-cyan"
                >
                  <RotateCcw size={16} />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close chat"
                  className="focus-ring rounded-full p-2 text-slate-400 hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>
            </header>

            <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex items-start gap-2 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                      message.role === 'user' ? 'bg-white/10' : 'bg-gradient-to-br from-accent-blue to-accent-purple'
                    }`}
                    aria-hidden="true"
                  >
                    {message.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                  </span>
                  <div
                    className={`markdown-body max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm ${
                      message.role === 'user'
                        ? 'bg-white/10 text-white'
                        : message.isError
                          ? 'border border-red-400/30 bg-red-400/10 text-red-200'
                          : 'bg-white/[0.04] text-slate-200'
                    }`}
                  >
                    {message.content ? (
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
                    ) : message.isStreaming ? (
                      <TypingIndicator />
                    ) : null}
                  </div>
                </div>
              ))}

              {messages.length === 1 ? (
                <div className="flex flex-wrap gap-2 pt-1">
                  {suggestedQuestions.slice(0, 6).map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => void submitMessage(question)}
                      className="focus-ring rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-left text-xs text-slate-300 hover:border-accent-cyan/40 hover:text-accent-cyan"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-white/10 p-3">
              <label htmlFor="chat-input" className="sr-only">
                Message Payal AI
              </label>
              <input
                id="chat-input"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about experience, projects, skills…"
                autoComplete="off"
                className="focus-ring flex-1 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-white placeholder:text-slate-600"
              />
              <button
                type="submit"
                disabled={isSending || !input.trim()}
                aria-label="Send message"
                className="focus-ring flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-accent-blue to-accent-purple text-white disabled:opacity-40"
              >
                <Send size={15} />
              </button>
            </form>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

export default ChatWidget;
