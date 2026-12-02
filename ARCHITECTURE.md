# Architecture note

## What I prioritized, and why

With about 4 hours, I aimed for **one coherent, deployed product slice** rather than broad, shallow coverage. In priority order:

1. **A working deployment from the first hour.** I deployed a placeholder app before writing features, so every later change shipped through a known-good pipeline.
2. **An editing experience that feels trustworthy:** formatting that survives a reload, debounced autosave with a visible save status, and no lost edits when navigating away.
3. **Access control that is actually enforced** on the server in every API route, not just hidden in the UI.
4. **Practical file import** that turns common files into editable documents.
5. **Enough engineering quality to review:** validation, clear error messages, unit tests, documentation.

## Stack

| Layer | Choice | Why |
|---|---|---|
| App | Next.js 16 (App Router) + TypeScript | Frontend and API in one repo with one deploy target |
| Editor | Tiptap 3 (StarterKit) | Mature ProseMirror-based editor; bold/italic/underline/headings/lists out of the box |
| Database | Postgres on Neon (free tier) | Hosted and persistent. SQLite was ruled out because Vercel's serverless file system is ephemeral |
| DB access | `@neondatabase/serverless`, parameterized SQL | Three tables don't need an ORM; avoids codegen and build-step risk under time pressure. Tagged-template queries are parameterized, so they are safe from SQL injection |
| Import | `mammoth` (.docx), `marked` (.md), custom (.txt) | Small, well-known converters to HTML |
| Styling | Tailwind CSS 4 | Fast, consistent UI |
| Tests | Vitest | Fast unit tests with no configuration |
| Hosting | Vercel Hobby | Free; deploys on every push |

## Data model

```
users           (id, email UNIQUE, name)
documents       (id, title, content_html, owner_id → users, created_at, updated_at)
document_shares (document_id → documents, user_id → users, PRIMARY KEY (document_id, user_id))
```

## Key design decisions

- **Server-side access control in one place.** Every document route resolves the current user, then calls `loadDocForUser`, which uses the pure function `resolveAccess` (owner / shared / none). A document the user can't access returns **404**, not 403, so its existence isn't revealed. Owner-only actions (share, delete) return **403** for shared users. `resolveAccess` is unit-tested.
- **Content stored as HTML.** Tiptap produces HTML, and the import converters produce HTML, so imported files flow straight into the same format. When a document loads, Tiptap re-parses the HTML through its schema, which drops unsupported tags and attributes. *Tradeoff:* ProseMirror JSON would suit future real-time collaboration or diffing better.
- **Autosave.** Edits are saved 800 ms after typing stops, with an "Unsaved changes / Saving… / All changes saved / Save failed" indicator. Pending edits are flushed when navigating within the app (using `keepalive`), and the browser warns before closing a tab with unsaved changes. Title and content are saved by separate requests so they never overwrite each other.
- **Import creates a new document.** The upload is checked on both the client and the server: extension allowlist (.txt, .md, .docx), non-empty, 2 MB limit. Plain text is HTML-escaped (and unit-tested), and conversion errors return readable messages.
- **Mocked authentication.** A "Sign in as" screen sets an httpOnly cookie containing the user id. This is deliberately **not secure** (anyone could forge the cookie); it keeps the scope on the editor and sharing, as the brief allows.
- **Client components calling JSON API routes.** This keeps a single, explicit place for validation and access checks, and avoids server-rendering complexity in the time available.

## Intentionally deprioritized

Real-time co-editing and presence, comments and suggestion mode, version history, real authentication, viewer/editor role distinctions, removing a share, export, attachments, search and pagination.

## Known limitations

- **Last write wins:** if two users edit the same document at the same time, the later save overwrites the earlier one.
- **Markdown raw HTML** passes through `marked` and is stored as is. It is neutralized when Tiptap parses it, but I would add server-side sanitization (e.g. `sanitize-html`) before trusting stored HTML anywhere else.
- No rate limiting. The `keepalive` flush on navigation is limited by browsers to about 64 KB.

## Next 2–4 hours

1. Viewer vs editor roles, plus removing a share.
2. Real authentication (Auth.js or Supabase Auth).
3. Conflict detection: send `updated_at` with each save and show a "this document changed" banner, or move to Yjs for real-time collaboration.
4. Version history (a snapshots table and a restore button).
5. Server-side HTML sanitization and API integration tests against a test database.
