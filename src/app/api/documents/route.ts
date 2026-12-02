import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getCurrentUser, errorJson, validateTitle, MAX_TITLE } from "@/lib/server";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return errorJson(401, "Not signed in");
  const owned = await sql`
    SELECT id, title, updated_at FROM documents
    WHERE owner_id = ${user.id} ORDER BY updated_at DESC`;
  const shared = await sql`
    SELECT d.id, d.title, d.updated_at, u.name AS owner_name
    FROM document_shares s
    JOIN documents d ON d.id = s.document_id
    JOIN users u ON u.id = d.owner_id
    WHERE s.user_id = ${user.id} ORDER BY d.updated_at DESC`;
  return NextResponse.json({ owned, shared });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return errorJson(401, "Not signed in");
  const body = await req.json().catch(() => ({}));
  const title = body?.title === undefined ? "Untitled document" : validateTitle(body.title);
  if (!title) return errorJson(400, `Title must be 1–${MAX_TITLE} characters`);
  const rows = await sql`
    INSERT INTO documents (title, owner_id) VALUES (${title}, ${user.id}) RETURNING id`;
  return NextResponse.json({ id: rows[0].id }, { status: 201 });
}