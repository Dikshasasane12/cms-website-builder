import { useSyncExternalStore } from "react";

export type MediaType = "Image" | "Video" | "Audio";

export type UploadedMedia = {
    id: string;
    name: string;
    type: MediaType;
    src: string;
    size: number;
};

// The list of uploaded files lives here (outside React) so it is not lost when you switch
// sidebar tabs. The server is the real storage: this is only the copy shown on screen.
let items: UploadedMedia[] = [];
const listeners = new Set<() => void>();

function emit() {
    listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

export const libraryStore = {
    use: () => useSyncExternalStore(subscribe, () => items, () => items),
    set(next: UploadedMedia[]) {
        items = next;
        emit();
    },
    add(item: UploadedMedia) {
        items = [item, ...items.filter((entry) => entry.id !== item.id)];
        emit();
    },
    remove(id: string) {
        items = items.filter((entry) => entry.id !== id);
        emit();
    },
};