import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import "./DevicePreviewModal.css";

export type PreviewDevice = "desktop" | "tablet" | "mobile";

type Props = {
    siteName: string;
    siteUrl: string | null;
    savedAt: number;
    onClose: () => void;
    preview: (device: PreviewDevice) => ReactNode;
};

const DEVICE_SIZE: Record<PreviewDevice, { width: number; height: number }> = {
    desktop: { width: 1280, height: 800 },
    tablet: { width: 768, height: 1024 },
    mobile: { width: 375, height: 812 },
};

function prefersMobilePreview(): boolean {
    return window.matchMedia("(max-width: 768px) and (pointer: coarse)").matches;
}

export default function DevicePreviewModal({ siteName, siteUrl, savedAt, onClose, preview }: Props) {
    const [device, setDevice] = useState<PreviewDevice>(prefersMobilePreview() ? "mobile" : "desktop");
    const [loadState, setLoadState] = useState<"loading" | "loaded" | "error">("loading");
    const [retry, setRetry] = useState(0);
    const [scale, setScale] = useState(1);
    const [copyState, setCopyState] = useState("");
    const dialogRef = useRef<HTMLDivElement>(null);
    const viewportRef = useRef<HTMLDivElement>(null);
    const size = DEVICE_SIZE[device];

    useEffect(() => {
        const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        dialogRef.current?.querySelector<HTMLElement>("button, a[href]")?.focus();

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                event.preventDefault();
                onClose();
                return;
            }
            if (event.key !== "Tab" || !dialogRef.current) return;
            const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(
                'button:not([disabled]), a[href], iframe, [tabindex]:not([tabindex="-1"])'
            )).filter((element) => element.offsetParent !== null);
            if (focusable.length === 0) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKeyDown);
            previousFocus?.focus();
        };
    }, [onClose]);

    useEffect(() => {
        const container = viewportRef.current;
        if (!container) return;
        const updateScale = () => {
            const rect = container.getBoundingClientRect();
            setScale(Math.min(1, rect.width / size.width, rect.height / size.height));
        };
        updateScale();
        const observer = new ResizeObserver(updateScale);
        observer.observe(container);
        return () => observer.disconnect();
    }, [size.height, size.width]);

    useEffect(() => {
        if (!siteUrl) return;
        setLoadState("loading");
        const timer = window.setTimeout(() => setLoadState((state) => state === "loading" ? "error" : state), 15000);
        return () => window.clearTimeout(timer);
    }, [siteUrl, savedAt, retry, device]);

    async function copyAddress() {
        if (!siteUrl) return;
        try {
            await navigator.clipboard.writeText(siteUrl);
            setCopyState("Link copied");
        } catch (error) {
            console.error("Could not copy website address:", error);
            setCopyState("Copy failed");
        }
        window.setTimeout(() => setCopyState(""), 1800);
    }

    const frameStyle = {
        width: `${size.width * scale}px`,
        height: `${size.height * scale}px`,
    };
    const contentStyle = {
        width: `${size.width}px`,
        height: `${size.height}px`,
        transform: `scale(${scale})`,
    };

    return (
        <div className="saved-preview-backdrop" onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
        }}>
            <section
                ref={dialogRef}
                className="saved-preview-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="saved-preview-title"
            >
                <header className="saved-preview-header">
                    <div className="saved-preview-heading">
                        <h2 id="saved-preview-title">Website saved</h2>
                        <span title={siteName}>{siteName}</span>
                    </div>
                    <button className="saved-preview-close" type="button" onClick={onClose}>Close</button>
                </header>

                {siteUrl ? (
                    <div className="saved-preview-address">
                        <a href={siteUrl} target="_blank" rel="noopener noreferrer">{siteUrl}</a>
                        <div className="saved-preview-address-actions">
                            <button type="button" onClick={() => void copyAddress()}>Copy link</button>
                            <a href={siteUrl} target="_blank" rel="noopener noreferrer">Open live site</a>
                        </div>
                    </div>
                ) : (
                    <p className="saved-preview-hint">Add a valid address in Site settings to make this website public.</p>
                )}
                {copyState && <p className="saved-preview-copy-status" role="status">{copyState}</p>}

                <div className="saved-preview-switcher" role="group" aria-label="Preview device">
                    {(["desktop", "tablet", "mobile"] as const).map((item) => (
                        <button
                            key={item}
                            type="button"
                            aria-pressed={device === item}
                            className={device === item ? "active" : ""}
                            onClick={() => setDevice(item)}
                        >
                            {item[0].toUpperCase() + item.slice(1)}
                        </button>
                    ))}
                </div>

                <div className="saved-preview-viewport" ref={viewportRef}>
                    <div className={`saved-preview-device saved-preview-device-${device}`} style={frameStyle}>
                        {siteUrl ? (
                            <>
                                {loadState !== "loaded" && (
                                    <div className="saved-preview-loading" role="status">
                                        {loadState === "loading" ? "Loading your saved website…" : (
                                            <>
                                                <span>We couldn’t load the live preview.</span>
                                                <button type="button" onClick={() => setRetry((value) => value + 1)}>Retry</button>
                                            </>
                                        )}
                                    </div>
                                )}
                                <iframe
                                    key={`${savedAt}-${retry}-${device}`}
                                    title={`${siteName} live preview`}
                                    src={`${siteUrl}?saved=${savedAt}&retry=${retry}`}
                                    style={contentStyle}
                                    onLoad={() => setLoadState("loaded")}
                                    onError={() => setLoadState("error")}
                                />
                            </>
                        ) : (
                            <div className="saved-preview-renderer" style={contentStyle}>
                                {preview(device)}
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
}
