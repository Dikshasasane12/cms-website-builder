import { useContext } from 'react';
import Icon from '../../common/Icon';
import { SiteContext } from '../SiteContext';
import { getButtonLinkType } from '../../../utils/buttonLink';
import { getBoxShadow } from '../../../utils/effects';
import { safeUrl } from '../../../utils/safeUrl';
import { resolveMediaUrl } from '../../../../../config/mediaUrl';

// Same link behaviour as ButtonRenderer: only works in Preview / published site.
export function useOpenLink(isPreview?: boolean) {
  const site = useContext(SiteContext);
  return (item: Record<string, any>) => {
    if (!isPreview) return;
    const type = getButtonLinkType(item);
    if (type === 'page') {
      const id = Number(item.linkedPageId);
      if (!site || !site.pages.some((p) => p.id === id)) return;
      site.navigate(id);
      document.querySelector('.preview-wrapper')?.scrollTo({ top: 0 });
      window.scrollTo({ top: 0 });
    } else if (type === 'url') {
      const url = safeUrl(item.link);
      if (url) window.open(url, '_blank', 'noopener,noreferrer');
    }
  };
}

type BadgeProps = {
  name?: string; size?: number; color?: string;
  background?: string; shape?: string; shadow?: string;
};

export function IconBadge({ name, size = 28, color, background, shape = 'rounded', shadow }: BadgeProps) {
  return (
    <span
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        padding: shape === 'none' ? 0 : Math.round(size * 0.5),
        backgroundColor: shape === 'none' ? 'transparent' : background,
        borderRadius: shape === 'circle' ? '50%' : shape === 'rounded' ? 14 : 0,
        color,
        boxShadow: getBoxShadow(shadow),
      }}
    >
      <Icon name={name} size={size} />
    </span>
  );
}

type CardViewProps = {
  item: Record<string, any>;
  style: Record<string, any>;
  isPreview?: boolean;
};

export function CardView({ item, style, isPreview }: CardViewProps) {
  const open = useOpenLink(isPreview);
  const clickable = isPreview && getButtonLinkType(item) !== 'none';

  const mode: string = item.imageMode ?? 'icon';
  const hasImage = mode === 'image' && !!item.imageUrl;
  const imageStyle: string = item.imageStyle ?? 'banner';
  const banner = hasImage && imageStyle === 'banner';

  const layout = style.layout ?? 'stacked';
  const horizontal = layout === 'horizontal' && !banner;
  const labelOnly = layout === 'iconLabel';
  const align = horizontal ? 'left' : style.textAlign ?? 'center';
  const crossAxis = horizontal ? 'center'
    : align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center';
  const textSize = style.textSize ?? 13;
  const padding = style.padding ?? 16;
  const imageHeight = Number(item.imageHeight) || 160;

  let visual = null;

  if (mode === 'icon') {
    visual = (
      <IconBadge
        name={item.iconName} size={style.iconSize} color={style.iconColor}
        background={style.iconBg} shape={style.iconShape}
      />
    );
  } else if (hasImage) {
    const common = {
      display: 'block', objectFit: (item.imageFit ?? 'cover') as 'cover' | 'contain',
      flexShrink: 0, height: imageHeight,
    };
    if (banner) {
      visual = (
        <img
          src={resolveMediaUrl(item.imageUrl)} alt={item.title ?? ''}
          style={{ ...common, width: `calc(100% + ${padding * 2}px)`, margin: `-${padding}px -${padding}px 0` }}
        />
      );
    } else {
      visual = (
        <img
          src={resolveMediaUrl(item.imageUrl)} alt={item.title ?? ''}
          style={{
            ...common, width: imageHeight,
            borderRadius: imageStyle === 'round' ? '50%' : 14,
          }}
        />
      );
    }
  }

  return (
    <div
      onClick={() => open(item)}
      style={{
        width: '100%', height: '100%', boxSizing: 'border-box', overflow: 'hidden',
        display: 'flex', flexDirection: horizontal ? 'row' : 'column',
        alignItems: crossAxis,
        justifyContent: horizontal ? 'flex-start' : banner ? 'flex-start' : 'center',
        gap: style.innerGap ?? 10, padding,
        backgroundColor: style.backgroundColor,
        border: style.borderWidth ? `${style.borderWidth}px solid ${style.borderColor ?? '#e5e7eb'}` : 'none',
        borderRadius: style.borderRadius ?? 8,
        boxShadow: getBoxShadow(style.boxShadow),
        textAlign: align,
        cursor: clickable ? 'pointer' : 'inherit',
      }}
    >
      {visual}

      <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: crossAxis, gap: 4 }}>
        {item.title && (
          <div style={{ fontSize: style.titleSize ?? 16, fontWeight: 600, color: style.titleColor, lineHeight: 1.3 }}>
            {item.title}
          </div>
        )}
        {!labelOnly && item.description && (
          <div style={{ fontSize: textSize, color: style.textColor, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
            {item.description}
          </div>
        )}
        {!labelOnly && item.linkLabel && (
          <span style={{ marginTop: 6, display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: textSize, fontWeight: 600, color: style.linkColor }}>
            {item.linkLabel} <Icon name="ArrowRight" size={14} />
          </span>
        )}
      </div>
    </div>
  );
}