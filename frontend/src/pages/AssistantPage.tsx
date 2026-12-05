import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Bot, Send, ShieldAlert } from 'lucide-react';
import { api } from '../api/client';
import { useApp, type Language } from '../context/AppContext';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  toolsUsed?: string[];
  provenance?: string[];
  isFallback?: boolean;
  warnings?: string[];
}

const SAMPLE_PROMPTS: Record<Language, string[]> = {
  en: [
    'Explain the journey from Maan to District Court',
    'How does District Court interchange connect to Purple and Aqua lines?',
    'What last-mile options exist at Wakad Chowk?'
  ],
  hi: [
    'माण से जिला न्यायालय तक का मार्ग समझाएं',
    'जिला न्यायालय इंटरचेंज कैसे काम करता है?'
  ],
  mr: [
    'माण ते जिल्हा न्यायालय प्रवास समजावून सांगा',
    'जिल्हा न्यायालय इंटरचेंज बद्दल माहिती द्या'
  ]
};

export default function AssistantPage() {
  const { language, setLanguage, activeJourney } = useApp();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const chatMutation = useMutation({
    mutationFn: api.askAi,
    onSuccess: (data) => {
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          text: data.reply,
          toolsUsed: data.toolsUsed,
          provenance: data.provenance,
          isFallback: data.isFallback,
          warnings: data.warnings
        }
      ]);
    },
    onError: (err) => {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: `Unable to reach MetroMitra AI service: ${err.message}`,
          isFallback: true
        }
      ]);
    }
  });

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((prev) => [...prev, { id: `usr-${Date.now()}`, role: 'user', text: trimmed }]);
    setInput('');
    chatMutation.mutate({
      message: trimmed,
      language,
      origin: activeJourney?.origin.id,
      destination: activeJourney?.destination.id
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Gemini AI Mobility Copilot</h1>
          <p className="text-sm text-[var(--mm-text-secondary)]">
            Ask Pink Line travel questions in English, Hindi, or Marathi. Responses are grounded in
            verified station and route engine tools.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="ai-lang" className="text-xs font-semibold">
            Response Language:
          </label>
          <select
            id="ai-lang"
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            className="min-h-[40px] rounded-lg border border-[var(--mm-border)] bg-[var(--mm-surface)] px-3 text-sm"
          >
            <option value="en">English</option>
            <option value="mr">मराठी (Marathi)</option>
            <option value="hi">हिंदी (Hindi)</option>
          </select>
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {SAMPLE_PROMPTS[language].map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => sendMessage(prompt)}
            className="rounded-full border border-[var(--mm-border)] bg-[var(--mm-surface)] px-3 py-1.5 text-xs font-medium hover:border-[#E83E8C] hover:text-[#E83E8C]"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Log */}
      <div className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-4 min-h-[340px] max-h-[500px] overflow-y-auto space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-14 text-center text-[var(--mm-text-secondary)]">
            <Bot className="h-8 w-8 text-[#E83E8C]" />
            <p className="mt-2 text-sm font-medium text-[var(--mm-text)]">
              MetroMitra AI is ready.
            </p>
            <p className="mt-1 max-w-md text-xs">
              Select a sample question above or type your own in English, Marathi, or Hindi.
            </p>
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-xl px-4 py-3 text-sm ${
                m.role === 'user'
                  ? 'bg-[#142238] text-white'
                  : 'border border-[var(--mm-border)] bg-[var(--mm-bg)] text-[var(--mm-text)]'
              }`}
            >
              <p className="whitespace-pre-line">{m.text}</p>
              {m.toolsUsed && m.toolsUsed.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {m.toolsUsed.map((t) => (
                    <span
                      key={t}
                      className="rounded bg-[#E83E8C]/10 px-2 py-0.5 text-[10px] font-mono text-[#E83E8C]"
                    >
                      {t}()
                    </span>
                  ))}
                </div>
              )}
              {m.warnings && m.warnings.length > 0 && (
                <p className="mt-2 flex items-center gap-1 text-[11px] text-[#B7791F] dark:text-[#D99B35]">
                  <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                  {m.warnings[0]}
                </p>
              )}
            </div>
          </div>
        ))}

        {chatMutation.isPending && (
          <div className="text-xs text-[var(--mm-text-secondary)]">
            MetroMitra AI is querying verified transit tools...
          </div>
        )}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about Pink Line stations, routes, District Court transfer, or accessibility..."
          aria-label="Ask MetroMitra AI"
          className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-[var(--mm-border)] bg-[var(--mm-surface)] px-3 text-sm"
          required
        />
        <button
          type="submit"
          disabled={chatMutation.isPending}
          aria-label="Send message"
          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#E83E8C] px-3 py-2 text-sm font-semibold text-white hover:bg-[#d1327b] disabled:opacity-60 sm:px-4"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
}
