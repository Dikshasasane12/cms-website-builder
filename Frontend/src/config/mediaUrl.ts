import { API_BASE_URL } from "./api";

export function resolveMediaUrl(url: string | null | undefined): string {
  if (!url || /^(?:[a-z][a-z\d+.-]*:|#)/i.test(url)) return url ?? "";
  if (!API_BASE_URL) return url;
  return `${API_BASE_URL}/${url.replace(/^\/+/, "")}`;
}
