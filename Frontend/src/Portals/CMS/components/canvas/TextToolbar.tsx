import { useLayoutEffect, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';

import { useBuilderStore } from '../../store/builder.store';
import { getListStyle } from '../../utils/textFormat';
import type { WebsiteComponent } from '../../types/website.types';
import { applyInline, changeSelectionFontSize, hasEditorSelection } from '../../utils/textFormat';

interface Props {
  component: WebsiteComponent;
  anchorRef: RefObject<HTMLDivElement | null>;
}

const ALIGNS: { value: string; label: string; title: string }[] = [
  { value: 'left', label: '⯇', title: 'Align left' },
  { value: 'center', label: '≡', title: 'Align center' },
  { value: 'right', label: '⯈', title: 'Align right' },
  { value: 'justify', label: '☰', title: 'Justify' },
];

// Floating formatting bar shown above (or below, near the page top) the
// selected Text box. Rendered in a portal so the section's overflow:hidden
// can't clip it.
function TextToolbar({ component, anchorRef }: Props) {
  const updateStyle = useBuilderStore((s) => s.updateComponentStyle);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const style = component.style;
  const listStyle = getListStyle(style);

  useLayoutEffect(() => {
    const update = () => {
      const el = anchorRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const barHeight = 40;
      const above = r.top - barHeight - 28;
      const mobile = window.matchMedia('(max-width: 768px) and (pointer: coarse)').matches;
      const sideGap = mobile ? 8 : 4;
      const barWidth = mobile ? Math.max(0, window.innerWidth - sideGap * 2) : 400;
      const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
      setPos({
        top: mobile
          ? Math.max(sideGap, Math.min(above >= sideGap ? above : r.bottom + 8, viewportHeight - barHeight - sideGap))
          : above >= 4 ? above : r.bottom + 8,
        left: mobile
          ? Math.max(sideGap, Math.min(r.left, window.innerWidth - barWidth - sideGap))
          : Math.max(4, Math.min(r.left, window.innerWidth - 400)),
      });
    };
    update();
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [anchorRef, style.xPercent, style.yPercent, style.widthPercent, style.heightPercent]);

  if (!pos) return null;

  // mouseDown preventDefault keeps focus in the textarea while editing.
  const keepFocus = (e: React.MouseEvent) => e.preventDefault();
  const set = (patch: Record<string, any>) => updateStyle(component.id, patch);

  return createPortal(
    <div
      className="text-toolbar"
      style={{ top: pos.top, left: pos.left }}
      onPointerDown={(e) => e.stopPropagation()}
      onMouseDown={keepFocus}
      onClick={(e) => e.stopPropagation()}
    >
      <button type="button" title="Bold" style={{ fontWeight: 700 }}
  className={style.fontWeight === '700' ? 'active' : ''}
  onClick={() => hasEditorSelection()
    ? applyInline('bold')
    : set({ fontWeight: style.fontWeight === '700' ? '400' : '700' })}>B</button>

      <button type="button" title="Italic" style={{ fontStyle: 'italic' }}
  className={style.fontStyle === 'italic' ? 'active' : ''}
  onClick={() => hasEditorSelection()
    ? applyInline('italic')
    : set({ fontStyle: style.fontStyle === 'italic' ? 'normal' : 'italic' })}>I</button>

<button type="button" title="Underline" style={{ textDecoration: 'underline' }}
  className={style.textDecoration === 'underline' ? 'active' : ''}
  onClick={() => hasEditorSelection()
    ? applyInline('underline')
    : set({ textDecoration: style.textDecoration === 'underline' ? 'none' : 'underline' })}>U</button>

    <button type="button" title="Smaller" onClick={() => changeSelectionFontSize(-2)}>A−</button>
<button type="button" title="Larger" onClick={() => changeSelectionFontSize(2)}>A+</button>

      <span className="text-toolbar-sep" />

      {ALIGNS.map((a) => (
        <button key={a.value} type="button" title={a.title}
          className={(style.textAlign ?? 'left') === a.value ? 'active' : ''}
          onClick={() => set({ textAlign: a.value })}>{a.label}</button>
      ))}

      <span className="text-toolbar-sep" />

      <button type="button" title="Bulleted list"
        className={listStyle === 'bullet' ? 'active' : ''}
        onClick={() => set({ listStyle: listStyle === 'bullet' ? 'none' : 'bullet' })}>• List</button>
      <button type="button" title="Numbered list"
        className={listStyle === 'number' ? 'active' : ''}
        onClick={() => set({ listStyle: listStyle === 'number' ? 'none' : 'number' })}>1. List</button>

      <span className="text-toolbar-sep" />

      <select title="Line spacing" value={String(style.lineHeight ?? 1.4)}
        onMouseDown={(e) => e.stopPropagation()}
        onChange={(e) => set({ lineHeight: Number(e.target.value) })}>
        {[1, 1.15, 1.4, 1.6, 2, 2.5].map((v) => (
          <option key={v} value={String(v)}>↕ {v}</option>
        ))}
        {![1, 1.15, 1.4, 1.6, 2, 2.5].includes(Number(style.lineHeight ?? 1.4)) && (
          <option value={String(style.lineHeight)}>↕ {style.lineHeight}</option>
        )}
      </select>
    </div>,
    document.body
  );
}

export default TextToolbar;