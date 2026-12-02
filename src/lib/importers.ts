import mammoth from "mammoth";
import { marked } from "marked";

export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB
export const SUPPORTED_EXTENSIONS = [".txt", ".md", ".docx"];

export function getExtension(filename: string): string {
  const i = filename.lastIndexOf(".");
  return i === -1 ? "" : filename.slice(i).toLowerCase();
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Blank lines separate paragraphs; single newlines become line breaks
export function textToHtml(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

export function titleFromFilename(filename: string): string {
  const base = filename.replace(/\.[^.]+$/, "").trim();
  return (base || "Imported document").slice(0, 200);
}

export async function fileToHtml(filename: string, buffer: Buffer): Promise<string> {
  const ext = getExtension(filename);
  if (ext === ".txt") return textToHtml(buffer.toString("utf-8"));
  if (ext === ".md") return await marked.parse(buffer.toString("utf-8"));
  if (ext === ".docx") return (await mammoth.convertToHtml({ buffer })).value;
  throw new Error(`Unsupported file type: ${ext}`);
}