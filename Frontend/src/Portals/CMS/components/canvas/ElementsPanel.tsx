import { useState, type DragEvent } from "react";
//import { useBuilderStore, selectCurrentPageComponents } from "../../store/builder.store";
import { useBuilderStore, selectCurrentPageComponents, FOOTER_SECTION_ID } from "../../store/builder.store";
import {
  ELEMENTS, ELEMENT_CATEGORIES, ElementArt, getElementDefaults,
  type ElementCategory, type ElementDef,
} from "../../utils/elementLibrary";

// "Elements" drawer in the left palette (like Canva's Elements tab):
// Shapes, Technology artwork and Maps. Drag one onto a section, or click it
// to add it to the selected / last section.
function ElementsPanel() {
  const [category, setCategory] = useState<ElementCategory>("shapes");
  const [query, setQuery] = useState("");
  const addComponentToSection = useBuilderStore((s) => s.addComponentToSection);

  const q = query.trim().toLowerCase();
  const items = ELEMENTS.filter((e) => (q ? e.label.toLowerCase().includes(q) : e.category === category));

  const startDrag = (event: DragEvent<HTMLDivElement>, def: ElementDef) => {
    event.dataTransfer.setData("website-component-type", "Element");
    event.dataTransfer.setData("website-element-id", def.id);
    event.dataTransfer.effectAllowed = "copy";
  };

  // Click-to-add: the section that's selected (or that holds the selected
  // item), otherwise the last section on the page.
  const addByClick = (def: ElementDef) => {
    const state = useBuilderStore.getState();
    const sections = selectCurrentPageComponents(state);
    const selId = state.selectedComponentId;
    const target =
      sections.find((s) => s.id === selId) ??
      sections.find((s) => s.children?.some((c) => c.id === selId)) ??
      sections.filter((s) => s.id !== FOOTER_SECTION_ID).pop();
    if (!target) {
      window.alert("Add a section to the page first, then add elements to it.");
      return;
    }
    addComponentToSection(target.id, "Element", undefined, undefined, def.id);
  };

  return (
    <div className="elements-panel">
      <input
        className="elements-search"
        placeholder="Search elements…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {!q && (
        <div className="elements-tabs">
          {ELEMENT_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              className={category === c.id ? "active" : ""}
              onClick={() => setCategory(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}

      <div className="elements-grid">
        {items.map((def) => (
          <div
            key={def.id}
            className="element-tile"
            draggable
            title={`${def.label} — drag onto a section, or click to add`}
            onDragStart={(e) => startDrag(e, def)}
            onClick={() => addByClick(def)}
          >
            <div className="element-thumb">
              <ElementArt def={def} style={getElementDefaults(def.id).style} content={{}} />
            </div>
            <span>{def.label}</span>
          </div>
        ))}
        {items.length === 0 && <p className="elements-empty">No elements found.</p>}
      </div>
    </div>
  );
}

export default ElementsPanel;

