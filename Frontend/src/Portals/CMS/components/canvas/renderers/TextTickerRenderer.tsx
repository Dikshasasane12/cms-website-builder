import { useState } from 'react';
import type { CSSProperties } from 'react';
import type { WebsiteComponent } from '../../../types/website.types';
import { getBoxShadow, getOpacity } from '../../../utils/effects';

interface Props {
  component: WebsiteComponent;
  isPreview?: boolean;
}

// How many back-to-back copies of the message fill the track before it
// repeats — short messages need more copies so the strip never shows a gap.
const REPEAT_COUNT = 8;

function TextTickerRenderer({ component, isPreview }: Props) {
  const style = component.style;
  const text: string = component.content.text ?? '';
  const [hovered, setHovered] = useState(false);

  const speed: number = style.speed ?? 15;
  const direction: string = style.direction ?? 'left';
  const gap: number = style.gap ?? 60;
  const pauseOnHover = style.pauseOnHover !== false;

  const frame: CSSProperties = {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    background: style.backgroundColor ?? '#111827',
    opacity: getOpacity(style.opacity),
    boxShadow: getBoxShadow(style.boxShadow),
  };

  if (!text.trim()) {
    return (
      <div style={{ ...frame, justifyContent: 'center', color: '#9ca3af', fontSize: 12, textAlign: 'center', padding: 12 }}>
        RUNNING TEXT — set the message in the properties panel
      </div>
    );
  }

  // Same rule as the Carousel/LogoTicker: only animates in Preview / the
  // published site, so it sits still in the editor instead of fighting drag.
  const playState: CSSProperties['animationPlayState'] = !isPreview
    ? 'paused'
    : hovered && pauseOnHover
    ? 'paused'
    : 'running';

  const track: CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    width: 'max-content',
    gap,
    animationName: 'wb-marquee-scroll',
    animationDuration: `${speed}s`,
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
    animationDirection: direction === 'right' ? 'reverse' : 'normal',
    animationPlayState: playState,
  };

  const itemStyle: CSSProperties = {
    flexShrink: 0,
    whiteSpace: 'nowrap',
    color: style.textColor ?? '#ffffff',
    fontSize: style.fontSize ?? 16,
    fontWeight: style.fontWeight ?? 600,
  };

  const repeated = Array.from({ length: REPEAT_COUNT });

  return (
    <div style={frame} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div style={track}>
        {[...repeated, ...repeated].map((_, i) => (
          <span key={i} style={itemStyle}>{text}</span>
        ))}
      </div>
    </div>
  );
}

export default TextTickerRenderer;