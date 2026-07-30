import type { TooltipData } from '../../types';
import { SEVERITY_COLORS, SEVERITY_TEXT_VARS } from '../../utils/constants';

interface TooltipProps {
  data: TooltipData | null;
}

/** Map hover tooltip, positioned near the cursor inside the Cesium canvas. */
export function Tooltip({ data }: TooltipProps) {
  if (!data) return null;
  const severityColor = data.severity ? SEVERITY_COLORS[data.severity] : undefined;

  return (
    <div
      className="panel pointer-events-none absolute z-40 min-w-[440px] px-3 py-2"
      style={{ left: data.x + 14, top: data.y + 14 }}
      role="tooltip"
    >
      <div className="flex items-center gap-2">
        {severityColor ? (
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ background: severityColor, boxShadow: `0 0 6px ${severityColor}` }}
          />
        ) : null}
        <span className="panel-title text-sm text-primary">{data.title}</span>
      </div>
      {data.subtitle ? <div className="mt-0.5 text-[0.875rem] text-accent">{data.subtitle}</div> : null}
      {data.description ? (
        <div className="mt-1 text-[0.875rem] leading-relaxed text-secondary">{data.description}</div>
      ) : null}
      {data.severity ? (
        <div
          className="mt-1 text-[0.8125rem] uppercase tracking-widest"
          style={{ color: SEVERITY_TEXT_VARS[data.severity] }}
        >
          {data.severity}
        </div>
      ) : null}
    </div>
  );
}
