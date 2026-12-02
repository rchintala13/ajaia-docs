# Ajaia Docs — a lightweight collaborative document editor

**Live app:** https://ajaia-docs-six-lovat.vercel.app

**Demo accounts (mocked sign-in, no passwords):** pick a user on the sign-in screen.

| User  | Email             |
|-------|-------------------|
| Alice | alice@ajaia.test  |
| Bob   | bob@ajaia.test    |
| Carol | carol@ajaia.test  |

## What it does

- **Documents:** create, rename, edit in the browser, autosave, reopen.
- **Rich text:** bold, italic, underline, headings (H1–H3), bulleted and numbered lists, undo/redo. Keyboard shortcuts work (Ctrl+B / Ctrl+I / Ctrl+U).
- **File import:** upload a **.txt, .md, or .docx** file (max **2 MB**) and it becomes a new editable document. Other file types are rejected with a clear message.
- **Sharing:** the owner shares a document by email. The home page separates **My documents** from **Shared with me**. Shared users can open and edit; only the owner can share or delete.
- **Persistence:** documents, formatting, and shares are stored in Postgres and survive refreshes and redeploys.

## Try the sharing flow (about 2 minutes)

1. Sign in as **Alice** → **+ New document** → type and format some text → rename it.
2. In the **Sharing** panel, enter `bob@ajaia.test` → **Share**.
3. **← All documents** → **Switch user** → **Bob**. The document appears under **Shared with me** with a "Shared by Alice" tag.
4. **Switch user** → **Carol**, then paste the document's URL (e.g. `/docs/1`). Carol sees "Document not found, or you don't have access to it."
5. Back as Alice, click **Import file** and choose a file from the `samples/` folder.

## Run locally

**Prerequisites:** Node.js 20+ and a Postgres database (a free [Neon](https://neon.tech) project works).

```bash
git clone <repo-url>
cd ajaia-docs
npm install

# Add your database connection string
echo 'DATABASE_URL="postgresql://USER:PASSWORD@HOST/DB?sslmode=require"' > .env

# Create tables and seed Alice, Bob and Carol (safe to re-run)
npx tsx scripts/setup-db.ts

npm run dev      # http://localhost:3000
npm test         # 11 unit tests (access control + file import)
```

## Project structure

```
scripts/setup-db.ts                     Creates tables and seeds demo users
samples/                                Sample .docx / .md / .txt files for import testing
src/app/page.tsx                        Sign-in screen and document list
src/app/docs/[id]/page.tsx              Editor page: title, autosave, sharing panel
src/components/Editor.tsx               Tiptap editor and formatting toolbar
src/components/ImportButton.tsx         File upload UI
src/app/api/session/route.ts            Mocked sign-in (cookie)
src/app/api/documents/route.ts          List and create documents
src/app/api/documents/[id]/route.ts     Read, update, delete a document
src/app/api/documents/[id]/share/route.ts  List shares, share by email
src/app/api/import/route.ts             File upload → new document
src/lib/access.ts                       Access rule (owner / shared / none)
src/lib/server.ts                       Session, validation, access-checked loading
src/lib/importers.ts                    .txt / .md / .docx → HTML conversion
src/lib/*.test.ts                       Unit tests
```

## Deployment

Deployed on **Vercel** (Hobby plan) with a **Neon Postgres** database connected through Vercel's environment variables. Every push to `main` redeploys. Neither service requires reviewers to pay for anything.

See `ARCHITECTURE.md` for design decisions and `AI_WORKFLOW.md` for how AI tools were used.