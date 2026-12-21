import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';

import type {
  WebsiteComponent,
  CarouselSlide,
} from '../../../types/website.types';

import {
  getAnimationStyle,
  getBoxShadow,
  getOpacity,
} from '../../../utils/effects';
import { resolveMediaUrl } from '../../../../../config/mediaUrl';

interface Props {
  component: WebsiteComponent;
  isPreview?: boolean;
}

// Used when a slide has no image yet, so an empty carousel still visibly
// slides / fades and the user can see the chosen type working.
const PLACEHOLDER_COLORS = ['#dbeafe', '#fde68a', '#bbf7d0', '#fbcfe8', '#ddd6fe'];

type SlideViewProps = {
  slide: CarouselSlide;
  position: number;
  fit: CSSProperties['objectFit'];
};

function SlideView({ slide, position, fit }: SlideViewProps) {
  if (slide.src) {
    return (
      <img
        src={resolveMediaUrl(slide.src)}
        alt={slide.alt}
        draggable={false}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
          objectFit: fit,
          userSelect: 'none',
        }}
      />
    );
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: PLACEHOLDER_COLORS[position % PLACEHOLDER_COLORS.length],
        color: '#374151',
        fontSize: 16,
        fontWeight: 600,
      }}
    >
      Slide {position + 1}
    </div>
  );
}

const arrowBase: CSSProperties = {
  position: 'absolute',
  top: '50%',
  transform: 'translateY(-50%)',
  width: 36,
  height: 36,
  padding: 0,
  border: 'none',
  borderRadius: '50%',
  background: 'rgba(0, 0, 0, 0.5)',
  color: '#ffffff',
  fontSize: 22,
  lineHeight: 1,
  cursor: 'pointer',
};

function CarouselRenderer({ component, isPreview }: Props) {
  const style = component.style;
  const slides: CarouselSlide[] = component.content.slides ?? [];
  const count = slides.length;

  // slide | fade | arrows | thumbnails
  const type: string = style.carouselType ?? 'slide';
  const speed: number = style.transitionDuration ?? 500;
  const fit: CSSProperties['objectFit'] = style.objectFit ?? 'cover';

  const [index, setIndex] = useState(0);
  const current = count === 0 ? 0 : Math.min(index, count - 1);

  // Autoplay only runs in Preview / on the published site. Inside the editor
  // it stays still so it doesn't fight with dragging and resizing.
  const autoplay = Boolean(isPreview) && style.autoplay !== false && count > 1;
  const interval = Math.max(1000, style.interval ?? 3000);

  useEffect(() => {
    if (!autoplay) return;

    const timer = window.setTimeout(() => {
      setIndex((current + 1) % count);
    }, interval);

    return () => window.clearTimeout(timer);
  }, [autoplay, count, interval, current]);

  function go(target: number) {
    if (count === 0) return;
    setIndex(((target % count) + count) % count);
  }

  const frame: CSSProperties = {
    position: 'relative',
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    boxSizing: 'border-box',
    background: '#f3f4f6',
    borderRadius: style.borderRadius,
    opacity: getOpacity(style.opacity),
    boxShadow: getBoxShadow(style.boxShadow),
    ...getAnimationStyle(style, isPreview),
  };

  if (count === 0) {
    return (
      <div
        style={{
          ...frame,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#6b7280',
          fontSize: 12,
          textAlign: 'center',
          padding: 12,
        }}
      >
        CAROUSEL — add slides in the properties panel
      </div>
    );
  }

  // "fade" and "thumbnails" stack the slides and cross-fade them;
  // "slide" and "arrows" put them in a row and move the row sideways.
  const stage =
    type === 'fade' || type === 'thumbnails' ? (
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            style={{
              position: 'absolute',
              inset: 0,
              opacity: i === current ? 1 : 0,
              transition: `opacity ${speed}ms ease`,
            }}
          >
            <SlideView slide={slide} position={i} fit={fit} />
          </div>
        ))}
      </div>
    ) : (
      <div
        style={{
          display: 'flex',
          width: '100%',
          height: '100%',
          transform: `translateX(-${current * 100}%)`,
          transition: `transform ${speed}ms ease`,
        }}
      >
        {slides.map((slide, i) => (
          <div key={slide.id} style={{ flex: '0 0 100%', height: '100%' }}>
            <SlideView slide={slide} position={i} fit={fit} />
          </div>
        ))}
      </div>
    );

  if (type === 'thumbnails') {
    return (
      <div style={{ ...frame, display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
          <div style={{ position: 'absolute', inset: 0 }}>{stage}</div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 6,
            padding: 6,
            flexShrink: 0,
            overflowX: 'auto',
            background: '#111827',
          }}
        >
          {slides.map((slide, i) => (
            <button
              type="button"
              key={slide.id}
              onClick={() => go(i)}
              style={{
                flex: '0 0 auto',
                width: 72,
                height: 48,
                padding: 0,
                overflow: 'hidden',
                cursor: 'pointer',
                background: 'none',
                borderRadius: 4,
                border: i === current ? '2px solid #2563eb' : '2px solid transparent',
                opacity: i === current ? 1 : 0.6,
              }}
            >
              <SlideView slide={slide} position={i} fit="cover" />
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={frame}>
      {stage}

      {type === 'arrows' && count > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous slide"
            style={{ ...arrowBase, left: 10 }}
            onClick={() => go(current - 1)}
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next slide"
            style={{ ...arrowBase, right: 10 }}
            onClick={() => go(current + 1)}
          >
            ›
          </button>
        </>
      )}

      {type === 'fade' && count > 1 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 10,
            display: 'flex',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          {slides.map((slide, i) => (
            <button
              type="button"
              key={slide.id}
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => go(i)}
              style={{
                width: 10,
                height: 10,
                padding: 0,
                border: 'none',
                borderRadius: '50%',
                cursor: 'pointer',
                background: i === current ? '#ffffff' : 'rgba(255, 255, 255, 0.5)',
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default CarouselRenderer;