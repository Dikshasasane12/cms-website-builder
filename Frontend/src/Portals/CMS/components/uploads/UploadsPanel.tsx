import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { addMediaToCanvas } from "./addToCanvas";
import { libraryStore, type MediaType, type UploadedMedia } from "./mediaStore";
import { ACCEPT, deleteMediaOnServer, listMedia, MEDIA_UNAVAILABLE_MESSAGE, uploadMedia, validateFile } from "../../api/mediaApi";
import { resolveMediaUrl } from "../../../../config/mediaUrl";
import "./uploads.css";

// Other files may still import these types from here.
export type { MediaType, UploadedMedia } from "./mediaStore";

type FilterType = "All" | MediaType;

const FILTERS: FilterType[] = ["All", "Image", "Video", "Audio"];
const LABELS: Record<FilterType, string> = { All: "All", Image: "Images", Video: "Videos", Audio: "Audio" };

function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const ICONS = {
    Image: "M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z M8.5 7a1.5 1.5 0 1 0 .01 0 M21 15l-5-5L5 21",
    Video: "M6 5h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z M10 9l5 3-5 3z",
    Audio: "M3 10v4M7 6v12M11 3v18M15 7v10M19 10v4M22 9v6",
    Upload: "M12 16V4 M7 9l5-5 5 5 M4 16v4h16v-4",
    Delete: "M3 6h18 M8 6V4h8v2 M19 6l-1 14H6L5 6 M10 11v5M14 11v5",
    Search: "M11 4a7 7 0 1 0 .01 0 M16 16l5 5",
};

function Icon({ name }: { name: keyof typeof ICONS }) {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[name]} /></svg>;
}

function errorText(error: unknown, fallback: string): string {
    return error instanceof Error && error.message ? error.message : fallback;
}

export default function UploadsPanel() {
    const media = libraryStore.use();
    const [activeFilter, setActiveFilter] = useState<FilterType>("All");
    const [search, setSearch] = useState("");
    const [isDragging, setIsDragging] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");
    const [mediaUnavailable, setMediaUnavailable] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Load the user's saved files from the server when the panel opens.
    useEffect(() => {
        let cancelled = false;
        listMedia()
            .then((items) => { if (!cancelled) libraryStore.set(items); })
            .catch((e: unknown) => {
                if (cancelled) return;
                const message = errorText(e, "Could not load your uploads.");
                if (message === MEDIA_UNAVAILABLE_MESSAGE) setMediaUnavailable(true);
                else setError(message);
            });
        return () => { cancelled = true; };
    }, []);

    const filteredMedia = useMemo(() => media.filter((item) =>
        (activeFilter === "All" || item.type === activeFilter) &&
        item.name.toLowerCase().includes(search.toLowerCase().trim())
    ), [media, activeFilter, search]);

    // Each file is sent to the server. It only appears in the list after the server saved it.
    const addFiles = async (picked: File[]) => {
        if (picked.length === 0) return;
        setError("");
        setUploading(true);

        const failures: string[] = [];
        for (const file of picked) {
            const problem = validateFile(file);
            if (problem) {
                failures.push(`${file.name}: ${problem}`);
                continue;
            }

            try {
                libraryStore.add(await uploadMedia(file));
            } catch (e) {
                const message = errorText(e, "Upload failed.");
                if (message === MEDIA_UNAVAILABLE_MESSAGE) {
                    setMediaUnavailable(true);
                    failures.length = 0;
                    failures.push(message);
                    break;
                }
                failures.push(`${file.name}: ${message}`);
            }
        }

        setUploading(false);
        if (failures.length) setError(failures.join("\n"));
    };

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const picked = Array.from(event.target.files ?? []); // copy before the input is reset
        event.target.value = ""; // allow selecting the same file again
        void addFiles(picked);
    };

    const handleDrop = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragging(false);
        void addFiles(Array.from(event.dataTransfer.files));
    };

    const deleteMedia = async (item: UploadedMedia) => {
        setError("");
        try {
            await deleteMediaOnServer(item.id);
            libraryStore.remove(item.id);
        } catch (e) {
            const message = errorText(e, "Could not delete the file.");
            if (message === MEDIA_UNAVAILABLE_MESSAGE) setMediaUnavailable(true);
            else setError(message);
        }
    };

    const handleMediaDragStart = (event: DragEvent<HTMLDivElement>, item: UploadedMedia) => {
        event.dataTransfer.effectAllowed = "copy";
        // Same key the palette uses, so Section creates its own Image/Video/Audio component.
        event.dataTransfer.setData("website-component-type", item.type);
        event.dataTransfer.setData("website-media", JSON.stringify({ src: item.src, name: item.name }));
    };

    const openFilePicker = () => fileInputRef.current?.click();

    return (
        <div className="uploads-panel">
            <div className="uploads-header">
                <div>
                    <h3>My Uploads</h3>
                    <p>Upload and manage your media files.</p>
                </div>
            </div>

            {mediaUnavailable ? (
                <div role="status" aria-live="polite" className="uploads-unavailable">
                    {MEDIA_UNAVAILABLE_MESSAGE}
                </div>
            ) : <>
            <div
                className={`uploads-dropzone ${isDragging ? "is-dragging" : ""}`}
                onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }}
                onDragLeave={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node)) setIsDragging(false);
                }}
                onDrop={handleDrop}
                onClick={openFilePicker}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        openFilePicker();
                    }
                }}
            >
                <input ref={fileInputRef} type="file" accept={ACCEPT} multiple hidden
                    onChange={handleFileChange} onClick={(event) => event.stopPropagation()} />
                <div className="uploads-dropzone-icon"><Icon name="Upload" /></div>
                <div className="uploads-dropzone-content">
                    <strong>{uploading ? "Uploading..." : "Upload your media"}</strong>
                    <span>Click or drag files here</span>
                    <small>Images, videos and audio</small>
                </div>
                <button type="button" className="uploads-select-button" disabled={uploading}
                    onClick={(event) => { event.stopPropagation(); openFilePicker(); }}>
                    Browse files
                </button>
            </div>

            {error && <div role="alert" className="uploads-error">{error}</div>}

            <div className="uploads-media-section">
                <div className="uploads-section-heading">
                    <div>
                        <h4>My Media</h4>
                        <span>{media.length} files</span>
                    </div>
                </div>

                <div className="uploads-toolbar">
                    <div className="uploads-filters">
                        {FILTERS.map((filter) => (
                            <button key={filter} type="button"
                                className={`uploads-filter ${activeFilter === filter ? "active" : ""}`}
                                onClick={() => setActiveFilter(filter)}>
                                {LABELS[filter]}
                                {filter === "All" && <span className="uploads-filter-count">{media.length}</span>}
                            </button>
                        ))}
                    </div>
                    <div className="uploads-search">
                        <Icon name="Search" />
                        <input type="search" placeholder="Search media..." value={search}
                            onChange={(event) => setSearch(event.target.value)} />
                    </div>
                </div>

                {filteredMedia.length > 0 ? (
                    <div className="uploads-gallery-wrapper">
                        <div className="uploads-gallery">
                            {filteredMedia.map((item) => (
                                <div key={item.id} className="uploads-item" draggable tabIndex={0}
                                    title={`${item.name}: click to add, or drag onto a section`}
                                    onDragStart={(event) => handleMediaDragStart(event, item)}
                                    onClick={() => addMediaToCanvas(item.type, item.src, item.name)}
                                    onKeyDown={(event) => {
                                        if (event.key === "Enter" && event.target === event.currentTarget) addMediaToCanvas(item.type, item.src, item.name);
                                    }}>
                                    <div className={`uploads-preview uploads-preview-${item.type.toLowerCase()}`}>
                                        {item.type === "Image" && <img src={resolveMediaUrl(item.src)} alt={item.name} draggable={false} />}
                                        {item.type === "Video" && <video src={resolveMediaUrl(item.src)} muted playsInline preload="metadata" />}
                                        {item.type === "Audio" && (
                                            <div className="uploads-audio-preview">
                                                <div className="uploads-audio-icon"><Icon name="Audio" /></div>
                                                <audio className="uploads-audio-player" src={resolveMediaUrl(item.src)} controls preload="metadata"
                                                    onClick={(event) => event.stopPropagation()} />
                                            </div>
                                        )}
                                        <span className="uploads-type-badge"><Icon name={item.type} />{item.type}</span>
                                        <button type="button" className="uploads-delete-button" title="Delete media"
                                            aria-label={`Delete ${item.name}`}
                                            onClick={(event) => { event.stopPropagation(); void deleteMedia(item); }}>
                                            <Icon name="Delete" />
                                        </button>
                                    </div>
                                    <div className="uploads-item-info">
                                        <span className="uploads-item-name">{item.name}</span>
                                        <span className="uploads-item-size">{formatFileSize(item.size)}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="uploads-empty">
                        <div className="uploads-empty-icon"><Icon name="Image" /></div>
                        <strong>{media.length === 0 ? "No media found" : "No matching media"}</strong>
                        <p>{media.length === 0 ? "Upload a file to get started." : "Try another search or category."}</p>
                    </div>
                )}

                <div className="uploads-gallery-hint">
                    <span>Click or drag a media card to add it</span>
                    {filteredMedia.length > 1 && <span className="uploads-scroll-hint">Scroll horizontally →</span>}
                </div>
            </div>
                </>}
            </div>
    );
}