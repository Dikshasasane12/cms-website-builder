import type { WebsiteComponent } from '../../../types/website.types';
import { getAnimationStyle, getOpacity } from '../../../utils/effects';
import { CardView } from './CardView';

interface Props { component: WebsiteComponent; isPreview?: boolean }

function CardRenderer({ component, isPreview }: Props) {
  const { content, style } = component;
  return (
    <div
      style={{
        width: '100%', height: '100%',
        opacity: getOpacity(style.opacity),
        ...getAnimationStyle(style, isPreview),
      }}
    >
      <CardView item={content} style={style} isPreview={isPreview} />
    </div>
  );
}

export default CardRenderer;