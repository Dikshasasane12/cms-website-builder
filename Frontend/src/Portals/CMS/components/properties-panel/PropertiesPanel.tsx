import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import type { NavbarData, FooterData, Page, WebsiteComponent, FormField, CarouselSlide } from "../../types/website.types"; import { handleImageUpload } from "../../utils/imageUpload";
import { useBuilderStore, selectCurrentPageComponents } from "../../store/builder.store";
import SortableList from "../common/SortableList";
import SearchProperties from "./SearchProperties";
import LogoTickerProperties from "./LogoTickerProperties";
import TextTickerProperties from "./TextTickerProperties";
import IconProperties from "./IconProperties";
import CardProperties from "./CardProperties";
import CardGridProperties from "./CardGridProperties";
import LocationMapProperties from "./LocationMapProperties";
import ElementProperties from "./ElementProperties";
import LinkProperties from "./LinkProperties";
import FooterExtrasProperties from "./FooterExtrasProperties";
import { getButtonLinkType } from "../../utils/buttonLink";
import TableProperties from "./TableProperties";
import FaqProperties from "./FaqProperties";
import VideoProperties from "./VideoProperties";
import AudioProperties from "./AudioProperties";
import CounterProperties from "./CounterProperties";
import NavbarMenuGallery from "../navbar/NavbarMenuGallery";
import { MENU_TYPES } from "../navbar/navbarMenuTypes";

const CAROUSEL_TYPES = [
  { value: "slide", label: "Slide only", hint: "Images slide sideways on their own. No buttons." },
  { value: "fade", label: "Fade with dots", hint: "Images cross-fade. Dots at the bottom jump to a slide." },
  { value: "arrows", label: "Slide with arrows", hint: "Images slide sideways. Previous / next arrows on the sides." },
  { value: "thumbnails", label: "Thumbnail gallery", hint: "One large image with a strip of small thumbnails to pick from." },
];

function findComponent(
  components: WebsiteComponent[],
  id: string
): WebsiteComponent | undefined {
  for (const component of components) {
    if (component.id === id) {
      return component;
    }

    if (component.children) {
      const found = findComponent(component.children, id);

      if (found) {
        return found;
      }
    }
  }

  return undefined;
}

type PropertiesPanelProps = {
  navbar: NavbarData;
  footer: FooterData;
  selectedElement: string | null;
  pages: Page[];
  onUpdateNavbar: <K extends keyof NavbarData>(field: K, value: NavbarData[K]) => void;
  onUpdateFooter: <K extends keyof FooterData>(field: K, value: FooterData[K]) => void;
  onAddSocialLink: () => void;
  onUpdateSocialLink: (id: number, field: "name" | "url" | "icon", value: string) => void;
  onRemoveSocialLink: (id: number) => void;
  onAddLink: () => void;
  onUpdateLink: (id: number, field: "label" | "linkedPageId", value: string | number | null) => void;
  onRemoveLink: (id: number) => void;
  onReorderLinks: (fromIndex: number, toIndex: number) => void;
  onAddSubLink: (parentId: number) => void;
  onUpdateSubLink: (
    parentId: number,
    subId: number,
    field: "label" | "linkedPageId",
    value: string | number | null
  ) => void;
  onRemoveSubLink: (parentId: number, subId: number) => void;
};

function PropertiesPanel({
  navbar,
  footer,
  selectedElement,
  pages,
  onUpdateNavbar,
  onUpdateFooter,
  onAddSocialLink,
  onUpdateSocialLink,
  onRemoveSocialLink,
  onAddLink,
  onUpdateLink,
  onRemoveLink,
  onReorderLinks,
  onAddSubLink,
  onUpdateSubLink,
  onRemoveSubLink,
}: PropertiesPanelProps) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [showMenuGallery, setShowMenuGallery] = useState(false);

  const components = useBuilderStore(selectCurrentPageComponents);
  const selectedComponentId = useBuilderStore((state) => state.selectedComponentId);
  const updateContent = useBuilderStore((state) => state.updateComponentContent);
  const updateStyle = useBuilderStore((state) => state.updateComponentStyle);
  const deleteComponent = useBuilderStore((state) => state.deleteComponent);
  const duplicateComponent = useBuilderStore((state) => state.duplicateComponent);
  const fitSectionToContent = useBuilderStore((state) => state.fitSectionToContent);

  // ================= FOOTER =================
  if (selectedElement === "footer") {
    return (
      <div className="properties-panel">
        <h3>Footer Properties</h3>
        {/*
          <section>
          <h4>Layout</h4>
          <p className="field-hint">
            Drag the contact info, about text, and social icons directly on the canvas to
            place them wherever you like.
          </p>
        </section>
*/}

        <section>
          <h4>Content</h4>

          {(
            [
              ["description", "About / Description"],
              ["address", "Address"],
              ["phone", "Phone"],
              ["email", "Email"],
              ["copyrightText", "Copyright Text"],
            ] as const
          ).map(([field, title]) => (
            <div key={field}>
              <div className="field-head">
                <label>{title}</label>
                {footer[field] && (
                  <button
                    type="button"
                    className="field-remove"
                    onClick={() => onUpdateFooter(field, "")}
                  >
                    Remove
                  </button>
                )}
              </div>

              {field === "description" ? (
                <textarea
                  rows={3}
                  value={footer[field]}
                  onChange={(e) => onUpdateFooter(field, e.target.value)}
                />
              ) : (
                <input
                  type="text"
                  value={footer[field]}
                  onChange={(e) => onUpdateFooter(field, e.target.value)}
                />
              )}
            </div>
          ))}
          <label>Social Media</label>
          {footer.socialLinks.map((link) => (
            <div className="social-link-block" key={link.id}>
              <div className="link-row">
                <input
                  type="text"
                  value={link.name}
                  onChange={(e) => onUpdateSocialLink(link.id, "name", e.target.value)}
                  placeholder="Platform (e.g. Facebook)"
                />
                <button className="remove-link-btn" onClick={() => onRemoveSocialLink(link.id)}>
                  ×
                </button>
              </div>
              <input
                type="text"
                value={link.url}
                onChange={(e) => onUpdateSocialLink(link.id, "url", e.target.value)}
                placeholder="https://..."
              />
              <input
                type="text"
                value={link.icon}
                onChange={(e) => onUpdateSocialLink(link.id, "icon", e.target.value)}
                placeholder="Custom icon letter (used if not a known platform)"
                maxLength={2}
              />
            </div>
          ))}
          <button className="btn btn-primary btn-block" onClick={onAddSocialLink}>+ Add Social Link</button>
        </section>

        <FooterExtrasProperties footer={footer} pages={pages} onUpdateFooter={onUpdateFooter} />

        <section>
          <h4>Style</h4>

          <label>Background Color</label>
          <div className="color-input-row">
            <input
              type="color"
              className="color-swatch"
              value={footer.backgroundColor}
              onChange={(e) => onUpdateFooter("backgroundColor", e.target.value)}
            />
            <input
              type="text"
              className="color-hex-input"
              value={footer.backgroundColor}
              onChange={(e) => onUpdateFooter("backgroundColor", e.target.value)}
            />
          </div>

          <label>Text Color</label>
          <div className="color-input-row">
            <input
              type="color"
              className="color-swatch"
              value={footer.textColor}
              onChange={(e) => onUpdateFooter("textColor", e.target.value)}
            />
            <input
              type="text"
              className="color-hex-input"
              value={footer.textColor}
              onChange={(e) => onUpdateFooter("textColor", e.target.value)}
            />
          </div>

          <label>Font Size</label>
          <input
            type="number"
            value={footer.fontSize}
            onChange={(e) => onUpdateFooter("fontSize", Number(e.target.value))}
          />

          <label>Padding</label>
          <input
            type="number"
            value={footer.padding}
            onChange={(e) => onUpdateFooter("padding", Number(e.target.value))}
          />
        </section>
      </div>
    );
  }

  // ================= NAVBAR =================
  if (selectedElement === "navbar") {
    const handleDragStart = (index: number) => {
      setDraggedIndex(index);
    };

    const handleDragOver = (e: React.DragEvent) => {
      e.preventDefault();
    };

    const handleDrop = (targetIndex: number) => {
      if (draggedIndex !== null && draggedIndex !== targetIndex) {
        onReorderLinks(draggedIndex, targetIndex);
      }
      setDraggedIndex(null);
    };

    return (
      <div className="properties-panel">
        <h3>Navbar Properties</h3>
        <section>
          <h4>Menu Type</h4>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <strong style={{ flex: 1, fontSize: 13, color: "#111827" }}>
              {MENU_TYPES.find((m) => m.id === (navbar.menuType ?? "dropdown"))?.name}
            </strong>
            <button type="button" className="btn btn-primary" onClick={() => setShowMenuGallery(true)}>
              Change style
            </button>
          </div>
        </section>

        <NavbarMenuGallery
          open={showMenuGallery}
          current={navbar.menuType ?? "dropdown"}
          onPick={(type) => onUpdateNavbar("menuType", type)}
          onClose={() => setShowMenuGallery(false)}
        />
        {/*
          <section>
          <h4>Layout</h4>
          <p className="field-hint">
            Drag the logo, links, and button directly on the canvas to place them wherever
            you like.
          </p>
        </section>
 */}
        <section>
          <h4>Content</h4>

          <label>Logo Text</label>
          <input
            type="text"
            value={navbar.logoText}
            onChange={(e) => onUpdateNavbar("logoText", e.target.value)}
          />

          <label>Logo URL</label>
          <input
            type="text"
            value={navbar.logoUrl}
            onChange={(e) => onUpdateNavbar("logoUrl", e.target.value)}
            placeholder="https://example.com/logo.png"
          />

          <label>Or Upload from Device</label>
          <input
            type="file"
            accept="image/*"
            className="file-input"
            onChange={(e) =>
              handleImageUpload(
                e,
                (dataUrl) => onUpdateNavbar("logoUrl", dataUrl),
                (message) => alert(message)
              )
            }
          />

          <label>Logo Position</label>
          <div className="btn-switcher">
            <button
              className={navbar.logoPosition === "left" ? "active" : ""}
              onClick={() => onUpdateNavbar("logoPosition", "left")}
            >
              Left
            </button>
            <button
              className={navbar.logoPosition === "center" ? "active" : ""}
              onClick={() => onUpdateNavbar("logoPosition", "center")}
            >
              Center
            </button>
          </div>

          <label>Logo Size</label>
          <input
            type="number"
            value={navbar.logoHeight}
            onChange={(e) => onUpdateNavbar("logoHeight", Number(e.target.value))}
          />

          <label>Navigation Links</label>
          {navbar.links.map((link, index) => (
            <div
              className={`link-row ${draggedIndex === index ? "dragging" : ""}`}
              key={link.id}
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(index)}
            >
              <span className="drag-handle">⋮⋮</span>
              <input
                type="text"
                value={link.label}
                onChange={(e) => onUpdateLink(link.id, "label", e.target.value)}
                placeholder="Label"
              />
              <select
                value={link.linkedPageId ?? ""}
                onChange={(e) =>
                  onUpdateLink(
                    link.id,
                    "linkedPageId",
                    e.target.value ? Number(e.target.value) : null
                  )
                }
              >
                <option value="">No page linked</option>
                {pages.map((page) => (
                  <option key={page.id} value={page.id}>
                    {page.name}
                  </option>
                ))}
              </select>
              <button className="remove-link-btn" onClick={() => onRemoveLink(link.id)}>
                ×
              </button>
            </div>
          ))}
          <button className="btn btn-primary btn-block" onClick={onAddLink}>+ Add Link</button>

          <label style={{ marginTop: 16 }}>Dropdown / Nested Menus</label>
          {/*
          <p className="field-hint">
            Pick a link above, then add items under it — it'll show as a dropdown on hover.
          </p>
          */}
          <div className="dd-list">
            {navbar.links.map((link) => {
              const children = link.children ?? [];

              return (
                <div className="dd-group" key={`sub-${link.id}`}>
                  <div className="dd-header">
                    <span className="dd-name">{link.label || "Untitled link"}</span>
                    {children.length > 0 && (
                      <span className="dd-count">{children.length}</span>
                    )}
                    <button
                      type="button"
                      className="dd-add"
                      onClick={() => onAddSubLink(link.id)}
                    >
                      + Add item
                    </button>
                  </div>

                  {children.length > 0 && (
                    <div className="dd-items">
                      {children.map((child) => (
                        <div className="dd-item" key={child.id}>
                          <input
                            type="text"
                            value={child.label}
                            onChange={(e) =>
                              onUpdateSubLink(link.id, child.id, "label", e.target.value)
                            }
                            placeholder="Label"
                          />
                          <button
                            type="button"
                            className="dd-remove"
                            aria-label="Remove dropdown item"
                            onClick={() => onRemoveSubLink(link.id, child.id)}
                          >
                            ×
                          </button>
                          <select
                            value={child.linkedPageId ?? ""}
                            onChange={(e) =>
                              onUpdateSubLink(
                                link.id,
                                child.id,
                                "linkedPageId",
                                e.target.value ? Number(e.target.value) : null
                              )
                            }
                          >
                            <option value="">No page linked</option>
                            {pages.map((page) => (
                              <option key={page.id} value={page.id}>
                                {page.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <label>Button Text</label>
          <input
            type="text"
            value={navbar.buttonText}
            onChange={(e) => onUpdateNavbar("buttonText", e.target.value)}
          />

          <label>Button URL</label>
          <input
            type="text"
            value={navbar.buttonUrl}
            onChange={(e) => onUpdateNavbar("buttonUrl", e.target.value)}
          />

          <label>Or open a page</label>
          <select
            value={navbar.buttonLinkedPageId ?? ""}
            onChange={(e) =>
              onUpdateNavbar(
                "buttonLinkedPageId",
                e.target.value ? Number(e.target.value) : null
              )
            }
          >
            <option value="">Use the URL above</option>
            {pages.map((page) => (
              <option key={page.id} value={page.id}>
                {page.name}
              </option>
            ))}
          </select>

          <label>Button Size</label>
          <input
            type="number"
            value={navbar.buttonPadding}
            onChange={(e) => onUpdateNavbar("buttonPadding", Number(e.target.value))}
          />
        </section>

        <section>
          <h4>Style</h4>

          <label>Background Color</label>
          <div className="color-input-row">
            <input
              type="color"
              className="color-swatch"
              value={navbar.backgroundColor}
              onChange={(e) => onUpdateNavbar("backgroundColor", e.target.value)}
            />
            <input
              type="text"
              className="color-hex-input"
              value={navbar.backgroundColor}
              onChange={(e) => onUpdateNavbar("backgroundColor", e.target.value)}
            />
          </div>

          <label>Text Color</label>
          <div className="color-input-row">
            <input
              type="color"
              className="color-swatch"
              value={navbar.textColor}
              onChange={(e) => onUpdateNavbar("textColor", e.target.value)}
            />
            <input
              type="text"
              className="color-hex-input"
              value={navbar.textColor}
              onChange={(e) => onUpdateNavbar("textColor", e.target.value)}
            />
          </div>

          <label>Font Size</label>
          <input
            type="number"
            value={navbar.fontSize}
            onChange={(e) => onUpdateNavbar("fontSize", Number(e.target.value))}
          />

          <label>Font Weight</label>
          <input
            type="number"
            value={navbar.fontWeight}
            onChange={(e) => onUpdateNavbar("fontWeight", Number(e.target.value))}
          />

          <label>Navbar Height</label>
          <input
            type="number"
            value={navbar.height}
            onChange={(e) => onUpdateNavbar("height", Number(e.target.value))}
          />

          <label>Link Spacing</label>
          <input
            type="number"
            value={navbar.linkSpacing}
            onChange={(e) => onUpdateNavbar("linkSpacing", Number(e.target.value))}
          />

          <label>Padding</label>
          <input
            type="number"
            value={navbar.padding}
            onChange={(e) => onUpdateNavbar("padding", Number(e.target.value))}
          />

          <label>Active Link Style</label>
          <div className="btn-switcher">
            <button
              className={navbar.activeLinkStyle === "underline" ? "active" : ""}
              onClick={() => onUpdateNavbar("activeLinkStyle", "underline")}
            >
              Underline
            </button>
            <button
              className={navbar.activeLinkStyle === "pill" ? "active" : ""}
              onClick={() => onUpdateNavbar("activeLinkStyle", "pill")}
            >
              Pill
            </button>
            <button
              className={navbar.activeLinkStyle === "border" ? "active" : ""}
              onClick={() => onUpdateNavbar("activeLinkStyle", "border")}
            >
              Border
            </button>
          </div>
        </section>
      </div>
    );
  }

  // ================= CANVAS COMPONENT (Section / Text / Image / Button / Container) =================
  if (selectedComponentId) {
    const selected = findComponent(components, selectedComponentId);

    if (!selected) {
      return (
        <div className="properties-panel">
          <p className="panel-empty">Select an element to edit its properties</p>
        </div>
      );
    }

    // Carousel slide helpers (only used by the Carousel block below)
    const slides: CarouselSlide[] = selected.type === "Carousel" ? selected.content.slides ?? [] : [];

    const setSlides = (next: CarouselSlide[]) => updateContent(selected.id, { slides: next });

    const updateSlide = (slideId: string, patch: Partial<CarouselSlide>) =>
      setSlides(slides.map((slide) => (slide.id === slideId ? { ...slide, ...patch } : slide)));

    const moveSlide = (from: number, to: number) => {
      if (to < 0 || to >= slides.length) return;
      const next = [...slides];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      setSlides(next);
    };

    return (
      <div className="properties-panel">
        <h3>{selected.type} Properties</h3>

        <div className="property-type">{selected.type}</div>

        {selected.type === "Section" && (
          <section>
            <h4>Style</h4>

            <div className="field-row">
              <div>
                <label>Canvas Height</label>
                <input
                  type="number"
                  min={200}
                  value={selected.style.canvasHeight}
                  onChange={(event) =>
                    updateStyle(selected.id, { canvasHeight: Number(event.target.value) })
                  }
                />
              </div>

              <div>
                <label>Padding</label>
                <input
                  type="number"
                  min={0}
                  value={selected.style.padding}
                  onChange={(event) =>
                    updateStyle(selected.id, { padding: Number(event.target.value) })
                  }
                />
              </div>
            </div>

            <label>Background Color</label>
            <div className="color-input-row">
              <input
                type="color"
                className="color-swatch"
                value={selected.style.backgroundColor}
                onChange={(event) =>
                  updateStyle(selected.id, { backgroundColor: event.target.value })
                }
              />
              <input
                type="text"
                className="color-hex-input"
                value={selected.style.backgroundColor}
                onChange={(event) =>
                  updateStyle(selected.id, { backgroundColor: event.target.value })
                }
              />
            </div>

            <button
              className="btn btn-secondary btn-block"
              onClick={() => fitSectionToContent(selected.id)}
              style={{ marginTop: 16 }}
            >
              Fit to Content
            </button>
          </section>
        )}

        {selected.type === "Text" && (
          <>
            <section>
              <h4>Content</h4>
              <label>Text</label>
              <textarea
                value={selected.content.text}
                onChange={(event) => updateContent(selected.id, { text: event.target.value, html: undefined })}
              />
            </section>

            <section>
              <h4>Position &amp; Size</h4>

              <div className="field-row">
                <div>
                  <label>X %</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={selected.style.xPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { xPercent: Number(event.target.value) })
                    }
                  />
                </div>

                <div>
                  <label>Y %</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={selected.style.yPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { yPercent: Number(event.target.value) })
                    }
                  />
                </div>
              </div>

              <div className="field-row">
                <div>
                  <label>Width %</label>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={selected.style.widthPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { widthPercent: Number(event.target.value) })
                    }
                  />
                </div>

                <div>
                  <label>Height %</label>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={selected.style.heightPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { heightPercent: Number(event.target.value) })
                    }
                  />
                </div>
              </div>
            </section>

            <section>
              <h4>Style</h4>

              <div className="field-row">
                <div>
                  <label>Font Size</label>
                  <input
                    type="number"
                    min={8}
                    max={120}
                    value={selected.style.fontSize}
                    onChange={(event) =>
                      updateStyle(selected.id, { fontSize: Number(event.target.value) })
                    }
                  />
                </div>

                <div>
                  <label>Font Weight</label>
                  <select
                    value={selected.style.fontWeight}
                    onChange={(event) => updateStyle(selected.id, { fontWeight: event.target.value })}
                  >
                    <option value="400">Normal</option>
                    <option value="600">Semi Bold</option>
                    <option value="700">Bold</option>
                  </select>
                </div>
              </div>

              <label>Formatting</label>
              <div className="btn-switcher">
                <button
                  type="button"
                  className={selected.style.fontWeight === '700' ? 'active' : ''}
                  style={{ fontWeight: 700 }}
                  onClick={() =>
                    updateStyle(selected.id, {
                      fontWeight: selected.style.fontWeight === '700' ? '400' : '700',
                    })
                  }
                >
                  B
                </button>
                <button
                  type="button"
                  className={selected.style.fontStyle === 'italic' ? 'active' : ''}
                  style={{ fontStyle: 'italic' }}
                  onClick={() =>
                    updateStyle(selected.id, {
                      fontStyle: selected.style.fontStyle === 'italic' ? 'normal' : 'italic',
                    })
                  }
                >
                  I
                </button>
                <button
                  type="button"
                  className={selected.style.textDecoration === 'underline' ? 'active' : ''}
                  style={{ textDecoration: 'underline' }}
                  onClick={() =>
                    updateStyle(selected.id, {
                      textDecoration:
                        selected.style.textDecoration === 'underline' ? 'none' : 'underline',
                    })
                  }
                >
                  U
                </button>
                <button
                  type="button"
                  className={selected.style.textDecoration === 'line-through' ? 'active' : ''}
                  style={{ textDecoration: 'line-through' }}
                  onClick={() =>
                    updateStyle(selected.id, {
                      textDecoration:
                        selected.style.textDecoration === 'line-through' ? 'none' : 'line-through',
                    })
                  }
                >
                  S
                </button>
              </div>

              <label>Text Color</label>
              <div className="color-input-row">
                <input
                  type="color"
                  className="color-swatch"
                  value={selected.style.color}
                  onChange={(event) => updateStyle(selected.id, { color: event.target.value })}
                />
                <input
                  type="text"
                  className="color-hex-input"
                  value={selected.style.color}
                  onChange={(event) => updateStyle(selected.id, { color: event.target.value })}
                />
              </div>

              <label>Text Alignment</label>
              <select
                value={selected.style.textAlign}
                onChange={(event) => updateStyle(selected.id, { textAlign: event.target.value })}
              >
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
                <option value="justify">Justify</option>
              </select>

              <label>List</label>
              <select
                value={selected.style.listStyle ?? "none"}
                onChange={(event) => updateStyle(selected.id, { listStyle: event.target.value })}
              >
                <option value="none">None (paragraph)</option>
                <option value="bullet">Bulleted list</option>
                <option value="number">Numbered list</option>
              </select>

              <div className="field-row">
                <div>
                  <label>Letter Spacing</label>
                  <input
                    type="number"
                    step={0.5}
                    value={selected.style.letterSpacing ?? 0}
                    onChange={(event) =>
                      updateStyle(selected.id, { letterSpacing: Number(event.target.value) })
                    }
                  />
                </div>

                <div>
                  <label>Line Height</label>
                  <input
                    type="number"
                    step={0.1}
                    min={0.8}
                    value={selected.style.lineHeight ?? 1.4}
                    onChange={(event) =>
                      updateStyle(selected.id, { lineHeight: Number(event.target.value) })
                    }
                  />
                </div>
              </div>

              <label>Padding</label>
              <input
                type="number"
                min={0}
                value={selected.style.padding}
                onChange={(event) =>
                  updateStyle(selected.id, { padding: Number(event.target.value) })
                }
              />
            </section>

            <section>
              <h4>Effects</h4>

              <label>Opacity ({selected.style.opacity ?? 100}%)</label>
              <input
                type="range"
                min={0}
                max={100}
                value={selected.style.opacity ?? 100}
                onChange={(event) =>
                  updateStyle(selected.id, { opacity: Number(event.target.value) })
                }
              />

              <label>Entrance Animation</label>
              <select
                value={selected.style.animation ?? 'none'}
                onChange={(event) => updateStyle(selected.id, { animation: event.target.value })}
              >
                <option value="none">None</option>
                <option value="fadeIn">Fade In</option>
                <option value="slideUp">Slide Up</option>
                <option value="slideLeft">Slide In From Right</option>
                <option value="slideRight">Slide In From Left</option>
                <option value="zoomIn">Zoom In</option>
              </select>

              {selected.style.animation && selected.style.animation !== 'none' && (
                <div className="field-row">
                  <div>
                    <label>Duration (ms)</label>
                    <input
                      type="number"
                      min={100}
                      step={100}
                      value={selected.style.animationDuration ?? 600}
                      onChange={(event) =>
                        updateStyle(selected.id, { animationDuration: Number(event.target.value) })
                      }
                    />
                  </div>

                  <div>
                    <label>Delay (ms)</label>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={selected.style.animationDelay ?? 0}
                      onChange={(event) =>
                        updateStyle(selected.id, { animationDelay: Number(event.target.value) })
                      }
                    />
                  </div>
                </div>
              )}
              <p className="effects-hint">Animation plays in Preview and on the published site.</p>
            </section>
          </>
        )}

        {selected.type === "Image" && (
          <>
            <section>
              <h4>Content</h4>

              <label>Image URL</label>
              <input
                type="text"
                placeholder="https://..."
                value={selected.content.src}
                onChange={(event) => updateContent(selected.id, { src: event.target.value })}
              />

              <label>Or Upload from Device</label>
              <input
                type="file"
                accept="image/*"
                className="file-input"
                onChange={(e) =>
                  handleImageUpload(
                    e,
                    (dataUrl) => updateContent(selected.id, { src: dataUrl }),
                    (message) => alert(message)
                  )
                }
              />

              <label>Alt Text</label>
              <input
                type="text"
                value={selected.content.alt}
                onChange={(event) => updateContent(selected.id, { alt: event.target.value })}
              />
            </section>

            <section>
              <h4>Position &amp; Size</h4>

              <div className="field-row">
                <div>
                  <label>X %</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={selected.style.xPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { xPercent: Number(event.target.value) })
                    }
                  />
                </div>

                <div>
                  <label>Y %</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={selected.style.yPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { yPercent: Number(event.target.value) })
                    }
                  />
                </div>
              </div>

              <div className="field-row">
                <div>
                  <label>Width %</label>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={selected.style.widthPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { widthPercent: Number(event.target.value) })
                    }
                  />
                </div>

                <div>
                  <label>Height %</label>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={selected.style.heightPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { heightPercent: Number(event.target.value) })
                    }
                  />
                </div>
              </div>
            </section>

            <section>
              <h4>Style</h4>

              <label>Border Radius</label>
              <input
                type="number"
                min={0}
                value={selected.style.borderRadius}
                onChange={(event) =>
                  updateStyle(selected.id, { borderRadius: Number(event.target.value) })
                }
              />

              <label>Object Fit</label>
              <select
                value={selected.style.objectFit}
                onChange={(event) => updateStyle(selected.id, { objectFit: event.target.value })}
              >
                <option value="cover">Cover</option>
                <option value="contain">Contain</option>
                <option value="fill">Fill</option>
              </select>

              <label>Filter</label>
              <select
                value={selected.style.filter ?? 'none'}
                onChange={(event) => updateStyle(selected.id, { filter: event.target.value })}
              >
                <option value="none">None</option>
                <option value="grayscale">Grayscale</option>
                <option value="blur">Blur</option>
                <option value="sepia">Sepia</option>
              </select>

              <label>Shadow</label>
              <select
                value={selected.style.boxShadow ?? 'none'}
                onChange={(event) => updateStyle(selected.id, { boxShadow: event.target.value })}
              >
                <option value="none">None</option>
                <option value="sm">Small</option>
                <option value="md">Medium</option>
                <option value="lg">Large</option>
              </select>
            </section>

            <section>
              <h4>Effects</h4>
              <label>Transparency ({100 - (selected.style.opacity ?? 100)}%)</label>
              <input
                type="range"
                min={0}
                max={100}
                value={100 - (selected.style.opacity ?? 100)}
                onChange={(event) =>
                  updateStyle(selected.id, { opacity: 100 - Number(event.target.value) })
                }
              />


              <label>Hover Effect</label>
              <select
                value={selected.style.hoverEffect ?? 'none'}
                onChange={(event) => updateStyle(selected.id, { hoverEffect: event.target.value })}
              >
                <option value="none">None</option>
                <option value="zoom">Zoom In</option>
                <option value="fade">Fade</option>
              </select>

              <label>Transition Duration (ms)</label>
              <input
                type="number"
                min={0}
                step={50}
                value={selected.style.transitionDuration ?? 200}
                onChange={(event) =>
                  updateStyle(selected.id, { transitionDuration: Number(event.target.value) })
                }
              />

              <label>Entrance Animation</label>
              <select
                value={selected.style.animation ?? 'none'}
                onChange={(event) => updateStyle(selected.id, { animation: event.target.value })}
              >
                <option value="none">None</option>
                <option value="fadeIn">Fade In</option>
                <option value="slideUp">Slide Up</option>
                <option value="slideLeft">Slide In From Right</option>
                <option value="slideRight">Slide In From Left</option>
                <option value="zoomIn">Zoom In</option>
              </select>

              {selected.style.animation && selected.style.animation !== 'none' && (
                <div className="field-row">
                  <div>
                    <label>Duration (ms)</label>
                    <input
                      type="number"
                      min={100}
                      step={100}
                      value={selected.style.animationDuration ?? 600}
                      onChange={(event) =>
                        updateStyle(selected.id, { animationDuration: Number(event.target.value) })
                      }
                    />
                  </div>

                  <div>
                    <label>Delay (ms)</label>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={selected.style.animationDelay ?? 0}
                      onChange={(event) =>
                        updateStyle(selected.id, { animationDelay: Number(event.target.value) })
                      }
                    />
                  </div>
                </div>
              )}
              <p className="effects-hint">Hover effect works in Preview; animation plays in Preview and on the published site.</p>
            </section>
          </>
        )}

        {selected.type === "Button" && (
          <>
            <section>
              <h4>Content</h4>

              <label>Label</label>
              <input
                type="text"
                value={selected.content.label}
                onChange={(event) => updateContent(selected.id, { label: event.target.value })}
              />

              <label>When clicked, go to</label>
              <select
                value={getButtonLinkType(selected.content)}
                onChange={(event) => updateContent(selected.id, { linkType: event.target.value })}
              >
                <option value="none">Nothing</option>
                <option value="page">A page in this website</option>
                <option value="url">An external URL</option>
              </select>

              {getButtonLinkType(selected.content) === "page" && (
                <>
                  <label>Page</label>
                  <select
                    value={selected.content.linkedPageId ?? ""}
                    onChange={(event) =>
                      updateContent(selected.id, {
                        linkedPageId: event.target.value ? Number(event.target.value) : null,
                      })
                    }
                  >
                    <option value="">Choose a page…</option>
                    {pages.map((page) => (
                      <option key={page.id} value={page.id}>
                        {page.name}
                      </option>
                    ))}
                  </select>
                  <p className="field-hint">
                    Add and design pages (like Login or Register) from the Pages panel, then pick them here.
                  </p>
                </>
              )}

              {getButtonLinkType(selected.content) === "url" && (
                <>
                  <label>Link URL</label>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={selected.content.link ?? ""}
                    onChange={(event) => updateContent(selected.id, { link: event.target.value })}
                  />
                </>
              )}
            </section>

            <section>
              <h4>Position &amp; Size</h4>

              <div className="field-row">
                <div>
                  <label>X %</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={selected.style.xPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { xPercent: Number(event.target.value) })
                    }
                  />
                </div>

                <div>
                  <label>Y %</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={selected.style.yPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { yPercent: Number(event.target.value) })
                    }
                  />
                </div>
              </div>

              <div className="field-row">
                <div>
                  <label>Width %</label>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={selected.style.widthPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { widthPercent: Number(event.target.value) })
                    }
                  />
                </div>

                <div>
                  <label>Height %</label>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={selected.style.heightPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { heightPercent: Number(event.target.value) })
                    }
                  />
                </div>
              </div>
            </section>

            <section>
              <h4>Style</h4>

              <div className="field-row">
                <div>
                  <label>Font Size</label>
                  <input
                    type="number"
                    min={8}
                    max={60}
                    value={selected.style.fontSize}
                    onChange={(event) =>
                      updateStyle(selected.id, { fontSize: Number(event.target.value) })
                    }
                  />
                </div>

                <div>
                  <label>Border Radius</label>
                  <input
                    type="number"
                    min={0}
                    value={selected.style.borderRadius}
                    onChange={(event) =>
                      updateStyle(selected.id, { borderRadius: Number(event.target.value) })
                    }
                  />
                </div>
              </div>

              <label>Background Color</label>
              <div className="color-input-row">
                <input
                  type="color"
                  className="color-swatch"
                  value={selected.style.backgroundColor}
                  onChange={(event) =>
                    updateStyle(selected.id, { backgroundColor: event.target.value })
                  }
                />
                <input
                  type="text"
                  className="color-hex-input"
                  value={selected.style.backgroundColor}
                  onChange={(event) =>
                    updateStyle(selected.id, { backgroundColor: event.target.value })
                  }
                />
              </div>

              <label>Text Color</label>
              <div className="color-input-row">
                <input
                  type="color"
                  className="color-swatch"
                  value={selected.style.color}
                  onChange={(event) => updateStyle(selected.id, { color: event.target.value })}
                />
                <input
                  type="text"
                  className="color-hex-input"
                  value={selected.style.color}
                  onChange={(event) => updateStyle(selected.id, { color: event.target.value })}
                />
              </div>

              <label>Shadow</label>
              <select
                value={selected.style.boxShadow ?? 'none'}
                onChange={(event) => updateStyle(selected.id, { boxShadow: event.target.value })}
              >
                <option value="none">None</option>
                <option value="sm">Small</option>
                <option value="md">Medium</option>
                <option value="lg">Large</option>
              </select>
            </section>

            <section>
              <h4>Effects</h4>

              <label>Opacity ({selected.style.opacity ?? 100}%)</label>
              <input
                type="range"
                min={0}
                max={100}
                value={selected.style.opacity ?? 100}
                onChange={(event) =>
                  updateStyle(selected.id, { opacity: Number(event.target.value) })
                }
              />

              <label>Hover Effect</label>
              <select
                value={selected.style.hoverEffect ?? 'none'}
                onChange={(event) => updateStyle(selected.id, { hoverEffect: event.target.value })}
              >
                <option value="none">None</option>
                <option value="scale">Scale Up</option>
                <option value="darken">Darken</option>
              </select>

              <label>Transition Duration (ms)</label>
              <input
                type="number"
                min={0}
                step={50}
                value={selected.style.transitionDuration ?? 200}
                onChange={(event) =>
                  updateStyle(selected.id, { transitionDuration: Number(event.target.value) })
                }
              />

              <label>Entrance Animation</label>
              <select
                value={selected.style.animation ?? 'none'}
                onChange={(event) => updateStyle(selected.id, { animation: event.target.value })}
              >
                <option value="none">None</option>
                <option value="fadeIn">Fade In</option>
                <option value="slideUp">Slide Up</option>
                <option value="slideLeft">Slide In From Right</option>
                <option value="slideRight">Slide In From Left</option>
                <option value="zoomIn">Zoom In</option>
              </select>

              {selected.style.animation && selected.style.animation !== 'none' && (
                <div className="field-row">
                  <div>
                    <label>Duration (ms)</label>
                    <input
                      type="number"
                      min={100}
                      step={100}
                      value={selected.style.animationDuration ?? 600}
                      onChange={(event) =>
                        updateStyle(selected.id, { animationDuration: Number(event.target.value) })
                      }
                    />
                  </div>

                  <div>
                    <label>Delay (ms)</label>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={selected.style.animationDelay ?? 0}
                      onChange={(event) =>
                        updateStyle(selected.id, { animationDelay: Number(event.target.value) })
                      }
                    />
                  </div>
                </div>
              )}
              <p className="effects-hint">Hover effect works in Preview; animation plays in Preview and on the published site.</p>
            </section>
          </>
        )}

        {selected.type === "Container" && (
          <>
            <section>
              <h4>Position &amp; Size</h4>

              <div className="field-row">
                <div>
                  <label>X %</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={selected.style.xPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { xPercent: Number(event.target.value) })
                    }
                  />
                </div>

                <div>
                  <label>Y %</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={selected.style.yPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { yPercent: Number(event.target.value) })
                    }
                  />
                </div>
              </div>

              <div className="field-row">
                <div>
                  <label>Width %</label>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={selected.style.widthPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { widthPercent: Number(event.target.value) })
                    }
                  />
                </div>

                <div>
                  <label>Height %</label>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={selected.style.heightPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { heightPercent: Number(event.target.value) })
                    }
                  />
                </div>
              </div>
            </section>

            <section>
              <h4>Style</h4>

              <label>Background Color</label>
              <div className="color-input-row">
                <input
                  type="color"
                  className="color-swatch"
                  value={selected.style.backgroundColor}
                  onChange={(event) =>
                    updateStyle(selected.id, { backgroundColor: event.target.value })
                  }
                />
                <input
                  type="text"
                  className="color-hex-input"
                  value={selected.style.backgroundColor}
                  onChange={(event) =>
                    updateStyle(selected.id, { backgroundColor: event.target.value })
                  }
                />
              </div>

              <label>Border Color</label>
              <div className="color-input-row">
                <input
                  type="color"
                  className="color-swatch"
                  value={selected.style.borderColor}
                  onChange={(event) =>
                    updateStyle(selected.id, { borderColor: event.target.value })
                  }
                />
                <input
                  type="text"
                  className="color-hex-input"
                  value={selected.style.borderColor}
                  onChange={(event) =>
                    updateStyle(selected.id, { borderColor: event.target.value })
                  }
                />
              </div>

              <div className="field-row">
                <div>
                  <label>Border Width</label>
                  <input
                    type="number"
                    min={0}
                    value={selected.style.borderWidth}
                    onChange={(event) =>
                      updateStyle(selected.id, { borderWidth: Number(event.target.value) })
                    }
                  />
                </div>

                <div>
                  <label>Border Radius</label>
                  <input
                    type="number"
                    min={0}
                    value={selected.style.borderRadius}
                    onChange={(event) =>
                      updateStyle(selected.id, { borderRadius: Number(event.target.value) })
                    }
                  />
                </div>
              </div>

              <label>Padding</label>
              <input
                type="number"
                min={0}
                value={selected.style.padding}
                onChange={(event) =>
                  updateStyle(selected.id, { padding: Number(event.target.value) })
                }
              />

              <label>Shadow</label>
              <select
                value={selected.style.boxShadow ?? 'none'}
                onChange={(event) => updateStyle(selected.id, { boxShadow: event.target.value })}
              >
                <option value="none">None</option>
                <option value="sm">Small</option>
                <option value="md">Medium</option>
                <option value="lg">Large</option>
              </select>
            </section>

            <section>
              <h4>Effects</h4>

              <label>Opacity ({selected.style.opacity ?? 100}%)</label>
              <input
                type="range"
                min={0}
                max={100}
                value={selected.style.opacity ?? 100}
                onChange={(event) =>
                  updateStyle(selected.id, { opacity: Number(event.target.value) })
                }
              />

              <label>Entrance Animation</label>
              <select
                value={selected.style.animation ?? 'none'}
                onChange={(event) => updateStyle(selected.id, { animation: event.target.value })}
              >
                <option value="none">None</option>
                <option value="fadeIn">Fade In</option>
                <option value="slideUp">Slide Up</option>
                <option value="slideLeft">Slide In From Right</option>
                <option value="slideRight">Slide In From Left</option>
                <option value="zoomIn">Zoom In</option>
              </select>

              {selected.style.animation && selected.style.animation !== 'none' && (
                <div className="field-row">
                  <div>
                    <label>Duration (ms)</label>
                    <input
                      type="number"
                      min={100}
                      step={100}
                      value={selected.style.animationDuration ?? 600}
                      onChange={(event) =>
                        updateStyle(selected.id, { animationDuration: Number(event.target.value) })
                      }
                    />
                  </div>

                  <div>
                    <label>Delay (ms)</label>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={selected.style.animationDelay ?? 0}
                      onChange={(event) =>
                        updateStyle(selected.id, { animationDelay: Number(event.target.value) })
                      }
                    />
                  </div>
                </div>
              )}
              <p className="effects-hint">Animation plays in Preview and on the published site.</p>
            </section>
          </>
        )}

        {selected.type === "Form" && (
          <>
            <section>
              <h4>Content</h4>

              <label>Form Title</label>
              <input
                type="text"
                value={selected.content.title}
                onChange={(event) => updateContent(selected.id, { title: event.target.value })}
              />

              <label>Fields</label>
              {(selected.content.fields as FormField[]).map((field, index) => (
                <div className="link-row" key={field.id}>
                  <input
                    type="text"
                    value={field.label}
                    placeholder="Field label"
                    onChange={(event) => {
                      const fields = [...(selected.content.fields as FormField[])];
                      fields[index] = { ...field, label: event.target.value };
                      updateContent(selected.id, { fields });
                    }}
                  />
                  <select
                    value={field.type}
                    onChange={(event) => {
                      const fields = [...(selected.content.fields as FormField[])];
                      fields[index] = { ...field, type: event.target.value as FormField["type"] };
                      updateContent(selected.id, { fields });
                    }}
                  >
                    <option value="text">Text</option>
                    <option value="email">Email</option>
                    <option value="phone">Phone</option>
                    <option value="textarea">Textarea</option>
                  </select>
                  <button
                    className="remove-link-btn"
                    title={field.required ? "Required — click to make optional" : "Optional — click to require"}
                    onClick={() => {
                      const fields = [...(selected.content.fields as FormField[])];
                      fields[index] = { ...field, required: !field.required };
                      updateContent(selected.id, { fields });
                    }}
                  >
                    {field.required ? "*" : "○"}
                  </button>
                  <button
                    className="remove-link-btn"
                    onClick={() => {
                      const fields = (selected.content.fields as FormField[]).filter((f) => f.id !== field.id);
                      updateContent(selected.id, { fields });
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
              <button
                className="btn btn-primary btn-block"
                onClick={() => {
                  const fields = [
                    ...(selected.content.fields as FormField[]),
                    { id: uuidv4(), label: "New Field", type: "text" as const, required: false },
                  ];
                  updateContent(selected.id, { fields });
                }}
              >
                + Add Field
              </button>

              <label>Submit Button Text</label>
              <input
                type="text"
                value={selected.content.submitButtonText}
                onChange={(event) => updateContent(selected.id, { submitButtonText: event.target.value })}
              />
            </section>

            <section>
              <h4>Position &amp; Size</h4>

              <div className="field-row">
                <div>
                  <label>X %</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={selected.style.xPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { xPercent: Number(event.target.value) })
                    }
                  />
                </div>

                <div>
                  <label>Y %</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={selected.style.yPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { yPercent: Number(event.target.value) })
                    }
                  />
                </div>
              </div>

              <div className="field-row">
                <div>
                  <label>Width %</label>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={selected.style.widthPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { widthPercent: Number(event.target.value) })
                    }
                  />
                </div>

                <div>
                  <label>Height %</label>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={selected.style.heightPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { heightPercent: Number(event.target.value) })
                    }
                  />
                </div>
              </div>
            </section>

            <section>
              <h4>Style</h4>

              <label>Field Layout</label>
              <div className="btn-switcher">
                <button
                  className={selected.style.fieldLayout === "stacked" ? "active" : ""}
                  onClick={() => updateStyle(selected.id, { fieldLayout: "stacked" })}
                >
                  Top to Bottom
                </button>
                <button
                  className={selected.style.fieldLayout === "inline" ? "active" : ""}
                  onClick={() => updateStyle(selected.id, { fieldLayout: "inline" })}
                >
                  Left to Right
                </button>
              </div>

              <label>Background Color</label>
              <div className="color-input-row">
                <input
                  type="color"
                  className="color-swatch"
                  value={selected.style.backgroundColor}
                  onChange={(event) =>
                    updateStyle(selected.id, { backgroundColor: event.target.value })
                  }
                />
                <input
                  type="text"
                  className="color-hex-input"
                  value={selected.style.backgroundColor}
                  onChange={(event) =>
                    updateStyle(selected.id, { backgroundColor: event.target.value })
                  }
                />
              </div>

              <label>Label Color</label>
              <div className="color-input-row">
                <input
                  type="color"
                  className="color-swatch"
                  value={selected.style.labelColor}
                  onChange={(event) => updateStyle(selected.id, { labelColor: event.target.value })}
                />
                <input
                  type="text"
                  className="color-hex-input"
                  value={selected.style.labelColor}
                  onChange={(event) => updateStyle(selected.id, { labelColor: event.target.value })}
                />
              </div>

              <label>Input Background</label>
              <div className="color-input-row">
                <input
                  type="color"
                  className="color-swatch"
                  value={selected.style.inputBackgroundColor}
                  onChange={(event) =>
                    updateStyle(selected.id, { inputBackgroundColor: event.target.value })
                  }
                />
                <input
                  type="text"
                  className="color-hex-input"
                  value={selected.style.inputBackgroundColor}
                  onChange={(event) =>
                    updateStyle(selected.id, { inputBackgroundColor: event.target.value })
                  }
                />
              </div>

              <label>Input Border Color</label>
              <div className="color-input-row">
                <input
                  type="color"
                  className="color-swatch"
                  value={selected.style.inputBorderColor}
                  onChange={(event) =>
                    updateStyle(selected.id, { inputBorderColor: event.target.value })
                  }
                />
                <input
                  type="text"
                  className="color-hex-input"
                  value={selected.style.inputBorderColor}
                  onChange={(event) =>
                    updateStyle(selected.id, { inputBorderColor: event.target.value })
                  }
                />
              </div>

              <label>Input Text Color</label>
              <div className="color-input-row">
                <input
                  type="color"
                  className="color-swatch"
                  value={selected.style.inputTextColor}
                  onChange={(event) =>
                    updateStyle(selected.id, { inputTextColor: event.target.value })
                  }
                />
                <input
                  type="text"
                  className="color-hex-input"
                  value={selected.style.inputTextColor}
                  onChange={(event) =>
                    updateStyle(selected.id, { inputTextColor: event.target.value })
                  }
                />
              </div>

              <label>Button Background</label>
              <div className="color-input-row">
                <input
                  type="color"
                  className="color-swatch"
                  value={selected.style.buttonBackgroundColor}
                  onChange={(event) =>
                    updateStyle(selected.id, { buttonBackgroundColor: event.target.value })
                  }
                />
                <input
                  type="text"
                  className="color-hex-input"
                  value={selected.style.buttonBackgroundColor}
                  onChange={(event) =>
                    updateStyle(selected.id, { buttonBackgroundColor: event.target.value })
                  }
                />
              </div>

              <label>Button Text Color</label>
              <div className="color-input-row">
                <input
                  type="color"
                  className="color-swatch"
                  value={selected.style.buttonTextColor}
                  onChange={(event) =>
                    updateStyle(selected.id, { buttonTextColor: event.target.value })
                  }
                />
                <input
                  type="text"
                  className="color-hex-input"
                  value={selected.style.buttonTextColor}
                  onChange={(event) =>
                    updateStyle(selected.id, { buttonTextColor: event.target.value })
                  }
                />
              </div>

              <div className="field-row">
                <div>
                  <label>Font Size</label>
                  <input
                    type="number"
                    min={10}
                    value={selected.style.fontSize}
                    onChange={(event) =>
                      updateStyle(selected.id, { fontSize: Number(event.target.value) })
                    }
                  />
                </div>

                <div>
                  <label>Field Gap</label>
                  <input
                    type="number"
                    min={0}
                    value={selected.style.fieldGap}
                    onChange={(event) =>
                      updateStyle(selected.id, { fieldGap: Number(event.target.value) })
                    }
                  />
                </div>
              </div>

              <div className="field-row">
                <div>
                  <label>Border Width</label>
                  <input
                    type="number"
                    min={0}
                    value={selected.style.borderWidth}
                    onChange={(event) =>
                      updateStyle(selected.id, { borderWidth: Number(event.target.value) })
                    }
                  />
                </div>

                <div>
                  <label>Border Radius</label>
                  <input
                    type="number"
                    min={0}
                    value={selected.style.borderRadius}
                    onChange={(event) =>
                      updateStyle(selected.id, { borderRadius: Number(event.target.value) })
                    }
                  />
                </div>
              </div>

              <label>Padding</label>
              <input
                type="number"
                min={0}
                value={selected.style.padding}
                onChange={(event) =>
                  updateStyle(selected.id, { padding: Number(event.target.value) })
                }
              />

              <label>Shadow</label>
              <select
                value={selected.style.boxShadow ?? 'none'}
                onChange={(event) => updateStyle(selected.id, { boxShadow: event.target.value })}
              >
                <option value="none">None</option>
                <option value="sm">Small</option>
                <option value="md">Medium</option>
                <option value="lg">Large</option>
              </select>
            </section>

            <section>
              <h4>Effects</h4>

              <label>Opacity ({selected.style.opacity ?? 100}%)</label>
              <input
                type="range"
                min={0}
                max={100}
                value={selected.style.opacity ?? 100}
                onChange={(event) =>
                  updateStyle(selected.id, { opacity: Number(event.target.value) })
                }
              />

              <label>Entrance Animation</label>
              <select
                value={selected.style.animation ?? 'none'}
                onChange={(event) => updateStyle(selected.id, { animation: event.target.value })}
              >
                <option value="none">None</option>
                <option value="fadeIn">Fade In</option>
                <option value="slideUp">Slide Up</option>
                <option value="slideLeft">Slide In From Right</option>
                <option value="slideRight">Slide In From Left</option>
                <option value="zoomIn">Zoom In</option>
              </select>

              {selected.style.animation && selected.style.animation !== 'none' && (
                <div className="field-row">
                  <div>
                    <label>Duration (ms)</label>
                    <input
                      type="number"
                      min={100}
                      step={100}
                      value={selected.style.animationDuration ?? 600}
                      onChange={(event) =>
                        updateStyle(selected.id, { animationDuration: Number(event.target.value) })
                      }
                    />
                  </div>

                  <div>
                    <label>Delay (ms)</label>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={selected.style.animationDelay ?? 0}
                      onChange={(event) =>
                        updateStyle(selected.id, { animationDelay: Number(event.target.value) })
                      }
                    />
                  </div>
                </div>
              )}
              <p className="effects-hint">Animation plays in Preview and on the published site.</p>
            </section>
          </>
        )}

        {selected.type === "Carousel" && (
          <>
            <section>
              <h4>Slides</h4>

              <SortableList
                items={slides}
                onReorder={moveSlide}
                renderItem={(slide, index, handle) => (
                  <div className="social-link-block">
                    <div className="link-row">
                      {handle}
                      <label style={{ margin: 0, flex: 1 }}>Slide {index + 1}</label>
                      <button
                        type="button"
                        className="remove-link-btn"
                        disabled={index === 0}
                        onClick={() => moveSlide(index, index - 1)}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="remove-link-btn"
                        disabled={index === slides.length - 1}
                        onClick={() => moveSlide(index, index + 1)}
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        className="remove-link-btn"
                        onClick={() => setSlides(slides.filter((item) => item.id !== slide.id))}
                      >
                        ×
                      </button>
                    </div>

                    <input
                      type="text"
                      placeholder={
                        slide.src.startsWith("data:")
                          ? "Uploaded image (paste a URL to replace)"
                          : "Image URL https://..."
                      }
                      value={slide.src.startsWith("data:") ? "" : slide.src}
                      onChange={(event) => updateSlide(slide.id, { src: event.target.value })}
                    />

                    <input
                      type="file"
                      accept="image/*"
                      className="file-input"
                      onChange={(e) =>
                        handleImageUpload(
                          e,
                          (dataUrl) => updateSlide(slide.id, { src: dataUrl }),
                          (message) => alert(message)
                        )
                      }
                    />
                  </div>
                )}
              />

              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={() =>
                  setSlides([
                    ...slides,
                    { id: uuidv4(), src: "", alt: `Slide ${slides.length + 1}` },
                  ])
                }
              >
                + Add Slide
              </button>
            </section>

            <section>
              <h4>Position &amp; Size</h4>

              <div className="field-row">
                <div>
                  <label>X %</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={selected.style.xPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { xPercent: Number(event.target.value) })
                    }
                  />
                </div>

                <div>
                  <label>Y %</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={selected.style.yPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { yPercent: Number(event.target.value) })
                    }
                  />
                </div>
              </div>

              <div className="field-row">
                <div>
                  <label>Width %</label>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={selected.style.widthPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { widthPercent: Number(event.target.value) })
                    }
                  />
                </div>

                <div>
                  <label>Height %</label>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={selected.style.heightPercent}
                    onChange={(event) =>
                      updateStyle(selected.id, { heightPercent: Number(event.target.value) })
                    }
                  />
                </div>
              </div>
            </section>

            <section>
              <h4>Carousel Style</h4>

              <label>Carousel Type</label>
              <select
                value={selected.style.carouselType ?? "slide"}
                onChange={(event) => updateStyle(selected.id, { carouselType: event.target.value })}
              >
                {CAROUSEL_TYPES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
              <p className="effects-hint">
                {CAROUSEL_TYPES.find((item) => item.value === (selected.style.carouselType ?? "slide"))?.hint}
              </p>

              <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <input
                  type="checkbox"
                  style={{ width: "auto" }}
                  checked={selected.style.autoplay !== false}
                  onChange={(event) => updateStyle(selected.id, { autoplay: event.target.checked })}
                />
                Autoplay
              </label>

              <div className="field-row">
                <div>
                  <label>Autoplay Delay (ms)</label>
                  <input
                    type="number"
                    min={1000}
                    step={500}
                    value={selected.style.interval ?? 3000}
                    onChange={(event) =>
                      updateStyle(selected.id, { interval: Number(event.target.value) })
                    }
                  />
                </div>

                <div>
                  <label>Transition Speed (ms)</label>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={selected.style.transitionDuration ?? 500}
                    onChange={(event) =>
                      updateStyle(selected.id, { transitionDuration: Number(event.target.value) })
                    }
                  />
                </div>
              </div>

              <label>Image Fit</label>
              <select
                value={selected.style.objectFit ?? "cover"}
                onChange={(event) => updateStyle(selected.id, { objectFit: event.target.value })}
              >
                <option value="cover">Cover</option>
                <option value="contain">Contain</option>
                <option value="fill">Fill</option>
              </select>

              <label>Border Radius</label>
              <input
                type="number"
                min={0}
                value={selected.style.borderRadius ?? 0}
                onChange={(event) =>
                  updateStyle(selected.id, { borderRadius: Number(event.target.value) })
                }
              />

              <label>Shadow</label>
              <select
                value={selected.style.boxShadow ?? "none"}
                onChange={(event) => updateStyle(selected.id, { boxShadow: event.target.value })}
              >
                <option value="none">None</option>
                <option value="sm">Small</option>
                <option value="md">Medium</option>
                <option value="lg">Large</option>
              </select>
            </section>

            <section>
              <h4>Effects</h4>

              <label>Opacity ({selected.style.opacity ?? 100}%)</label>
              <input
                type="range"
                min={0}
                max={100}
                value={selected.style.opacity ?? 100}
                onChange={(event) =>
                  updateStyle(selected.id, { opacity: Number(event.target.value) })
                }
              />

              <label>Entrance Animation</label>
              <select
                value={selected.style.animation ?? "none"}
                onChange={(event) => updateStyle(selected.id, { animation: event.target.value })}
              >
                <option value="none">None</option>
                <option value="fadeIn">Fade In</option>
                <option value="slideUp">Slide Up</option>
                <option value="slideLeft">Slide In From Right</option>
                <option value="slideRight">Slide In From Left</option>
                <option value="zoomIn">Zoom In</option>
              </select>

              {selected.style.animation && selected.style.animation !== "none" && (
                <div className="field-row">
                  <div>
                    <label>Duration (ms)</label>
                    <input
                      type="number"
                      min={100}
                      step={100}
                      value={selected.style.animationDuration ?? 600}
                      onChange={(event) =>
                        updateStyle(selected.id, { animationDuration: Number(event.target.value) })
                      }
                    />
                  </div>

                  <div>
                    <label>Delay (ms)</label>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={selected.style.animationDelay ?? 0}
                      onChange={(event) =>
                        updateStyle(selected.id, { animationDelay: Number(event.target.value) })
                      }
                    />
                  </div>
                </div>
              )}
              <p className="effects-hint">Autoplay and entrance animation run in Preview and on the published site.</p>
            </section>
          </>
        )}

        {selected.type === "LogoTicker" && (
          <LogoTickerProperties
            selected={selected}
            updateContent={updateContent}
            updateStyle={updateStyle}
          />
        )}

        {selected.type === "TextTicker" && (
          <TextTickerProperties
            selected={selected}
            updateContent={updateContent}
            updateStyle={updateStyle}
          />
        )}

        {selected.type === "Icon" && (
          <IconProperties selected={selected} updateContent={updateContent} updateStyle={updateStyle} pages={pages} />
        )}

        {selected.type === "Link" && (
          <LinkProperties selected={selected} updateContent={updateContent} updateStyle={updateStyle} pages={pages} />
        )}

        {selected.type === "LocationMap" && (
          <LocationMapProperties selected={selected} updateContent={updateContent} updateStyle={updateStyle} />
        )}

        {selected.type === "Element" && (
          <ElementProperties selected={selected} updateContent={updateContent} updateStyle={updateStyle} />
        )}

        {selected.type === "Card" && (
          <CardProperties selected={selected} updateContent={updateContent} updateStyle={updateStyle} pages={pages} />
        )}

        {selected.type === "CardGrid" && (
          <CardGridProperties selected={selected} updateContent={updateContent} updateStyle={updateStyle} pages={pages} />
        )}
        {selected.type === "Table" && (
          <TableProperties selected={selected} updateContent={updateContent} updateStyle={updateStyle} />
        )}
        {selected.type === "Faq" && (
          <FaqProperties selected={selected} updateContent={updateContent} updateStyle={updateStyle} />
        )}
        {selected.type === "Counter" && (
          <CounterProperties selected={selected} updateContent={updateContent} updateStyle={updateStyle} />
        )}
        {selected.type === "Video" && (
          <VideoProperties selected={selected} updateContent={updateContent} updateStyle={updateStyle} />
        )}
        {selected.type === "Audio" && (
          <AudioProperties selected={selected} updateContent={updateContent} updateStyle={updateStyle} />
        )}
        {selected.type === "Search" && (
          <SearchProperties
            selected={selected}
            updateContent={updateContent}
            updateStyle={updateStyle}
          />
        )}

        <button className="btn btn-secondary btn-block" onClick={() => duplicateComponent(selected.id)}>
          Duplicate {selected.type}
        </button>
        <button className="btn btn-danger btn-block" onClick={() => deleteComponent(selected.id)}>
          Delete {selected.type}
        </button>
      </div>
    );
  }

  // ================= NOTHING SELECTED =================
  return (
    <div className="properties-panel">
      <p className="panel-empty">Select an element to edit its properties</p>
    </div>
  );
}

export default PropertiesPanel;