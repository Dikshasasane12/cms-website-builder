import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { clearEditorSession } from "../utils/editorSession";

import { getAllWebsites, deleteWebsite, type WebsiteResponse } from "../api/websiteApi";
import "../ConfigCMS.css";
import "./MyWebsites.css";

// Lists every website saved to the backend (GET /api/websites already
// returns all of them — this just gives you a page to browse that list
// instead of going through Swagger). "View" opens the rendered public
// page; "Edit" reopens it in the builder.
function MyWebsites() {
  const [sites, setSites] = useState<WebsiteResponse[] | null>(null);
  const [error, setError] = useState(false);
  const [copiedWebsiteId, setCopiedWebsiteId] = useState<string | null>(null);

  useEffect(() => {
    getAllWebsites()
      .then(setSites)
      .catch((err) => {
        console.error("Could not load saved websites:", err);
        setError(true);
      });
  }, []);

  const [deletingId, setDeletingId] = useState<string | null>(null);

  function publicUrl(site: WebsiteResponse): string {
    return site.domain
      ? `${window.location.origin}/s/${encodeURIComponent(site.domain)}`
      : `${window.location.origin}/cms/site/${site.id}`;
  }

  async function copyLink(site: WebsiteResponse) {
    try {
      await navigator.clipboard.writeText(publicUrl(site));
      setCopiedWebsiteId(site.id);
      window.setTimeout(() => setCopiedWebsiteId(null), 1800);
    } catch (copyError) {
      console.error("Could not copy website address:", copyError);
      alert("Couldn't copy the address. Please copy it from the address shown.");
    }
  }

  function handleDelete(site: WebsiteResponse) {
    const confirmed = window.confirm(`Delete "${site.name}"? This can't be undone.`);
    if (!confirmed) return;

    setDeletingId(site.id);

    deleteWebsite(site.id)
      .then(() => {
        if (localStorage.getItem("websiteId") === site.id) clearEditorSession();
        setSites((prev) => (prev ? prev.filter((s) => s.id !== site.id) : prev));
      })
      .catch((err) => {
        console.error("Delete failed:", err);
        alert("Couldn't delete this website — check that the backend is running.");
      })
      .finally(() => {
        setDeletingId(null);
      });
  }

  return (
    <div className="my-websites">
      <header className="my-websites-header">
        <div className="my-websites-header-left">
          <Link to="/cms" className="btn btn-secondary">← Back to Editor</Link>
          <h1>My Websites</h1>
        </div>
        <Link to="/cms?new=1" className="btn btn-primary">+ New Website</Link>
      </header>

      {error && <p className="my-websites-status">Couldn't load your websites — is the backend running?</p>}

      {!error && sites === null && <p className="my-websites-status">Loading…</p>}

      {!error && sites !== null && sites.length === 0 && (
        <section className="my-websites-empty" aria-labelledby="my-websites-empty-heading">
          <h2 id="my-websites-empty-heading">Ready to create your first website?</h2>
          <p>Start with a blank canvas and make it your own.</p>
          <Link to="/cms?new=1" className="btn btn-primary">Create your first website</Link>
        </section>
      )}

      {sites && sites.length > 0 && (
        <ul className="my-websites-list">
          {sites.map((site) => (
            <li key={site.id} className="my-websites-row">
              <div className="my-websites-info">
                <span className="my-websites-name">{site.name}</span>
                <a className="my-websites-address" href={publicUrl(site)} target="_blank" rel="noopener noreferrer">
                  {publicUrl(site)}
                </a>
                <span className="my-websites-date">
                  Updated {new Date(site.updatedAt).toLocaleString()}
                </span>
              </div>

              <div className="my-websites-actions">
                <a href={publicUrl(site)} className="btn btn-secondary" target="_blank" rel="noopener noreferrer">Open</a>
                <button className="btn btn-secondary" onClick={() => void copyLink(site)}>
                  {copiedWebsiteId === site.id ? "Copied" : "Copy link"}
                </button>
                <Link to={`/cms/?id=${site.id}`} className="btn btn-primary">Edit</Link>
                <button
                  className="btn btn-danger"
                  onClick={() => handleDelete(site)}
                  disabled={deletingId === site.id}
                >
                  {deletingId === site.id ? "Deleting…" : "Delete"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default MyWebsites;