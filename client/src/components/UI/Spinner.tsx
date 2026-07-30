interface SpinnerProps {
  size?: number;
  label?: string;
}

export function Spinner({ size = 20, label }: SpinnerProps) {
  return (
    <span className="inline-flex items-center gap-2" role="status" aria-live="polite">
      <span
        className="inline-block animate-spin rounded-full border-2 border-edge border-t-accent"
        style={{ width: size, height: size }}
      />
      {label ? <span className="text-xs text-secondary">{label}</span> : null}
      <span className="sr-only">Loading</span>
    </span>
  );
}
