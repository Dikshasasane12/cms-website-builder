import { uploadMedia } from "../../api/mediaApi";

// File types the backend accepts (same list as the backend rules). SVG is skipped on purpose.
const EXTENSIONS: Record<string, string> = {
    "image/png": "png", "image/jpeg": "jpg", "image/gif": "gif", "image/webp": "webp",
    "video/mp4": "mp4", "video/webm": "webm",
    "audio/mpeg": "mp3", "audio/wav": "wav", "audio/ogg": "ogg", "audio/mp4": "m4a",
};

const DATA_URL = /^data:([a-z]+\/[a-z0-9.+-]+);base64,/i;

function toFile(dataUrl: string, index: number): File | null {
    const match = DATA_URL.exec(dataUrl);
    if (!match) return null;
    const mime = match[1].toLowerCase();
    const extension = EXTENSIONS[mime];
    if (!extension) return null;

    const binary = atob(dataUrl.slice(match[0].length));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new File([bytes], `${mime.split("/")[0]}-${Date.now()}-${index}.${extension}`, { type: mime });
}

// Walks any object (pages, footer, ...) and uploads every embedded base64 image/video/audio to
// the server. Each one is replaced by its server URL. The same picture used twice is uploaded once.
export async function persistEmbeddedMedia<T>(value: T): Promise<T> {
    const uploads = new Map<string, Promise<string>>();
    let counter = 0;

    const convert = (text: string): Promise<string> => {
        const existing = uploads.get(text);
        if (existing) return existing;

        const file = toFile(text, counter++);
        if (!file) return Promise.resolve(text);

        const job = uploadMedia(file)
            .then((item) => item.src)
            .catch((e: Error) => {
                console.warn(`Could not upload ${file.name}: ${e.message}`);
                return text; // keep the original so Save still works
            });
        uploads.set(text, job);
        return job;
    };

    const walk = async (node: unknown): Promise<unknown> => {
        if (typeof node === "string") return DATA_URL.test(node) ? convert(node) : node;
        if (Array.isArray(node)) return Promise.all(node.map(walk));
        if (node && typeof node === "object") {
            const entries = await Promise.all(
                Object.entries(node).map(async ([key, child]) => [key, await walk(child)] as const),
            );
            return Object.fromEntries(entries);
        }
        return node;
    };

    return (await walk(value)) as T;
}