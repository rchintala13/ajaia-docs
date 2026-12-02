import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import {
  getCurrentUser, errorJson, parseId, loadDocForUser,
  validateTitle, validateContent, MAX_TITLE,
} from "@/lib/server";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const user = await getCurrentUser();
  if (!user) return errorJson(401, "Not signed in");
  const id = parseId((await params).id);
  if (!id) return errorJson(400, "Invalid document id");
  const found = await loadDocForUser(id, user.id);
  if (!found) return errorJson(404, "Document not found");
  return NextResponse.json({ ...found.doc, access: found.access });
}

export async function PATCH(req: Request, { params }: Ctx) {
  const user = await getCurrentUser();
  if (!user) return errorJson(401, "Not signed in");
  const id = parseId((await params).id);
  if (!id) return errorJson(400, "Invalid document id");
  const found = await loadDocForUser(id, user.id);
  if (!found) return errorJson(404, "Document not found");

  const body = await req.json().catch(() => null);
  if (!body || (body.title === undefined && body.content_html === undefined)) {
    return errorJson(400, "Nothing to update");
  }
  if (body.title !== undefined) {
    const title = validateTitle(body.title);
    if (!title) return errorJson(400, `Title must be 1–${MAX_TITLE} characters`);
    await sql`UPDATE documents SET title = ${title}, updated_at = now() WHERE id = ${id}`;
  }
  if (body.content_html !== undefined) {
    const content = validateContent(body.content_html);
    if (content === null) return errorJson(413, "Document is too large to save");
    await sql`UPDATE documents SET content_html = ${content}, updated_at = now() WHERE id = ${id}`;
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const user = await getCurrentUser();
  if (!user) return errorJson(401, "Not signed in");
  const id = parseId((await params).id);
  if (!id) return errorJson(400, "Invalid document id");
  const found = await loadDocForUser(id, user.id);
  if (!found) return errorJson(404, "Document not found");
  if (found.access !== "owner") return errorJson(403, "Only the owner can delete this document");
  await sql`DELETE FROM documents WHERE id = ${id}`;
  return NextResponse.json({ ok: true });
}