import { useBuilderStore } from "../store/builder.store";

// Everything the editor keeps in this browser for the website being worked
// on. localStorage is shared by EVERY account that uses this browser, so if
// it isn't wiped (or tied to one user) the next person to log in sees the
// previous person's pages, navbar, footer and website id.
const OWNER_KEY = "editorOwnerId";

const EDITOR_KEYS = [
  "website-builder-storage", // pages + components (Zustand persist)
  "navbarData",
  "footerData",
  "isNavbarAdded",
  "isFooterAdded",
  "websiteId",
  "websiteName",
  "websiteDomain",
];

export function clearEditorStorage(): void {
  EDITOR_KEYS.forEach((key) => localStorage.removeItem(key));
  localStorage.removeItem(OWNER_KEY);
}

// Wipes the editor's working copy — both the saved copy in localStorage and
// the live copy the canvas is showing from memory.
export function clearEditorSession(): void {
  // Reset the in-memory canvas first (this makes the persist middleware
  // write a blank page), then remove the stored keys so nothing is left.
  useBuilderStore.getState().clearAll();
  clearEditorStorage();
}

// Call right after a successful login. If the work left in this browser
// belongs to a different (or unknown) account it is wiped, so the new user
// starts clean; if it belongs to the same user it is kept, so an unsaved
// draft survives a token expiry. Returns true when something was wiped.
export function startEditorSessionFor(userId: string): boolean {
  const cleared = localStorage.getItem(OWNER_KEY) !== userId;

  if (cleared) {
    clearEditorSession();
  }

  localStorage.setItem(OWNER_KEY, userId);
  return cleared;
}