import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { sql } from "./db";
import { resolveAccess } from "./access";

export const SESSION_COOKIE = "uid";
export const MAX_TITLE = 200;
export const MAX_CONTENT_BYTES = 1_000_000;

export type User = { id: number; email: string; name: string };

export function errorJson(status: number, message: string) {
  return NextResponse.json({ error: message }, { status });
}

export async function getCurrentUser(): Promise<User | null> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE)?.value;
  const id = Number(raw);
  if (!raw || !Number.isInteger(id)) return null;
  const rows = await sql`SELECT id, email, name FROM users WHERE id = ${id}`;
  return (rows[0] as User) ?? null;
}

export function parseId(raw: string): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export function validateTitle(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t.length >= 1 && t.length <= MAX_TITLE ? t : null;
}

export function validateContent(v: unknown): string | null {
  if (typeof v !== "string") return null;
  return new TextEncoder().encode(v).length <= MAX_CONTENT_BYTES ? v : null;
}

export function isEmail(v: unknown): v is string {
  return typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}

// Returns null if the doc doesn't exist OR the user has no access (404 either way, so we don't leak existence)
export async function loadDocForUser(docId: number, userId: number) {
  const rows = await sql`
    SELECT d.id, d.title, d.content_html, d.owner_id, u.name AS owner_name, d.updated_at
    FROM documents d JOIN users u ON u.id = d.owner_id
    WHERE d.id = ${docId}`;
  const doc = rows[0];
  if (!doc) return null;
  const shares = await sql`SELECT user_id FROM document_shares WHERE document_id = ${docId}`;
  const access = resolveAccess(userId, doc.owner_id, shares.map((s) => s.user_id));
  if (!access) return null;
  return { doc, access };
}