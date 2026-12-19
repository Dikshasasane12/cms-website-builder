import type { Page, WebsiteComponent } from '../types/website.types';

export type SearchResult = {
  pageId: number;
  pageName: string;
  componentId: string | null; // null when the match is the page's own name
  kind: string;               // "Page", "Text", "Button", "Form", "Image"
  snippet: string;
  score: number;
};

type Entry = { componentId: string; kind: string; text: string };

// Default alt text the builder fills in; ignore it so "image" doesn't match everything.
const DEFAULT_ALT = /^(website image|slide \d+)$/i;

function collectEntries(components: WebsiteComponent[], out: Entry[]): Entry[] {
  for (const component of components) {
    const { content } = component;

    switch (component.type) {
      case 'Text':
        if (content.text) out.push({ componentId: component.id, kind: 'Text', text: String(content.text) });
        break;
      case 'Button':
        if (content.label) out.push({ componentId: component.id, kind: 'Button', text: String(content.label) });
        break;
      case 'Form': {
        const labels = (content.fields ?? []).map((f: { label: string }) => f.label);
        const text = [content.title, ...labels, content.submitButtonText].filter(Boolean).join(' · ');
        if (text) out.push({ componentId: component.id, kind: 'Form', text });
        break;
      }
      case 'Image':
        if (content.alt && !DEFAULT_ALT.test(content.alt))
          out.push({ componentId: component.id, kind: 'Image', text: String(content.alt) });
        break;
      case 'Carousel':
        (content.slides ?? []).forEach((slide: { alt?: string }) => {
          if (slide.alt && !DEFAULT_ALT.test(slide.alt))
            out.push({ componentId: component.id, kind: 'Image', text: slide.alt });
        });
        break;
      default:
        break;
    }

    if (component.children) collectEntries(component.children, out);
  }
  return out;
}

export function getSearchTerms(query: string): string[] {
  return query.toLowerCase().split(/\s+/).filter(Boolean);
}

function makeSnippet(text: string, terms: string[]): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  const lower = flat.toLowerCase();
  const first = Math.min(
    ...terms.map((t) => {
      const at = lower.indexOf(t);
      return at === -1 ? Infinity : at;
    })
  );
  const RADIUS = 45;
  const start = Number.isFinite(first) ? Math.max(0, first - RADIUS) : 0;
  const end = Math.min(flat.length, start + RADIUS * 2 + 10);
  return `${start > 0 ? '…' : ''}${flat.slice(start, end)}${end < flat.length ? '…' : ''}`;
}

// Every word of the query must appear (any order). Page names rank above body text.
export function searchSite(pages: Page[], query: string, limit = 8): SearchResult[] {
  const terms = getSearchTerms(query);
  if (terms.length === 0) return [];

  const results: SearchResult[] = [];

  for (const page of pages) {
    if (terms.every((t) => page.name.toLowerCase().includes(t))) {
      results.push({
        pageId: page.id, pageName: page.name, componentId: null,
        kind: 'Page', snippet: page.name, score: 100,
      });
    }

    for (const entry of collectEntries(page.components, [])) {
      const lower = entry.text.toLowerCase();
      if (!terms.every((t) => lower.includes(t))) continue;

      const position = lower.indexOf(terms[0]);
      results.push({
        pageId: page.id, pageName: page.name, componentId: entry.componentId,
        kind: entry.kind, snippet: makeSnippet(entry.text, terms),
        score: 50 - Math.min(position, 40),
      });
    }
  }

  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}