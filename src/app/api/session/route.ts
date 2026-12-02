import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { sql } from "@/lib/db";
import { getCurrentUser, errorJson, SESSION_COOKIE } from "@/lib/server";

export async function GET() {
  const user = await getCurrentUser();
  const users = await sql`SELECT id, email, name FROM users ORDER BY id`;
  return NextResponse.json({ user, users });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const id = Number(body?.userId);
  if (!Number.isInteger(id)) return errorJson(400, "userId is required");
  const rows = await sql`SELECT id FROM users WHERE id = ${id}`;
  if (rows.length === 0) return errorJson(404, "User not found");
  const store = await cookies();
  store.set(SESSION_COOKIE, String(id), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  return NextResponse.json({ ok: true });
}