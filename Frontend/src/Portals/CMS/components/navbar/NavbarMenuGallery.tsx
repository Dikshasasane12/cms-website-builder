import { useEffect, useState } from "react";
import type { MenuType } from "../../types/website.types";
import { MENU_TYPES } from "./navbarMenuTypes";
import "./NavbarMenuGallery.css";

type Props = {
    open: boolean;
    current: MenuType;
    onPick: (type: MenuType) => void;
    onClose: () => void;
};

// Tiny drawing of each style.
function Mini({ id }: { id: MenuType }) {
    const bar = (
        <div className="nmg-bar">
            <i className="nmg-dot" />
            <i className="nmg-line" /><i className="nmg-line" /><i className="nmg-line" />
        </div>
    );
    return (
        <div className="nmg-mini">
            {id === "hamburger" ? (
                <div className="nmg-bar"><i className="nmg-dot" /><span className="nmg-burger">☰</span></div>
            ) : (
                bar
            )}
            {id === "dropdown" && <div className="nmg-pop"><i /><i /><i /></div>}
            {id === "mega" && <div className="nmg-pop nmg-pop-wide"><i /><i /><i /><i /><i /><i /></div>}
            {id === "flyout" && (<><div className="nmg-pop"><i /><i /><i /></div><div className="nmg-pop nmg-pop-side"><i /><i /></div></>)}
            {id === "tabs" && <div className="nmg-tabs"><b /><u /><u /></div>}
        </div>
    );
}

function NavbarMenuGallery({ open, current, onPick, onClose }: Props) {
    const [query, setQuery] = useState("");
    const [chip, setChip] = useState<"All" | "Popular" | "Advanced">("All");

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    if (!open) return null;

    const list = MENU_TYPES.filter(
        (m) =>
            (chip === "All" || m.tag === chip) &&
            m.name.toLowerCase().includes(query.trim().toLowerCase())
    );

    return (
        <>
            <div className="nmg-backdrop" onClick={onClose} />
            <div className="nmg-drawer" role="dialog" aria-label="Menu styles">
                <div className="nmg-head">
                    <div>
                        <h4>Navbar style</h4>
                        <p>Choose from different menu styles</p>
                    </div>
                    <button type="button" className="nmg-x" onClick={onClose} aria-label="Close">×</button>
                </div>

                <input
                    className="nmg-search"
                    type="text"
                    placeholder="Search menu styles..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />

                <div className="nmg-chips">
                    {(["All", "Popular", "Advanced"] as const).map((c) => (
                        <span
                            key={c}
                            role="button"
                            tabIndex={0}
                            className={`nmg-chip ${chip === c ? "is-on" : ""}`}
                            onClick={() => setChip(c)}
                        >
                            {c}
                        </span>
                    ))}
                </div>

                <div className="nmg-grid">
                    {list.map((m) => (
                        <div
                            key={m.id}
                            role="button"
                            tabIndex={0}
                            className={`nmg-card ${current === m.id ? "is-current" : ""}`}
                            onClick={() => { onPick(m.id); onClose(); }}
                            title={m.hint}
                        >
                            {m.tag === "Popular" && <span className="nmg-badge">Popular</span>}
                            <Mini id={m.id} />
                            <div className="nmg-name">{m.name}</div>
                        </div>
                    ))}
                    {list.length === 0 && <p className="nmg-empty">No styles match.</p>}
                </div>
            </div>
        </>
    );
}

export default NavbarMenuGallery;