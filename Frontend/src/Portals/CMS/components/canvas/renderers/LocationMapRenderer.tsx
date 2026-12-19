import type { WebsiteComponent } from '../../../types/website.types';
import { getAnimationStyle, getBoxShadow, getOpacity } from '../../../utils/effects';
import { getDirectionsUrl, getMapEmbedSrc, type MapProvider } from '../../../utils/mapEmbed';
import Icon from '../../common/Icon';

interface Props { component: WebsiteComponent; isPreview?: boolean }

function RedPin() {
  return (
    <svg width="20" height="26" viewBox="0 0 20 26" aria-hidden="true">
      <path d="M10 0C4.5 0 0 4.4 0 9.8 0 17 10 26 10 26s10-9 10-16.2C20 4.4 15.5 0 10 0z" fill="#ef4444" />
      <circle cx="10" cy="9.5" r="3.6" fill="#fff" />
    </svg>
  );
}

// "Find us on map" card: header, live map, floating place label, directions button.
function LocationMapRenderer({ component, isPreview }: Props) {
  const { content, style } = component;
  const accent = style.accentColor || '#2563eb';
  const provider: MapProvider = content.provider === 'osm' ? 'osm' : 'google';
  const src = getMapEmbedSrc(content.address, provider, Number(content.zoom) || 15);
  const showTitle = content.showTitle !== false;
  const showLabel = content.showLabel !== false && Boolean(content.label);
  const showButton = content.showButton !== false;

  return (
    <div
      style={{
        width: '100%', height: '100%', boxSizing: 'border-box',
        display: 'flex', flexDirection: 'column', gap: 14,
        padding: style.padding ?? 20,
        background: style.backgroundColor || '#f3f8ff',
        borderRadius: style.borderRadius ?? 16,
        border: `${style.borderWidth ?? 1}px solid ${style.borderColor || '#e2ebf7'}`,
        boxShadow: getBoxShadow(style.boxShadow),
        opacity: getOpacity(style.opacity),
        ...getAnimationStyle(style, isPreview),
      }}
    >
      {showTitle && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{
            width: 44, height: 44, borderRadius: '50%', background: '#dbeafe', color: accent,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <Icon name="MapPin" size={22} />
          </span>
          <strong style={{ fontSize: style.titleSize ?? 16, color: style.titleColor || '#0f172a' }}>
            {content.title}
          </strong>
        </div>
      )}

      <div style={{
        position: 'relative', flex: 1, minHeight: 0, overflow: 'hidden',
        borderRadius: style.mapRadius ?? 12, background: '#e5e7eb',
      }}>
        {src ? (
          <iframe
            title={content.label || 'Map'}
            src={src}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            style={{
              width: '100%', height: '100%', border: 0, display: 'block',
              // In the editor the map must not swallow drags/clicks.
              pointerEvents: isPreview ? 'auto' : 'none',
            }}
          />
        ) : (
          <div style={{ padding: 16, fontSize: 12, color: '#6b7280', textAlign: 'center', marginTop: '15%' }}>
            {provider === 'osm' && content.address
              ? 'OpenStreetMap needs "latitude, longitude", e.g. 19.1197, 72.8464'
              : 'Enter an address in the Properties Panel to show the map.'}
          </div>
        )}

        {src && showLabel && (
          <div style={{
            position: 'absolute', left: '50%', top: '42%', transform: 'translate(-50%, -50%)',
            display: 'flex', alignItems: 'center', gap: 8, padding: '9px 14px',
            background: '#fff', borderRadius: 10, boxShadow: '0 4px 14px rgba(15,23,42,0.18)',
            fontSize: 13, fontWeight: 600, color: '#0f172a', whiteSpace: 'nowrap', pointerEvents: 'none',
          }}>
            <RedPin />
            {content.label}
          </div>
        )}
      </div>

      {showButton && (
        <a
          href={isPreview ? getDirectionsUrl(content.address) : undefined}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => { if (!isPreview) e.preventDefault(); }}
          style={{
            alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '10px 18px', borderRadius: 10, textDecoration: 'none', fontSize: 13, fontWeight: 600,
            color: accent, border: `1.5px solid ${accent}`, background: '#fff',
          }}
        >
          <Icon name="Navigation" size={16} />
          {content.buttonLabel || 'Get Directions'}
          <Icon name="ArrowRight" size={16} />
        </a>
      )}
    </div>
  );
}

export default LocationMapRenderer;