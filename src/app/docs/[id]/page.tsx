"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Editor from "@/components/Editor";

type Doc = { id: number; title: string; content_html: string; owner_name: string; access: "owner" | "shared" };
type Share = { id: number; name: string; email: string };
type SaveState = "saved" | "saving" | "unsaved" | "error";

const STATUS_TEXT: Record<SaveState, string> = {
  saved: "All changes saved",
  saving: "Saving…",
  unsaved: "Unsaved changes",
  error: "Save failed. Keep typing to retry.",
};

export default function DocPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [doc, setDoc] = useState<Doc | null>(null);
  const [fatal, setFatal] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [shares, setShares] = useState<Share[]>([]);
  const [shareEmail, setShareEmail] = useState("");
  const [shareMsg, setShareMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingHtml = useRef<string | null>(null);

  useEffect(() => {
    (async () => {
      const res = await fetch(`/api/documents/${id}`);
      if (res.status === 401) { router.push("/"); return; }
      if (!res.ok) {
        setFatal(res.status === 404 ? "Document not found, or you don't have access to it." : "Could not load this document.");
        return;
      }
      const d: Doc = await res.json();
      setDoc(d);
      setTitle(d.title);
      const s = await fetch(`/api/documents/${id}/share`);
      if (s.ok) setShares((await s.json()).shares);
    })();
  }, [id, router]);

  const saveContent = useCallback(async (html: string, keepalive = false) => {
    setSaveState("saving");
    try {
      const res = await fetch(`/api/documents/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content_html: html }),
        keepalive,
      });
      if (!res.ok) throw new Error((await res.json()).error);
      if (pendingHtml.current === html) pendingHtml.current = null;
      setSaveState(pendingHtml.current ? "unsaved" : "saved");
    } catch {
      setSaveState("error");
    }
  }, [id]);

  // Debounced autosave: save 800 ms after the user stops typing
  const handleChange = useCallback((html: string) => {
    pendingHtml.current = html;
    setSaveState("unsaved");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (pendingHtml.current !== null) saveContent(pendingHtml.current);
    }, 800);
  }, [saveContent]);

  // Flush unsaved edits when navigating away inside the app
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
    if (pendingHtml.current !== null) saveContent(pendingHtml.current, true);
  }, [saveContent]);

  // Warn before closing the tab with unsaved edits
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (pendingHtml.current !== null) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  async function saveTitle() {
    if (!doc) return;
    const t = title.trim();
    if (!t) { setTitle(doc.title); setNotice("Title can't be empty."); return; }
    if (t === doc.title) return;
    const res = await fetch(`/api/documents/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: t }),
    });
    if (res.ok) { setDoc({ ...doc, title: t }); setNotice(null); }
    else { setTitle(doc.title); setNotice((await res.json()).error ?? "Could not rename."); }
  }

  async function share(e: React.FormEvent) {
    e.preventDefault();
    setShareMsg(null);
    const res = await fetch(`/api/documents/${id}/share`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: shareEmail }),
    });
    const data = await res.json();
    if (!res.ok) { setShareMsg({ ok: false, text: data.error }); return; }
    setShares(data.shares);
    setShareEmail("");
    setShareMsg({ ok: true, text: "Shared." });
  }

  async function deleteDoc() {
    if (!doc || !window.confirm(`Delete "${doc.title}"? This can't be undone.`)) return;
    // Cancel any pending autosave so we don't try to save a deleted document
    if (timer.current) clearTimeout(timer.current);
    pendingHtml.current = null;
    const res = await fetch(`/api/documents/${id}`, { method: "DELETE" });
    if (res.ok) { router.push("/"); return; }
    const data = await res.json().catch(() => ({}));
    setNotice(data.error ?? `Delete failed (error ${res.status})`);
  }

  if (fatal) {
    return (
      <main className="mx-auto max-w-3xl p-8">
        <p className="mb-4 text-red-600">{fatal}</p>
        <Link href="/" className="underline">← Back to documents</Link>
      </main>
    );
  }
  if (!doc) return <main className="mx-auto max-w-3xl p-8 text-slate-500">Loading…</main>;

  return (
    <main className="mx-auto max-w-5xl p-6">
      <div className="mb-4 flex items-center justify-between">
        <Link href="/" className="text-sm text-slate-600 hover:underline">← All documents</Link>
        <span className={`text-sm ${saveState === "error" ? "text-red-600" : "text-slate-500"}`}>
          {STATUS_TEXT[saveState]}
        </span>
      </div>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onBlur={saveTitle}
        onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
        maxLength={200}
        aria-label="Document title"
        className="mb-1 w-full rounded bg-transparent px-1 text-3xl font-bold outline-none focus:ring-2 focus:ring-slate-300"
      />
      <p className="mb-4 px-1 text-sm text-slate-500">
        {doc.access === "owner" ? "You own this document" : `Shared with you by ${doc.owner_name}`}
      </p>
      {notice && <p className="mb-2 text-sm text-red-600">{notice}</p>}

      <div className="grid gap-6 md:grid-cols-[1fr_260px]">
        <Editor initialHtml={doc.content_html} onChange={handleChange} />

        <aside className="h-fit rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="mb-2 font-semibold">Sharing</h2>
          <p className="mb-3 text-sm text-slate-600">
            Owner: {doc.access === "owner" ? "You" : doc.owner_name}
          </p>

          {doc.access === "owner" ? (
            <form onSubmit={share} className="mb-4 space-y-2">
              <input
                type="email"
                required
                value={shareEmail}
                onChange={(e) => setShareEmail(e.target.value)}
                placeholder="bob@ajaia.test"
                aria-label="Email to share with"
                className="w-full rounded border border-slate-300 px-2 py-1.5 text-sm"
              />
              <button type="submit" className="w-full rounded bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-700">
                Share
              </button>
              {shareMsg && (
                <p className={`text-sm ${shareMsg.ok ? "text-green-700" : "text-red-600"}`}>{shareMsg.text}</p>
              )}
            </form>
          ) : (
            <p className="mb-4 text-sm text-slate-500">Only the owner can share this document.</p>
          )}

          <h3 className="mb-1 text-sm font-medium">People with access</h3>
          {shares.length === 0 ? (
            <p className="text-sm text-slate-500">Only the owner.</p>
          ) : (
            <ul className="space-y-1">
              {shares.map((s) => (
                <li key={s.id} className="text-sm">
                  {s.name} <span className="text-slate-500">({s.email})</span>
                </li>
              ))}
            </ul>
          )}
           {doc.access === "owner" && (
            <button
              type="button"
              onClick={deleteDoc}
              className="mt-6 w-full rounded border border-red-200 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50"
            >
              Delete document
            </button>
          )}
        </aside>
      </div>
    </main>
  );
}