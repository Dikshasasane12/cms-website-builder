import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';

import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

import Section from './Section';
import "./Canvas.css";
import type { DragEvent } from 'react';

//import { useBuilderStore, selectCurrentPageComponents } from '../../store/builder.store';
import { useBuilderStore, selectCurrentPageComponents, FOOTER_SECTION_ID } from '../../store/builder.store';

function Editor() {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
    useSensor(KeyboardSensor)
  );
  const allComponents = useBuilderStore(selectCurrentPageComponents);
  const components = allComponents.filter((c) => c.id !== FOOTER_SECTION_ID);

  const selectComponent =
    useBuilderStore(
      (state) =>
        state.selectComponent
    );

  const reorderSections =
    useBuilderStore(
      (state) =>
        state.reorderSections
    );


  const handleEditorDragOver = (
    event: DragEvent<HTMLDivElement>
  ) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  };

  const handleEditorDrop = (
    event: DragEvent<HTMLDivElement>
  ) => {
    event.preventDefault();

  };

  const handleSectionDragEnd = (
    event: DragEndEvent
  ) => {
    const {
      active,
      over,
    } = event;

    if (
      !over ||
      active.id === over.id
    ) {
      return;
    }

    const oldIndex =
      components.findIndex(
        (component) =>
          component.id ===
          active.id
      );

    const newIndex =
      components.findIndex(
        (component) =>
          component.id ===
          over.id
      );

    if (
      oldIndex === -1 ||
      newIndex === -1
    ) {
      return;
    }

    reorderSections(
      oldIndex,
      newIndex
    );
  };

  return (
    <div
      className="editor"
      onClick={() =>
        selectComponent(null)
      }
      onDragOver={
        handleEditorDragOver
      }
      onDrop={
        handleEditorDrop
      }
    >
      {components.length ===
        0 ? (
        <div className="empty-editor">
          <h2>
            Empty Website
          </h2>

          <p>
            Drag a Section here to
            start building.
          </p>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={
            closestCenter
          }
          onDragEnd={
            handleSectionDragEnd
          }
        >
          <SortableContext
            items={components.map(
              (component) =>
                component.id
            )}
            strategy={
              verticalListSortingStrategy
            }
          >
            {components.map(
              (section) => (
                <Section
                  key={
                    section.id
                  }
                  section={
                    section
                  }
                />
              )
            )}
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}

export default Editor;