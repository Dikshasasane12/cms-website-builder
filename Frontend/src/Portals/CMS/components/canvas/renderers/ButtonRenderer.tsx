import { useContext } from 'react';

import type {
  WebsiteComponent,
} from '../../../types/website.types';

import {
  getAnimationStyle,
  getBoxShadow,
  getOpacity,
} from '../../../utils/effects';

import { getButtonLinkType } from '../../../utils/buttonLink';
import { SiteContext } from '../SiteContext';
import { safeUrl } from '../../../utils/safeUrl';

interface Props {
  component: WebsiteComponent;
  isPreview?: boolean;
}

const HOVER_CLASS: Record<string, string> = {
  scale: 'wb-hover-scale',
  darken: 'wb-hover-darken',
};

function ButtonRenderer({ component, isPreview }: Props) {
  const style = component.style;
  const site = useContext(SiteContext);
  const hoverClass = HOVER_CLASS[style.hoverEffect] ?? undefined;

  const handleClick = () => {
    // In the editor the button is just a picture — only Preview and the
    // published site actually follow the link.
    if (!isPreview) {
      return;
    }

    const linkType = getButtonLinkType(component.content);

    // "A page in this website" — switch to another page of the same site.
    if (linkType === 'page') {
      const targetId = Number(component.content.linkedPageId);
      const exists = site?.pages.some((page) => page.id === targetId);
      if (!site || !exists) {
        return;
      }

      site.navigate(targetId);

      // The new page should open at its top, not wherever this button was.
      document.querySelector('.preview-wrapper')?.scrollTo({ top: 0 });
      window.scrollTo({ top: 0 });
      return;
    }

    if (linkType === 'url') {
      const url = safeUrl(component.content.link);
      if (url) window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={hoverClass}
      style={{
        width: '100%',
        height: '100%',
        padding: style.padding,
        boxSizing: 'border-box',
        backgroundColor: style.backgroundColor,
        color: style.color,
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        borderRadius: style.borderRadius,
        border: 'none',
        cursor: isPreview ? 'pointer' : 'inherit',
        opacity: getOpacity(style.opacity),
        boxShadow: getBoxShadow(style.boxShadow),
        transitionDuration: style.transitionDuration ? `${style.transitionDuration}ms` : undefined,
        ...getAnimationStyle(style, isPreview),
      }}
    >
      {component.content.label}
    </button>
  );
}

export default ButtonRenderer;