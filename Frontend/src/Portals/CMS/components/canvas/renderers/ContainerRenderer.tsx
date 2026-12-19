import type { WebsiteComponent } from '../../../types/website.types';

import {
  getAnimationStyle,
  getBoxShadow,
  getOpacity,
} from '../../../utils/effects';

interface Props {
  component: WebsiteComponent;
  isPreview?: boolean;
}

function ContainerRenderer({ component, isPreview }: Props) {
  const style = component.style;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        boxSizing: 'border-box',
        padding: style.padding,
        backgroundColor: style.backgroundColor,
        borderWidth: style.borderWidth,
        borderStyle: 'solid',
        borderColor: style.borderColor,
        borderRadius: style.borderRadius,
        opacity: getOpacity(style.opacity),
        boxShadow: getBoxShadow(style.boxShadow),
        transitionDuration: style.transitionDuration ? `${style.transitionDuration}ms` : undefined,
        ...getAnimationStyle(style, isPreview),
      }}
    />
  );
}

export default ContainerRenderer;