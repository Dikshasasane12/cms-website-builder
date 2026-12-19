import { memo } from 'react';

import {
  useSortable,
} from '@dnd-kit/sortable';

import {
  CSS,
} from '@dnd-kit/utilities';

import type {
  DragEvent,
  MouseEvent,
} from 'react';

import EditableComponent from './EditableComponent';

import { useBuilderStore } from '../../store/builder.store';
import { fillMedia } from '../uploads/addToCanvas';
import type {
  WebsiteComponent,
} from '../../types/website.types';

interface Props {
  section: WebsiteComponent;
}

function Section({
  section,
}: Props) {
  const selectedComponentId =
    useBuilderStore(
      (state) =>
        state.selectedComponentId
    );

  const selectComponent =
    useBuilderStore(
      (state) =>
        state.selectComponent
    );


  const addComponentToSection =
    useBuilderStore(
      (state) =>
        state.addComponentToSection
    );

  const isSnapTarget = useBuilderStore(
    (state) => state.snapGuideSectionId === section.id
  );
  const snapGuideX = useBuilderStore((state) =>
    isSnapTarget ? state.snapGuideX : null
  );
  const snapGuideY = useBuilderStore((state) =>
    isSnapTarget ? state.snapGuideY : null
  );

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: section.id,
  });

  const handleSectionClick = (
    event: MouseEvent<HTMLDivElement>
  ) => {
    event.stopPropagation();

    selectComponent(
      section.id
    );
  };

  const handleDrop = (
    event: DragEvent<HTMLDivElement>
  ) => {
    event.preventDefault();

    event.stopPropagation();

    const type =
      event.dataTransfer.getData(
        'website-component-type'
      );

    if (
      type !== 'Text' &&
      type !== 'Image' &&
      type !== 'Button' &&
      type !== 'Container' &&
      type !== 'Form' &&
      type !== 'Carousel' &&
      type !== 'Search' &&
      type !== 'LogoTicker' &&
      type !== 'TextTicker' &&
      type !== 'Icon' &&
      type !== 'Card' &&
      type !== 'CardGrid' &&
      type !== 'IconLabel' &&
      type !== 'Element' &&
      type !== 'LocationMap' &&
      type !== 'Link' &&
      type !== 'Table' &&
      type !== 'Video' &&
      type !== 'Audio' &&
      type !== 'Faq' &&
      type !== 'Counter'
    ) {
      return;
    }

    let mediaInfo: { src: string; name: string } | null = null;
    const rawMediaInfo = event.dataTransfer.getData('website-media');
    if (rawMediaInfo) {
      try {
        const parsed: unknown = JSON.parse(rawMediaInfo);
        if (
          typeof parsed !== 'object' ||
          parsed === null ||
          !('src' in parsed) ||
          typeof parsed.src !== 'string' ||
          !('name' in parsed) ||
          typeof parsed.name !== 'string'
        ) {
          console.error('Ignored invalid uploaded media drag data.');
          return;
        }
        mediaInfo = { src: parsed.src, name: parsed.name };
      } catch (error) {
        console.error('Could not read uploaded media drag data:', error);
        return;
      }
    }

    const elementId =
      event.dataTransfer.getData('website-element-id') || undefined;

    const rect =
      event.currentTarget.getBoundingClientRect();

    const xPercent =
      ((event.clientX -
        rect.left) /
        rect.width) *
      100;

    const yPercent =
      ((event.clientY -
        rect.top) /
        rect.height) *
      100;

    addComponentToSection(
      section.id,
      type,
      xPercent,
      yPercent,
      elementId
    );

    if (mediaInfo && (type === 'Image' || type === 'Video' || type === 'Audio')) {
      fillMedia(type, mediaInfo.src, mediaInfo.name);
    }
  };

  const allowDrop = (
    event: DragEvent<HTMLDivElement>
  ) => {
    event.preventDefault();

    event.dataTransfer.dropEffect =
      'copy';
  };

  return (
    <div
      ref={setNodeRef}
      className="section-wrapper"
      style={{
        transform:
          CSS.Transform.toString(
            transform
          ),

        transition,

        opacity:
          isDragging
            ? 0.5
            : 1,
      }}
    >
      <div className="section-toolbar-actions">
        <button className="section-drag-handle" title="Drag section" {...attributes} {...listeners}>
          ⠿
        </button>
      </div>

      <div
        className={`website-section ${selectedComponentId ===
          section.id
          ? 'selected'
          : ''
          }`}
        onClick={
          handleSectionClick
        }
        onDragOver={allowDrop}
        onDrop={handleDrop}
        style={{
          position: 'relative',

          padding:
            section.style.padding,

          backgroundColor:
            section.style
              .backgroundColor,

          height:
            section.style
              .canvasHeight,
        }}
      >
        {(section.children
          ?.length ?? 0) ===
          0 && (
            <div className="empty-section">
              Drag Text, Image or
              Button anywhere here
            </div>
          )}

        {section.children?.map(
          (component) => (
            <EditableComponent
              key={
                component.id
              }
              component={
                component
              }
              sectionId={
                section.id
              }
            />
          )
        )}
        {snapGuideX !== null && (
          <div
            className="snap-guide snap-guide-vertical"
            style={{ left: `${snapGuideX}%` }}
          />
        )}

        {snapGuideY !== null && (
          <div
            className="snap-guide snap-guide-horizontal"
            style={{ top: `${snapGuideY}%` }}
          />
        )}
      </div>
    </div>
  );
}

export default memo(Section);