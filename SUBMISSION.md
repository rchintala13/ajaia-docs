# Submission: Rohit Chintala, AI-Native Full Stack Developer Assignment

## Links

- **Live app:** https://ajaia-docs-six-lovat.vercel.app
- **Walkthrough video:** https://www.loom.com/share/d09f58a4ff9541bf92af79e5e9d4b310
- **Source code:** https://github.com/rchintala13/ajaia-docs
- **Google Drive folder:** https://drive.google.com/drive/folders/1WSaIWLeEqmbazCNdPcde82BiM4v7faUr?usp=sharing

## Test accounts

Mocked sign-in with no passwords: choose a user on the first screen.

- Alice (alice@ajaia.test) owns the demo documents
- Bob (bob@ajaia.test) is a share recipient
- Carol (carol@ajaia.test) has no access, for checking denial

## What's in this folder

| Item | Description |
|---|---|
| `source-code.zip` | Full source code (without `node_modules` and `.env`) |
| `README.md` | Features, local setup and run instructions, project structure |
| `ARCHITECTURE.md` | What I prioritized and why, design decisions, tradeoffs, next steps |
| `AI_WORKFLOW.md` | AI tools used, where they helped, what I changed or rejected, how I verified |
| `SUBMISSION.md` | This file |
| `video-link.txt` | Walkthrough video URL |
| `screenshots/` | App screenshots and the unit test run |

## Run locally

```bash
git clone <repo-url> && cd ajaia-docs
npm install
echo 'DATABASE_URL="postgresql://..."' > .env   # any Postgres; Neon free tier works
npx tsx scripts/setup-db.ts                       # creates tables + seeds Alice, Bob, Carol
npm run dev                                       # http://localhost:3000
npm test                                          # 11 unit tests
```

## Status

### Working end to end (local and deployed)

- Create, rename, edit, autosave, and reopen documents
- Rich text: bold, italic, underline, H1–H3, bulleted and numbered lists, undo/redo
- Import .txt / .md / .docx (2 MB max) as a new document, with clear errors for other types
- Sharing by email, with My documents and Shared with me shown separately; only the owner can share or delete
- Access enforced on the server: users without access get a 404
- Persistence in Postgres (Neon)
- 11 passing unit tests (`npm test`)
- Owners can delete documents (shares are removed with them).

### Incomplete or intentionally out of scope

Real authentication (mocked by design), real-time collaboration, comments, version history, viewer/editor roles, removing a share, export.

### What I would build next with another 2–4 hours

1. Viewer/editor roles and removing a share
2. Real authentication
3. Conflict detection or real-time collaboration (Yjs)
4. Version history
5. Server-side HTML sanitization and API integration tests

## Time spent

About 4 hours, within the timer.
