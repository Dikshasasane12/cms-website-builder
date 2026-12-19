{/*}
import { useRef } from 'react';

import type { WebsiteComponent } from '../../types/website.types';
import ComponentRenderer from './renderers/ComponentRenderer';
import { useElementWidth } from '../../hooks/useElementWidth';
import {
  DESIGN_WIDTH,
  STACK_BELOW,
  STACK_GAP,
  STACK_SIDE_PADDING,
  planStack,
  type StackItem,
} from '../../utils/responsive';

type PageRendererProps = {
  components: WebsiteComponent[];

  // Passed straight through to Form components (see ComponentRenderer /
  // FormRenderer) so a submission knows which site, page and form it came
  // from. Only known on the published site and in the editor's own
  // Preview, once the site has been saved at least once.
  websiteId?: string | null;
  pageId?: number;
  pageName?: string;
};

type RenderProps = Pick<PageRendererProps, 'websiteId' | 'pageId' | 'pageName'>;

function StackRow({
  item,
  inRow,
  ...rest
}: { item: StackItem; inRow?: boolean } & RenderProps) {
  return (
    <div
      id={`wb-${item.component.id}`}
      style={{
        position: 'relative',
        ...(inRow
          ? { flex: `1 1 ${typeof item.width === 'number' ? item.width : 280}px`, minWidth: 0 }
          : { flexShrink: 0, width: item.width, alignSelf: item.align }),
        height: item.height,
        minHeight: item.minHeight,
        // A flex row stretches its child to the full (min-)height, which lets
        // the renderer's own `height: 100%` fill the row instead of shrinking
        // to its content.
        display: 'flex',
      }}
    >
      <div style={{ flex: '1 1 auto', minWidth: 0, position: 'relative' }}>
        <ComponentRenderer component={item.component} isPreview {...rest} />
      </div>
    </div>
  );
}

// Wide screens: the section is drawn exactly as designed (DESIGN_WIDTH px
// wide) and shrunk as a whole when the screen is narrower, so every laptop /
// desktop shows the same layout. On screens wider than DESIGN_WIDTH the
// content stays centred while the background colour still fills the width.
function ScaledSection({
  section,
  scale,
  ...rest
}: { section: WebsiteComponent; scale: number } & RenderProps) {
  const canvasHeight: number = section.style.canvasHeight ?? 400;

  return (
    <div
      className="preview-section"
      style={{
        backgroundColor: section.style.backgroundColor,
        height: canvasHeight * scale,
        overflow: scale !== 1 ? 'hidden' : undefined,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: DESIGN_WIDTH,
          height: canvasHeight,
          transform: scale !== 1 ? `scale(${scale})` : undefined,
          transformOrigin: 'top left',
        }}
      >
        {section.children?.map((component) => (
          <div
            key={component.id}
            id={`wb-${component.id}`}
            style={{
              position: 'absolute',
              left: `${component.style.xPercent ?? 0}%`,
              top: `${component.style.yPercent ?? 0}%`,
              width: `${component.style.widthPercent ?? 20}%`,
              height: `${component.style.heightPercent ?? 10}%`,
            }}
          >
            <ComponentRenderer component={component} isPreview {...rest} />
          </div>
        ))}
      </div>
    </div>
  );
}

// Phones / small tablets: one column, in reading order (top to bottom).
function StackedSection({
  section,
  width,
  ...rest
}: { section: WebsiteComponent; width: number } & RenderProps) {
  const canvasHeight: number = section.style.canvasHeight ?? 400;
  const children = section.children ?? [];
  const available = Math.max(width - STACK_SIDE_PADDING * 2, 120);

  // Empty sections are usually spacers or coloured bands: keep them, but short.
  if (children.length === 0) {
    return (
      <div
        className="preview-section"
        style={{
          backgroundColor: section.style.backgroundColor,
          height: Math.min(canvasHeight, 120),
        }}
      />
    );
  }

  const units = planStack(children, canvasHeight, available);

  return (
    <div
      className="preview-section"
      style={{
        backgroundColor: section.style.backgroundColor,
        display: 'flex',
        flexDirection: 'column',
        gap: STACK_GAP,
        padding: `24px ${STACK_SIDE_PADDING}px`,
      }}
    >
      {units.map((unit) =>
        unit.background ? (
          <div
            key={unit.background.component.id}
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              padding: STACK_SIDE_PADDING,
              boxSizing: 'border-box',
              minHeight:
                typeof unit.background.height === 'number' ? unit.background.height : undefined,
            }}
          >
            <div style={{ position: 'absolute', inset: 0 }}>
              <ComponentRenderer component={unit.background.component} isPreview {...rest} />
            </div>
            {unit.items.map((item) => (
              <div key={item.component.id} style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column' }}>
                <StackRow item={item} {...rest} />
              </div>
            ))}
          </div>
        ) : unit.sideBySide ? (
          <div
            key={unit.items.map((i) => i.component.id).join('+')}
            style={{ display: 'flex', flexWrap: 'wrap', gap: STACK_GAP, alignItems: 'flex-start' }}
          >
            {unit.items.map((item) => (
              <StackRow key={item.component.id} item={item} inRow {...rest} />
            ))}
          </div>
        ) : (
          <StackRow key={unit.items[0].component.id} item={unit.items[0]} {...rest} />
        )
      )}
    </div>
  );
}

// Pure, store-independent rendering of one page's component tree. Used by
// both the in-editor live preview (fed from the Zustand store) and the
// public /site/:id route (fed from whatever was fetched from the API) —
// so both places render a saved page identically, from a single source.
//
// It measures its own width, so it reacts to the real screen (or to the
// editor's Desktop / Tablet / Mobile preview frame) without any media query.
function PageRenderer({ components, websiteId, pageId, pageName }: PageRendererProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const width = useElementWidth(rootRef);

  const stacked = width < STACK_BELOW;
  const scale = width / DESIGN_WIDTH;
  const rest = { websiteId, pageId, pageName };

  return (
    <div className="preview" ref={rootRef}>
      {components.map((section) =>
        stacked ? (
          <StackedSection key={section.id} section={section} width={width} {...rest} />
        ) : (
          <ScaledSection key={section.id} section={section} scale={scale} {...rest} />
        )
      )}
    </div>
  );
}

export default PageRenderer;
*/}
import { useRef } from 'react';

import type { WebsiteComponent } from '../../types/website.types';
import ComponentRenderer from './renderers/ComponentRenderer';
import { useElementWidth } from '../../hooks/useElementWidth';
import {
  DESIGN_WIDTH,
  STACK_BELOW,
  STACK_GAP,
  STACK_SIDE_PADDING,
  planStack,
  type StackItem,
} from '../../utils/responsive';

type PageRendererProps = {
  components: WebsiteComponent[];

  // Passed straight through to Form components (see ComponentRenderer /
  // FormRenderer) so a submission knows which site, page and form it came
  // from. Only known on the published site and in the editor's own
  // Preview, once the site has been saved at least once.
  websiteId?: string | null;
  pageId?: number;
  pageName?: string;
};

type RenderProps = Pick<PageRendererProps, 'websiteId' | 'pageId' | 'pageName'>;

// Items narrower than this (icons, small labels) keep their own width in a
// side-by-side row instead of stretching to fill the leftover space.
const SMALL_ITEM_MAX = 220;

function StackRow({
  item,
  inRow,
  ...rest
}: { item: StackItem; inRow?: boolean } & RenderProps) {
  const small = typeof item.width === 'number' && item.width < SMALL_ITEM_MAX;

  const rowFlex = small
    ? `0 0 ${item.width}px`
    : `1 1 ${typeof item.width === 'number' ? item.width : 280}px`;

  return (
    <div
      id={`wb-${item.component.id}`}
      style={{
        position: 'relative',
        ...(inRow
          ? { flex: rowFlex, minWidth: 0, maxWidth: '100%' }
          : { flexShrink: 0, width: item.width, maxWidth: '100%', alignSelf: item.align }),
        height: item.height,
        minHeight: item.minHeight,
        // A flex row stretches its child to the full (min-)height, which lets
        // the renderer's own `height: 100%` fill the row instead of shrinking
        // to its content.
        display: 'flex',
      }}
    >
      <div style={{ flex: '1 1 auto', minWidth: 0, position: 'relative' }}>
        <ComponentRenderer component={item.component} isPreview {...rest} />
      </div>
    </div>
  );
}

// Wide screens: the section is drawn exactly as designed (DESIGN_WIDTH px
// wide) and shrunk as a whole when the screen is narrower, so every laptop /
// desktop shows the same layout. On screens wider than DESIGN_WIDTH the
// content stays centred while the background colour still fills the width.
function ScaledSection({
  section,
  scale,
  ...rest
}: { section: WebsiteComponent; scale: number } & RenderProps) {
  const canvasHeight: number = section.style.canvasHeight ?? 400;

  return (
    <div
      className="preview-section"
      style={{
        backgroundColor: section.style.backgroundColor,
        height: canvasHeight * scale,
        overflow: scale !== 1 ? 'hidden' : undefined,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: DESIGN_WIDTH,
          height: canvasHeight,
          transform: scale !== 1 ? `scale(${scale})` : undefined,
          transformOrigin: 'top left',
        }}
      >
        {section.children?.map((component) => (
          <div
            key={component.id}
            id={`wb-${component.id}`}
            style={{
              position: 'absolute',
              left: `${component.style.xPercent ?? 0}%`,
              top: `${component.style.yPercent ?? 0}%`,
              width: `${component.style.widthPercent ?? 20}%`,
              height: `${component.style.heightPercent ?? 10}%`,
            }}
          >
            <ComponentRenderer component={component} isPreview {...rest} />
          </div>
        ))}
      </div>
    </div>
  );
}

// Phones / small tablets: one column, in reading order (top to bottom).
function StackedSection({
  section,
  width,
  ...rest
}: { section: WebsiteComponent; width: number } & RenderProps) {
  const canvasHeight: number = section.style.canvasHeight ?? 400;
  const children = section.children ?? [];
  const available = Math.max(width - STACK_SIDE_PADDING * 2, 120);

  // Empty sections are usually spacers or coloured bands: keep them, but short.
  if (children.length === 0) {
    return (
      <div
        className="preview-section"
        style={{
          backgroundColor: section.style.backgroundColor,
          height: Math.min(canvasHeight, 120),
        }}
      />
    );
  }

  const units = planStack(children, canvasHeight, available);

  return (
    <div
      className="preview-section"
      style={{
        backgroundColor: section.style.backgroundColor,
        display: 'flex',
        flexDirection: 'column',
        gap: STACK_GAP,
        padding: `24px ${STACK_SIDE_PADDING}px`,
        boxSizing: 'border-box',
      }}
    >
      {units.map((unit) =>
        unit.background ? (
          <div
            key={unit.background.component.id}
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              padding: STACK_SIDE_PADDING,
              boxSizing: 'border-box',
              minHeight:
                typeof unit.background.height === 'number' ? unit.background.height : undefined,
            }}
          >
            <div style={{ position: 'absolute', inset: 0 }}>
              <ComponentRenderer component={unit.background.component} isPreview {...rest} />
            </div>
            {unit.items.map((item) => (
              <div key={item.component.id} style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column' }}>
                <StackRow item={item} {...rest} />
              </div>
            ))}
          </div>
        ) : unit.sideBySide ? (
          <div
            key={unit.items.map((i) => i.component.id).join('+')}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: STACK_GAP,
              alignItems: 'flex-start',
            }}
          >
            {unit.items.map((item) => (
              <StackRow key={item.component.id} item={item} inRow {...rest} />
            ))}
          </div>
        ) : (
          <StackRow key={unit.items[0].component.id} item={unit.items[0]} {...rest} />
        )
      )}
    </div>
  );
}

// Pure, store-independent rendering of one page's component tree. Used by
// both the in-editor live preview (fed from the Zustand store) and the
// public /site/:id route (fed from whatever was fetched from the API) —
// so both places render a saved page identically, from a single source.
//
// It measures its own width, so it reacts to the real screen (or to the
// editor's Desktop / Tablet / Mobile preview frame) without any media query.
function PageRenderer({ components, websiteId, pageId, pageName }: PageRendererProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const width = useElementWidth(rootRef);

  const stacked = width < STACK_BELOW;
  const scale = width / DESIGN_WIDTH;
  const rest = { websiteId, pageId, pageName };

  return (
    <div className="preview" ref={rootRef}>
      {components.map((section) =>
        stacked ? (
          <StackedSection key={section.id} section={section} width={width} {...rest} />
        ) : (
          <ScaledSection key={section.id} section={section} scale={scale} {...rest} />
        )
      )}
    </div>
  );
}

export default PageRenderer;