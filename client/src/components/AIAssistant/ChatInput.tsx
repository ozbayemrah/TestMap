import { useState } from 'react';

interface ChatInputProps {
  disabled: boolean;
  onSend: (text: string) => void;
}

const SUGGESTIONS = ['Situation in the South China Sea?', 'Show all GPS jamming areas', 'What’s active near Ukraine?'];

/** Chat input with send button and quick-suggestion chips. */
export function ChatInput({ disabled, onSend }: ChatInputProps) {
  const [value, setValue] = useState('');

  const submit = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue('');
  };

  return (
    <div className="border-t border-edge px-3 py-2">
      <div className="mb-2 flex flex-wrap gap-1">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            disabled={disabled}
            onClick={() => onSend(s)}
            className="rounded-full border border-edge px-2 py-0.5 text-[0.75rem] text-secondary transition-colors hover:border-cyber-blue/50 hover:text-primary disabled:opacity-40"
          >
            {s}
          </button>
        ))}
      </div>
      <div className="flex items-end gap-2">
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          rows={1}
          placeholder="Ask the intelligence assistant…"
          aria-label="Message the AI assistant"
          className="scroll-thin max-h-24 flex-1 resize-none rounded-lg border border-edge bg-surface-2/70 px-3 py-2 text-xs text-primary placeholder:text-secondary/60 focus:border-cyber-blue/60 focus:outline-none"
        />
        <button
          type="button"
          onClick={submit}
          disabled={disabled || !value.trim()}
          aria-label="Send message"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-cyber-blue/50 bg-cyber-blue/15 text-cyber-blue transition-all hover:bg-cyber-blue/30 hover:shadow-glow disabled:opacity-40"
        >
          ➤
        </button>
      </div>
    </div>
  );
}
