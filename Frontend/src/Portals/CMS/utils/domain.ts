const RESERVED_ADDRESSES = new Set([
  "api", "cms", "login", "signup", "s", "uploads", "admin", "www", "assets", "health",
]);

export function slugifyWebsiteName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");
}

export function isValidAddress(slug: string): boolean {
  return slug.length >= 3 &&
    slug.length <= 40 &&
    /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(slug) &&
    !slug.includes("--") &&
    !RESERVED_ADDRESSES.has(slug);
}
