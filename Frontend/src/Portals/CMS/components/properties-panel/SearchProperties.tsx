import type { WebsiteComponent } from "../../types/website.types";

type Props = {
  selected: WebsiteComponent;
  updateContent: (id: string, content: Record<string, unknown>) => void;
  updateStyle: (id: string, style: Record<string, unknown>) => void;
};

function SearchProperties({ selected, updateContent, updateStyle }: Props) {
  const { id, content, style } = selected;

  const colorField = (label: string, key: string) => (
    <>
      <label>{label}</label>
      <div className="color-input-row">
        <input type="color" className="color-swatch" value={style[key]}
          onChange={(e) => updateStyle(id, { [key]: e.target.value })} />
        <input type="text" className="color-hex-input" value={style[key]}
          onChange={(e) => updateStyle(id, { [key]: e.target.value })} />
      </div>
    </>
  );

  const numberField = (label: string, key: string, min = 0, max?: number) => (
    <div>
      <label>{label}</label>
      <input type="number" min={min} max={max} value={style[key]}
        onChange={(e) => updateStyle(id, { [key]: Number(e.target.value) })} />
    </div>
  );

  return (
    <>
      <section>
        <h4>Content</h4>

        <label>Placeholder</label>
        <input type="text" value={content.placeholder ?? ""}
          onChange={(e) => updateContent(id, { placeholder: e.target.value })} />

        <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <input type="checkbox" style={{ width: "auto" }}
            checked={content.showButton !== false}
            onChange={(e) => updateContent(id, { showButton: e.target.checked })} />
          Show search button
        </label>

        {content.showButton !== false && (
          <>
            <label>Button Text</label>
            <input type="text" value={content.buttonText ?? ""}
              onChange={(e) => updateContent(id, { buttonText: e.target.value })} />
          </>
        )}

        <label>"No results" Message</label>
        <input type="text" value={content.noResultsText ?? ""}
          onChange={(e) => updateContent(id, { noResultsText: e.target.value })} />

        <p className="effects-hint">
          Visitors can search the text, buttons and forms across every page. It works in
          Preview and on the published site.
        </p>
      </section>

      <section>
        <h4>Position &amp; Size</h4>
        <div className="field-row">
          {numberField("X %", "xPercent", 0, 100)}
          {numberField("Y %", "yPercent", 0, 100)}
        </div>
        <div className="field-row">
          {numberField("Width %", "widthPercent", 5, 100)}
          {numberField("Height %", "heightPercent", 5, 100)}
        </div>
      </section>

      <section>
        <h4>Style</h4>
        {colorField("Background Color", "backgroundColor")}
        {colorField("Text Color", "textColor")}
        {colorField("Border Color", "borderColor")}
        <div className="field-row">
          {numberField("Border Width", "borderWidth")}
          {numberField("Border Radius", "borderRadius")}
        </div>
        <div className="field-row">{numberField("Font Size", "fontSize", 8)}</div>
        {content.showButton !== false && (
          <>
            {colorField("Button Color", "buttonBackgroundColor")}
            {colorField("Button Text Color", "buttonTextColor")}
          </>
        )}
        <label>Shadow</label>
        <select value={style.boxShadow ?? "none"}
          onChange={(e) => updateStyle(id, { boxShadow: e.target.value })}>
          <option value="none">None</option>
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </select>
      </section>

      <section>
        <h4>Effects</h4>
        <label>Opacity ({style.opacity ?? 100}%)</label>
        <input type="range" min={0} max={100} value={style.opacity ?? 100}
          onChange={(e) => updateStyle(id, { opacity: Number(e.target.value) })} />

        <label>Entrance Animation</label>
        <select value={style.animation ?? "none"}
          onChange={(e) => updateStyle(id, { animation: e.target.value })}>
          <option value="none">None</option>
          <option value="fadeIn">Fade In</option>
          <option value="slideUp">Slide Up</option>
          <option value="slideLeft">Slide In From Right</option>
          <option value="slideRight">Slide In From Left</option>
          <option value="zoomIn">Zoom In</option>
        </select>
        <p className="effects-hint">Animation plays in Preview and on the published site.</p>
      </section>
    </>
  );
}

export default SearchProperties;