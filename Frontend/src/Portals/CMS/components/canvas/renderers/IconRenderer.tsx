import type { WebsiteComponent } from '../../../types/website.types';
import { getAnimationStyle, getOpacity } from '../../../utils/effects';
import { getButtonLinkType } from '../../../utils/buttonLink';
import { IconBadge, useOpenLink } from './CardView';

interface Props { component: WebsiteComponent; isPreview?: boolean }

function IconRenderer({ component, isPreview }: Props) {
  const { content, style } = component;
  const open = useOpenLink(isPreview);
  const clickable = isPreview && getButtonLinkType(content) !== 'none';

  return (
    <div
      onClick={() => open(content)}
      style={{
        width: '100%', height: '100%', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        cursor: clickable ? 'pointer' : 'inherit',
        opacity: getOpacity(style.opacity),
        ...getAnimationStyle(style, isPreview),
      }}
    >
      <IconBadge
        name={content.iconName} size={style.iconSize} color={style.iconColor}
        background={style.iconBg} shape={style.iconShape} shadow={style.boxShadow}
      />
    </div>
  );
}

export default IconRenderer;