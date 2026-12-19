{/*
import type { WebsiteComponent } from '../../../types/website.types';
import { getAnimationStyle, getOpacity } from '../../../utils/effects';
import { ElementArt, getElement } from '../../../utils/elementLibrary';

interface Props { component: WebsiteComponent; isPreview?: boolean }

function ElementRenderer({ component, isPreview }: Props) {
  const { content, style } = component;
  const def = getElement(content.elementId);

  if (!def) {
    return <div style={{ padding: 8, fontSize: 12, color: '#9ca3af' }}>Unknown element</div>;
  }

  const flip = `${style.flipH ? 'scaleX(-1) ' : ''}${style.flipV ? 'scaleY(-1)' : ''}`.trim();

  return (
    <div
      style={{
        width: '100%', height: '100%',
        opacity: getOpacity(style.opacity),
        transform: flip || undefined,
        ...getAnimationStyle(style, isPreview),
      }}
    >
      <ElementArt def={def} style={style} content={content} />
    </div>
  );
}

export default ElementRenderer;
*/}

import type { WebsiteComponent } from '../../../types/website.types';
import { getAnimationStyle, getOpacity } from '../../../utils/effects';
import { ElementArt, getElement } from '../../../utils/elementLibrary';

interface Props {
  component: WebsiteComponent;
  isPreview?: boolean;
}

function ElementRenderer({ component, isPreview }: Props) {
  const { content, style } = component;
  const def = getElement(content.elementId);

  if (!def) {
    return (
      <div style={{ padding: 8, fontSize: 12, color: '#9ca3af' }}>
        Unknown element
      </div>
    );
  }

  const rotation = Number(style.rotation ?? 0);

  const flip = [
    style.flipH ? 'scaleX(-1)' : '',
    style.flipV ? 'scaleY(-1)' : '',
  ].filter(Boolean).join(' ');

  const transform = [
    `rotate(${rotation}deg)`,
    flip,
  ].filter(Boolean).join(' ');

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        opacity: getOpacity(style.opacity),
        transform,
        transformOrigin: 'center center',
        ...getAnimationStyle(style, isPreview),
      }}
    >
      <ElementArt def={def} style={style} content={content} />
    </div>
  );
}

export default ElementRenderer;
