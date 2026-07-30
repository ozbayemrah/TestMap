import ReactMarkdown from 'react-markdown';
import type { ChatMessage, MapAction } from '../../types';
import { timeAgo } from '../../utils/helpers';

interface ChatMessageItemProps {
  message: ChatMessage;
  onAction: (action: MapAction) => void;
}

/** One chat bubble with optional clickable map-action buttons. */
export function ChatMessageItem({ message, onAction }: ChatMessageItemProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex animate-pop-in ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[85%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div
          className={`rounded-2xl border px-3 py-2 text-xs leading-relaxed ${
            isUser
              ? 'rounded-br-sm border-cyber-blue/40 bg-cyber-blue/15 text-primary'
              : message.error
                ? 'rounded-bl-sm border-cyber-red/40 bg-cyber-red/10 text-primary'
                : 'rounded-bl-sm border-edge bg-surface-2/70 text-primary'
          }`}
        >
          {message.content ? (
            isUser ? (
              message.content
            ) : (
              <div className="chat-markdown space-y-1.5">
                <ReactMarkdown>{message.content}</ReactMarkdown>
              </div>
            )
          ) : (
            <TypingDots />
          )}
        </div>

        {message.actions && message.actions.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {message.actions.map((action, i) => (
              <button
                key={`${action.target}-${i}`}
                type="button"
                onClick={() => onAction(action)}
                className="rounded-full border border-cyber-purple/50 bg-cyber-purple/15 px-2 py-0.5 text-[0.8125rem] text-primary transition-all hover:-translate-y-0.5 hover:bg-cyber-purple/30 hover:shadow-glow-purple"
              >
                ⚡ {action.label}
              </button>
            ))}
          </div>
        ) : null}

        <span className="px-1 text-[0.75rem] text-secondary/70">
          {isUser ? 'You' : 'SPEN AI'} · {timeAgo(message.timestamp)}
        </span>
      </div>
    </div>
  );
}

export function TypingDots() {
  return (
    <span className="flex items-center gap-1 py-1" aria-label="Assistant is typing">
      <span className="typing-dot h-1.5 w-1.5 rounded-full bg-cyber-blue" />
      <span className="typing-dot h-1.5 w-1.5 rounded-full bg-cyber-blue" />
      <span className="typing-dot h-1.5 w-1.5 rounded-full bg-cyber-blue" />
    </span>
  );
}
