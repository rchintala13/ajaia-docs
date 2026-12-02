"use client";

import { useEditor, EditorContent, type Editor as TiptapEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

type Props = { initialHtml: string; onChange: (html: string) => void };

export default function Editor({ initialHtml, onChange }: Props) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: initialHtml,
    immediatelyRender: false, // avoids Next.js hydration mismatch
    shouldRerenderOnTransaction: true, // keeps toolbar active states in sync
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  if (!editor) return <div className="p-8 text-slate-500">Loading editor…</div>;

  return (
    <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
      <Toolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}

function Toolbar({ editor }: { editor: TiptapEditor }) {
  const items = [
    { label: "B", title: "Bold (Ctrl+B)", cls: "font-bold",
      active: editor.isActive("bold"), run: () => editor.chain().focus().toggleBold().run() },
    { label: "I", title: "Italic (Ctrl+I)", cls: "italic",
      active: editor.isActive("italic"), run: () => editor.chain().focus().toggleItalic().run() },
    { label: "U", title: "Underline (Ctrl+U)", cls: "underline",
      active: editor.isActive("underline"), run: () => editor.chain().focus().toggleUnderline().run() },
    { label: "H1", title: "Heading 1", cls: "",
      active: editor.isActive("heading", { level: 1 }), run: () => editor.chain().focus().toggleHeading({ level: 1 }).run() },
    { label: "H2", title: "Heading 2", cls: "",
      active: editor.isActive("heading", { level: 2 }), run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { label: "H3", title: "Heading 3", cls: "",
      active: editor.isActive("heading", { level: 3 }), run: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
    { label: "• List", title: "Bulleted list", cls: "",
      active: editor.isActive("bulletList"), run: () => editor.chain().focus().toggleBulletList().run() },
    { label: "1. List", title: "Numbered list", cls: "",
      active: editor.isActive("orderedList"), run: () => editor.chain().focus().toggleOrderedList().run() },
  ];

  const base = "rounded px-2.5 py-1 text-sm disabled:opacity-40";

  return (
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-1 rounded-t-lg border-b border-slate-200 bg-white p-2">
      {items.map((i) => (
        <button
          key={i.title}
          type="button"
          title={i.title}
          aria-label={i.title}
          aria-pressed={i.active}
          onMouseDown={(e) => e.preventDefault()}
          onClick={i.run}
          className={`${base} ${i.cls} ${i.active ? "bg-slate-900 text-white" : "hover:bg-slate-100"}`}
        >
          {i.label}
        </button>
      ))}
      <span className="mx-1 h-5 w-px bg-slate-200" />
      <button type="button" title="Undo (Ctrl+Z)" aria-label="Undo" className={`${base} hover:bg-slate-100`}
        disabled={!editor.can().undo()} onClick={() => editor.chain().focus().undo().run()}>↶</button>
      <button type="button" title="Redo (Ctrl+Shift+Z)" aria-label="Redo" className={`${base} hover:bg-slate-100`}
        disabled={!editor.can().redo()} onClick={() => editor.chain().focus().redo().run()}>↷</button>
    </div>
  );
}