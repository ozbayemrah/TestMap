import { useCallback, useRef } from 'react';

/**
 * Returns mouse handlers that feed a `.cyber-card` element the normalized
 * cursor position via `--mouse-x` / `--mouse-y` custom properties for a 3D
 * tilt effect. Pure CSS transforms — GPU accelerated, no re-renders.
 */
export function useTilt<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  const onMouseMove = useCallback((event: React.MouseEvent<T>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--mouse-x', x.toFixed(3));
    el.style.setProperty('--mouse-y', y.toFixed(3));
  }, []);

  const onMouseLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--mouse-x', '0');
    el.style.setProperty('--mouse-y', '0');
  }, []);

  return { ref, onMouseMove, onMouseLeave };
}
