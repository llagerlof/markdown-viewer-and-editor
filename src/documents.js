// Documents saved explicitly in the browser ("slots"). Each save overwrites the
// slot the editor is bound to; a document without a slot gets a new one.
import { STORAGE_KEYS, readJSON, writeJSON } from "./storage.js";

const TITLE_LENGTH = 60;

function isDocument(entry) {
  return (
    entry &&
    typeof entry.id === "string" &&
    typeof entry.content === "string" &&
    typeof entry.fileName === "string" &&
    Number.isFinite(entry.updatedAt)
  );
}

function readAll() {
  const entries = readJSON(STORAGE_KEYS.documents, []);
  return Array.isArray(entries) ? entries.filter(isDocument) : [];
}

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// First heading, or else the first non-empty line, without Markdown markers
function deriveTitle(content, fileName) {
  const lines = content.split("\n").map((line) => line.trim()).filter(Boolean);
  const line = lines.find((text) => /^#{1,6}\s/.test(text)) ?? lines[0] ?? "";
  const title = line.replace(/^(#{1,6}|[-*+>]|\d+[.)])\s+/, "").trim();
  if (!title) return fileName;
  return title.length > TITLE_LENGTH ? `${title.slice(0, TITLE_LENGTH - 1)}…` : title;
}

export function listDocuments() {
  return readAll().sort((a, b) => b.updatedAt - a.updatedAt);
}

// Returns the id of the saved document, or null when storage fails
export function saveDocument({ id, fileName, content }) {
  const entries = readAll();
  const existing = id ? entries.find((entry) => entry.id === id) : null;
  const document = {
    id: existing?.id ?? createId(),
    fileName,
    title: deriveTitle(content, fileName),
    content,
    updatedAt: Date.now(),
  };
  const next = existing
    ? entries.map((entry) => (entry.id === existing.id ? document : entry))
    : [...entries, document];
  return writeJSON(STORAGE_KEYS.documents, next) ? document.id : null;
}

export function deleteDocument(id) {
  return writeJSON(
    STORAGE_KEYS.documents,
    readAll().filter((entry) => entry.id !== id)
  );
}
