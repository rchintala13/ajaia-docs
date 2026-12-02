import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getCurrentUser, errorJson, parseId, loadDocForUser, isEmail } from "@/lib/server";

type Ctx = { params: Promise<{ id: string }> };

async function listShares(docId: number) {
  return sql`
    SELECT u.id, u.name, u.email FROM document_shares s
    JOIN users u ON u.id = s.user_id
    WHERE s.document_id = ${docId} ORDER BY u.name`;
}

export async function GET(_req: Request, { params }: Ctx) {
  const user = await getCurrentUser();
  if (!user) return errorJson(401, "Not signed in");
  const id = parseId((await params).id);
  if (!id) return errorJson(400, "Invalid document id");
  const found = await loadDocForUser(id, user.id);
  if (!found) return errorJson(404, "Document not found");
  return NextResponse.json({ shares: await listShares(id) });
}

export async function POST(req: Request, { params }: Ctx) {
  const user = await getCurrentUser();
  if (!user) return errorJson(401, "Not signed in");
  const id = parseId((await params).id);
  if (!id) return errorJson(400, "Invalid document id");
  const found = await loadDocForUser(id, user.id);
  if (!found) return errorJson(404, "Document not found");
  if (found.access !== "owner") return errorJson(403, "Only the owner can share this document");

  const body = await req.json().catch(() => null);
  if (!isEmail(body?.email)) return errorJson(400, "Enter a valid email address");
  const email = body.email.trim();

  const target = (await sql`SELECT id FROM users WHERE lower(email) = lower(${email})`)[0];
  if (!target) return errorJson(404, "No user with that email. Try bob@ajaia.test or carol@ajaia.test");
  if (target.id === user.id) return errorJson(400, "You already own this document");

  await sql`
    INSERT INTO document_shares (document_id, user_id) VALUES (${id}, ${target.id})
    ON CONFLICT DO NOTHING`;
  return NextResponse.json({ shares: await listShares(id) });
}