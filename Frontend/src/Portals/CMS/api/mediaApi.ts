import type { MediaType, UploadedMedia } from "../components/uploads/mediaStore";
import { API_BASE_URL } from "./http";
import { useCmsAuthStore } from "../auth/cmsAuthStore";

// Same address and same login token that the rest of the builder uses.
const API_BASE = API_BASE_URL.replace(/\/$/, "");
const getToken = () => useCmsAuthStore.getState().token;
export const MEDIA_UNAVAILABLE_MESSAGE = "Media uploads are not available yet.";
let mediaEndpointUnavailable = false;
let pendingMediaList: Promise<UploadedMedia[]> | null = null;

type MediaDto = { id: string; name: string; type: string; src: string; size: number };

// Same rules as the backend (MediaRules), so mistakes are caught before a big upload starts.
const FORMATS: Record<string, MediaType> = {
    ".png": "Image", ".jpg": "Image", ".jpeg": "Image", ".gif": "Image", ".webp": "Image",
    ".mp4": "Video", ".webm": "Video",
    ".mp3": "Audio", ".wav": "Audio", ".ogg": "Audio", ".m4a": "Audio",
};
const MAX_MB: Record<MediaType, number> = { Image: 10, Video: 200, Audio: 20 };

export const ACCEPT = Object.keys(FORMATS).join(",");

export function validateFile(file: File): string | null {
    const dot = file.name.lastIndexOf(".");
    const type = dot < 0 ? undefined : FORMATS[file.name.slice(dot).toLowerCase()];
    if (!type) return "Unsupported file type.";
    if (file.size === 0) return "The file is empty.";
    if (file.size > MAX_MB[type] * 1024 * 1024) return `${type} files can be at most ${MAX_MB[type]} MB.`;
    return null;
}

async function errorMessage(response: Response): Promise<string> {
    if (response.status === 401) return "Please log in again.";
    if (response.status === 413) return "The file is too large.";
    try {
        const body = await response.json();
        return body.detail ?? body.message ?? body.error ?? body.title ?? `Request failed (${response.status}).`;
    } catch {
        return `Request failed (${response.status}).`;
    }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = getToken();
    let response: Response;
    try {
        response = await fetch(`${API_BASE}${path}`, {
            ...init,
            headers: token ? { Authorization: `Bearer ${token}` } : {}, // no Content-Type: the browser sets it for uploads
        });
    } catch {
        throw new Error(MEDIA_UNAVAILABLE_MESSAGE);
    }
    if (response.status === 404 || response.status === 405) {
        mediaEndpointUnavailable = true;
        throw new Error(MEDIA_UNAVAILABLE_MESSAGE);
    }
    if (response.status >= 500) {
        throw new Error(MEDIA_UNAVAILABLE_MESSAGE);
    }
    if (!response.ok) throw new Error(await errorMessage(response));
    const text = await response.text();
    return (text ? JSON.parse(text) : undefined) as T;
}

const toMedia = (dto: MediaDto): UploadedMedia => ({
    id: dto.id,
    name: dto.name,
    type: dto.type as MediaType,
    src: dto.src.startsWith("http") ? dto.src : `${API_BASE}${dto.src}`, // this URL is what gets saved in the website
    size: dto.size,
});

export function listMedia(): Promise<UploadedMedia[]> {
    if (mediaEndpointUnavailable) {
        return Promise.reject(new Error(MEDIA_UNAVAILABLE_MESSAGE));
    }
    if (pendingMediaList) return pendingMediaList;

    pendingMediaList = (async () => {
        const all: UploadedMedia[] = [];
        for (let page = 1; page <= 50; page++) {
            const result = await request<{ items: MediaDto[]; total: number }>(`/api/media?page=${page}&pageSize=100`);
            all.push(...result.items.map(toMedia));
            if (result.items.length === 0 || all.length >= result.total) break;
        }
        return all;
    })().finally(() => {
        pendingMediaList = null;
    });

    return pendingMediaList;
}

export async function uploadMedia(file: File): Promise<UploadedMedia> {
    const form = new FormData();
    form.append("file", file);
    return toMedia(await request<MediaDto>("/api/media", { method: "POST", body: form }));
}

export async function deleteMediaOnServer(id: string): Promise<void> {
    await request<void>(`/api/media/${id}`, { method: "DELETE" });
}