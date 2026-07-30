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
    <header className="panel relative z-40 mt-[40px] flex h-[120px] max-h-[120px] shrink-0 items-center gap-[36px] border-x-0 border-t-0 px-[36px]">
      <div className="flex shrink-0 items-center gap-[24px] overflow-hidden">
        <h1 className="brand-glow font-brand shrink-0 text-[39px] font-bold tracking-[0.18em] text-primary">
          <span className="text-accent">SPEN</span>
        </h1>
        <p className="hidden truncate text-[27px] uppercase tracking-[0.2em] text-secondary sm:block">
          Global Intelligence Dashboard
        </p>
      </div>

      <div className="min-w-0 flex-1 border-l border-edge pl-[36px]">
        <SearchBar />
      </div>

      <div className="flex shrink-0 items-center gap-[24px] border-l border-edge pl-[36px] text-[30px] text-secondary">
        <span className="hidden italic tracking-wide text-secondary/80 xl:inline">
          “Securing Tomorrow’s World, Today”
        </span>
        <span className="hidden items-center gap-[18px] md:flex">
          <span className="h-[18px] w-[18px] shrink-0 animate-pulse-dot bg-cyber-green" />
          OPERATIONAL
        </span>
        <span className="font-mono text-accent" aria-label="UTC time">{utc} UTC</span>
        <span className="border-l border-edge pl-[24px]">
          <PanelToggleBar />
        </span>
        <ThemeToggle />
      </div>
    </header>
  );
}
