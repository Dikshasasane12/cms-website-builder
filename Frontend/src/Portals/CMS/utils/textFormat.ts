export type TextListStyle = 'none' | 'bullet' | 'number';

export function getListStyle(style: Record<string, any>): TextListStyle {
  return style.listStyle === 'bullet' || style.listStyle === 'number'
    ? style.listStyle
    : 'none';
}

// Splits the typed text into lines. Blank lines are kept in plain mode
// (they act as paragraph gaps) but dropped in list mode (no empty bullets).
export function getTextLines(text: string, listStyle: TextListStyle): string[] {
  const lines = String(text ?? '').replace(/\r\n?/g, '\n').split('\n');
  return listStyle === 'none' ? lines : lines.filter((l) => l.trim().length > 0);
}

export function escapeHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
}

// Returns the editor element only if the current selection is a non-empty one inside it
function selectionInEditor(): HTMLElement | null {
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || !sel.anchorNode) return null;
  const el = (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement) as HTMLElement | null;
  return el?.closest('.text-inline-editor') as HTMLElement | null;
}

export function hasEditorSelection() { return !!selectionInEditor(); }

export function applyInline(cmd: 'bold' | 'italic' | 'underline') {
  document.execCommand(cmd);
  selectionInEditor()?.dispatchEvent(new Event('input', { bubbles: true }));
}

export function changeSelectionFontSize(delta: number) {
  const editor = selectionInEditor();
  if (!editor) return;
  const sel = window.getSelection()!;
  const base = parseFloat(getComputedStyle(sel.anchorNode!.parentElement!).fontSize) || 16;
  document.execCommand('fontSize', false, '7'); // temporary marker
  editor.querySelectorAll('font[size="7"]').forEach((f) => {
    const span = document.createElement('span');
    span.style.fontSize = `${Math.max(8, base + delta)}px`;
    span.innerHTML = (f as HTMLElement).innerHTML;
    f.replaceWith(span);
  });
  editor.dispatchEvent(new Event('input', { bubbles: true }));
}