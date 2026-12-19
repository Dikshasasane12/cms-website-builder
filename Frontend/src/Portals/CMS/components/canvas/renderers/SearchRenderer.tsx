import {
  useContext, useEffect, useMemo, useRef, useState,
  type CSSProperties, type KeyboardEvent,
} from 'react';
import type { WebsiteComponent } from '../../../types/website.types';
import { getAnimationStyle, getBoxShadow, getOpacity } from '../../../utils/effects';
import { getSearchTerms, searchSite, type SearchResult } from '../../../utils/siteSearch';
import { SiteContext } from '../SiteContext';

interface Props {
  component: WebsiteComponent;
  isPreview?: boolean;
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function Highlighted({ text, terms }: { text: string; terms: string[] }) {
  if (terms.length === 0) return <>{text}</>;
  const parts = text.split(new RegExp(`(${terms.map(escapeRegExp).join('|')})`, 'gi'));
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} style={{ background: '#fde68a', color: 'inherit', padding: 0 }}>{part}</mark>
        ) : (
          part
        )
      )}
    </>
  );
}

function SearchRenderer({ component, isPreview }: Props) {
  const { style, content } = component;
  const site = useContext(SiteContext);

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);

  // In the editor the bar is just a picture, so dragging/resizing isn't interrupted.
  const interactive = Boolean(isPreview);

  const terms = useMemo(() => getSearchTerms(query), [query]);
  const results = useMemo<SearchResult[]>(
    () => (interactive && site ? searchSite(site.pages, query) : []),
    [interactive, site, query]
  );

  useEffect(() => {
    if (!open) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, [open]);

  function goTo(result: SearchResult) {
    setOpen(false);
    site?.navigate(result.pageId);

    // Wait for the target page to render, then scroll to the match.
    window.setTimeout(() => {
      const target = result.componentId ? document.getElementById(`wb-${result.componentId}`) : null;
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.classList.remove('wb-search-hit');
        void target.offsetWidth; // restart the flash animation
        target.classList.add('wb-search-hit');
        return;
      }
      const scroller = rootRef.current?.closest('.preview-wrapper');
      if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 80);
  }

  function submit() {
    if (results.length > 0) goTo(results[Math.min(activeIndex, results.length - 1)]);
    else setOpen(true);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault(); setOpen(true);
      setActiveIndex((i) => Math.min(i + 1, Math.max(results.length - 1, 0)));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (event.key === 'Enter') {
      event.preventDefault(); submit();
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  }

  const radius = style.borderRadius ?? 24;

  const bar: CSSProperties = {
    display: 'flex', alignItems: 'center', width: '100%', height: '100%',
    boxSizing: 'border-box', overflow: 'hidden',
    background: style.backgroundColor,
    border: `${style.borderWidth ?? 1}px solid ${style.borderColor}`,
    borderRadius: radius,
    opacity: getOpacity(style.opacity),
    boxShadow: getBoxShadow(style.boxShadow),
    ...getAnimationStyle(style, isPreview),
  };

  const showDropdown = interactive && open && terms.length > 0;

  return (
    <div ref={rootRef} style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div style={bar}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={style.textColor}
          strokeWidth="2" strokeLinecap="round"
          style={{ flexShrink: 0, margin: '0 4px 0 12px', opacity: 0.55 }} aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <line x1="16.5" y1="16.5" x2="21" y2="21" />
        </svg>

        <input
          type="text" value={query} readOnly={!interactive} tabIndex={interactive ? 0 : -1}
          placeholder={content.placeholder} aria-label={content.placeholder || 'Search'}
          onChange={(e) => { setQuery(e.target.value); setActiveIndex(0); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          style={{
            flex: 1, minWidth: 0, height: '100%', border: 'none', outline: 'none',
            background: 'transparent', padding: '0 10px', fontSize: style.fontSize,
            color: style.textColor, pointerEvents: interactive ? 'auto' : 'none',
          }}
        />

        {content.showButton !== false && (
          <button
            type="button" tabIndex={interactive ? 0 : -1}
            onClick={interactive ? submit : undefined}
            style={{
              height: '100%', padding: '0 18px', border: 'none',
              background: style.buttonBackgroundColor, color: style.buttonTextColor,
              fontSize: style.fontSize, fontWeight: 600, whiteSpace: 'nowrap',
              cursor: interactive ? 'pointer' : 'inherit',
              pointerEvents: interactive ? 'auto' : 'none',
            }}
          >
            {content.buttonText || 'Search'}
          </button>
        )}
      </div>

      {showDropdown && (
        <div role="listbox" style={{
          position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0, zIndex: 1000,
          maxHeight: 320, overflowY: 'auto', background: '#ffffff', color: '#111827',
          border: '1px solid #e5e7eb', borderRadius: Math.min(radius, 12),
          boxShadow: '0 10px 25px rgba(0,0,0,0.15)', fontSize: 14,
        }}>
          {results.length === 0 ? (
            <div style={{ padding: '12px 14px', color: '#6b7280' }}>
              {content.noResultsText || 'No results found'}
            </div>
          ) : (
            results.map((result, i) => (
              <button
                type="button" role="option" aria-selected={i === activeIndex}
                key={`${result.pageId}-${result.componentId ?? 'page'}-${i}`}
                onMouseEnter={() => setActiveIndex(i)}
                onClick={() => goTo(result)}
                style={{
                  display: 'block', width: '100%', textAlign: 'left', padding: '10px 14px',
                  border: 'none', borderBottom: '1px solid #f3f4f6',
                  background: i === activeIndex ? '#eef2ff' : '#ffffff',
                  color: 'inherit', cursor: 'pointer', font: 'inherit',
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {result.pageName} · {result.kind}
                </div>
                <div style={{ marginTop: 2, wordBreak: 'break-word' }}>
                  <Highlighted text={result.snippet} terms={terms} />
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default SearchRenderer;