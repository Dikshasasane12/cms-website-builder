import type { WebsiteComponent } from "../../types/website.types";
import { ColorField, NumberField, PositionFields } from "./CardFields";

type Props = {
    selected: WebsiteComponent;
    updateContent: (id: string, content: Record<string, unknown>) => void;
    updateStyle: (id: string, style: Record<string, unknown>) => void;
};

function TableProperties({ selected, updateContent, updateStyle }: Props) {
    const { id, content, style } = selected;
    const rows: string[][] = content.rows ?? [];
    const cols = rows[0]?.length ?? 0;
    const setRows = (next: string[][]) => updateContent(id, { rows: next });
    const setStyle = (p: Record<string, unknown>) => updateStyle(id, p);

    const setCell = (r: number, c: number, value: string) =>
        setRows(rows.map((row, ri) => (ri === r ? row.map((t, ci) => (ci === c ? value : t)) : row)));

    return (
        <>
            <section>
                <h4>Table</h4>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <button type="button" className="btn btn-secondary btn-sm"
                        onClick={() => setRows([...rows, Array(cols).fill("")])}>+ Row</button>
                    <button type="button" className="btn btn-secondary btn-sm" disabled={rows.length <= 1}
                        onClick={() => setRows(rows.slice(0, -1))}>− Row</button>
                    <button type="button" className="btn btn-secondary btn-sm"
                        onClick={() => setRows(rows.map((r) => [...r, ""]))}>+ Column</button>
                    <button type="button" className="btn btn-secondary btn-sm" disabled={cols <= 1}
                        onClick={() => setRows(rows.map((r) => r.slice(0, -1)))}>− Column</button>
                </div>

                <label style={{ display: "flex", gap: 6, alignItems: "center", marginTop: 10 }}>
                    <input type="checkbox" style={{ width: "auto" }} checked={content.showHeader !== false}
                        onChange={(e) => updateContent(id, { showHeader: e.target.checked })} />
                    First row is header
                </label>

                <label>Cell text</label>
                <div style={{ overflowX: "auto" }}>
                    {rows.map((row, r) => (
                        <div key={r} style={{ display: "flex", gap: 4, marginBottom: 4 }}>
                            {row.map((text, c) => (
                                <input key={c} type="text" value={text} style={{ minWidth: 80 }}
                                    onChange={(e) => setCell(r, c, e.target.value)} />
                            ))}
                        </div>
                    ))}
                </div>
            </section>

            <PositionFields style={style} onChange={setStyle} />

            <section>
                <h4>Colors</h4>
                <ColorField label="Header background" value={style.headerBg} onChange={(v) => setStyle({ headerBg: v })} />
                <ColorField label="Header text" value={style.headerColor} onChange={(v) => setStyle({ headerColor: v })} />
                <ColorField label="Row background" value={style.rowBg} onChange={(v) => setStyle({ rowBg: v })} />
                <label style={{ display: "flex", gap: 6, alignItems: "center", marginTop: 10 }}>
                    <input type="checkbox" style={{ width: "auto" }} checked={style.striped !== false}
                        onChange={(e) => setStyle({ striped: e.target.checked })} />
                    Alternate row colour
                </label>
                {style.striped !== false && (
                    <ColorField label="Alternate row" value={style.altRowBg} onChange={(v) => setStyle({ altRowBg: v })} />
                )}
                <ColorField label="Text color" value={style.textColor} onChange={(v) => setStyle({ textColor: v })} />
                <ColorField label="Border color" value={style.borderColor} onChange={(v) => setStyle({ borderColor: v })} />
            </section>

            <section>
                <h4>Style</h4>
                <div className="field-row">
                    <NumberField label="Font size" value={style.fontSize} min={8} max={40} onChange={(v) => setStyle({ fontSize: v })} />
                    <NumberField label="Cell padding" value={style.cellPadding} min={0} max={40} onChange={(v) => setStyle({ cellPadding: v })} />
                </div>
                <div className="field-row">
                    <NumberField label="Border width" value={style.borderWidth} min={0} max={10} onChange={(v) => setStyle({ borderWidth: v })} />
                    <NumberField label="Corner radius" value={style.borderRadius} min={0} max={40} onChange={(v) => setStyle({ borderRadius: v })} />
                </div>
                <label>Text alignment</label>
                <select value={style.textAlign ?? "left"} onChange={(e) => setStyle({ textAlign: e.target.value })}>
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                </select>
                <label>Opacity ({style.opacity ?? 100}%)</label>
                <input type="range" min={0} max={100} value={style.opacity ?? 100}
                    onChange={(e) => setStyle({ opacity: Number(e.target.value) })} />
            </section>
        </>
    );
}

export default TableProperties;