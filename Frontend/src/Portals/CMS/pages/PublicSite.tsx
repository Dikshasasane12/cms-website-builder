import { useEffect, useMemo, useState } from "react";
import { SiteContext } from "../components/canvas/SiteContext";
import { useParams, useSearchParams } from "react-router-dom";

import Navbar from "../components/navbar/Navbar";
import Footer from "../components/footer/Footer";
import PageRenderer from "../components/canvas/PageRenderer";
import { getPublicWebsite, getPublicWebsiteByDomain } from "../api/websiteApi";
import type { WebsiteContent } from "../types/website.types";
import "../ConfigCMS";
import "./PublicSite.css";
import { useWindowWidth } from "../hooks/useElementWidth";
import { STACK_BELOW } from "../utils/responsive";

// The published, read-only view of a saved website — reachable at
// /cms/site/:id (or /s/:slug) with no editor chrome. This is a real route (not the editor's
// in-app "Preview" toggle), so it works from a fresh tab/reload and can be
// shared as a link. It never touches the Zustand builder store: that store
// is this browser's *own* in-progress editing session, and loading someone
// else's saved site into it would silently overwrite local edits. Instead
// this fetches straight from the API into local component state.
function PublicSite({ id, slug }: { id?: string; slug?: string }) {
  const [content, setContent] = useState<WebsiteContent | null>(null);
  const [websiteId, setWebsiteId] = useState<string | null>(id ?? null);
  const [error, setError] = useState(false);
  const [activePageId, setActivePageId] = useState<number | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const windowWidth = useWindowWidth();
  const device = windowWidth < STACK_BELOW ? "mobile" : "desktop";

  useEffect(() => {
    let cancelled = false;

    const fetchSite = id
      ? getPublicWebsite(id)
      : getPublicWebsiteByDomain(slug ?? "").then((site) => {
        if (!site) throw new Error("No website uses this address");
        return site;
      });

    fetchSite
      .then((res) => {
        if (cancelled) return;
        const parsed: WebsiteContent = JSON.parse(res.contentJson);
        setWebsiteId(res.id);
        setContent(parsed);
        setActivePageId(parsed.currentPageId);
        document.title = res.name || "Website";
      })
      .catch((err) => {
        console.error("Could not load published website:", err);
        if (!cancelled) setError(true);
      });

    return () => {
      cancelled = true;
    };
    // The route wrappers remount by id/slug, so this effect only fetches once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!content) return;
    const pageParam = searchParams.get("page");
    const pageFromUrl = pageParam === null ? Number.NaN : Number(pageParam);
    const pageId = Number.isInteger(pageFromUrl) && content.pages.some((page) => page.id === pageFromUrl)
      ? pageFromUrl
      : content.currentPageId;
    setActivePageId(pageId);
  }, [content, searchParams]);

  function handleNavigate(pageId: number | null) {
    if (pageId !== null) {
      setActivePageId(pageId);
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set("page", String(pageId));
      setSearchParams(nextParams, { replace: true });
    }
  }

  const site = useMemo(
    () => (content ? { pages: content.pages, navigate: handleNavigate } : null),
    [content, searchParams, setSearchParams]
  );

  if (error) {
    return (
      <div className="public-site-status">
        <h2>Site not found</h2>
        <p>This link doesn't point to a published website.</p>
      </div>
    );
  }

  if (!content) {
    return <div className="public-site-status">Loading site…</div>;
  }

  const activePage =
    content.pages.find((page) => page.id === activePageId) ?? content.pages[0];

  return (
    <div className="preview-wrapper public-site">
      <div className={`page-frame device-${device}`}>
        {content.isNavbarAdded && (
          <Navbar
            data={content.navbar}
            isSelected={false}
            onSelect={() => { }}
            isPreviewMode
            onNavigate={handleNavigate}
            currentPageId={activePageId ?? content.currentPageId}
          />
        )}

        <SiteContext.Provider value={site}>
          <PageRenderer
            components={activePage?.components ?? []}
            websiteId={websiteId}
            pageId={activePage?.id}
            pageName={activePage?.name}
          />
        </SiteContext.Provider>

        {content.isFooterAdded && (
          <Footer data={content.footer} isSelected={false} onSelect={() => { }} isPreviewMode onNavigate={handleNavigate} />
        )}
      </div>
    </div>
  );
}

// Route-level wrapper: reads the :id param and uses it as a `key`, so
// navigating from one saved site to another fully remounts PublicSite
// (fresh state) instead of trying to manually reset state on prop change.
function PublicSiteRoute() {
  const { id } = useParams<{ id: string }>();

  if (!id) {
    return (
      <div className="public-site-status">
        <h2>Site not found</h2>
        <p>This link doesn't point to a published website.</p>
      </div>
    );
  }

  return <PublicSite key={id} id={id} />;
}

function PublicSiteBySlugRoute() {
  const { slug } = useParams<{ slug: string }>();

  if (!slug) {
    return (
      <div className="public-site-status">
        <h2>Site not found</h2>
        <p>This link doesn't point to a published website.</p>
      </div>
    );
  }

  return <PublicSite key={slug} slug={slug} />;
}

// Used when the site is chosen by the legacy custom host router.
export function PublicSiteById({ id }: { id: string }) {
  return <PublicSite key={id} id={id} />;
}

export { PublicSiteBySlugRoute };
export default PublicSiteRoute;