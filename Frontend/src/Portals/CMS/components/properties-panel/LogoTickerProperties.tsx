import { v4 as uuidv4 } from "uuid";
import type { WebsiteComponent, LogoItem } from "../../types/website.types";
import { handleImageUpload } from "../../utils/imageUpload";
import SortableList from "../common/SortableList";

type Props = {
  selected: WebsiteComponent;
  updateContent: (id: string, content: Record<string, unknown>) => void;
  updateStyle: (id: string, style: Record<string, unknown>) => void;
};

function LogoTickerProperties({ selected, updateContent, updateStyle }: Props) {
  const { id, content, style } = selected;
  const logos: LogoItem[] = content.logos ?? [];

  const setLogos = (next: LogoItem[]) => updateContent(id, { logos: next });
  const updateLogo = (logoId: string, patch: Partial<LogoItem>) =>
    setLogos(logos.map((logo) => (logo.id === logoId ? { ...logo, ...patch } : logo)));
  const moveLogo = (from: number, to: number) => {
    if (to < 0 || to >= logos.length) return;
    const next = [...logos];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setLogos(next);
  };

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
        <h4>Logos</h4>

        <SortableList
          items={logos}
          onReorder={moveLogo}
          renderItem={(logo, index, handle) => (
            <div className="social-link-block">
              <div className="link-row">
                {handle}
                <label style={{ margin: 0, flex: 1 }}>Logo {index + 1}</label>
                <button type="button" className="remove-link-btn"
                  onClick={() => setLogos(logos.filter((item) => item.id !== logo.id))}>
                  ×
                </button>
              </div>

              <input
                type="text"
                placeholder={logo.src.startsWith("data:") ? "Uploaded image (paste a URL to replace)" : "Image URL https://..."}
                value={logo.src.startsWith("data:") ? "" : logo.src}
                onChange={(event) => updateLogo(logo.id, { src: event.target.value })}
              />

              <input
                type="file"
                accept="image/*"
                className="file-input"
                onChange={(e) =>
                  handleImageUpload(e, (dataUrl) => updateLogo(logo.id, { src: dataUrl }), (message) => alert(message))
                }
              />
            </div>
          )}
        />

        <button
          type="button"
          className="btn btn-primary btn-block"
          onClick={() => setLogos([...logos, { id: uuidv4(), src: "", alt: `Logo ${logos.length + 1}` }])}
        >
          + Add Logo
        </button>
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
        <h4>Ticker Style</h4>

        <label>Direction</label>
        <select value={style.direction ?? "left"} onChange={(e) => updateStyle(id, { direction: e.target.value })}>
          <option value="left">Scroll left</option>
          <option value="right">Scroll right</option>
        </select>

        <div className="field-row">
          {numberField("Speed (seconds/loop)", "speed", 3)}
          {numberField("Gap (px)", "gap", 0)}
        </div>

        <div className="field-row">{numberField("Logo Height (px)", "logoHeight", 16)}</div>

        {colorField("Background Color", "backgroundColor")}

        <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <input type="checkbox" style={{ width: "auto" }}
            checked={style.pauseOnHover !== false}
            onChange={(e) => updateStyle(id, { pauseOnHover: e.target.checked })} />
          Pause on hover
        </label>

        <label>Shadow</label>
        <select value={style.boxShadow ?? "none"} onChange={(e) => updateStyle(id, { boxShadow: e.target.value })}>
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
        <p className="effects-hint">The scroll runs in Preview and on the published site — it stays still in the editor so it doesn't fight with dragging.</p>
      </section>
    </>
  );
}

export default LogoTickerProperties;