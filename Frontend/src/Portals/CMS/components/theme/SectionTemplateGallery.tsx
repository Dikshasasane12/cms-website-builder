import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
    useBuilderStore,
    selectCurrentPageComponents,
    FOOTER_SECTION_ID,
} from "../../store/builder.store";
import { TemplatesIcon } from "../canvas/paletteIcons";
import { useCmsUser } from "../../auth/useCmsUser";
import { DEFAULT_TEMPLATES } from "../../templates/defaultTemplates";
import { listTemplates, createTemplate, deleteTemplate } from "../../templates/templateService";
import type { SavedTemplate, TemplateChildSpec, TemplateSpec } from "../../templates/templateTypes";
import type { WebsiteComponent } from "../../types/website.types";
import "./SectionTemplateGallery.css";

type Filter = "all" | "ready" | "mine";

const MAX_CHARS = 2_000_000;

function Block({ child }: { child: TemplateChildSpec }) {
    const s = child.style;
    const pos = {
        left: `${s.xPercent ?? 0}%`,
        top: `${s.yPercent ?? 0}%`,
        width: `${s.widthPercent ?? 20}%`,
        height: `${s.heightPercent ?? 10}%`,
    };

    let inner: ReactNode;
    switch (child.type) {
        case "Text": {
            const big = (s.fontSize ?? 16) >= 28;
            inner = (
                <span className={`stg-lines ${s.textAlign === "center" ? "is-center" : ""}`}>
                    {big ? (
                        <i className="stg-bar is-lg" />
                    ) : (
                        <>
                            <i className="stg-bar" />
                            <i className="stg-bar is-sm" />
                        </>
                    )}
                </span>
            );
            break;
        }
        case "Button":
            inner = <div className="stg-btn-blk" />;
            break;
        case "Counter":
            inner = (
                <div className="stg-cells" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
                    {[0, 1, 2, 3].map((i) => <div className="stg-cell" key={i}><i /></div>)}
                </div>
            );
            break;
        case "CardGrid":
            inner = (
                <div className="stg-cells" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
                    {[0, 1, 2].map((i) => <div className="stg-cell" key={i}><i /></div>)}
                </div>
            );
            break;
        case "Faq":
            inner = (
                <div className="stg-rows">
                    {[0, 1, 2, 3].map((i) => <div className="stg-row" key={i} />)}
                </div>
            );
            break;
        case "Form":
            inner = (
                <div className="stg-rows">
                    {[0, 1, 2].map((i) => <div className="stg-row" key={i} />)}
                    <div className="stg-btn-blk" style={{ height: "18%", flex: "none" }} />
                </div>
            );
            break;
        case "Image":
        case "Carousel":
        case "Video":
            inner = <div className="stg-media" />;
            break;
        case "LocationMap":
            inner = <div className="stg-map" />;
            break;
        default:
            inner = <div className="stg-other" />;
    }

    return <div className="stg-blk" style={pos}>{inner}</div>;
}

function Thumb({ spec }: { spec: TemplateSpec }) {
    return (
        <div className="stg-thumb">
            {spec.children.map((child, i) => <Block key={i} child={child} />)}
        </div>
    );
}

function sectionToSpec(section: WebsiteComponent): TemplateSpec {
    return {
        canvasHeight: section.style.canvasHeight ?? 400,
        sectionStyle: {
            backgroundColor: section.style.backgroundColor,
            padding: section.style.padding,
        },
        children: (section.children ?? []).map((c) => ({
            type: c.type as TemplateChildSpec["type"],
            content: c.content,
            style: c.style,
            settings: c.settings,
        })),
    };
}

function SectionTemplateGallery() {
    const { loggedIn } = useCmsUser();

    const [isOpen, setIsOpen] = useState(false);
    const [filter, setFilter] = useState<Filter>("all");
    const [query, setQuery] = useState("");
    const [mine, setMine] = useState<SavedTemplate[]>([]);
    const [loading, setLoading] = useState(false);
    const [busy, setBusy] = useState(false);
    const [name, setName] = useState("");
    const [error, setError] = useState("");
    const [ok, setOk] = useState("");
    const [preview, setPreview] = useState<SavedTemplate | null>(null);

    const addSectionFromSpec = useBuilderStore((s) => s.addSectionFromSpec);

    const selectedSection = useBuilderStore((s) =>
        s.selectedComponentId
            ? selectCurrentPageComponents(s).find(
                (c) => c.id === s.selectedComponentId && c.id !== FOOTER_SECTION_ID && c.type === "Section"
            )
            : undefined
    );

    const load = async () => {
        setLoading(true);
        setError("");
        try {
            setMine(await listTemplates());
        } catch (err) {
            setError(err instanceof Error ? err.message : "Couldn't load your saved templates.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!isOpen) return;
        if (loggedIn) load();
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== "Escape") return;
            if (preview) setPreview(null);
            else setIsOpen(false);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, preview, loggedIn]);

    const match = (t: SavedTemplate) => t.name.toLowerCase().includes(query.trim().toLowerCase());
    const ready = useMemo(() => DEFAULT_TEMPLATES.filter(match), [query]); // eslint-disable-line react-hooks/exhaustive-deps
    const saved = useMemo(() => mine.filter(match), [mine, query]); // eslint-disable-line react-hooks/exhaustive-deps

    const showReady = filter !== "mine";
    const showMine = filter !== "ready";

    const use = (t: SavedTemplate) => {
        addSectionFromSpec(t.data);
        setPreview(null);
        setIsOpen(false);
    };

    const save = async () => {
        if (!selectedSection || !name.trim()) return;
        const spec = sectionToSpec(selectedSection);
        if (JSON.stringify(spec).length > MAX_CHARS) {
            setError("This section is too large. Use image links instead of uploaded files.");
            return;
        }
        setBusy(true);
        setError("");
        setOk("");
        try {
            const created = await createTemplate(name.trim(), spec);
            setMine((list) => [created, ...list]);
            setName("");
            setOk("Template saved.");
            setFilter("mine");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Couldn't save the template. Try again.");
        } finally {
            setBusy(false);
        }
    };

    const remove = async (t: SavedTemplate) => {
        if (!window.confirm(`Delete template "${t.name}"?`)) return;
        try {
            await deleteTemplate(t.id);
            setMine((list) => list.filter((x) => x.id !== t.id));
        } catch (err) {
            setError(err instanceof Error ? err.message : "Couldn't delete the template.");
        }
    };

    const card = (t: SavedTemplate, deletable: boolean) => (
        <div key={t.id} className="stg-card" onClick={() => use(t)} title={`Add "${t.name}"`}>
            <Thumb spec={t.data} />
            <div className="stg-actions">
                {deletable ? (
                    <button
                        type="button"
                        className="stg-pill is-del"
                        aria-label={`Delete ${t.name}`}
                        onClick={(e) => { e.stopPropagation(); remove(t); }}
                    >
                        ✕
                    </button>
                ) : <span />}
                <button
                    type="button"
                    className="stg-pill"
                    onClick={(e) => { e.stopPropagation(); setPreview(t); }}
                >
                    Preview
                </button>
            </div>
            <div className="stg-name">{t.name}</div>
        </div>
    );

    return (
        <>
            <div className="palette-item sth-trigger" onClick={() => setIsOpen((o) => !o)}>
                <span className="palette-icon-badge palette-icon-badge-templates">
                    <TemplatesIcon className="palette-icon" />
                </span>
                <strong>Templates</strong>
                <span>{isOpen ? "Hide" : "Open"}</span>
            </div>

            {isOpen && (
                <>
                    <div className="stg-backdrop" onClick={() => setIsOpen(false)} />

                    <div className="stg-drawer" role="dialog" aria-label="Templates">
                        <div className="stg-head">
                            <h4>Templates</h4>
                            <button type="button" className="stg-x" onClick={() => setIsOpen(false)} aria-label="Close">×</button>
                        </div>

                        <div className="stg-search">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                <circle cx="11" cy="11" r="7" />
                                <path d="M20 20l-3.5-3.5" />
                            </svg>
                            <input
                                type="text"
                                placeholder="Search templates"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                            />
                        </div>

                        <div className="stg-chips">
                            {([["all", "All"], ["ready", "Ready-made"], ["mine", "My templates"]] as const).map(([key, label]) => (
                                <button
                                    key={key}
                                    type="button"
                                    className={`stg-chip ${filter === key ? "is-on" : ""}`}
                                    onClick={() => setFilter(key)}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>

                        <div className="stg-body">
                            <div className="stg-save">
                                <strong>Save your section as a template</strong>
                                {!loggedIn ? (
                                    <p className="stg-hint" style={{ margin: 0 }}>
                                        Log in to save your own templates.
                                    </p>
                                ) : selectedSection ? (
                                    <div className="stg-save-row">
                                        <input
                                            type="text"
                                            placeholder="Template name"
                                            value={name}
                                            maxLength={150}
                                            onChange={(e) => setName(e.target.value)}
                                            onKeyDown={(e) => e.key === "Enter" && save()}
                                        />
                                        <button type="button" className="stg-btn" disabled={busy || !name.trim()} onClick={save}>
                                            {busy ? "Saving..." : "Save"}
                                        </button>
                                    </div>
                                ) : (
                                    <p className="stg-hint" style={{ margin: 0 }}>
                                        Click a section on the canvas first, then name and save it here.
                                    </p>
                                )}
                            </div>

                            {error && <p className="stg-error" style={{ marginTop: 10 }}>{error}</p>}
                            {ok && <p className="stg-ok" style={{ marginTop: 10 }}>{ok}</p>}

                            {showReady && (
                                <>
                                    <div className="stg-title">Ready-made</div>
                                    {ready.length === 0 ? (
                                        <div className="stg-empty">No ready-made templates match your search.</div>
                                    ) : (
                                        <div className="stg-grid">{ready.map((t) => card(t, false))}</div>
                                    )}
                                </>
                            )}

                            {showMine && (
                                <>
                                    <div className="stg-title">My templates</div>
                                    {!loggedIn ? (
                                        <div className="stg-empty">Log in to see your saved templates.</div>
                                    ) : (
                                        <>
                                            {loading && <p className="stg-hint">Loading...</p>}
                                            {!loading && saved.length === 0 ? (
                                                <div className="stg-empty">
                                                    {mine.length === 0
                                                        ? "Templates you save will appear here."
                                                        : "No saved templates match your search."}
                                                </div>
                                            ) : (
                                                <div className="stg-grid">{saved.map((t) => card(t, true))}</div>
                                            )}
                                        </>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </>
            )}

            {preview && (
                <div className="stg-modal-back" onClick={() => setPreview(null)}>
                    <div className="stg-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Template preview">
                        <div className="stg-modal-head">
                            <h4>{preview.name}</h4>
                            <button type="button" className="stg-x" onClick={() => setPreview(null)} aria-label="Close preview">×</button>
                        </div>
                        <Thumb spec={preview.data} />
                        <div className="stg-modal-foot">
                            <button type="button" className="stg-btn is-ghost" onClick={() => setPreview(null)}>Close</button>
                            <button type="button" className="stg-btn" onClick={() => use(preview)}>Use this template</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default SectionTemplateGallery;