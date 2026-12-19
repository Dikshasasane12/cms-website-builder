// Only these kinds of links may be opened from a published site.
// Blocks javascript:, data:, vbscript: and anything else that could run code.
const ALLOWED_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:'];

// Returns a safe, absolute URL, or null when the link must not be opened.
// "www.example.com" (typed without https://) becomes "https://www.example.com".
export function safeUrl(raw: unknown): string | null {
  const text = String(raw ?? '').trim();
  if (!text) return null;

  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(text);
  const candidate = hasScheme || text.startsWith('/') || text.startsWith('#')
    ? text
    : `https://${text}`;

  try {
    const url = new URL(candidate, window.location.origin);
    return ALLOWED_PROTOCOLS.includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}
