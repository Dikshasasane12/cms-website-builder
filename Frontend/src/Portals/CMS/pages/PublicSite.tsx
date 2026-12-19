import { useEffect, useMemo, useState } from "react";
import { SiteContext } from "../components/canvas/SiteContext";
import { useParams } from "react-router-dom";

import Navbar from "../components/navbar/Navbar";
import Footer from "../components/footer/Footer";
import PageRenderer from "../components/canvas/PageRenderer";
import { getPublicWebsite } from "../api/websiteApi";
import type { WebsiteContent } from "../types/website.types";
import "../ConfigCMS";
import "./PublicSite.css";
import { useWindowWidth } from "../hooks/useElementWidth";
import { STACK_BELOW } from "../utils/responsive";

// The published, read-only view of a saved website — reachable at
// /site/:id with no editor chrome. This is a real route (not the editor's
// in-app "Preview" toggle), so it works from a fresh tab/reload and can be
// shared as a link. It never touches the Zustand builder store: that store
// is this browser's *own* in-progress editing session, and loading someone
// else's saved site into it would silently overwrite local edits. Instead
// this fetches straight from the API into local component state.
function PublicSite({ id }: { id: string }) {
  const [content, setContent] = useState<WebsiteContent | null>(null);
  const [error, setError] = useState(false);
  const [activePageId, setActivePageId] = useState<number | null>(null);
  const windowWidth = useWindowWidth();
  const device = windowWidth < STACK_BELOW ? "mobile" : "desktop";

  useEffect(() => {
    let cancelled = false;

    getPublicWebsite(id)
      .then((res) => {
        if (cancelled) return;
        const parsed: WebsiteContent = JSON.parse(res.contentJson);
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
    // `id` never changes for a mounted instance of this component — see
    // PublicSiteRoute below, which remounts (via `key`) instead of relying
    // on this effect to reset state when the id changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleNavigate(pageId: number | null) {
    if (pageId !== null) {
      setActivePageId(pageId);
    }
  }

  const site = useMemo(
    () => (content ? { pages: content.pages, navigate: setActivePageId } : null),
    [content]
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
            websiteId={id}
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
// navigating from /site/A straight to /site/B fully remounts PublicSite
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

// Used when the site is chosen by domain name instead of a /site/:id link.
export function PublicSiteById({ id }: { id: string }) {
  return <PublicSite key={id} id={id} />;
}

export default PublicSiteRoute;