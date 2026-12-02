# AI workflow note



## Tools used

- **Claude (claude.ai chat)** for scoping and the time plan, stack choice, first drafts of the code, interpreting error logs, test cases, and first drafts of these documents.
- **VS Code (on Ubuntu/WSL), the terminal, and the browser** for running, testing, and verifying everything myself.

I pasted and reviewed each generated file rather than letting an agent write to the repo, so I read every line that went into it.

## Where AI materially sped up my work

- **Scoping:** a time-boxed plan with explicit cuts in the first 10 minutes, which kept me on schedule.
- **Frontend and Next.js boilerplate:** route handlers, the Tiptap toolbar, and Tailwind layouts. These are outside my main background (ML and engineering research, mostly Python), and AI let me move at a full-stack pace while I stayed responsible for the decisions.
- **Debugging:** turning Next.js server-log messages into specific fixes quickly.
- **Test cases and documentation drafts.**

## AI output I changed or rejected

1. **ORM:** the first plan used Prisma. I dropped it for parameterized SQL with the Neon driver, because the latest Prisma major version changed its configuration and three tables don't justify an ORM's build-step risk on a 4-hour clock.
2. **Storage:** I ruled out SQLite, a common AI default, because Vercel's serverless file system doesn't persist, and used hosted Postgres instead.
3. **Scaffold defaults:** the Next.js scaffold command silently skipped Tailwind setup (no PostCSS config). I caught it because the page rendered unstyled, and added the config. I also turned off the scaffold's experimental Cache Components so the data flow stayed simple.
4. **Layout bug:** the generated `mx-auto` page wrapper collapsed inside the template's flex `<body>`, squashing the header. I spotted it visually and fixed it with a full-width rule.
5. **Error handling:** the generated client code assumed every server response was JSON. When the share route failed (its file had been saved empty, so the server returned 405 "No HTTP methods exported"), the page crashed. I fixed the route and made the client fall back to a readable message with the status code.
6. **Access control:** I required access checks to live on the server in every route, returning 404 for inaccessible documents, rather than only hiding buttons in the UI.

## How I verified correctness, UX quality, and reliability

- **End-to-end checks, locally and on the live deployment:** Alice creates, formats, renames, and reloads a document; shares it with Bob; Bob sees it under "Shared with me" and opens it; Carol gets "not found" from the direct URL; .docx, .md, and .txt imports render correctly; a .pdf is rejected with a clear message.
- **Server logs** to confirm the status codes (200 / 403 / 404 / 405) matched what I expected.
- **11 Vitest unit tests:** access rules (owner, shared, stranger), import conversion including a real .docx fixture, HTML escaping of plain-text uploads, and rejection of unsupported types.
- **UX checks:** toolbar active states, the save-status indicator, and the empty and error states.

## Takeaway

AI was fastest at producing plausible code. My value was in choosing the scope, catching where plausible was not correct (scaffold defaults, error paths, layout), and verifying everything on the deployed build.
