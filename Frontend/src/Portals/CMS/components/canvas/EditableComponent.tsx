import {
  memo,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';

import ComponentRenderer from './renderers/ComponentRenderer';
import TextToolbar from './TextToolbar';
import { escapeHtml } from '../../utils/textFormat';
import {
  useBuilderStore,
  selectCurrentPageComponents,
  getActiveMultiIds,
  selectSelectedGroupId,
} from '../../store/builder.store';
import type {
  WebsiteComponent,
} from '../../types/website.types';

interface Props {
  component: WebsiteComponent;
  sectionId: string;
}

const SNAP_THRESHOLD = 1.5;

// The 8 drag handles around a selected component: 4 edges + 4 corners.
// Each direction says which side(s) of the box that handle moves.
type ResizeDirection = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

const RESIZE_HANDLES: ResizeDirection[] = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];

// Returns the edge/center % positions to snap against on one axis
// (0/50/100 for the Section itself, plus every sibling's near/center/far edge)
function getSnapTargets(
  siblings: WebsiteComponent[],
  axis: 'x' | 'y'
): number[] {
  const targets = [0, 50, 100];

  siblings.forEach((sibling) => {
    const near =
      axis === 'x'
        ? sibling.style.xPercent ?? 0
        : sibling.style.yPercent ?? 0;

    const size =
      axis === 'x'
        ? sibling.style.widthPercent ?? 20
        : sibling.style.heightPercent ?? 10;

    targets.push(near);
    targets.push(near + size);
    targets.push(near + size / 2);
  });

  return targets;
}

// Checks candidate positions (e.g. left/center/right edges of the dragged item)
// against snap targets; returns the offset to apply and which target it matched
// (for the guide line), or null if nothing's close
function findSnapOffset(
  candidates: number[],
  targets: number[]
): {
  offset: number;
  matchedTarget: number;
} | null {
  let best: {
    offset: number;
    matchedTarget: number;
    distance: number;
  } | null = null;

  candidates.forEach((candidate) => {
    targets.forEach((target) => {
      const distance = Math.abs(candidate - target);

      if (
        distance < SNAP_THRESHOLD &&
        (!best || distance < best.distance)
      ) {
        best = {
          offset: target - candidate,
          matchedTarget: target,
          distance,
        };
      }
    });
  });

  return best;
}

function EditableComponent({
  component,
  sectionId,
}: Props) {
  const selectedComponentId =
    useBuilderStore((state) => state.selectedComponentId);

  const selectComponent =
    useBuilderStore((state) => state.selectComponent);

  const updateComponentStyle =
    useBuilderStore((state) => state.updateComponentStyle);

  const setSnapGuides =
    useBuilderStore((state) => state.setSnapGuides);

  const growSectionToFit =
    useBuilderStore((state) => state.growSectionToFit);

  const updateComponentContent =
    useBuilderStore((state) => state.updateComponentContent);

    const toggleMultiSelect =
    useBuilderStore((state) => state.toggleMultiSelect);

  const moveComponents =
    useBuilderStore((state) => state.moveComponents);

  const selectedGroupId = useBuilderStore(selectSelectedGroupId);

  const isMultiSelected = useBuilderStore((state) =>
    getActiveMultiIds(state).includes(component.id)
  );

  const isSelected =
    selectedComponentId === component.id;

  const isText = component.type === 'Text';
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isEditing, setIsEditing] = useState(false);

  const myGroupId: string | null = component.settings?.groupId ?? null;
  const isGroupMember = !!myGroupId && myGroupId === selectedGroupId && !isSelected;

  // Leaving selection ends in-place editing.
  useEffect(() => {
    if (!isSelected) setIsEditing(false);
  }, [isSelected]);

  const getSiblings = (): WebsiteComponent[] => {
    const allSections = selectCurrentPageComponents(
      useBuilderStore.getState()
    );

    const section = allSections.find(
      (item) => item.id === sectionId
    );

    return (section?.children ?? []).filter(
      (child) => child.id !== component.id
    );
  };

  // near the top of the component:
const editorRef = useRef<HTMLDivElement>(null);
useEffect(() => {
  if (isEditing && editorRef.current) {
    editorRef.current.innerHTML =
      component.content.html ?? escapeHtml(component.content.text ?? '');
    editorRef.current.focus();
  }
}, [isEditing]); // eslint-disable-line react-hooks/exhaustive-deps

    const startMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    // While typing in a Text box, clicks must place the caret / select text
    // instead of dragging the box.
    if (isEditing) {
      event.stopPropagation();
      return;
    }

    if (event.pointerType === 'touch') {
      selectComponent(component.id);
      event.stopPropagation();
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    // Shift+click adds/removes this item from the multi-selection (for grouping).
    if (event.shiftKey) {
      toggleMultiSelect(component.id);
      return;
    }

    const state = useBuilderStore.getState();
    const activeMulti = getActiveMultiIds(state);
    const inMulti = activeMulti.includes(component.id);

    // A plain click outside the multi-selection starts a fresh selection.
    if (!inMulti) {
      selectComponent(component.id);
    }

    const wrapper = event.currentTarget;
    const section = wrapper.parentElement;

    if (!section) {
      return;
    }

    const sectionRect = section.getBoundingClientRect();
    const startMouseX = event.clientX;
    const startMouseY = event.clientY;

    // Everything that moves together: the multi-selection, the whole group,
    // or just this component (hold Alt to move one item out of its group).
    const allInSection =
      selectCurrentPageComponents(state).find((item) => item.id === sectionId)
        ?.children ?? [];
    const groupId = component.settings?.groupId;

    let moving: WebsiteComponent[] = [component];

    if (!event.altKey) {
      if (inMulti) {
        moving = allInSection.filter((item) => activeMulti.includes(item.id));
      } else if (groupId) {
        moving = allInSection.filter(
          (item) => item.settings?.groupId === groupId
        );
      }
    }

    const starts = moving.map((item) => ({
      id: item.id,
      x: item.style.xPercent ?? 0,
      y: item.style.yPercent ?? 0,
      w: item.style.widthPercent ?? 20,
      h: item.style.heightPercent ?? 10,
    }));

    // Bounding box of everything being moved (just the component when alone)
    const minX = Math.min(...starts.map((s) => s.x));
    const maxX = Math.max(...starts.map((s) => s.x + s.w));
    const minY = Math.min(...starts.map((s) => s.y));
    const maxY = Math.max(...starts.map((s) => s.y + s.h));
    const boxW = maxX - minX;
    const boxH = maxY - minY;

    const movingIds = starts.map((s) => s.id);
    const others = allInSection.filter((item) => !movingIds.includes(item.id));
    const xTargets = getSnapTargets(others, 'x');
    const yTargets = getSnapTargets(others, 'y');

    document.body.style.cursor = 'grabbing';

    const onPointerMove = (moveEvent: PointerEvent) => {
      const rawDx =
        ((moveEvent.clientX - startMouseX) / sectionRect.width) * 100;
      const rawDy =
        ((moveEvent.clientY - startMouseY) / sectionRect.height) * 100;

      // keep the whole box inside the section sideways and below the top edge
      let dx = Math.max(-minX, Math.min(rawDx, 100 - maxX));
      let dy = Math.max(-minY, rawDy);

      const xSnap = findSnapOffset(
        [minX + dx, minX + dx + boxW / 2, minX + dx + boxW],
        xTargets
      );
      if (xSnap) dx += xSnap.offset;

      const ySnap = findSnapOffset(
        [minY + dy, minY + dy + boxH / 2, minY + dy + boxH],
        yTargets
      );
      if (ySnap) dy += ySnap.offset;

      setSnapGuides(
        xSnap ? xSnap.matchedTarget : null,
        ySnap ? ySnap.matchedTarget : null,
        sectionId
      );

      moveComponents(
        starts.map((s) => ({
          id: s.id,
          xPercent: s.x + dx,
          yPercent: s.y + dy,
        }))
      );

      growSectionToFit(sectionId);
    };

    const onPointerUp = () => {
      document.body.style.cursor = '';
      setSnapGuides(null, null, null);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  // `direction` says which edge(s) this particular handle drags:
  // 'e' only grows/shrinks from the right, 'w' only from the left (and
  // shifts xPercent as it does), 'se' does both right and bottom, etc.
  // Only the moving edge(s) snap to guides — the opposite edge stays put,
  // same as before.
  const startResize = (
    event: ReactPointerEvent<HTMLDivElement>,
    direction: ResizeDirection
  ) => {
    event.preventDefault();
    event.stopPropagation();

    const wrapper = event.currentTarget.parentElement;
    const section = wrapper?.parentElement;

    if (!wrapper || !section) {
      return;
    }

    const sectionRect = section.getBoundingClientRect();
    const startMouseX = event.clientX;
    const startMouseY = event.clientY;
    const startWidth = component.style.widthPercent ?? 20;
    const startHeight = component.style.heightPercent ?? 10;
    const startX = component.style.xPercent ?? 0;
    const startY = component.style.yPercent ?? 0;

    const affectsLeft = direction.includes('w');
    const affectsRight = direction.includes('e');
    const affectsTop = direction.includes('n');
    const affectsBottom = direction.includes('s');

    const siblings = getSiblings();
    const xTargets = getSnapTargets(siblings, 'x');
    const yTargets = getSnapTargets(siblings, 'y');

    const onPointerMove = (moveEvent: PointerEvent) => {
      const deltaXPercent =
        ((moveEvent.clientX - startMouseX) / sectionRect.width) * 100;

      const deltaYPercent =
        ((moveEvent.clientY - startMouseY) / sectionRect.height) * 100;

      let newX = startX;
      let newWidth = startWidth;
      let xSnap: ReturnType<typeof findSnapOffset> = null;

      if (affectsRight) {
        newWidth = Math.max(
          5,
          Math.min(startWidth + deltaXPercent, 100 - startX)
        );

        xSnap = findSnapOffset([startX + newWidth], xTargets);

        if (xSnap) {
          newWidth += xSnap.offset;
        }
      } else if (affectsLeft) {
        const maxX = startX + startWidth - 5;
        const rawX = Math.max(0, Math.min(startX + deltaXPercent, maxX));

        xSnap = findSnapOffset([rawX], xTargets);
        newX = xSnap ? rawX + xSnap.offset : rawX;
        newWidth = startX + startWidth - newX;
      }

      let newY = startY;
      let newHeight = startHeight;
      let ySnap: ReturnType<typeof findSnapOffset> = null;

      if (affectsBottom) {
        newHeight = Math.max(5, startHeight + deltaYPercent);

        ySnap = findSnapOffset([startY + newHeight], yTargets);

        if (ySnap) {
          newHeight += ySnap.offset;
        }
      } else if (affectsTop) {
        const maxY = startY + startHeight - 5;
        const rawY = Math.max(0, Math.min(startY + deltaYPercent, maxY));

        ySnap = findSnapOffset([rawY], yTargets);
        newY = ySnap ? rawY + ySnap.offset : rawY;
        newHeight = startY + startHeight - newY;
      }

      setSnapGuides(
        xSnap ? xSnap.matchedTarget : null,
        ySnap ? ySnap.matchedTarget : null,
        sectionId
      );

      updateComponentStyle(component.id, {
        xPercent: newX,
        yPercent: newY,
        widthPercent: newWidth,
        heightPercent: newHeight,
      });

      growSectionToFit(sectionId);
    };

    const onPointerUp = () => {
      setSnapGuides(null, null, null);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

    return (
    <div
      ref={wrapperRef}
      data-component-id={component.id}
      className={`editable-child ${isSelected ? 'selected' : ''} ${isGroupMember ? 'group-member' : ''} ${isMultiSelected ? 'multi-selected' : ''}`}
      style={{
        position: 'absolute',
        left: `${component.style.xPercent ?? 0}%`,
        top: `${component.style.yPercent ?? 0}%`,
        width: `${component.style.widthPercent ?? 20}%`,
        height: `${component.style.heightPercent ?? 10}%`,
      }}
      onPointerDown={startMove}
      onClick={(event) => event.stopPropagation()}
      onDoubleClick={() => {
        if (isText) {
          selectComponent(component.id);
          setIsEditing(true);
        }
      }}
    >
      <div className="component-toolbar">
        <span>{component.type}{myGroupId ? ' · Grouped' : ''}</span>
      </div>

      <div className="component-content">
        <ComponentRenderer component={component} />

        {isText && isEditing && (
  <div
    ref={editorRef}
    className="text-inline-editor"
    contentEditable
    suppressContentEditableWarning
    onInput={(e) =>
      updateComponentContent(component.id, {
        html: e.currentTarget.innerHTML,
        text: e.currentTarget.innerText,
      })
    }
    onPaste={(e) => {
      // Paste as plain text only, so pasted web pages can't bring in scripts.
      e.preventDefault();
      document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
    }}
    onBlur={() => setIsEditing(false)}
    onKeyDown={(e) => { if (e.key === 'Escape') setIsEditing(false); }}
    style={{
      padding: component.style.padding,
      fontSize: component.style.fontSize,
      fontWeight: component.style.fontWeight,
      fontStyle: component.style.fontStyle ?? 'normal',
      color: component.style.color,
      lineHeight: component.style.lineHeight || undefined,
      textAlign: component.style.textAlign,
      whiteSpace: 'pre-wrap',
      outline: 'none',
      overflow: 'auto',
    }}
  />
)}
      </div>

      {isText && isSelected && (
        <TextToolbar component={component} anchorRef={wrapperRef} />
      )}

      {isSelected &&
        RESIZE_HANDLES.map((direction) => (
          <div
            key={direction}
            className={`resize-handle resize-handle-${direction}`}
            title="Drag to resize"
            onPointerDown={(event) => startResize(event, direction)}
          />
        ))}
    </div>
  );
}

export default memo(EditableComponent);