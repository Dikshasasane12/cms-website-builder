import { useState } from 'react';
import type { CSSProperties } from 'react';

import type { WebsiteComponent, LogoItem } from '../../../types/website.types';
import { getBoxShadow, getOpacity } from '../../../utils/effects';
import { resolveMediaUrl } from '../../../../../config/mediaUrl';

interface Props {
  component: WebsiteComponent;
  isPreview?: boolean;
}

function LogoView({ logo, height }: { logo: LogoItem; height: number }) {
  if (logo.src) {
    return (
      <img
        src={resolveMediaUrl(logo.src)}
        alt={logo.alt}
        draggable={false}
        style={{ height, width: 'auto', objectFit: 'contain', userSelect: 'none', flexShrink: 0 }}
      />
    );
  }

  return (
    <div
      style={{
        height,
        width: height * 2.2,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f3f4f6',
        border: '1px dashed #d1d5db',
        borderRadius: 6,
        color: '#9ca3af',
        fontSize: 11,
        fontWeight: 600,
      }}
    >
      LOGO
    </div>
  );
}

// A continuously scrolling strip, not a slide-every-few-seconds carousel —
// the logo list is rendered twice back-to-back and the whole track animates
// from translateX(0) to translateX(-50%); since both halves are identical,
// the loop point is invisible. Speed/direction/pause are style settings so
// this never needs a JS timer, just one CSS animation.
function LogoTickerRenderer({ component, isPreview }: Props) {
  const style = component.style;
  const logos: LogoItem[] = component.content.logos ?? [];
  const [hovered, setHovered] = useState(false);

  const speed: number = style.speed ?? 20; // seconds per full loop
  const direction: string = style.direction ?? 'left';
  const gap: number = style.gap ?? 48;
  const logoHeight: number = style.logoHeight ?? 40;
  const pauseOnHover = style.pauseOnHover !== false;

  const frame: CSSProperties = {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    background: style.backgroundColor ?? '#ffffff',
    opacity: getOpacity(style.opacity),
    boxShadow: getBoxShadow(style.boxShadow),
  };

  if (logos.length === 0) {
    return (
      <div style={{ ...frame, justifyContent: 'center', color: '#6b7280', fontSize: 12, textAlign: 'center', padding: 12 }}>
        LOGO TICKER — add logos in the properties panel
      </div>
    );
  }

  // Only animates in Preview / the published site — same rule the Carousel's
  // autoplay follows, so it doesn't fight with dragging/resizing in the editor.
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

  return (
    <div style={frame} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div style={track}>
        {[...logos, ...logos].map((logo, i) => (
          <LogoView key={`${logo.id}-${i}`} logo={logo} height={logoHeight} />
        ))}
      </div>
    </div>
  );
}

export default LogoTickerRenderer;