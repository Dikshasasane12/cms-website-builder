import { v4 as uuidv4 } from "uuid";
import type { CSSProperties } from "react";
import type { WebsiteComponent } from "../../types/website.types";
import { ColorField, NumberField, PositionFields } from "./CardFields";

type Props = {
    selected: WebsiteComponent;
    updateContent: (id: string, content: Record<string, unknown>) => void;
    updateStyle: (id: string, style: Record<string, unknown>) => void;
};

type Item = { id: string; question: string; answer: string };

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

function FaqProperties({ selected, updateContent, updateStyle }: Props) {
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
                <h4>Questions</h4>
                {items.map((item, index) => (
                    <details key={item.id} style={{ marginBottom: 10 }}>
                        <summary style={{ cursor: "pointer", fontWeight: 600, padding: "6px 0", color: DARK }}>
                            {index + 1}. {item.question || "Untitled"}
                        </summary>
                        <label>Question</label>
                        <input type="text" value={item.question} onChange={(e) => patch(item.id, { question: e.target.value })} />
                        <label>Answer</label>
                        <textarea rows={4} value={item.answer} onChange={(e) => patch(item.id, { answer: e.target.value })} />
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
                    onClick={() => setItems([...items, { id: uuidv4(), question: "New question", answer: "Answer goes here." }])}>
                    + Add question
                </button>

                <Option label="Open one at a time" checked={!content.allowMultiple}
                    onChange={(v) => updateContent(id, { allowMultiple: !v })} />
                <Option label="First question open at start" checked={content.firstOpen !== false}
                    onChange={(v) => updateContent(id, { firstOpen: v })} />
                <p className="effects-hint">Visitors click a question to open its answer.</p>
            </section>

            <PositionFields style={style} onChange={setStyle} />

            <section>
                <h4>Style</h4>
                <label>Layout</label>
                <select value={style.layout ?? "cards"} onChange={(e) => setStyle({ layout: e.target.value })}>
                    <option value="cards">Separate cards</option>
                    <option value="lines">Simple lines</option>
                </select>
                <label>Open/close icon</label>
                <select value={style.iconStyle ?? "plus"} onChange={(e) => setStyle({ iconStyle: e.target.value })}>
                    <option value="plus">Plus / minus</option>
                    <option value="chevron">Arrow</option>
                </select>

                <div className="field-row">
                    <NumberField label="Question size" value={style.questionSize} min={10} max={40} onChange={(v) => setStyle({ questionSize: v })} />
                    <NumberField label="Answer size" value={style.answerSize} min={10} max={40} onChange={(v) => setStyle({ answerSize: v })} />
                </div>
                <ColorField label="Question color" value={style.questionColor} onChange={(v) => setStyle({ questionColor: v })} />
                <ColorField label="Answer color" value={style.answerColor} onChange={(v) => setStyle({ answerColor: v })} />
                <ColorField label="Icon color" value={style.accentColor} onChange={(v) => setStyle({ accentColor: v })} />
                <ColorField label="Card background" value={style.backgroundColor} onChange={(v) => setStyle({ backgroundColor: v })} />
                <ColorField label="Border color" value={style.borderColor} onChange={(v) => setStyle({ borderColor: v })} />

                <div className="field-row">
                    <NumberField label="Border (px)" value={style.borderWidth} max={10} onChange={(v) => setStyle({ borderWidth: v })} />
                    <NumberField label="Radius" value={style.borderRadius} max={60} onChange={(v) => setStyle({ borderRadius: v })} />
                </div>
                <div className="field-row">
                    <NumberField label="Padding" value={style.padding} max={60} onChange={(v) => setStyle({ padding: v })} />
                    <NumberField label="Gap" value={style.gap} max={60} onChange={(v) => setStyle({ gap: v })} />
                </div>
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

export default FaqProperties;