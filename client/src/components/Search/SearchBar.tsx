import { useEffect, useRef, useState } from 'react';
import { useSearch } from '../../hooks/useSearch';
import type { SearchResult } from '../../types';
import { Spinner } from '../UI/Spinner';

/** Floating location search: coordinates, intel layer features, and world places. */
export function SearchBar() {
  const { query, setQuery, results, loading, error, goTo } = useSearch();
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Ctrl/Cmd+K focuses the field from anywhere.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Close the result list when clicking elsewhere.
  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setFocused(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, []);

  useEffect(() => setActiveIndex(0), [results]);

  const select = (result: SearchResult) => {
    goTo(result);
    setFocused(false);
    inputRef.current?.blur();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setFocused(false);
      inputRef.current?.blur();
      return;
    }
    if (results.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((i) => (i + 1) % results.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((i) => (i - 1 + results.length) % results.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const chosen = results[activeIndex] ?? results[0];
      if (chosen) select(chosen);
    }
  };

  const showResults = focused && query.trim().length >= 2;

  return (
    <div ref={containerRef} className="relative min-w-0 flex-1">
      <div
        className={`flex h-[78px] items-center gap-[24px] border border-edge bg-surface-2/60 px-[24px] transition-colors ${
          focused ? 'border-accent' : ''
        }`}
      >
        <span aria-hidden className="shrink-0 text-[33px] text-accent">
          ⌕
        </span>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onKeyDown={onKeyDown}
          placeholder="Search place, coordinates, or intel layer…"
          aria-label="Search for a location"
          role="combobox"
          aria-expanded={showResults}
          aria-controls="search-results"
          className="min-w-0 flex-1 bg-transparent text-[33px] uppercase tracking-wider text-primary placeholder:normal-case placeholder:tracking-normal placeholder:text-secondary/70 focus:outline-none"
        />
        {loading ? <Spinner size={33} /> : null}
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="shrink-0 text-[33px] text-secondary transition-colors hover:text-accent"
          >
            ✕
          </button>
        ) : (
          <kbd className="shrink-0 border border-edge px-[3px] text-[27px] text-secondary/80">CTRL+K</kbd>
        )}
      </div>

      {showResults ? (
        <div
          id="search-results"
          role="listbox"
          className="glass-card scroll-thin absolute left-0 top-full z-50 mt-1.5 max-h-72 w-[max(100%,320px)] overflow-y-auto py-1"
        >
          {results.map((result, index) => (
            <button
              key={result.id}
              type="button"
              role="option"
              aria-selected={index === activeIndex}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => select(result)}
              className={`flex w-full items-center gap-2.5 px-3 py-2 text-left transition-colors ${
                index === activeIndex ? 'bg-cyber-blue/10' : 'hover:bg-accent/5'
              }`}
            >
              <span
                aria-hidden
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs"
                style={{ background: `${result.color}22`, border: `1px solid ${result.color}66` }}
              >
                {result.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs text-primary">{result.name}</span>
                <span className="block truncate text-[0.8125rem] text-secondary">{result.detail}</span>
              </span>
              {result.kind === 'layer' ? (
                <span className="shrink-0 rounded-full border border-edge px-1.5 text-[0.75rem] uppercase text-secondary">
                  layer
                </span>
              ) : null}
            </button>
          ))}

          {results.length === 0 ? (
            <p className="px-3 py-3 text-[0.875rem] text-secondary">
              {loading ? 'Searching…' : (error ?? 'No matches found.')}
            </p>
          ) : null}

          {results.length > 0 ? (
            <p className="border-t border-edge px-3 pt-1.5 text-[0.75rem] text-secondary/70">
              ↑↓ navigate · ↵ fly to location · esc close
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
