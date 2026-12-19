import type { CSSProperties } from "react";
import type { WebsiteComponent } from "../../types/website.types";
import { ColorField, NumberField, PositionFields } from "./CardFields";

type Props = {
    selected: WebsiteComponent;
    updateContent: (id: string, content: Record<string, unknown>) => void;
    updateStyle: (id: string, style: Record<string, unknown>) => void;
};

const MAX_MB = 8;

const DARK = "#111827";
const ACCENT = "#4f46e5";

function readFile(file: File, onDone: (dataUrl: string) => void) {
    const reader = new FileReader();
    reader.onload = () => onDone(String(reader.result));
    reader.readAsDataURL(file);
}

// One option row: dark text, clear border, big checkbox, highlighted when on.
function Option({
    label,
    hint,
    checked,
    onChange,
}: {
    label: string;
    hint?: string;
    checked: boolean;
    onChange: (v: boolean) => void;
}) {
    const row: CSSProperties = {
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "9px 12px",
        marginTop: 8,
        borderRadius: 8,
        border: `1.5px solid ${checked ? ACCENT : "#6b7280"}`,
        background: checked ? "#eef2ff" : "#ffffff",
        cursor: "pointer",
        userSelect: "none",
    };

    return (
        <label style={row}>
            <input
                type="checkbox"
                checked={checked}
                onChange={(e) => onChange(e.target.checked)}
                style={{ width: 18, height: 18, margin: 0, flexShrink: 0, accentColor: ACCENT, cursor: "pointer" }}
            />
            <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.25 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: DARK }}>{label}</span>
                {hint && <span style={{ fontSize: 11, color: "#374151" }}>{hint}</span>}
            </span>
        </label>
    );
}

const darkButton: CSSProperties = {
    display: "block",
    width: "100%",
    marginTop: 8,
    padding: "9px 12px",
    borderRadius: 8,
    border: `1.5px solid ${DARK}`,
    background: DARK,
    color: "#ffffff",
    fontSize: 13,
    fontWeight: 700,
    cursor: "pointer",
};

const outlineButton: CSSProperties = {
    ...darkButton,
    background: "#ffffff",
    color: DARK,
};

function VideoProperties({ selected, updateContent, updateStyle }: Props) {
    const { id, content, style } = selected;
    const setContent = (p: Record<string, unknown>) => updateContent(id, p);
    const setStyle = (p: Record<string, unknown>) => updateStyle(id, p);
    const src: string = content.src ?? "";
    const isUploaded = src.startsWith("data:");

    const labelStyle: CSSProperties = { color: DARK, fontWeight: 600 };

    return (
        <>
            <section>
                <h4>Video</h4>

                <label style={labelStyle}>Video link (mp4, YouTube or Vimeo)</label>
                <input
                    type="text"
                    placeholder="https://..."
                    value={isUploaded ? "" : src}
                    onChange={(e) => setContent({ src: e.target.value })}
                />

                <label style={labelStyle}>Or upload from device (max {MAX_MB} MB)</label>
                <input
                    id={`video-upload-${id}`}
                    type="file"
                    accept="video/*"
                    style={{ display: "none" }}
                    onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        if (file.size > MAX_MB * 1024 * 1024) {
                            alert(`Video is larger than ${MAX_MB} MB. Please use a video link instead.`);
                            e.target.value = "";
                            return;
                        }
                        readFile(file, (dataUrl) => setContent({ src: dataUrl }));
                        e.target.value = "";
                    }}
                />
                <button
                    type="button"
                    style={darkButton}
                    onClick={() => document.getElementById(`video-upload-${id}`)?.click()}
                >
                    {isUploaded ? "Replace video" : "Upload video"}
                </button>
                {isUploaded && (
                    <button type="button" style={outlineButton} onClick={() => setContent({ src: "" })}>
                        Remove uploaded video
                    </button>
                )}

                <label style={labelStyle}>Poster image link (optional)</label>
                <input
                    type="text"
                    placeholder="https://..."
                    value={content.poster ?? ""}
                    onChange={(e) => setContent({ poster: e.target.value })}
                />

                <label style={{ ...labelStyle, marginTop: 16 }}>Playback options</label>
                <Option
                    label="Show controls"
                    hint="Play, pause and volume buttons"
                    checked={content.controls !== false}
                    onChange={(v) => setContent({ controls: v })}
                />
                <Option
                    label="Autoplay (muted)"
                    hint="Starts by itself in Preview"
                    checked={!!content.autoplay}
                    onChange={(v) => setContent({ autoplay: v })}
                />
                <Option
                    label="Loop"
                    hint="Play again when it ends"
                    checked={!!content.loop}
                    onChange={(v) => setContent({ loop: v })}
                />
                <Option
                    label="Muted"
                    hint="Start without sound"
                    checked={!!content.muted}
                    onChange={(v) => setContent({ muted: v })}
                />

                <p className="effects-hint" style={{ color: "#374151" }}>
                    The video plays in Preview and on the published site.
                </p>
            </section>

            <PositionFields style={style} onChange={setStyle} />

            <section>
                <h4>Style</h4>

                <label style={labelStyle}>Video fit</label>
                <select value={style.objectFit ?? "cover"} onChange={(e) => setStyle({ objectFit: e.target.value })}>
                    <option value="cover">Cover</option>
                    <option value="contain">Contain</option>
                    <option value="fill">Fill</option>
                </select>

                <div className="field-row">
                    <NumberField label="Corner radius" value={style.borderRadius} min={0} max={80} onChange={(v) => setStyle({ borderRadius: v })} />
                    <NumberField label="Border width" value={style.borderWidth} min={0} max={20} onChange={(v) => setStyle({ borderWidth: v })} />
                </div>

                <ColorField label="Border color" value={style.borderColor} onChange={(v) => setStyle({ borderColor: v })} />

                <label style={labelStyle}>Shadow</label>
                <select value={style.boxShadow ?? "none"} onChange={(e) => setStyle({ boxShadow: e.target.value })}>
                    <option value="none">None</option>
                    <option value="sm">Small</option>
                    <option value="md">Medium</option>
                    <option value="lg">Large</option>
                </select>

                <label style={labelStyle}>Transparency ({100 - (style.opacity ?? 100)}%)</label>
                <input
                    type="range"
                    min={0}
                    max={100}
                    value={100 - (style.opacity ?? 100)}
                    onChange={(e) => setStyle({ opacity: 100 - Number(e.target.value) })}
                />
            </section>
        </>
    );
}

export default VideoProperties;