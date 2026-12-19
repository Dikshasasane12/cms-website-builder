{/*import type { WebsiteComponent } from '../../../types/website.types';
import { getAnimationStyle, getOpacity } from '../../../utils/effects';
import { CardView } from './CardView';

interface Props { component: WebsiteComponent; isPreview?: boolean }

function CardGridRenderer({ component, isPreview }: Props) {
  const { content, style } = component;
  const items: Record<string, any>[] = content.items ?? [];
  const columns = Math.max(1, Number(style.columns) || 3);

  return (
    <div
      style={{
        width: '100%', height: '100%', boxSizing: 'border-box',
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gridAutoRows: '1fr',
        gap: style.gap ?? 16,
        backgroundColor: style.gridBackground,
        overflow: isPreview ? 'visible' : 'auto',
        opacity: getOpacity(style.opacity),
        ...getAnimationStyle(style, isPreview),
      }}
    >
      {items.map((item) => (
        <CardView key={item.id} item={item} style={style} isPreview={isPreview} />
      ))}
    </div>
  );
}

export default CardGridRenderer;
*/}
import { useEffect, useRef, useState } from 'react';
import type { WebsiteComponent } from '../../../types/website.types';
import { getAnimationStyle, getOpacity } from '../../../utils/effects';
import { CardView } from './CardView';

interface Props { component: WebsiteComponent; isPreview?: boolean }

function CardGridRenderer({ component, isPreview }: Props) {
  const { content, style } = component;
  const items: Record<string, any>[] = content.items ?? [];
  const rootRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => setWidth(entries[0].contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // On a narrow screen (Preview / live site only) show fewer cards per row.
  const wanted = Math.max(1, Number(style.columns) || 3);
  const narrow = !!isPreview && width > 0 && width < 640;
  const columns = narrow ? Math.min(wanted, width < 420 ? 1 : 2) : wanted;

  return (
    <div
      ref={rootRef}
      style={{
        width: '100%', height: '100%', boxSizing: 'border-box',
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gridAutoRows: narrow ? 'auto' : '1fr',
        gap: style.gap ?? 16,
        backgroundColor: style.gridBackground,
        overflow: isPreview ? 'visible' : 'auto',
        opacity: getOpacity(style.opacity),
        ...getAnimationStyle(style, isPreview),
      }}
    >
      {items.map((item) => (
        <CardView key={item.id} item={item} style={style} isPreview={isPreview} />
      ))}
    </div>
  );
}

export default CardGridRenderer;