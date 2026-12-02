import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getCurrentUser, errorJson, MAX_CONTENT_BYTES } from "@/lib/server";
import {
  fileToHtml, getExtension, titleFromFilename,
  MAX_UPLOAD_BYTES, SUPPORTED_EXTENSIONS,
} from "@/lib/importers";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return errorJson(401, "Not signed in");

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return errorJson(400, "No file uploaded");

  const ext = getExtension(file.name);
  if (!SUPPORTED_EXTENSIONS.includes(ext)) {
    return errorJson(415, "Unsupported file type. Upload a .txt, .md, or .docx file.");
  }
  if (file.size === 0) return errorJson(400, "The file is empty");
  if (file.size > MAX_UPLOAD_BYTES) return errorJson(413, "File is larger than 2 MB");

  let html: string;
  try {
    html = await fileToHtml(file.name, Buffer.from(await file.arrayBuffer()));
  } catch {
    return errorJson(422, "Could not read this file. Check that it is a valid " + ext + " file.");
  }
  if (!html.trim()) return errorJson(422, "No readable text found in the file");
  if (new TextEncoder().encode(html).length > MAX_CONTENT_BYTES) {
    return errorJson(413, "Imported document is too large");
  }

  const rows = await sql`
    INSERT INTO documents (title, content_html, owner_id)
    VALUES (${titleFromFilename(file.name)}, ${html}, ${user.id})
    RETURNING id`;
  return NextResponse.json({ id: rows[0].id }, { status: 201 });
}