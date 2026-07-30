import { useLayoutEffect, useRef, useState } from 'react';
import type { SelectedFeature } from '../../types';
import { SEVERITY_TEXT_VARS } from '../../utils/constants';
import {
  formatCoordinates,
  googleMapsPinUrl,
  googleMapsSatelliteUrl,
  googleStreetViewUrl,
} from '../../utils/externalMaps';
import { timeAgo } from '../../utils/helpers';

interface FeatureInfoCardProps {
  feature: SelectedFeature;
  onClose: () => void;
}

interface Field {
  label: string;
  value: string;
  color?: string;
}

const CARD_MARGIN = 12;
const CARD_OFFSET = 16;

function buildFields(feature: SelectedFeature): Field[] {
  const fields: Field[] = [];

  if (feature.status) {
    fields.push({
      label: 'Status',
      value: feature.status,
      color: feature.status === 'active' ? 'var(--status-ok)' : 'var(--status-warn)',
    });
  }
  if (feature.severity) {
    fields.push({
      label: 'Severity',
      value: feature.severity,
      color: SEVERITY_TEXT_VARS[feature.severity],
    });
  }
  if (feature.country) fields.push({ label: 'Location', value: feature.country });
  if (feature.layerName) fields.push({ label: 'Layer', value: feature.layerName });
  if (feature.type) fields.push({ label: 'Type', value: feature.type });
  if (typeof feature.lengthKm === 'number' && feature.lengthKm > 0) {
    fields.push({ label: 'Length', value: `${feature.lengthKm.toLocaleString('en-US')} km` });
  }
  fields.push({ label: 'Coords', value: formatCoordinates(feature.lat, feature.lon) });
  if (feature.effectiveTo) {
    fields.push({ label: 'Effective to', value: new Date(feature.effectiveTo).toLocaleDateString() });
  }
  if (feature.updatedAt) fields.push({ label: 'Updated', value: timeAgo(feature.updatedAt) });

  return fields;
}

/** Click-to-inspect detail card with deep links into Google Maps. */
export function FeatureInfoCard({ feature, onClose }: FeatureInfoCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ left: feature.x + CARD_OFFSET, top: feature.y + CARD_OFFSET });

  // Keep the card inside the map viewport regardless of where the user clicked.
  useLayoutEffect(() => {
    const card = cardRef.current;
    const parent = card?.offsetParent as HTMLElement | null;
    if (!card || !parent) return;

    const maxLeft = parent.clientWidth - card.offsetWidth - CARD_MARGIN;
    const maxTop = parent.clientHeight - card.offsetHeight - CARD_MARGIN;
    setPosition({
      left: Math.max(CARD_MARGIN, Math.min(feature.x + CARD_OFFSET, Math.max(CARD_MARGIN, maxLeft))),
      top: Math.max(CARD_MARGIN, Math.min(feature.y + CARD_OFFSET, Math.max(CARD_MARGIN, maxTop))),
    });
  }, [feature]);

  const accent = feature.color ?? '#00d4ff';
  const fields = buildFields(feature);

  return (
    <div
      ref={cardRef}
      role="dialog"
      aria-label={`${feature.name} details`}
      style={{
        left: position.left,
        top: position.top,
        borderColor: `${accent}55`,
        // Accent ring + depth, without the animated gradient washing out the text.
        boxShadow: `0 0 18px ${accent}22, var(--glass-shadow)`,
      }}
      className="glass-solid absolute z-50 min-w-[440px] animate-pop-in overflow-hidden border"
    >
      <header className="flex items-start gap-2 px-4 pb-2 pt-3.5">
        <span
          aria-hidden
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm"
          style={{ background: `${accent}22`, border: `1px solid ${accent}66` }}
        >
          {feature.icon ?? '📍'}
        </span>
        <h3
          className="panel-title min-w-0 flex-1 pt-0.5 text-[15px] leading-tight"
          style={{ color: accent }}
        >
          {feature.name}
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close details"
          className="-mt-1 shrink-0 px-1 text-secondary transition-colors hover:text-primary"
        >
          ✕
        </button>
      </header>

      {feature.description ? (
        <p className="px-4 pb-2 text-[0.875rem] leading-relaxed text-secondary">{feature.description}</p>
      ) : null}

      <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5 px-4 py-2">
        {fields.map((field) => (
          <div key={field.label} className="min-w-0">
            <dt className="text-[0.75rem] uppercase tracking-widest text-secondary/80">{field.label}</dt>
            <dd
              className={`truncate text-[0.875rem] first-letter:uppercase ${field.color ? '' : 'text-primary'}`}
              style={field.color ? { color: field.color } : undefined}
              title={field.value}
            >
              {field.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="px-4 pb-3.5 pt-1.5">
        <a
          href={googleMapsSatelliteUrl(feature.lat, feature.lon)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-[0.875rem] uppercase tracking-widest transition-all hover:-translate-y-0.5"
          style={{ borderColor: `${accent}88`, color: accent, background: `${accent}12` }}
        >
          🛰 Satellite View
        </a>
        <div className="mt-1.5 flex gap-1.5">
          <a
            href={googleMapsPinUrl(feature.lat, feature.lon)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-edge px-2 py-1.5 text-[0.75rem] uppercase tracking-widest text-secondary transition-colors hover:border-accent/50 hover:text-primary"
          >
            📍 Maps
          </a>
          <a
            href={googleStreetViewUrl(feature.lat, feature.lon)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-edge px-2 py-1.5 text-[0.75rem] uppercase tracking-widest text-secondary transition-colors hover:border-accent/50 hover:text-primary"
          >
            👁 Street
          </a>
        </div>
      </div>
    </div>
  );
}
