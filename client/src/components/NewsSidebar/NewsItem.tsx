import type { NewsArticle } from '../../types';
import { timeAgo } from '../../utils/helpers';

const CATEGORY_DOTS: Record<NewsArticle['category'], string> = {
  global: '#54a0ff',
  conflicts: '#ff0055',
  politics: '#f9ca24',
  economy: '#00ff87',
  climate: '#fdcb6e',
  technology: '#00d4ff',
  security: '#ff6b6b',
  cyber: '#7b2ffc',
};

interface NewsItemProps {
  article: NewsArticle;
}

/** Single headline row: severity dot, title, source, relative time. */
export function NewsItem({ article }: NewsItemProps) {
  const dot = CATEGORY_DOTS[article.category];
  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex min-h-[48px] items-start gap-2.5 border-b border-edge/50 px-3 py-2 transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.01] hover:bg-accent/5"
    >
      <span
        className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
        style={{ background: dot, boxShadow: `0 0 5px ${dot}99` }}
        aria-label={article.category}
      />
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 block text-xs leading-snug text-primary group-hover:text-accent">
          {article.title}
        </span>
        <span className="mt-0.5 flex items-center gap-2 text-[0.8125rem] text-secondary">
          <span className="truncate">{article.source}</span>
          <span className="shrink-0 text-accent/80">{timeAgo(article.publishedAt)}</span>
        </span>
      </span>
    </a>
  );
}

/** Loading placeholder row. */
export function NewsItemSkeleton() {
  return (
    <div className="flex min-h-[48px] items-start gap-2.5 border-b border-edge/40 px-3 py-2">
      <span className="skeleton mt-1.5 h-2 w-2 shrink-0 animate-shimmer rounded-full" />
      <span className="min-w-0 flex-1 space-y-1.5">
        <span className="skeleton block h-3 w-full animate-shimmer" />
        <span className="skeleton block h-2 w-2/5 animate-shimmer" />
      </span>
    </div>
  );
}
