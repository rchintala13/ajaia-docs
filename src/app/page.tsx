"use client";

import ImportButton from "@/components/ImportButton";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type User = { id: number; name: string; email: string };
type DocSummary = { id: number; title: string; updated_at: string; owner_name?: string };

export default function Home() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [owned, setOwned] = useState<DocSummary[]>([]);
  const [shared, setShared] = useState<DocSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const s = await fetch("/api/session").then((r) => r.json());
      setUser(s.user);
      setUsers(s.users);
      if (s.user) {
        const res = await fetch("/api/documents");
        const d = await res.json();
        if (!res.ok) throw new Error(d.error ?? "Could not load documents");
        setOwned(d.owned);
        setShared(d.shared);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function signIn(userId: number) {
    setLoading(true);
    await fetch("/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    await load();
  }

  async function signOut() {
    await fetch("/api/session", { method: "DELETE" });
    setUser(null);
    setOwned([]);
    setShared([]);
  }

  async function createDoc() {
    const res = await fetch("/api/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    if (!res.ok) { setError("Could not create document"); return; }
    const { id } = await res.json();
    router.push(`/docs/${id}`);
  }

  if (loading) return <main className="mx-auto max-w-3xl p-8 text-slate-500">Loading…</main>;

  if (!user) {
    return (
      <main className="mx-auto max-w-md p-8">
        <h1 className="mb-2 text-2xl font-bold">Ajaia Docs</h1>
        <p className="mb-6 text-slate-600">
          Demo sign-in: pick a seeded user. Authentication is mocked (no passwords) to keep scope on the editor and sharing.
        </p>
        <div className="space-y-2">
          {users.map((u) => (
            <button
              key={u.id}
              onClick={() => signIn(u.id)}
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-left hover:border-slate-400"
            >
              <div className="font-medium">{u.name}</div>
              <div className="text-sm text-slate-500">{u.email}</div>
            </button>
          ))}
        </div>
        {error && <p className="mt-4 text-red-600">{error}</p>}
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl p-8">
      <header className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Ajaia Docs</h1>
        <div className="text-sm text-slate-600">
          Signed in as <b>{user.name}</b> ·{" "}
          <button onClick={signOut} className="underline hover:text-slate-900">Switch user</button>
        </div>
      </header>

      <div className="mb-8 flex flex-wrap items-start gap-3">
        <button onClick={createDoc} className="rounded-lg bg-slate-900 px-4 py-2 text-white hover:bg-slate-700">
          + New document
        </button>
        <ImportButton />
      </div>

      {error && <p className="mb-4 text-red-600">{error}</p>}

      <DocList title="My documents" docs={owned} empty="No documents yet. Create one or import a file." />
      <DocList title="Shared with me" docs={shared} empty="Nothing has been shared with you yet." />
    </main>
  );
}

function DocList({ title, docs, empty }: { title: string; docs: DocSummary[]; empty: string }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      {docs.length === 0 ? (
        <p className="text-sm text-slate-500">{empty}</p>
      ) : (
        <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {docs.map((d) => (
            <li key={d.id}>
              <Link href={`/docs/${d.id}`} className="flex items-center justify-between px-4 py-3 hover:bg-slate-50">
                <span className="font-medium">{d.title}</span>
                <span className="flex items-center gap-3 text-xs text-slate-500">
                  {d.owner_name ? (
                    <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-800">Shared by {d.owner_name}</span>
                  ) : (
                    <span className="rounded bg-slate-100 px-2 py-0.5">Owner</span>
                  )}
                  {new Date(d.updated_at).toLocaleString()}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}