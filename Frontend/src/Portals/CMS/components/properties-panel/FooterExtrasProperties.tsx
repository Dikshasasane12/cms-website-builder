import type { FooterColumn, FooterData, FooterLink, Page } from "../../types/website.types";

type Props = {
  footer: FooterData;
  pages: Page[];
  onUpdateFooter: <K extends keyof FooterData>(field: K, value: FooterData[K]) => void;
};

function newLink(): FooterLink {
  return {
    id: Date.now() + Math.floor(Math.random() * 1000),
    label: "New Link",
    linkedPageId: null,
    url: "",
  };
}

function LinkListEditor({
  links,
  pages,
  onChange,
}: {
  links: FooterLink[];
  pages: Page[];
  onChange: (next: FooterLink[]) => void;
}) {
  const patch = (id: number, p: Partial<FooterLink>) =>
    onChange(links.map((l) => (l.id === id ? { ...l, ...p } : l)));

  return (
    <>
      {links.map((link) => (
        <div className="social-link-block" key={link.id}>
          <div className="link-row">
            <input
              type="text"
              value={link.label}
              onChange={(e) => patch(link.id, { label: e.target.value })}
              placeholder="Label"
            />
            <button
              className="remove-link-btn"
              onClick={() => onChange(links.filter((l) => l.id !== link.id))}
            >
              ×
            </button>
          </div>

          <select
            value={link.linkedPageId ?? ""}
            onChange={(e) =>
              patch(link.id, { linkedPageId: e.target.value ? Number(e.target.value) : null })
            }
          >
            <option value="">Link to a page…</option>
            {pages.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>

          {link.linkedPageId === null && (
            <input
              type="text"
              value={link.url}
              onChange={(e) => patch(link.id, { url: e.target.value })}
              placeholder="…or external URL https://"
            />
          )}
        </div>
      ))}

      <button className="btn btn-primary btn-block" onClick={() => onChange([...links, newLink()])}>
        + Add link
      </button>
    </>
  );
}

function FooterExtrasProperties({ footer, pages, onUpdateFooter }: Props) {
  const columns = footer.columns ?? [];
  const setColumns = (next: FooterColumn[]) => onUpdateFooter("columns", next);
  const patchColumn = (id: number, p: Partial<FooterColumn>) =>
    setColumns(columns.map((c) => (c.id === id ? { ...c, ...p } : c)));

  return (
    <>
      <section>
        <h4>Brand</h4>
        {(
          [
            ["logoText", "Logo text", ""],
            ["logoUrl", "Logo image URL (optional)", "https://..."],
            ["tagline", "Tagline", ""],
            ["socialsHeading", "Social icons heading", "Connect With Us"],
          ] as const
        ).map(([field, title, placeholder]) => (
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
            <input
              type="text"
              value={footer[field] ?? ""}
              onChange={(e) => onUpdateFooter(field, e.target.value)}
              placeholder={placeholder}
            />
          </div>
        ))}
      </section>
      <section>

        {columns.map((column) => (
          <div className="social-link-block" key={column.id}>
            <div className="link-row">
              <input
                type="text"
                value={column.title}
                onChange={(e) => patchColumn(column.id, { title: e.target.value })}
                placeholder="Column heading"
              />
              <button
                className="remove-link-btn"
                title="Remove column"
                onClick={() => setColumns(columns.filter((c) => c.id !== column.id))}
              >
                ×
              </button>
            </div>

            <LinkListEditor
              links={column.links}
              pages={pages}
              onChange={(links) => patchColumn(column.id, { links })}
            />
          </div>
        ))}

        <button
          className="btn btn-primary btn-block"
          onClick={() =>
            setColumns([...columns, { id: Date.now(), title: "New Column", links: [newLink()] }])
          }
        >
          + Add column
        </button>
      </section>

      <section>
        <h4>Bottom Bar Links</h4>
        <p className="field-hint">For example Privacy Policy, Terms of Use and Sitemap.</p>
        <LinkListEditor
          links={footer.legalLinks ?? []}
          pages={pages}
          onChange={(next) => onUpdateFooter("legalLinks", next)}
        />
      </section>


      <section>
        <h4>Options</h4>

        <label>Footer height (px)</label>
        <input
          type="number"
          min={120}
          value={footer.mainHeight ?? 300}
          onChange={(e) => onUpdateFooter("mainHeight", Number(e.target.value))}
        />

        <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10 }}>
          <input
            type="checkbox"
            checked={!!footer.showBackToTop}
            onChange={(e) => onUpdateFooter("showBackToTop", e.target.checked)}
          />
          Show back-to-top button
        </label>
      </section>
    </>
  );
}

export default FooterExtrasProperties;