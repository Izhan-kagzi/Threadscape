import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, RotateCcw, Sparkles } from 'lucide-react';
import { QUICK_AI_PROMPTS } from '../data/collections';
import { usePixora } from '../context/PixoraContext';
import { MediaFrame } from './MediaFrame';

interface AIChatInterfaceProps {
  compact?: boolean;
  onSelectRecommendations?: (ids: string[]) => void;
}

export const AIChatInterface: React.FC<AIChatInterfaceProps> = ({
  compact = false,
  onSelectRecommendations,
}) => {
  const { aiMessages, sendAIPrompt, clearAIChat, allImages, openModalImage } = usePixora();
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [aiMessages.length]);

  const handleSend = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const reply = sendAIPrompt(clean);
    setInput('');
    if (onSelectRecommendations && reply.recommendedIds) {
      onSelectRecommendations(reply.recommendedIds);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend(input);
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Header utility row */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-[#1E40AF]/10 dark:bg-blue-500/20 text-[#1E40AF] dark:text-blue-400 inline-flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-neutral-950 dark:text-white leading-tight truncate">
              Threadscape AI
            </div>
            <div className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
              Describe your style to discover visuals
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={clearAIChat}
          aria-label="Reset conversation"
          title="New conversation"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
        {aiMessages.map((msg) => {
          const isUser = msg.role === 'user';
          const recs = (msg.recommendedIds ?? [])
            .map((id) => allImages.find((img) => img.id === id))
            .filter((img): img is NonNullable<typeof img> => Boolean(img));

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} gap-2.5`}
            >
              <div
                className={`max-w-[90%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  isUser
                    ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-950'
                    : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 border border-neutral-200/70 dark:border-neutral-800'
                }`}
              >
                {msg.content}
                {msg.intent && (
                  <div className="mt-2 pt-2 border-t border-neutral-200/80 dark:border-neutral-800 text-[11px] text-neutral-500 dark:text-neutral-400">
                    Matched focus: {msg.intent.summary}
                  </div>
                )}
              </div>

              {/* Inline preview strip */}
              {!isUser && recs.length > 0 && (
                <div className="w-full space-y-2">
                  <div
                    className={`grid gap-2 ${
                      compact ? 'grid-cols-3' : 'grid-cols-3 sm:grid-cols-4'
                    }`}
                  >
                    {recs.slice(0, compact ? 6 : 4).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => openModalImage(item)}
                        className="group text-left rounded-xl overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF]"
                      >
                        <div className="rounded-xl overflow-hidden bg-neutral-200 dark:bg-neutral-800">
                          <MediaFrame item={item} className="!aspect-[3/4]" />
                        </div>
                        <div className="mt-1 text-[11px] font-medium text-neutral-700 dark:text-neutral-300 truncate">
                          {item.title}
                        </div>
                      </button>
                    ))}
                  </div>
                  {onSelectRecommendations && msg.recommendedIds && (
                    <button
                      type="button"
                      onClick={() => onSelectRecommendations(msg.recommendedIds!)}
                      className="text-xs font-semibold text-[#1E40AF] dark:text-blue-400 hover:underline"
                    >
                      Show all {recs.length} matches in workspace →
                    </button>
                  )}
                </div>
              )}

              {/* Quick suggestion buttons */}
              {!isUser && msg.refinementSuggestions && msg.refinementSuggestions.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {msg.refinementSuggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => handleSend(suggestion)}
                      className="px-3 py-1.5 rounded-xl text-xs font-medium bg-white border border-neutral-200 text-neutral-700 hover:border-[#1E40AF] hover:text-[#1E40AF] transition-colors text-left"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}

              {/* Related search suggestions */}
              {!isUser && msg.relatedSearches && msg.relatedSearches.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-neutral-500">
                  <span>Related searches:</span>
                  {msg.relatedSearches.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => handleSend(term)}
                      className="text-neutral-700 hover:text-[#1E40AF] underline underline-offset-2 decoration-neutral-300 transition-colors"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {aiMessages.length <= 1 && compact && (
          <div className="pt-2 space-y-2">
            <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              Try asking
            </div>
            <div className="flex flex-col gap-1.5">
              {QUICK_AI_PROMPTS.slice(0, 4).map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="text-left px-3 py-2 rounded-xl text-xs text-neutral-700 dark:text-neutral-300 bg-neutral-50 dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 border border-neutral-200/70 dark:border-neutral-800 transition-colors"
                >
                  &ldquo;{prompt}&rdquo;
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Prompt input */}
      <form
        onSubmit={handleSubmit}
        className="p-3 border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111113] shrink-0"
      >
        <div className="flex items-center gap-2 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 px-3 py-1.5 focus-within:border-[#1E40AF] dark:focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-[#1E40AF]/15 transition-all">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe your style, color, or mood..."
            aria-label="Ask Threadscape AI"
            className="flex-1 min-w-0 bg-transparent text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-500 focus:outline-none py-1.5"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            aria-label="Send prompt"
            className="w-8 h-8 rounded-lg bg-[#1E40AF] dark:bg-blue-500 text-white inline-flex items-center justify-center disabled:opacity-40 hover:bg-[#1D358A] dark:hover:bg-blue-400 transition-colors shrink-0"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
