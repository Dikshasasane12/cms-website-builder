import { authFetch, API_BASE_URL } from "./http";

export type WebsiteResponse = {
  id: string;
  name: string;
  contentJson: string;
  updatedAt: string;
  domain?: string | null;
};

export class NotFoundError extends Error { }

// The chosen domain name belongs to another website (HTTP 409).
export class DomainTakenError extends Error { }

// Turns a failed save into the right error, with the server's message when it sent one.
async function saveError(res: Response, fallback: string): Promise<Error> {
  if (res.status === 401) return new Error("Please log in to save your website.");
  if (res.status === 404) return new NotFoundError("Website not found for this account");
  const text = await res.text().catch(() => "");
  if (res.status === 409) return new DomainTakenError(text || "That domain name is already taken.");
  if (res.status === 400 && text) return new Error(text);
  return new Error(fallback);
}

export async function createWebsite(name: string, contentJson: string, domain: string): Promise<WebsiteResponse> {
  const res = await authFetch(`/api/websites`, {
    method: "POST",
    body: JSON.stringify({ name, contentJson, domain }),
  });
  if (!res.ok) throw await saveError(res, "Failed to create website");
  return res.json();
}

export async function updateWebsite(id: string, name: string, contentJson: string, domain: string): Promise<WebsiteResponse> {
  const res = await authFetch(`/api/websites/${id}`, {
    method: "PUT",
    body: JSON.stringify({ name, contentJson, domain }),
  });
  if (!res.ok) throw await saveError(res, "Failed to update website");
  return res.json();
}

// Owner-scoped — for reloading a site YOU own into the editor.
export async function getWebsite(id: string): Promise<WebsiteResponse> {
  const res = await authFetch(`/api/websites/${id}`);
  if (!res.ok) throw new Error("Failed to load website");
  return res.json();
}

// No auth — the published, publicly shareable view. Used only by PublicSite.
export async function getPublicWebsite(id: string): Promise<WebsiteResponse> {
  const res = await fetch(`${API_BASE_URL}/api/websites/${id}/public`);
  if (!res.ok) throw new Error("Failed to load website");
  return res.json();
}

// No auth — finds the site registered for a domain name. Returns null when
// no site uses that name (so the caller can show the builder instead).
export async function getPublicWebsiteByDomain(domain: string): Promise<WebsiteResponse | null> {
  const res = await fetch(`${API_BASE_URL}/api/websites/by-domain/${encodeURIComponent(domain)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to look up domain");
  return res.json();
}

export async function getAllWebsites(token?: string): Promise<WebsiteResponse[]> {
  const res = await authFetch(`/api/websites`, {}, token);
  if (!res.ok) throw new Error("Failed to load websites");
  return res.json();
}

export async function deleteWebsite(id: string): Promise<void> {
  const res = await authFetch(`/api/websites/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete website");
}

export type SubmitFormPayload = {
  formComponentId: string;
  pageId: number;
  formTitle: string;
  pageName: string;
  data: Record<string, string>;
};

// Stays on plain fetch — filled out by anonymous site visitors, never a
// logged-in builder user, so it must never require a token.
export async function submitForm(websiteId: string, payload: SubmitFormPayload): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/websites/${websiteId}/form-submissions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to submit form");
}

export type FormSubmissionResponse = {
  id: string;
  websiteId: string;
  formComponentId: string;
  pageId: number;
  formTitle: string;
  pageName: string;
  data: Record<string, string>;
  submittedAt: string;
};

export async function getFormSubmissions(websiteId: string): Promise<FormSubmissionResponse[]> {
  const res = await authFetch(`/api/websites/${websiteId}/form-submissions`);
  if (!res.ok) throw new Error("Failed to load form submissions");
  return res.json();
}