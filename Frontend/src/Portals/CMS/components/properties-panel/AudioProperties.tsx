import type { CSSProperties, ReactNode } from "react";
import type { WebsiteComponent } from "../../types/website.types";
import { ColorField, NumberField, PositionFields } from "./CardFields";

type Props = {
    selected: WebsiteComponent;
    updateContent: (id: string, content: Record<string, unknown>) => void;
    updateStyle: (id: string, style: Record<string, unknown>) => void;
};

type Track = { title: string; src: string; image?: string };

const MAX_MB = 5;
const DARK = "#111827";
const ACCENT = "#4f46e5";

const DESIGNS = [
    { id: "playlist", name: "Nature Sounds", w: 30, h: 40, bg: "#1a1d23", text: "#ffffff", r: 16, shadow: "#0b0c0f" },
    { id: "spa", name: "Spa Music", w: 28, h: 18, bg: "#4a6677", text: "#ffffff", r: 14, shadow: "#2f3a40" },
    { id: "bar", name: "Player Bar", w: 30, h: 9, bg: "#ffffff", text: "#111827", r: 16, shadow: "#c9ced6" },
    { id: "round", name: "Play Button", w: 6, h: 11, bg: "#ffffff", text: "#111827", r: 50, shadow: "#cfd3d9" },
    { id: "volume", name: "Volume", w: 6, h: 11, bg: "#1c1c1e", text: "#ffffff", r: 50, shadow: "#000000" },
];

function Tri({ color, size = 10 }: { color: string; size?: number }) {
    return (
        <span
            style={{
                width: 0,
                height: 0,
                display: "inline-block",
                borderTop: `${size * 0.6}px solid transparent`,
                borderBottom: `${size * 0.6}px solid transparent`,
                borderLeft: `${size}px solid ${color}`,
            }}
        />
    );
}

function Bar({ w, color, h = 4 }: { w: number | string; color: string; h?: number }) {
    return <span style={{ display: "block", width: w, height: h, borderRadius: 3, background: color }} />;
}

// Small picture of each design, with the 3D offset shadow.
function Thumb({ id }: { id: string }) {
    const frame: CSSProperties = {
        width: "100%",
        height: 74,
        boxSizing: "border-box",
        background: "#e5e7eb",
        border: "1px solid #d1d5db",
        borderRadius: 8,
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    };
    const center: CSSProperties = { display: "flex", alignItems: "center", justifyContent: "center" };

    let inner: ReactNode;

    if (id === "playlist")
        inner = (
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ width: 62, height: 34, background: "#1a1d23", borderRadius: 5, padding: 4, boxSizing: "border-box", boxShadow: "3px 3px 0 #0b0c0f", display: "flex", flexDirection: "column", gap: 3 }}>
                    {[0, 1, 2].map((i) => (
                        <div key={i} style={{ display: "flex", gap: 4, alignItems: "center" }}>
                            <span style={{ width: 7, height: 7, borderRadius: 2, background: "#64748b" }} />
                            <Bar w={28} color="#ffffff" h={3} />
                        </div>
                    ))}
                </div>
                <div style={{ width: 62, height: 12, borderRadius: 4, background: "linear-gradient(90deg,#2f5d2a,#6a8f3a,#264d26)", boxShadow: "3px 3px 0 #1c3a1c", ...center }}>
                    <Tri color="#fff" size={5} />
                </div>
            </div>
        );
    else if (id === "spa")
        inner = (
            <div style={{ width: 78, height: 42, borderRadius: 7, background: "linear-gradient(to bottom,#b7c7d2 0%,#dbe4e8 40%,#4a6677 40%,#2c4650 100%)", boxShadow: "4px 4px 0 #2f3a40", ...center, gap: 14 }}>
                <Tri color="#ffffff" size={12} />
                <span style={{ fontSize: 10, color: "#fff" }}>🔇</span>
            </div>
        );
    else if (id === "bar")
        inner = (
            <div style={{ width: 82, height: 26, borderRadius: 8, background: "#fff", boxShadow: "4px 4px 0 #c9ced6", ...center, gap: 8 }}>
                <span style={{ fontSize: 8, color: "#9ca3af" }}>◀◀</span>
                <Tri color="#111827" size={10} />
                <span style={{ fontSize: 8, color: "#111827" }}>▶▶</span>
                <span style={{ fontSize: 8, color: "#111827" }}>🔈</span>
            </div>
        );
    else if (id === "round")
        inner = (
            <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#fff", boxShadow: "4px 4px 0 #cfd3d9", ...center, paddingLeft: 3, boxSizing: "border-box" }}>
                <Tri color="#111827" size={12} />
            </div>
        );
    else
        inner = (
            <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#1c1c1e", boxShadow: "4px 4px 0 #000", ...center }}>
                <span style={{ fontSize: 13, color: "#fff" }}>🔇</span>
            </div>
        );

    return <div style={frame}>{inner}</div>;
}

function readFile(file: File, onDone: (dataUrl: string) => void) {
    const reader = new FileReader();
    reader.onload = () => onDone(String(reader.result));
    reader.readAsDataURL(file);
}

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
        padding: "8px 12px",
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
    padding: "8px 12px",
    borderRadius: 8,
    border: `1.5px solid ${DARK}`,
    background: DARK,
    color: "#ffffff",
    fontSize: 13,
    fontWeight: 700,
    cursor: "pointer",
};
const outlineButton: CSSProperties = { ...darkButton, background: "#ffffff", color: DARK };
const smallBtn: CSSProperties = {
    border: `1.5px solid ${DARK}`,
    background: "#fff",
    color: DARK,
    borderRadius: 6,
    padding: "3px 8px",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
};

function AudioProperties({ selected, updateContent, updateStyle }: Props) {
    const { id, content, style } = selected;
    const setContent = (p: Record<string, unknown>) => updateContent(id, p);
    const setStyle = (p: Record<string, unknown>) => updateStyle(id, p);
    const labelStyle: CSSProperties = { color: DARK, fontWeight: 600 };
    const design: string = content.design ?? "spa";
    const flag = (key: string) => content[key] !== false;

    const tracks: Track[] =
        Array.isArray(content.tracks) && content.tracks.length
            ? content.tracks
            : content.src
                ? [{ title: content.title ?? "", src: content.src }]
                : [];

    const saveTracks = (next: Track[]) => setContent({ tracks: next, src: "", title: "" });
    const updateTrack = (i: number, patch: Partial<Track>) =>
        saveTracks(tracks.map((t, idx) => (idx === i ? { ...t, ...patch } : t)));
    const removeTrack = (i: number) => saveTracks(tracks.filter((_, idx) => idx !== i));
    const moveTrack = (i: number, d: number) => {
        const j = i + d;
        if (j < 0 || j >= tracks.length) return;
        const next = [...tracks];
        [next[i], next[j]] = [next[j], next[i]];
        saveTracks(next);
    };

    const chooseDesign = (d: (typeof DESIGNS)[number]) => {
        setContent({ design: d.id });
        setStyle({
            widthPercent: d.w,
            heightPercent: d.h,
            bgColor: d.bg,
            textColor: d.text,
            borderRadius: d.r,
            borderWidth: 0,
            boxShadow: "solid",
            shadowColor: d.shadow,
        });
    };

    return (
        <>
            <section>
                <h4>Player design</h4>

                {/* Tiles are divs (not buttons) so global button CSS cannot squash them. */}
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                        gridAutoRows: "auto",
                        alignItems: "start",
                        gap: 12,
                    }}
                >
                    {DESIGNS.map((d) => {
                        const on = design === d.id;
                        return (
                            <div
                                key={d.id}
                                role="button"
                                tabIndex={0}
                                onClick={() => chooseDesign(d)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        chooseDesign(d);
                                    }
                                }}
                                style={{
                                    display: "block",
                                    height: "auto",
                                    minWidth: 0,
                                    boxSizing: "border-box",
                                    padding: 4,
                                    borderRadius: 10,
                                    cursor: "pointer",
                                    background: "transparent",
                                    border: `2px solid ${on ? "#2563eb" : "transparent"}`,
                                    textAlign: "center",
                                }}
                            >
                                <Thumb id={d.id} />
                                <div
                                    style={{
                                        display: "block",
                                        marginTop: 6,
                                        fontSize: 12,
                                        lineHeight: "16px",
                                        fontWeight: 700,
                                        color: on ? "#2563eb" : DARK,
                                    }}
                                >
                                    {d.name}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {(design === "spa" || design === "playlist") && (
                    <>
                        <label style={{ ...labelStyle, marginTop: 10 }}>
                            {design === "spa" ? "Background photo link (optional)" : "Control bar photo link (optional)"}
                        </label>
                        <input
                            type="text"
                            placeholder="https://..."
                            value={content.cover ?? ""}
                            onChange={(e) => setContent({ cover: e.target.value })}
                        />
                    </>
                )}
            </section>

            <section>
                <h4>Playlist ({tracks.length})</h4>

                {tracks.map((t, i) => {
                    const uploaded = t.src.startsWith("data:");
                    const inputId = `audio-upload-${id}-${i}`;
                    return (
                        <div
                            key={i}
                            style={{ border: "1.5px solid #6b7280", borderRadius: 8, padding: 10, marginTop: 8, background: "#fff" }}
                        >
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <strong style={{ fontSize: 12, color: DARK }}>Track {i + 1}</strong>
                                <div style={{ display: "flex", gap: 4 }}>
                                    <button type="button" style={smallBtn} onClick={() => moveTrack(i, -1)}>↑</button>
                                    <button type="button" style={smallBtn} onClick={() => moveTrack(i, 1)}>↓</button>
                                    <button type="button" style={smallBtn} onClick={() => removeTrack(i)}>✕</button>
                                </div>
                            </div>

                            <label style={labelStyle}>Title</label>
                            <input
                                type="text"
                                placeholder="Song name"
                                value={t.title}
                                onChange={(e) => updateTrack(i, { title: e.target.value })}
                            />

                            <label style={labelStyle}>Audio link (mp3, wav, ogg)</label>
                            <input
                                type="text"
                                placeholder="https://..."
                                value={uploaded ? "" : t.src}
                                onChange={(e) => updateTrack(i, { src: e.target.value })}
                            />

                            {design === "playlist" && (
                                <>
                                    <label style={labelStyle}>Thumbnail image link (optional)</label>
                                    <input
                                        type="text"
                                        placeholder="https://..."
                                        value={t.image ?? ""}
                                        onChange={(e) => updateTrack(i, { image: e.target.value })}
                                    />
                                </>
                            )}

                            <input
                                id={inputId}
                                type="file"
                                accept="audio/*"
                                style={{ display: "none" }}
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    if (file.size > MAX_MB * 1024 * 1024) {
                                        alert(`Audio is larger than ${MAX_MB} MB. Please use an audio link instead.`);
                                        e.target.value = "";
                                        return;
                                    }
                                    readFile(file, (dataUrl) =>
                                        updateTrack(i, { src: dataUrl, title: t.title || file.name.replace(/\.[^.]+$/, "") })
                                    );
                                    e.target.value = "";
                                }}
                            />
                            <button type="button" style={darkButton} onClick={() => document.getElementById(inputId)?.click()}>
                                {uploaded ? "Replace file" : `Upload from device (max ${MAX_MB} MB)`}
                            </button>
                        </div>
                    );
                })}

                <button
                    type="button"
                    style={tracks.length ? outlineButton : darkButton}
                    onClick={() => saveTracks([...tracks, { title: "", src: "" }])}
                >
                    + Add track
                </button>
            </section>

            <section>
                <h4>Playback</h4>
                <Option
                    label="Autoplay"
                    hint="Starts in Preview. If the browser blocks it, starts on first click"
                    checked={!!content.autoplay}
                    onChange={(v) => setContent({ autoplay: v })}
                />
                <Option
                    label="Loop"
                    hint="Repeat the track or the whole playlist"
                    checked={!!content.loop}
                    onChange={(v) => setContent({ loop: v })}
                />
                <Option
                    label="Muted"
                    hint="Start without sound"
                    checked={!!content.muted}
                    onChange={(v) => setContent({ muted: v })}
                />
                <Option
                    label="Float in corner (background music)"
                    hint="Pins the player to the page corner in Preview and live site"
                    checked={!!content.floating}
                    onChange={(v) => setContent({ floating: v })}
                />
                {content.floating && (
                    <>
                        <label style={{ ...labelStyle, marginTop: 8 }}>Corner</label>
                        <select
                            value={content.floatPosition ?? "bottom-right"}
                            onChange={(e) => setContent({ floatPosition: e.target.value })}
                        >
                            <option value="bottom-right">Bottom right</option>
                            <option value="bottom-left">Bottom left</option>
                        </select>
                    </>
                )}
            </section>

            <section>
                <h4>Show on player</h4>
                <Option label="Previous / Next" checked={flag("showPrevNext")} onChange={(v) => setContent({ showPrevNext: v })} />
                <Option label="Volume (mute) button" checked={flag("showMute")} onChange={(v) => setContent({ showMute: v })} />
                <Option label="Loop button" checked={flag("showLoop")} onChange={(v) => setContent({ showLoop: v })} />
            </section>

            <PositionFields style={style} onChange={setStyle} />

            <section>
                <h4>Style</h4>
                <ColorField label="Background color" value={style.bgColor} onChange={(v) => setStyle({ bgColor: v })} />
                <ColorField label="Icon / text color" value={style.textColor} onChange={(v) => setStyle({ textColor: v })} />
                <div className="field-row">
                    <NumberField
                        label="Corner radius"
                        value={style.borderRadius}
                        min={0}
                        max={80}
                        onChange={(v) => setStyle({ borderRadius: v })}
                    />
                    <NumberField
                        label="Border width"
                        value={style.borderWidth}
                        min={0}
                        max={20}
                        onChange={(v) => setStyle({ borderWidth: v })}
                    />
                </div>
                <ColorField label="Border color" value={style.borderColor} onChange={(v) => setStyle({ borderColor: v })} />

                <label style={labelStyle}>Shadow</label>
                <select value={style.boxShadow ?? "solid"} onChange={(e) => setStyle({ boxShadow: e.target.value })}>
                    <option value="solid">3D offset (like Elfsight)</option>
                    <option value="none">None</option>
                    <option value="sm">Small</option>
                    <option value="md">Medium</option>
                    <option value="lg">Large</option>
                </select>
                <ColorField label="3D shadow color" value={style.shadowColor} onChange={(v) => setStyle({ shadowColor: v })} />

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

export default AudioProperties;