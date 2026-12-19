import type {
  WebsiteComponent,
} from '../../../types/website.types';

import { getAnimationStyle, getOpacity } from '../../../utils/effects';
import { getListStyle, getTextLines } from '../../../utils/textFormat';
import DOMPurify from 'dompurify';

// Only the formatting the text toolbar can produce is allowed through.
const cleanHtml = (html: string) =>
  DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['b', 'strong', 'i', 'em', 'u', 'span', 'br', 'div', 'p', 'font'],
    ALLOWED_ATTR: ['style'],
  });

interface Props {
  component: WebsiteComponent;
  isPreview?: boolean;
}

function TextRenderer({
  component,
  isPreview,
}: Props) {
  const style = component.style;

  const hasText = Boolean(
    component.content.text &&
      component.content.text.trim().length > 0
  );

  const listStyle = getListStyle(style);
  const asList = hasText && listStyle !== 'none';
  const ListTag = listStyle === 'number' ? 'ol' : 'ul';

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        padding: style.padding,
        boxSizing: 'border-box',
        // Editor: keep the scrollbar so you can see the text doesn't fit the
        // box. Preview / published site: never show a scrollbar on a page.
        overflow: isPreview ? 'visible' : 'auto',
        fontSize: style.fontSize,
        color: hasText ? style.color : '#9ca3af',
        fontWeight: style.fontWeight,
        fontStyle: hasText ? (style.fontStyle ?? 'normal') : 'italic',
        textDecoration: style.textDecoration ?? 'none',
        letterSpacing: style.letterSpacing ? `${style.letterSpacing}px` : undefined,
        lineHeight: style.lineHeight || undefined,
        opacity: getOpacity(style.opacity),
        ...getAnimationStyle(style, isPreview),
        textAlign: style.textAlign,
        backgroundColor: style.backgroundColor,
        wordBreak: 'break-word',
        // Keep the line breaks the user typed (Enter = new line).
        whiteSpace: 'pre-wrap',
      }}
    >
      {!hasText && 'Empty text — double-click to edit'}

      {hasText && !asList && (
  component.content.html
    ? <span dangerouslySetInnerHTML={{ __html: cleanHtml(component.content.html) }} />
    : component.content.text
)}

      {asList && (
        <ListTag
          style={{
            margin: 0,
            paddingLeft: '1.4em',
            listStylePosition: 'outside',
            // Bullets/numbers follow the alignment instead of sitting far left.
            ...(style.textAlign === 'center' || style.textAlign === 'right'
              ? { listStylePosition: 'inside', paddingLeft: 0 }
              : {}),
          }}
        >
          {getTextLines(component.content.text, listStyle).map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ListTag>
      )}
    </div>
  );
}

export default TextRenderer;