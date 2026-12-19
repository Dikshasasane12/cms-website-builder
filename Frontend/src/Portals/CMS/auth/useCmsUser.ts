import { isCmsTokenExpired, useCmsAuthStore } from "./cmsAuthStore";

export function useCmsUser() {
    const token = useCmsAuthStore((s) => s.token);
    const user = useCmsAuthStore((s) => s.user);
    const loggedIn = !!token && !!user && !isCmsTokenExpired(token);
    return { loggedIn, userId: user ? String(user.id) : null, displayName: user?.name || "User" };
}