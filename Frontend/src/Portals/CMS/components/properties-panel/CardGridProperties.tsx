import { v4 as uuidv4 } from "uuid";
import type { Page, WebsiteComponent } from "../../types/website.types";
import { CardStyleFields, ItemFields, NumberField, PositionFields } from "./CardFields";

type Props = {
  selected: WebsiteComponent;
  updateContent: (id: string, content: Record<string, unknown>) => void;
  updateStyle: (id: string, style: Record<string, unknown>) => void;
  pages: Page[];
};

function CardGridProperties({ selected, updateContent, updateStyle, pages }: Props) {
  const { id, content, style } = selected;
  const items: Record<string, any>[] = content.items ?? [];
  const setStyle = (p: Record<string, unknown>) => updateStyle(id, p);
  const setItems = (next: Record<string, any>[]) => updateContent(id, { items: next });
  const patchItem = (itemId: string, patch: Record<string, unknown>) =>
    setItems(items.map((it) => (it.id === itemId ? { ...it, ...patch } : it)));

  return (
    <>
      <section>
        <h4>Cards</h4>
        {items.map((item, index) => (
          <details key={item.id} style={{ marginBottom: 10 }}>
            <summary style={{ cursor: "pointer", fontWeight: 600, padding: "6px 0" }}>
              {index + 1}. {item.title || "Untitled"}
            </summary>
            <ItemFields item={item} pages={pages} onChange={(p) => patchItem(item.id, p)} />
            <button
              type="button"
              className="btn btn-danger btn-block"
              style={{ marginTop: 10 }}
              disabled={items.length <= 1}
              onClick={() => setItems(items.filter((it) => it.id !== item.id))}
            >
              Remove card
            </button>
          </details>
        ))}
        <button
          type="button"
          className="btn btn-secondary btn-block"
          onClick={() =>
            setItems([
              ...items,
              {
                id: uuidv4(), iconName: "Layers", title: "New card",
                description: "Description", linkLabel: "Learn More", linkType: "none", link: "",
              },
            ])
          }
        >
          + Add card
        </button>
      </section>

      <section>
        <h4>Grid</h4>
        <div className="field-row">
          <NumberField label="Columns" value={style.columns} min={1} max={8} onChange={(v) => setStyle({ columns: v })} />
          <NumberField label="Gap (px)" value={style.gap} onChange={(v) => setStyle({ gap: v })} />
        </div>
      </section>

      <PositionFields style={style} onChange={setStyle} />
      <CardStyleFields style={style} onChange={setStyle} />
    </>
  );
}

export default CardGridProperties;