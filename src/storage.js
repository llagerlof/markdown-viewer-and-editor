// Thin wrapper around localStorage. Storage can throw (private mode, quota
// exceeded, disabled cookies), and the app must keep working when it does.

export const STORAGE_KEYS = {
  content: "markdown-editor-content",
  splitRatio: "markdown-editor-split-ratio",
  // Holds the full view ("source", "preview" or ""); the key name is kept for old saves
  fullWidth: "markdown-editor-full-width",
  readingWidth: "markdown-editor-reading-width",
  fileName: "markdown-editor-file-name",
  // Documents saved explicitly in the browser, and the one the editor is bound to
  documents: "markdown-editor-documents",
  currentDocument: "markdown-editor-current-document",
};

export function readStorage(key, fallback = null) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : value;
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, String(value));
    return true;
  } catch {
    return false;
  }
}

export function readJSON(key, fallback = null) {
  const value = readStorage(key);
  if (value === null) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value) {
  return writeStorage(key, JSON.stringify(value));
}
