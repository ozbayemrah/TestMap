import { useThemeStore } from '../../store/themeStore';

const OPTIONS = [
  { id: 'dark' as const, icon: '◐', label: 'Obsidian' },
  { id: 'light' as const, icon: '◑', label: 'Ivory' },
];

/** Two-state theme switch: obsidian glass ⇄ ivory / acid green. */
export function ThemeToggle() {
  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);

  return (
    <div
      role="group"
      aria-label="Colour theme"
      className="flex overflow-hidden rounded-full border border-edge"
    >
      {OPTIONS.map((option) => {
        const active = theme === option.id;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => setTheme(option.id)}
            aria-pressed={active}
            title={`${option.label} theme`}
            className={`flex items-center gap-[12px] px-[24px] py-[12px] text-[30px] uppercase tracking-widest transition-colors ${
              active
                ? 'bg-accent text-accent-contrast'
                : 'text-secondary hover:text-accent'
            }`}
          >
            <span aria-hidden>{option.icon}</span>
            <span className="hidden sm:inline">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
