import { v4 as uuidv4 } from "uuid";
import type { CSSProperties } from "react";
import type { WebsiteComponent } from "../../types/website.types";
import { ColorField, NumberField, PositionFields } from "./CardFields";

type Props = {
    selected: WebsiteComponent;
    updateContent: (id: string, content: Record<string, unknown>) => void;
    updateStyle: (id: string, style: Record<string, unknown>) => void;
};

type Item = { id: string; value: number; prefix?: string; suffix?: string; label?: string };

const DARK = "#111827";

const tiny: CSSProperties = {
    padding: "4px 10px", borderRadius: 6, border: `1.5px solid ${DARK}`,
    background: "#fff", color: DARK, fontSize: 12, fontWeight: 700, cursor: "pointer",
};

function Option({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
    return (
        <label
            style={{
                display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", marginTop: 8,
                borderRadius: 8, cursor: "pointer",
                border: `1.5px solid ${checked ? "#4f46e5" : "#6b7280"}`,
                background: checked ? "#eef2ff" : "#fff",
            }}
        >
            <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)}
                style={{ width: 18, height: 18, margin: 0, accentColor: "#4f46e5" }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: DARK }}>{label}</span>
        </label>
    );
}

function CounterProperties({ selected, updateContent, updateStyle }: Props) {
    const { id, content, style } = selected;
    const items: Item[] = content.items ?? [];
    const setStyle = (p: Record<string, unknown>) => updateStyle(id, p);
    const setItems = (next: Item[]) => updateContent(id, { items: next });
    const patch = (itemId: string, p: Partial<Item>) =>
        setItems(items.map((it) => (it.id === itemId ? { ...it, ...p } : it)));
    const move = (from: number, to: number) => {
        if (to < 0 || to >= items.length) return;
        const next = [...items];
        const [m] = next.splice(from, 1);
        next.splice(to, 0, m);
        setItems(next);
    };

    return (
        <>
            <section>
                <h4>Numbers</h4>
                {items.map((item, index) => (
                    <details key={item.id} style={{ marginBottom: 10 }}>
                        <summary style={{ cursor: "pointer", fontWeight: 600, padding: "6px 0", color: DARK }}>
                            {index + 1}. {item.prefix}{item.value}{item.suffix} {item.label}
                        </summary>
                        <label>Number</label>
                        <input type="number" value={item.value}
                            onChange={(e) => patch(item.id, { value: Number(e.target.value) })} />
                        <div className="field-row">
                            <div>
                                <label>Before (e.g. $)</label>
                                <input type="text" value={item.prefix ?? ""} onChange={(e) => patch(item.id, { prefix: e.target.value })} />
                            </div>
                            <div>
                                <label>After (e.g. +, %)</label>
                                <input type="text" value={item.suffix ?? ""} onChange={(e) => patch(item.id, { suffix: e.target.value })} />
                            </div>
                        </div>
                        <label>Label</label>
                        <input type="text" value={item.label ?? ""} onChange={(e) => patch(item.id, { label: e.target.value })} />
                        <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                            <button type="button" style={tiny} disabled={index === 0} onClick={() => move(index, index - 1)}>↑ Up</button>
                            <button type="button" style={tiny} disabled={index === items.length - 1} onClick={() => move(index, index + 1)}>↓ Down</button>
                            <button type="button" style={{ ...tiny, borderColor: "#dc2626", color: "#dc2626", marginLeft: "auto" }}
                                disabled={items.length <= 1} onClick={() => setItems(items.filter((x) => x.id !== item.id))}>
                                Remove
                            </button>
                        </div>
                    </details>
                ))}
                <button type="button" className="btn btn-primary btn-block"
                    onClick={() => setItems([...items, { id: uuidv4(), value: 100, prefix: "", suffix: "+", label: "New stat" }])}>
                    + Add number
                </button>

                <Option label="Count up when visible" checked={content.animate !== false}
                    onChange={(v) => updateContent(id, { animate: v })} />
                <Option label="Comma separator (1,000)" checked={content.separator !== false}
                    onChange={(v) => updateContent(id, { separator: v })} />

                <div className="field-row">
                    <NumberField label="Speed (ms)" value={content.duration} min={200} max={10000}
                        onChange={(v) => updateContent(id, { duration: v })} />
                    <NumberField label="Decimals" value={content.decimals} min={0} max={4}
                        onChange={(v) => updateContent(id, { decimals: v })} />
                </div>
                <p className="effects-hint">The count-up plays in Preview and on the published site.</p>
            </section>

            <PositionFields style={style} onChange={setStyle} />

            <section>
                <h4>Style</h4>
                <Option label="Show as cards" checked={style.cards !== false}
                    onChange={(v) => setStyle({ cards: v })} />

                <div className="field-row">
                    <NumberField label="Columns" value={style.columns} min={1} max={8} onChange={(v) => setStyle({ columns: v })} />
                    <NumberField label="Gap (px)" value={style.gap} max={80} onChange={(v) => setStyle({ gap: v })} />
                </div>

                <label>Alignment</label>
                <select value={style.textAlign ?? "center"} onChange={(e) => setStyle({ textAlign: e.target.value })}>
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                </select>

                <div className="field-row">
                    <NumberField label="Number size" value={style.numberSize} min={12} max={120} onChange={(v) => setStyle({ numberSize: v })} />
                    <NumberField label="Label size" value={style.labelSize} min={8} max={40} onChange={(v) => setStyle({ labelSize: v })} />
                </div>
                <ColorField label="Number color" value={style.numberColor} onChange={(v) => setStyle({ numberColor: v })} />
                <ColorField label="Label color" value={style.labelColor} onChange={(v) => setStyle({ labelColor: v })} />
                <ColorField label="Card background" value={style.backgroundColor} onChange={(v) => setStyle({ backgroundColor: v })} />
                <ColorField label="Border color" value={style.borderColor} onChange={(v) => setStyle({ borderColor: v })} />

                <div className="field-row">
                    <NumberField label="Border (px)" value={style.borderWidth} max={10} onChange={(v) => setStyle({ borderWidth: v })} />
                    <NumberField label="Radius" value={style.borderRadius} max={60} onChange={(v) => setStyle({ borderRadius: v })} />
                </div>
                <NumberField label="Padding" value={style.padding} max={80} onChange={(v) => setStyle({ padding: v })} />

                <label>Shadow</label>
                <select value={style.boxShadow ?? "none"} onChange={(e) => setStyle({ boxShadow: e.target.value })}>
                    <option value="none">None</option>
                    <option value="sm">Small</option>
                    <option value="md">Medium</option>
                    <option value="lg">Large</option>
                </select>
                <label>Transparency ({100 - (style.opacity ?? 100)}%)</label>
                <input type="range" min={0} max={100} value={100 - (style.opacity ?? 100)}
                    onChange={(e) => setStyle({ opacity: 100 - Number(e.target.value) })} />
            </section>
        </>
    );
}

export default CounterProperties;