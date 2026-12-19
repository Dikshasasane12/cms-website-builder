// IMPORTANT: this import line must match the one in your Websites service file.
import { authFetch } from "../api/http";
import type { SavedTemplate, TemplateSpec } from "./templateTypes";

type ApiTemplate = { id: string; name: string; dataJson: string; createdAt?: string };

// Use the same URL style as your Websites service ("/api/websites").
const BASE = "/api/section-templates";

async function request(path: string, init: RequestInit = {}) {
    const res = await authFetch(BASE + path, {
        ...init,
        headers: init.body ? { "Content-Type": "application/json" } : undefined,
    });
    if (!res.ok) {
        const detail = (await res.text().catch(() => "")).slice(0, 200);
        throw new Error(`Request failed (${res.status}) ${detail}`.trim());
    }
    return res;
}

// A dev server can answer with index.html (status 200) when the URL is wrong.
async function readJson(res: Response): Promise<unknown> {
    try {
        return await res.json();
    } catch {
        throw new Error("Server did not return JSON. Check the API URL.");
    }
}

function toSaved(t: ApiTemplate): SavedTemplate | null {
    try {
        const data = JSON.parse(t.dataJson) as TemplateSpec;
        if (!Array.isArray(data?.children)) return null;
        return { id: t.id, name: t.name ?? "Untitled", data };
    } catch {
        return null;
    }
}

export async function listTemplates(): Promise<SavedTemplate[]> {
    const items = await readJson(await request(""));
    if (!Array.isArray(items)) throw new Error("Server returned an unexpected response.");
    return (items as ApiTemplate[]).map(toSaved).filter((x): x is SavedTemplate => x !== null);
}

export async function createTemplate(name: string, data: TemplateSpec): Promise<SavedTemplate> {
    const res = await request("", {
        method: "POST",
        body: JSON.stringify({ name, dataJson: JSON.stringify(data) }),
    });
    const saved = toSaved((await readJson(res)) as ApiTemplate);
    if (!saved) throw new Error("Server returned an unexpected response.");
    return saved;
}

export async function deleteTemplate(id: string | number): Promise<void> {
    await request(`/${id}`, { method: "DELETE" });
}