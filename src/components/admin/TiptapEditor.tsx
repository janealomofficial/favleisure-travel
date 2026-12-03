"use client";

import React, { useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExt from "@tiptap/extension-image";
import LinkExt from "@tiptap/extension-link";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import Youtube from "@tiptap/extension-youtube";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Table as TableIcon,
  Video,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { ImageUploader } from "./ImageUploader";
import { cn } from "@/lib/utils";

export function TiptapEditor({
  initialHtml = "",
  onChange,
}: {
  initialHtml?: string;
  onChange: (payload: { json: Record<string, unknown>; html: string }) => void;
}) {
  const [imgModalOpen, setImgModalOpen] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      ImageExt.configure({ HTMLAttributes: { class: "rounded-2xl" } }),
      LinkExt.configure({ openOnClick: false }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      Youtube.configure({ width: 640, height: 360 }),
      Placeholder.configure({ placeholder: "Write your travel story..." }),
    ],
    content: initialHtml,
    immediatelyRender: false,
    onUpdate: ({ editor: ed }) => {
      onChange({
        json: ed.getJSON() as Record<string, unknown>,
        html: ed.getHTML(),
      });
    },
  });

  useEffect(() => {
    if (editor && initialHtml && editor.getHTML() !== initialHtml) {
      editor.commands.setContent(initialHtml, false);
    }
  }, [editor, initialHtml]);

  if (!editor) {
    return <div className="h-64 animate-pulse rounded-2xl bg-mist" />;
  }

  const addLink = () => {
    const prev = editor.getAttributes("link").href || "";
    const url = window.prompt("Enter URL", prev);
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().unsetLink().run();
      return;
    }
    editor.chain().focus().setLink({ href: url }).run();
  };

  const addVideo = () => {
    const url = window.prompt("Enter YouTube video URL");
    if (url) {
      editor.chain().focus().setYoutubeVideo({ src: url }).run();
    }
  };

  const btnClass = (active: boolean) =>
    cn(
      "inline-flex h-9 w-9 items-center justify-center rounded-lg border text-ink transition-colors",
      active ? "border-ink bg-ink text-white" : "border-transparent hover:bg-mist"
    );

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-paper">
      <div
        role="toolbar"
        aria-label="Rich text formatting"
        className="flex flex-wrap items-center gap-1 border-b border-line bg-mist p-2"
      >
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          aria-label="Heading 2"
          className={btnClass(editor.isActive("heading", { level: 2 }))}
        >
          <Heading2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          aria-label="Heading 3"
          className={btnClass(editor.isActive("heading", { level: 3 }))}
        >
          <Heading3 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          aria-label="Bold"
          className={btnClass(editor.isActive("bold"))}
        >
          <Bold className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          aria-label="Italic"
          className={btnClass(editor.isActive("italic"))}
        >
          <Italic className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          aria-label="Bullet list"
          className={btnClass(editor.isActive("bulletList"))}
        >
          <List className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          aria-label="Ordered list"
          className={btnClass(editor.isActive("orderedList"))}
        >
          <ListOrdered className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          aria-label="Blockquote"
          className={btnClass(editor.isActive("blockquote"))}
        >
          <Quote className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={addLink}
          aria-label="Insert link"
          className={btnClass(editor.isActive("link"))}
        >
          <LinkIcon className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setImgModalOpen(true)}
          aria-label="Insert image"
          className={btnClass(false)}
        >
          <ImageIcon className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={addVideo}
          aria-label="Embed YouTube video"
          className={btnClass(false)}
        >
          <Video className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() =>
            editor
              .chain()
              .focus()
              .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
              .run()
          }
          aria-label="Insert table"
          className={btnClass(editor.isActive("table"))}
        >
          <TableIcon className="h-4 w-4" />
        </button>
      </div>

      <EditorContent
        editor={editor}
        className="prose max-w-none p-5 focus:outline-none [&_.ProseMirror]:min-h-[260px] [&_.ProseMirror]:focus:outline-none"
      />

      <Modal
        open={imgModalOpen}
        onClose={() => setImgModalOpen(false)}
        title="Insert inline image"
      >
        <ImageUploader
          onUploaded={({ url, alt }) => {
            editor.chain().focus().setImage({ src: url, alt }).run();
            setImgModalOpen(false);
          }}
        />
      </Modal>
    </div>
  );
}
