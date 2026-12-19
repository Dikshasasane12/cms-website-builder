import { useEffect, useState } from "react";
import { SECTION_TEMPLATES } from "../../templates/sectionTemplates";
import type { SectionTemplate } from "../../templates/sectionTemplates";
import { useBuilderStore } from "../../store/builder.store";
import { ThemesIcon } from "../canvas/paletteIcons";
import "./SectionThemeGallery.css";

// Small wireframe of a template, drawn from its own child positions, so the
// thumbnails always match what will actually be added.
function TemplatePreview({ template }: { template: SectionTemplate }) {
  return (
    <span className="sth-preview">
      {template.children.map((child, index) => (
        <span
          key={index}
          className={`sth-box sth-box-${child.type.toLowerCase()}`}
          style={{
            left: `${child.style.xPercent}%`,
            top: `${child.style.yPercent}%`,
            width: `${child.style.widthPercent}%`,
            height: `${child.style.heightPercent}%`,
          }}
        />
      ))}
    </span>
  );
}

function SectionThemeGallery() {
  const [isOpen, setIsOpen] = useState(false);
  const addSectionFromTemplate = useBuilderStore((state) => state.addSectionFromTemplate);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  function handleSelect(templateId: string) {
    addSectionFromTemplate(templateId);
    setIsOpen(false); // like PowerPoint: picking a layout closes the gallery
  }

  return (
    <>
      <div className="palette-item sth-trigger" onClick={() => setIsOpen((open) => !open)}>
        <span className="palette-icon-badge palette-icon-badge-themes">
          <ThemesIcon className="palette-icon" />
        </span>
        <strong>Section</strong>
        <span>Open</span>
      </div>

      {isOpen && (
        <>
          <div className="sth-backdrop" onClick={() => setIsOpen(false)} />

          <div className="sth-gallery" role="dialog" aria-label="Section themes">
            <div className="sth-header">
              <h4>Section Themes</h4>
              <button
                type="button"
                className="sth-close"
                onClick={() => setIsOpen(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <p className="sth-hint">
              Pick a layout to add it as a new section on this page. Everything in it can be edited.
            </p>

            <div className="sth-grid">
              {SECTION_TEMPLATES.map((template) => (
                <button
                  type="button"
                  key={template.id}
                  className="sth-card"
                  onClick={() => handleSelect(template.id)}
                  title={template.name}
                >
                  <TemplatePreview template={template} />
                  <span className="sth-name">{template.name}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </>
  );
}

export default SectionThemeGallery;