import { API_BASE_URL } from "../api/http";

export type AuthResponse = {
    token: string;
    user: { id: number; name: string; email: string };
};

async function post(path: string, body?: object): Promise<AuthResponse> {
    let res: Response;
    try {
        res = await fetch(`${API_BASE_URL}/api/cms-auth/${path}`, {
            method: "POST",
            ...(body ? {
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            } : {}),
        });
    } catch {
        throw new Error("Cannot reach the server. Please try again in a moment.");
    }
    if (!res.ok) {
        if (res.status === 429) {
            throw new Error("Too many attempts. Please wait a minute and try again.");
        }
        const text = await res.text();
        if (res.status >= 500) {
            throw new Error("Cannot reach the server. Please try again in a moment.");
        }
        let message = text;
        try {
            const parsed: unknown = JSON.parse(text);
            if (typeof parsed === "string") {
                message = parsed;
            } else if (parsed && typeof parsed === "object") {
                const detail = parsed as { detail?: unknown; title?: unknown; errors?: Record<string, string[]> };
                const validationMessage = detail.errors
                    ? Object.values(detail.errors).flat()[0]
                    : undefined;
                message = typeof detail.detail === "string"
                    ? detail.detail
                    : validationMessage ?? (typeof detail.title === "string" ? detail.title : text);
            }
        } catch {
            // Plain-text responses are already suitable to show.
        }
        throw new Error(message || `Request failed (${res.status}). Please try again.`);
    }
    return res.json() as Promise<AuthResponse>;
}

export const registerUser = (name: string, email: string, password: string) =>
    post("register", { name, email, password });

export const loginUser = (email: string, password: string) =>
    post("login", { email, password });