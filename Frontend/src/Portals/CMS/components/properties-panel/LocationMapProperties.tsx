import type { WebsiteComponent } from "../../types/website.types";
import { ColorField, NumberField, PositionFields } from "./CardFields";

type Props = {
  selected: WebsiteComponent;
  updateContent: (id: string, content: Record<string, unknown>) => void;
  updateStyle: (id: string, style: Record<string, unknown>) => void;
};

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label style={{ display: "flex", gap: 6, alignItems: "center", marginTop: 8 }}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

function LocationMapProperties({ selected, updateContent, updateStyle }: Props) {
  const { id, content, style } = selected;
  const setContent = (p: Record<string, unknown>) => updateContent(id, p);
  const setStyle = (p: Record<string, unknown>) => updateStyle(id, p);

  return (
    <>
      <section>
        <h4>Location</h4>
        <label>Address, place name or "latitude, longitude"</label>
        <textarea
          rows={3}
          value={content.address ?? ""}
          placeholder="e.g. Alpha FinSoft Pvt Ltd, Andheri East, Mumbai"
          onChange={(e) => setContent({ address: e.target.value })}
        />
        <p style={{ fontSize: 11, color: "#6b7280", margin: "4px 0 8px" }}>
          You can also paste the link from Google Maps → Share → Embed a map.
        </p>

        <label>Map provider</label>
        <select value={content.provider ?? "google"} onChange={(e) => setContent({ provider: e.target.value })}>
          <option value="google">Google Maps (any address)</option>
          <option value="osm">OpenStreetMap (needs latitude, longitude)</option>
        </select>

        <NumberField label="Zoom (1–20)" value={content.zoom ?? 15} min={1} max={20} onChange={(v) => setContent({ zoom: v })} />
      </section>

      <section>
        <h4>Card content</h4>
        <Check label="Show title" checked={content.showTitle !== false} onChange={(v) => setContent({ showTitle: v })} />
        {content.showTitle !== false && (
          <>
            <label>Title</label>
            <input type="text" value={content.title ?? ""} onChange={(e) => setContent({ title: e.target.value })} />
          </>
        )}

        <Check label="Show place label on map" checked={content.showLabel !== false} onChange={(v) => setContent({ showLabel: v })} />
        {content.showLabel !== false && (
          <>
            <label>Label text</label>
            <input type="text" value={content.label ?? ""} onChange={(e) => setContent({ label: e.target.value })} />
          </>
        )}

        <Check label="Show directions button" checked={content.showButton !== false} onChange={(v) => setContent({ showButton: v })} />
        {content.showButton !== false && (
          <>
            <label>Button text</label>
            <input type="text" value={content.buttonLabel ?? ""} onChange={(e) => setContent({ buttonLabel: e.target.value })} />
          </>
        )}
      </section>

      <PositionFields style={style} onChange={setStyle} />

      <section>
        <h4>Style</h4>
        <ColorField label="Accent color" value={style.accentColor} onChange={(v) => setStyle({ accentColor: v })} />
        <ColorField label="Card background" value={style.backgroundColor} onChange={(v) => setStyle({ backgroundColor: v })} />
        <ColorField label="Border color" value={style.borderColor} onChange={(v) => setStyle({ borderColor: v })} />
        <div className="field-row">
          <NumberField label="Padding" value={style.padding} min={0} onChange={(v) => setStyle({ padding: v })} />
          <NumberField label="Card radius" value={style.borderRadius} min={0} onChange={(v) => setStyle({ borderRadius: v })} />
        </div>
        <div className="field-row">
          <NumberField label="Map radius" value={style.mapRadius} min={0} onChange={(v) => setStyle({ mapRadius: v })} />
          <NumberField label="Border width" value={style.borderWidth} min={0} max={10} onChange={(v) => setStyle({ borderWidth: v })} />
        </div>
        <label>Shadow</label>
        <select value={style.boxShadow ?? "none"} onChange={(e) => setStyle({ boxShadow: e.target.value })}>
          <option value="none">None</option>
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </select>
      </section>
    </>
  );
}

export default LocationMapProperties;