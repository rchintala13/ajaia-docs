"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function ImportButton() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file
    if (!file) return;
    setError(null);
    if (file.size > 2 * 1024 * 1024) { setError("File is larger than 2 MB"); return; }

    setBusy(true);
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/api/import", { method: "POST", body });
    const data = await res.json().catch(() => ({}));
    setBusy(false);

    if (!res.ok) { setError(data.error ?? "Import failed"); return; }
    router.push(`/docs/${data.id}`);
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={busy}
        className="rounded-lg border border-slate-300 bg-white px-4 py-2 hover:border-slate-500 disabled:opacity-50"
      >
        {busy ? "Importing…" : "Import file"}
      </button>
      <input ref={input} type="file" accept=".txt,.md,.docx" onChange={onFile} className="hidden" />
      <p className="mt-1 text-xs text-slate-500">.txt, .md or .docx · max 2 MB · creates a new document</p>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}