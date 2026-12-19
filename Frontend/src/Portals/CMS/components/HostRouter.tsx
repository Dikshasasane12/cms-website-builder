import { useEffect, useState, type ReactNode } from "react";
import { PublicSiteById } from "../pages/PublicSite";
import { getPublicWebsiteByDomain } from "../api/websiteApi";

// Plain addresses (localhost, 192.168.x.x) are never custom domains: show the builder.
const isPlainAddress = (host: string) =>
  host === "localhost" || /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(":");

// If the address in the browser is a domain a user registered
// (e.g. www.samplesite.test), show THAT website. Otherwise show the normal app.
function HostRouter({ children }: { children: ReactNode }) {
  const host = window.location.hostname.toLowerCase();
  const skip = isPlainAddress(host);
  const [state, setState] = useState<{ status: "loading" } | { status: "app" } | { status: "site"; id: string }>(
    skip ? { status: "app" } : { status: "loading" }
  );

  useEffect(() => {
    if (skip) return;
    let cancelled = false;
    getPublicWebsiteByDomain(host)
      .then((site) => {
        if (cancelled) return;
        setState(site ? { status: "site", id: site.id } : { status: "app" });
      })
      .catch(() => !cancelled && setState({ status: "app" }));
    return () => { cancelled = true; };
  }, [host, skip]);

  if (state.status === "loading") return <div className="public-site-status">Loading…</div>;
  if (state.status === "site") return <PublicSiteById id={state.id} />;
  return <>{children}</>;
}

export default HostRouter;
