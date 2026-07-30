import { useEffect, useState } from 'react';
import { SearchBar } from '../Search/SearchBar';
import { PanelToggleBar } from './PanelToggleBar';
import { ThemeToggle } from './ThemeToggle';

/** Fixed app header with SPEN branding and UTC clock. */
export function TopBar() {
  const [utc, setUtc] = useState('');

  useEffect(() => {
    const tick = () => setUtc(new Date().toISOString().slice(11, 19));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <header className="panel relative z-40 mt-2 flex h-14 max-h-14 shrink-0 items-center gap-4 border-x-0 border-t-0 px-4">
      <div className="flex shrink-0 items-center gap-3 overflow-hidden">
        <h1 className="font-brand shrink-0 text-xl font-bold tracking-[0.18em] text-primary">
          <span className="text-accent">SPEN</span>
        </h1>
        <p className="hidden truncate text-xs uppercase tracking-[0.2em] text-secondary sm:block">
          Global Intelligence Dashboard
        </p>
      </div>

      <div className="min-w-0 flex-1 border-l border-edge pl-4">
        <SearchBar />
      </div>

      <div className="flex shrink-0 items-center gap-3 border-l border-edge pl-4 text-sm text-secondary">
        <span className="hidden items-center gap-2 md:flex">
          <span className="h-2 w-2 shrink-0 animate-pulse-dot bg-cyber-green" />
          OPERATIONAL
        </span>
        <span className="font-mono text-accent" aria-label="UTC time">{utc} UTC</span>
        <span className="border-l border-edge pl-3">
          <PanelToggleBar />
        </span>
        <ThemeToggle />
      </div>
    </header>
  );
}
