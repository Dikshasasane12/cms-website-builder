import { create } from "zustand";
import { clearEditorSession } from "../utils/editorSession";

export type CmsUser = { id: number; name: string; email: string };

const KEY = "cms_auth";

export function isCmsTokenExpired(token: string): boolean {
    try {
        const encodedPayload = token.split(".")[1];
        if (!encodedPayload) return true;
        const base64 = encodedPayload.replace(/-/g, "+").replace(/_/g, "/");
        const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
        const payload = JSON.parse(atob(padded)) as { exp?: unknown };
        return typeof payload.exp !== "number" || !Number.isFinite(payload.exp) || payload.exp * 1000 <= Date.now();
    } catch {
        return true;
    }
}

function load(): { token: string; user: CmsUser } | null {
    try {
        const raw = localStorage.getItem(KEY);
        if (!raw) return null;
        const saved = JSON.parse(raw) as { token?: unknown; user?: CmsUser };
        if (typeof saved.token !== "string" || isCmsTokenExpired(saved.token) || !saved.user) {
            localStorage.removeItem(KEY);
            clearEditorSession();
            return null;
        }
        return { token: saved.token, user: saved.user };
    } catch {
        try {
            localStorage.removeItem(KEY);
            clearEditorSession();
        } catch {
            // Storage may be unavailable in restricted browser contexts.
        }
        return null;
    }
}

type State = {
    token: string | null;
    user: CmsUser | null;
    setSession: (token: string, user: CmsUser) => void;
    logout: () => void;
};

export const useCmsAuthStore = create<State>((set) => {
    const saved = load();
    return {
        token: saved?.token ?? null,
        user: saved?.user ?? null,
        setSession: (token, user) => {
            try { localStorage.setItem(KEY, JSON.stringify({ token, user })); } catch { /* ignore */ }
            set({ token, user });
        },
        logout: () => {
            clearEditorSession();
            try { localStorage.removeItem(KEY); } catch { /* ignore */ }
            set({ token: null, user: null });
        },
    };
});