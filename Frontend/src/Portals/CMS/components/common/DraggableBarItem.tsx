import { useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import "./DraggableBarItem.css";

type Props = {
  xPercent: number;
  yPercent: number;
  // Whether dragging is allowed right now (only true in the editor canvas,
  // never in Preview or on the published site).
  enabled: boolean;
  onPositionChange: (xPercent: number, yPercent: number) => void;
  // Also fires on plain click (no real drag), so the piece can still be
  // selected/edited via the Properties Panel as before.
  onSelect?: () => void;
  className?: string;
  children: ReactNode;
};

// Wraps one navbar/footer piece (logo, links, button, ...) so it can be
// dragged to any spot inside its bar. Position is stored as a % of the
// bar's own width/height, anchored at the piece's top-left corner, with
// a small translateY(-50%) so vertical dragging feels centered on the
// cursor instead of hanging below it.
function DraggableBarItem({
  xPercent,
  yPercent,
  enabled,
  onPositionChange,
  onSelect,
  className,
  children,
}: Props) {
  const didDragRef = useRef(false);

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!enabled) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    const container = event.currentTarget.parentElement;

    if (!container) {
      return;
    }

    const containerRect = container.getBoundingClientRect();
    didDragRef.current = false;

    const onPointerMove = (moveEvent: PointerEvent) => {
      const deltaX = moveEvent.clientX - event.clientX;
      const deltaY = moveEvent.clientY - event.clientY;

      // Only count it as a drag once the pointer has actually moved a bit —
      // otherwise a plain click would also nudge the position slightly.
      if (Math.abs(deltaX) > 2 || Math.abs(deltaY) > 2) {
        didDragRef.current = true;
      }

      const deltaXPercent = (deltaX / containerRect.width) * 100;
      const deltaYPercent = (deltaY / containerRect.height) * 100;

      const newX = Math.max(0, Math.min(100, xPercent + deltaXPercent));
      const newY = Math.max(0, Math.min(100, yPercent + deltaYPercent));

      onPositionChange(newX, newY);
    };

    const onPointerUp = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);

      if (!didDragRef.current) {
        onSelect?.();
      }
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  }

  return (
    <div
      className={`draggable-bar-item ${enabled ? "draggable-bar-item-editable" : ""} ${className ?? ""}`}
      style={{
        position: "absolute",
        left: `${xPercent}%`,
        top: `${yPercent}%`,
        transform: "translateY(-50%)",
      }}
      onPointerDown={handlePointerDown}
    >
      {children}
    </div>
  );
}

export default DraggableBarItem;