import { useCmsAuthStore } from "../auth/cmsAuthStore";
import { API } from "../../../config/api";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? API.API_URL();
let redirectingAfterUnauthorized = false;

export async function authFetch(path: string, options: RequestInit = {}, tokenOverride?: string): Promise<Response> {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");

  const token = tokenOverride ?? useCmsAuthStore.getState().token;
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  if (res.status === 401 && token) {
    useCmsAuthStore.getState().logout();
    if (!redirectingAfterUnauthorized && !["/login", "/signup"].includes(window.location.pathname)) {
      redirectingAfterUnauthorized = true;
      const returnUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      const query = new URLSearchParams({ notice: "session-expired" });
      if (returnUrl.startsWith("/") && !returnUrl.startsWith("//")) {
        query.set("returnUrl", returnUrl);
      }
      window.location.replace(`/login?${query.toString()}`);
    }
  }
  return res;
}

export { API_BASE_URL };