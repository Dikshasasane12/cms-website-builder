import { useState, useEffect } from 'react';

import type {
  WebsiteComponent,
} from '../../../types/website.types';

import {
  getAnimationStyle,
  getBoxShadow,
  getImageFilter,
  getOpacity,
} from '../../../utils/effects';
import { resolveMediaUrl } from '../../../../../config/mediaUrl';

interface Props {
  component: WebsiteComponent;
  isPreview?: boolean;
}

const HOVER_CLASS: Record<string, string> = {
  zoom: 'wb-hover-zoom',
  fade: 'wb-hover-fade',
};

function ImageRenderer({ component, isPreview }: Props) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [component.content.src]);

  const style = component.style;
  const hoverClass = HOVER_CLASS[style.hoverEffect] ?? undefined;

  if (!component.content.src || hasError) {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          background: hasError ? '#fef2f2' : '#e5e7eb',
          color: hasError ? '#b91c1c' : '#6b7280',
          borderRadius: style.borderRadius,
          fontSize: 12,
          textAlign: 'center',
          padding: 12,
          boxSizing: 'border-box',
        }}
      >
        <span>{hasError ? 'IMAGE FAILED TO LOAD' : 'IMAGE'}</span>

        {hasError && (
          <span style={{ fontSize: 10, opacity: 0.8, wordBreak: 'break-all' }}>
            Check the Image URL
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={resolveMediaUrl(component.content.src)}
      alt={component.content.alt}
      draggable={false}
      onError={() => setHasError(true)}
      className={hoverClass}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        objectFit: style.objectFit,
        borderRadius: style.borderRadius,
        userSelect: 'none',
        opacity: getOpacity(style.opacity),
        boxShadow: getBoxShadow(style.boxShadow),
        filter: getImageFilter(style.filter),
        transitionDuration: style.transitionDuration ? `${style.transitionDuration}ms` : undefined,
        ...getAnimationStyle(style, isPreview),
      }}
    />
  );
}

export default ImageRenderer;