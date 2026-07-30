import { useCallback, useEffect, useRef } from 'react';
import { useAssistant } from '../../hooks/useAssistant';
import { useMapStore } from '../../store/mapStore';
import { ChatInput } from './ChatInput';
import { ChatMessageItem } from './ChatMessageItem';
import { ContextDisplay } from './ContextDisplay';

/** Floating AI assistant: collapsed bubble → expandable glass chat panel. */
export function AIAssistant() {
  const { messages, streaming, send, runAction, models, model, setModel, online, refreshModels } =
    useAssistant();
  const scrollRef = useRef<HTMLDivElement>(null);
  const open = useMapStore((s) => s.ui.assistantOpen);
  const setOpen = useMapStore((s) => s.setAssistantOpen);
  const setSidebarOpen = useMapStore((s) => s.setSidebarOpen);
  /** Remembers whether we were the one that collapsed the news feed. */
  const closedNewsRef = useRef(false);

  // The assistant docks into the news column, so the two never fight for the
  // corner: opening it collapses the feed, closing it restores it.
  const openAssistant = useCallback(() => {
    const newsWasOpen = useMapStore.getState().ui.sidebarOpen;
    closedNewsRef.current = newsWasOpen;
    if (newsWasOpen) setSidebarOpen(false);
    setOpen(true);
  }, [setOpen, setSidebarOpen]);

  const closeAssistant = useCallback(() => {
    setOpen(false);
    if (closedNewsRef.current) {
      setSidebarOpen(true);
      closedNewsRef.current = false;
    }
  }, [setOpen, setSidebarOpen]);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, streaming]);

  // Re-discover installed models each time the panel opens (a model may have
  // been pulled since the app loaded).
  useEffect(() => {
    if (open) void refreshModels();
  }, [open, refreshModels]);

  if (!open) {
    return (
      <button
        type="button"
        onClick={openAssistant}
        aria-label="Open AI assistant"
        className="glass-solid glow-border group absolute bottom-24 right-3 z-40 flex h-14 w-14 items-center justify-center rounded-full border border-accent/60 text-2xl shadow-glow transition-transform hover:scale-105 max-lg:bottom-28"
      >
        <span className="animate-pulse-dot">💬</span>
        <span
          className={`absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border border-base ${
            online === false ? 'bg-cyber-red' : 'bg-cyber-green'
          }`}
          title={online === false ? 'Ollama offline' : 'Ollama online'}
        />
      </button>
    );
  }

  return (
    <section
      aria-label="AI assistant"
      className="glass-solid glow-border glow-active absolute bottom-24 right-3 top-16 z-40 flex w-[clamp(21.25rem,22vw,27.5rem)] flex-col overflow-hidden rounded-2xl shadow-lift max-lg:inset-x-3 max-lg:bottom-28 max-lg:w-auto"
    >
      <header className="tac-header-bar flex items-center justify-between px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="text-lg">💬</span>
          <div className="min-w-0">
            <h2 className="panel-title text-sm text-accent-contrast">AI Assistant</h2>
            <div className="flex items-center gap-1.5 text-[0.75rem]">
              <span className={online === false ? 'text-cyber-red' : 'text-cyber-green'}>●</span>
              {models.length > 0 ? (
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  disabled={streaming}
                  aria-label="Choose Ollama model"
                  className="max-w-[170px] cursor-pointer truncate rounded border border-accent-contrast/30 bg-surface-2 px-1 py-0.5 text-[0.75rem] text-primary focus:border-accent-contrast focus:outline-none disabled:opacity-50"
                >
                  {models.map((name) => (
                    <option key={name} value={name} className="bg-base text-primary">
                      {name}
                    </option>
                  ))}
                </select>
              ) : (
                <span className={online === false ? 'text-cyber-red' : 'text-accent-contrast/70'}>
                  {online === null
                    ? 'checking Ollama…'
                    : online
                      ? 'no models — run: ollama pull llama3.2'
                      : 'Ollama offline — run: ollama serve'}
                </span>
              )}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={closeAssistant}
          aria-label="Minimize assistant"
          className="px-1.5 text-accent-contrast/70 transition-colors hover:text-accent-contrast"
        >
          ▲
        </button>
      </header>

      <ContextDisplay />

      <div ref={scrollRef} className="scroll-thin flex-1 space-y-3 overflow-y-auto px-3 py-3">
        {messages.map((message) => (
          <ChatMessageItem key={message.id} message={message} onAction={runAction} />
        ))}
      </div>

      <ChatInput disabled={streaming} onSend={send} />
    </section>
  );
}
