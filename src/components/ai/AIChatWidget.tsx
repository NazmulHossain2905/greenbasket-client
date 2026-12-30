'use client';

// Floating AI Grocery Shopping Assistant widget (Gemini via backend endpoint).

import { useState, useRef, useEffect } from 'react';
import { aiAPI } from '@/services/api';
import { Bot, X, Send, Sparkles, Loader2 } from 'lucide-react';

export default function AIChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'model',
      text: "Hi! I'm Greeny, your AI grocery assistant 🛒. Ask me for product recommendations, weekly shopping lists, meal-based grocery ideas, or help with product units and quantities. How can I help you shop today?",
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, open]);

  const send = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;

    const history = messages
      .filter((m) => m.text !== messages[0].text)
      .slice(-8)
      .map((m) => ({ role: m.role === 'model' ? 'model' : 'user', text: m.text }));

    setMessages((prev) => [...prev, { role: 'user', text }]);
    setInput('');
    setSending(true);

    try {
      const res = await aiAPI.chat(text, history);
      setMessages((prev) => [...prev, { role: 'model', text: res.data.reply }]);
    } catch (err) {
      const msg = err?.message || '';
      const needsLogin = err?.status === 401 || /no token provided|not authorized/i.test(msg);
      const offline = err instanceof TypeError && /fetch/i.test(msg);
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text: needsLogin
            ? 'Please log in to your GreenBasket account first — the AI assistant is available to registered customers. 🙏'
            : offline
              ? 'I cannot reach the GreenBasket server right now. Please make sure the backend is running and try again.'
              : `⚠️ ${msg || 'The AI assistant is unavailable right now. Please try again later.'}`,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close AI grocery assistant' : 'Open AI grocery assistant'}
        aria-expanded={open}
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-brand text-white shadow-lg transition-transform hover:scale-105 active:scale-95"
      >
        {open ? <X className="h-6 w-6" /> : <Sparkles className="h-6 w-6" />}
      </button>

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-24 right-5 z-50 flex h-[28rem] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-gray-100 bg-brand px-4 py-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
              <Bot className="h-5 w-5 text-white" />
            </span>
            <div>
              <p className="text-sm font-bold text-white">Greeny - AI Grocery Assistant</p>
              <p className="text-[11px] text-green-100">Powered by Google Gemini</p>
            </div>
          </div>

          {/* Messages (live region so screen readers announce replies) */}
          <div ref={scrollRef} role="log" aria-live="polite" aria-label="Chat messages" className="flex-1 space-y-3 overflow-y-auto bg-gray-50 p-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-5 ${
                    m.role === 'user'
                      ? 'rounded-br-sm bg-brand text-white'
                      : 'rounded-bl-sm border border-gray-100 bg-white text-gray-800'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {sending && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Loader2 className="h-4 w-4 animate-spin" /> Greeny is thinking...
              </div>
            )}
          </div>

          {/* Quick suggestions */}
          {messages.length === 1 && (
            <div className="flex flex-wrap gap-2 border-t border-gray-100 bg-white px-3 pt-3">
              {['Suggest a weekly grocery list', 'What can I cook with chicken?', 'Which fruits are on offer?'].map((s) => (
                <button
                  key={s}
                  onClick={() => setInput(s)}
                  className="rounded-full border border-gray-200 px-3 py-1 text-xs text-gray-600 transition-colors hover:border-brand hover:text-brand"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form onSubmit={send} className="flex items-center gap-2 border-t border-gray-100 bg-white p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about groceries..."
              className="input-field !py-2"
            />
            <button type="submit" disabled={!input.trim() || sending} className="btn-primary !px-3 !py-2" aria-label="Send">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
