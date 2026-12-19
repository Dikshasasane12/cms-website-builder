import { useState } from "react";
import type { Page } from "../../types/website.types";
import SortableList from "../common/SortableList";
import "./PagesPanel.css";

type PagesPanelProps = {
  pages: Page[];
  currentPageId: number;
  onAddPage: (name: string) => void;
  onSelectPage: (id: number) => void;
  onRenamePage: (id: number, name: string) => void;
  onDeletePage: (id: number) => void;
  onReorderPages: (fromIndex: number, toIndex: number) => void;
};

function PagesPanel({
  pages, currentPageId, onAddPage, onSelectPage, onRenamePage, onDeletePage, onReorderPages,
}: PagesPanelProps) {
  const [newPageName, setNewPageName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  const nameTaken = (name: string, ignoreId?: number) =>
    pages.some((p) => p.id !== ignoreId && p.name.trim().toLowerCase() === name.toLowerCase());

  function handleAddPage() {
    const trimmedName = newPageName.trim();
    if (trimmedName === "") return;
    if (nameTaken(trimmedName)) {
      setError(`A page named "${trimmedName}" already exists.`);
      return;
    }
    setError("");
    onAddPage(trimmedName);
    setNewPageName("");
  }

  function startRename(page: Page) {
    setEditingId(page.id);
    setDraft(page.name);
    setError("");
  }

  function cancelRename() {
    setEditingId(null);
    setError("");
  }

  function commitRename(page: Page) {
    const trimmed = draft.trim();
    if (trimmed === "" || trimmed === page.name) { cancelRename(); return; }
    if (nameTaken(trimmed, page.id)) {
      setError(`A page named "${trimmed}" already exists.`);
      return;
    }
    onRenamePage(page.id, trimmed);
    cancelRename();
  }

  function handleDelete(page: Page) {
    if (pages.length <= 1) return;
    const confirmed = window.confirm(
      `Delete the page "${page.name}" and everything on it?\n\nYou can bring it back with Undo.`
    );
    if (confirmed) onDeletePage(page.id);
  }

  return (
    <div className="pages-panel">
      <h4>Pages</h4>

      <div className="pages-list">
        <SortableList
          items={pages}
          onReorder={onReorderPages}
          renderItem={(page, _index, handle) => (
            <div
              className={`page-item ${page.id === currentPageId ? "active" : ""}`}
              onClick={() => onSelectPage(page.id)}
              onDoubleClick={() => startRename(page)}
            >
              {handle}

              {editingId === page.id ? (
                <input
                  className="page-rename-input" autoFocus value={draft} maxLength={40}
                  onFocus={(e) => e.target.select()}
                  onClick={(e) => e.stopPropagation()}
                  onDoubleClick={(e) => e.stopPropagation()}
                  onChange={(e) => setDraft(e.target.value)}
                  onBlur={() => commitRename(page)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") commitRename(page);
                    if (e.key === "Escape") cancelRename();
                  }}
                />
              ) : (
                <span className="page-name" title="Double-click to rename">{page.name}</span>
              )}

              <button type="button" className="page-action-btn" title="Rename page"
                aria-label={`Rename ${page.name}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => { e.stopPropagation(); startRename(page); }}>
                ✎
              </button>

              <button type="button" className="page-action-btn page-action-danger"
                title={pages.length <= 1 ? "You need at least one page" : "Delete page"}
                aria-label={`Delete ${page.name}`}
                disabled={pages.length <= 1}
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => { e.stopPropagation(); handleDelete(page); }}>
                ×
              </button>
            </div>
          )}
        />
      </div>

      {error && <p className="pages-error">{error}</p>}

      <div className="add-page-row">
        <input
          type="text" placeholder="New page name" value={newPageName}
          onChange={(e) => { setNewPageName(e.target.value); setError(""); }}
          onKeyDown={(e) => { if (e.key === "Enter") handleAddPage(); }}
        />
        <button className="btn btn-primary btn-sm" onClick={handleAddPage}>+ Add Page</button>
      </div>
    </div>
  );
}

export default PagesPanel;