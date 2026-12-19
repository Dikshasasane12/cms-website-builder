import { useContext, type CSSProperties, type MouseEvent } from 'react';

import Icon from '../../common/Icon';
import { SiteContext } from '../SiteContext';
import { getButtonLinkType } from '../../../utils/buttonLink';
import { safeUrl } from '../../../utils/safeUrl';
import { getAnimationStyle, getOpacity } from '../../../utils/effects';

import type { WebsiteComponent } from '../../../types/website.types';

interface Props {
  component: WebsiteComponent;
  isPreview?: boolean;
}

const JUSTIFY: Record<string, string> = {
  left: 'flex-start',
  center: 'center',
  right: 'flex-end',
};

function LinkRenderer({ component, isPreview }: Props) {
  const { content, style } = component;
  const site = useContext(SiteContext);
  const linkType = getButtonLinkType(content);
  const underline = style.underline ?? 'hover';

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();

    // In the editor the link is just a picture; only Preview and the
    // published site actually follow it.
    if (!isPreview) {
      return;
    }

    if (linkType === 'page') {
      const targetId = Number(content.linkedPageId);

      if (!site || !site.pages.some((page) => page.id === targetId)) {
        return;
      }

      site.navigate(targetId);
      document.querySelector('.preview-wrapper')?.scrollTo({ top: 0 });
      window.scrollTo({ top: 0 });
      return;
    }

    if (linkType === 'url') {
      const url = safeUrl(content.link);
      if (!url) return;
      if (content.newTab === false) {
        window.location.href = url;
      } else {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    }
  };

  const linkStyle = {
    width: '100%',
    height: '100%',
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    justifyContent: JUSTIFY[style.textAlign ?? 'left'],
    gap: 6,
    padding: style.padding,
    color: style.color,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    cursor: isPreview && linkType !== 'none' ? 'pointer' : 'inherit',
    opacity: getOpacity(style.opacity),
    '--wb-link-hover': style.hoverColor || style.color,
    ...getAnimationStyle(style, isPreview),
  } as CSSProperties;

  return (
    <a
      href={linkType === 'url' ? (safeUrl(content.link) ?? '#') : '#'}
      onClick={handleClick}
      className={`wb-link wb-link-${underline}`}
      style={linkStyle}
    >
      <span className="wb-link-text">{content.text}</span>
      {content.showArrow && (
        <Icon name="ArrowRight" size={Math.round((style.fontSize ?? 16) * 1.1)} />
      )}
    </a>
  );
}

export default LinkRenderer;