import type { Page, WebsiteComponent } from "../../types/website.types";
import { getButtonLinkType } from "../../utils/buttonLink";
import { ColorField, LinkFields, NumberField, PositionFields } from "./CardFields";

type Props = {
  selected: WebsiteComponent;
  updateContent: (id: string, content: Record<string, unknown>) => void;
  updateStyle: (id: string, style: Record<string, unknown>) => void;
  pages: Page[];
};

function LinkProperties({ selected, updateContent, updateStyle, pages }: Props) {
  const { id, content, style } = selected;
  const setContent = (p: Record<string, unknown>) => updateContent(id, p);
  const setStyle = (p: Record<string, unknown>) => updateStyle(id, p);
  const checkRow = { display: "flex", alignItems: "center", gap: 8, marginTop: 10 } as const;

  return (
    <>
      <section>
        <h4>Content</h4>
        <label>Link text</label>
        <input
          type="text"
          value={content.text ?? ""}
          onChange={(e) => setContent({ text: e.target.value })}
        />
        <label style={checkRow}>
          <input
            type="checkbox"
            checked={!!content.showArrow}
            onChange={(e) => setContent({ showArrow: e.target.checked })}
          />
          Show arrow
        </label>
      </section>

      <section>
        <h4>Link</h4>
        <LinkFields item={content} onChange={setContent} pages={pages} />
        {getButtonLinkType(content) === "url" && (
          <label style={checkRow}>
            <input
              type="checkbox"
              checked={content.newTab !== false}
              onChange={(e) => setContent({ newTab: e.target.checked })}
            />
            Open in a new tab
          </label>
        )}
      </section>

      <PositionFields style={style} onChange={setStyle} />

      <section>
        <h4>Style</h4>
        <div className="field-row">
          <NumberField label="Font size" value={style.fontSize} min={8} onChange={(v) => setStyle({ fontSize: v })} />
          <div>
            <label>Weight</label>
            <select value={style.fontWeight ?? "600"} onChange={(e) => setStyle({ fontWeight: e.target.value })}>
              <option value="400">Normal</option>
              <option value="500">Medium</option>
              <option value="600">Semi-bold</option>
              <option value="700">Bold</option>
            </select>
          </div>
        </div>
        <ColorField label="Color" value={style.color} onChange={(v) => setStyle({ color: v })} />
        <ColorField label="Hover color" value={style.hoverColor} onChange={(v) => setStyle({ hoverColor: v })} />
        <label>Underline</label>
        <select value={style.underline ?? "hover"} onChange={(e) => setStyle({ underline: e.target.value })}>
          <option value="none">Never</option>
          <option value="hover">On hover</option>
          <option value="always">Always</option>
        </select>
        <label>Alignment</label>
        <select value={style.textAlign ?? "left"} onChange={(e) => setStyle({ textAlign: e.target.value })}>
          <option value="left">Left</option>
          <option value="center">Center</option>
          <option value="right">Right</option>
        </select>
        <label>Opacity ({style.opacity ?? 100}%)</label>
        <input type="range" min={0} max={100} value={style.opacity ?? 100} onChange={(e) => setStyle({ opacity: Number(e.target.value) })} />
      </section>
    </>
  );
}

export default LinkProperties;