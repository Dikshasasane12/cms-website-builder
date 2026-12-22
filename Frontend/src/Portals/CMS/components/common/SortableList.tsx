import type { CSSProperties, ReactNode } from 'react';
import {
  DndContext, KeyboardSensor, MouseSensor, TouchSensor, closestCenter,
  useSensor, useSensors, type DragEndEvent, type Modifier,
} from '@dnd-kit/core';
import {
  SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import './SortableList.css';

type WithId = { id: string | number };

type Props<T extends WithId> = {
  items: T[];
  onReorder: (fromIndex: number, toIndex: number) => void;
  // `handle` is the drag grip - put it wherever it belongs in the row.
  renderItem: (item: T, index: number, handle: ReactNode) => ReactNode;
};

const lockToVerticalAxis: Modifier = ({ transform }) => ({ ...transform, x: 0 });

type RowProps = { id: string | number; children: (handle: ReactNode) => ReactNode };

function SortableRow({ id, children }: RowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    position: 'relative',
    zIndex: isDragging ? 5 : undefined,
    opacity: isDragging ? 0.7 : 1,
  };

  const handle = (
    <button
      type="button" className="sortable-handle" title="Drag to reorder" aria-label="Drag to reorder"
      onClick={(e) => e.stopPropagation()}
      {...attributes} {...listeners}
    >
      ⠿
    </button>
  );

  return <div ref={setNodeRef} style={style}>{children(handle)}</div>;
}

function SortableList<T extends WithId>({ items, onReorder, renderItem }: Props<T>) {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const from = items.findIndex((item) => item.id === active.id);
    const to = items.findIndex((item) => item.id === over.id);
    if (from !== -1 && to !== -1) onReorder(from, to);
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter}
      modifiers={[lockToVerticalAxis]} onDragEnd={handleDragEnd}>
      <SortableContext items={items.map((item) => item.id)} strategy={verticalListSortingStrategy}>
        {items.map((item, index) => (
          <SortableRow key={item.id} id={item.id}>
            {(handle) => renderItem(item, index, handle)}
          </SortableRow>
        ))}
      </SortableContext>
    </DndContext>
  );
}

export default SortableList;