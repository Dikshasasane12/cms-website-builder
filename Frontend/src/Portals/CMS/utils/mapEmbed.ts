// Builds the URLs for the Location Map component. No API key is needed.

export type MapProvider = 'google' | 'osm';

const ALLOWED_HOSTS = [
  'www.google.com', 'maps.google.com', 'google.com', 'www.openstreetmap.org',
];

function parseLatLng(text: string): [number, number] | null {
  const m = text.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (!m) return null;
  const lat = Number(m[1]);
  const lng = Number(m[2]);
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? [lat, lng] : null;
}

// The address box accepts: a place or address ("Alpha FinSoft, Andheri, Mumbai"),
// "latitude, longitude", or the https link from Google Maps → Share → Embed a map.
export function getMapEmbedSrc(address: string, provider: MapProvider, zoom: number): string | null {
  const text = (address ?? '').trim();
  if (!text) return null;

  if (/^https?:\/\//i.test(text)) {
    try {
      const url = new URL(text);
      return url.protocol === 'https:' && ALLOWED_HOSTS.includes(url.hostname) ? url.toString() : null;
    } catch {
      return null;
    }
  }

  const coords = parseLatLng(text);

  if (provider === 'osm') {
    if (!coords) return null; // OpenStreetMap needs latitude, longitude
    const [lat, lng] = coords;
    const d = 0.02 * Math.pow(2, 12 - Math.min(Math.max(zoom, 1), 20));
    return `https://www.openstreetmap.org/export/embed.html?bbox=${lng - d},${lat - d / 2},${lng + d},${lat + d / 2}&layer=mapnik&marker=${lat},${lng}`;
  }

  return `https://maps.google.com/maps?q=${encodeURIComponent(coords ? text.replace(/\s/g, '') : text)}&z=${zoom}&output=embed`;
}

export function getDirectionsUrl(address: string): string {
  const text = (address ?? '').trim();
  if (/^https?:\/\//i.test(text)) return text;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(text)}`;
}