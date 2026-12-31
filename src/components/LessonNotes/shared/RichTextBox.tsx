"use client";

import { Bold, Heading1, Heading2, ImagePlus, Italic, List, ListOrdered, Table2, Underline } from "lucide-react";
import { ReactNode, useRef } from "react";

import { toast } from "@/components/Toast";
import { RichEditorContent, useRichEditor } from "@/components/ui/rich-text-editor";
import { useIsClient } from "@/hooks/useIsClient";
import { cn } from "@/lib/utils";

import { cleanHtml } from "../richText";

const TABLE_COLUMNS = 3;
const TABLE_ROWS = 3;

const newTable = () => {
  const row = (tag: string) => `<tr>${`<${tag}><br></${tag}>`.repeat(TABLE_COLUMNS)}</tr>`;
  return `<table><tbody>${row("th")}${row("td").repeat(TABLE_ROWS - 1)}</tbody></table><p><br></p>`;
};

type TableChange = "addRow" | "addColumn" | "removeRow" | "removeColumn" | "removeTable";

const TABLE_CHANGES: { change: TableChange; label: string }[] = [
  { change: "addRow", label: "Add row" },
  { change: "addColumn", label: "Add column" },
  { change: "removeRow", label: "Remove row" },
  { change: "removeColumn", label: "Remove column" },
  { change: "removeTable", label: "Remove table" },
];

const changeTable = (cell: HTMLTableCellElement, change: TableChange) => {
  const table = cell.closest("table");
  const row = cell.closest("tr");
  if (!table || !row) return;
  const column = cell.cellIndex;

  if (change === "addRow") {
    const added = table.insertRow(row.rowIndex + 1);
    Array.from(row.cells).forEach(() => (added.insertCell().innerHTML = "<br>"));
  }
  if (change === "addColumn") {
    Array.from(table.rows).forEach(({ cells }) => {
      const beside = cells[Math.min(column, cells.length - 1)];
      const added = document.createElement(beside?.tagName ?? "td");
      added.innerHTML = "<br>";
      beside?.after(added);
    });
  }
  if (change === "removeRow") row.remove();
  if (change === "removeColumn") Array.from(table.rows).forEach(item => item.cells[column]?.remove());
  if (change === "removeTable" || !table.querySelector("td, th")) table.remove();
};

type ToolProps = { label: string; active?: boolean; onClick: () => void; children: ReactNode };

const Tool = ({ label, active, onClick, children }: ToolProps) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    aria-pressed={active}
    // Keeps the cursor where the teacher was typing.
    onMouseDown={event => event.preventDefault()}
    onClick={onClick}
    className={cn(
      "text-text-subtle flex size-9 cursor-pointer items-center justify-center rounded-lg [&_svg]:size-4",
      active ? "bg-bg-state-soft text-text-default" : "hover:bg-bg-state-soft",
    )}
  >
    {children}
  </button>
);

type Props = { label: string; value: string; placeholder?: string; onChange: (html: string) => void };

/** A writing box with headings, lists, tables and pictures. It reads `value` only when it first opens. */
export const RichTextBox = (props: Props) =>
  // Cleaning saved text needs a browser, so the box appears once the page has started.
  useIsClient() ? <Box {...props} /> : <div className="border-border-darker h-56 rounded-xl border" />;

const Box = ({ label, value, placeholder = "", onChange }: Props) => {
  const pictureInput = useRef<HTMLInputElement>(null);
  const editor = useRichEditor({ onUpdate: onChange, placeholder });
  const { isActive } = editor;

  /** Remembers where to insert. A box nobody has clicked in yet gets it at the end. */
  const markPlace = () => {
    const box = editor.editorRef.current;
    const selection = window.getSelection();
    if (box && !box.contains(selection?.anchorNode ?? null)) {
      box.focus();
      selection?.selectAllChildren(box);
      selection?.collapseToEnd();
    }
    editor.saveSelection();
  };

  const updateTable = (change: TableChange) => {
    const box = editor.editorRef.current;
    const place = window.getSelection()?.anchorNode;
    const cell = (place instanceof Element ? place : place?.parentElement)?.closest<HTMLTableCellElement>("td, th");
    if (!box || !cell || !box.contains(cell)) return;
    changeTable(cell, change);
    box.dispatchEvent(new Event("input", { bubbles: true }));
  };

  /** Pictures stay in this browser tab until there is a lesson notes API to upload them to. */
  const addPicture = (file: File) => editor.insertImage(URL.createObjectURL(file), file.name.replace(/[<>"&]/g, ""));

  const paste = (event: React.ClipboardEvent) => {
    const html = event.clipboardData.getData("text/html");
    const picture = Array.from(event.clipboardData.files).find(file => file.type.startsWith("image/"));
    if (!html && !picture) return;
    event.preventDefault();
    editor.saveSelection();
    if (!html && picture) return addPicture(picture);

    const clean = cleanHtml(html);
    editor.insertHTML(clean);
    const lost = (html.match(/<img\b/gi)?.length ?? 0) - (clean.match(/<img\b/gi)?.length ?? 0);
    if (lost > 0) toast({ title: "Pictures did not come with the text", description: "Add them again with the picture button.", type: "warning" });
  };

  return (
    <div className="border-border-darker bg-bg-default focus-within:border-border-highlight min-w-0 overflow-hidden rounded-xl border">
      <div role="toolbar" aria-label={`Format ${label}`} className="border-border-default flex flex-wrap items-center gap-0.5 border-b p-1.5">
        <Tool label="Heading" active={isActive("H3")} onClick={() => editor.toggleHeading("H3")}>
          <Heading1 />
        </Tool>
        <Tool label="Small heading" active={isActive("H4")} onClick={() => editor.toggleHeading("H4")}>
          <Heading2 />
        </Tool>
        <Tool label="Bold" active={isActive("bold")} onClick={editor.toggleBold}>
          <Bold />
        </Tool>
        <Tool label="Italic" active={isActive("italic")} onClick={editor.toggleItalic}>
          <Italic />
        </Tool>
        <Tool label="Underline" active={isActive("underline")} onClick={editor.toggleUnderline}>
          <Underline />
        </Tool>
        <Tool label="Bulleted list" active={isActive("bulletList")} onClick={editor.toggleBulletList}>
          <List />
        </Tool>
        <Tool label="Numbered list" active={isActive("orderedList")} onClick={editor.toggleOrderedList}>
          <ListOrdered />
        </Tool>
        <Tool
          label="Add table"
          onClick={() => {
            markPlace();
            editor.insertHTML(newTable());
          }}
        >
          <Table2 />
        </Tool>
        <Tool
          label="Add picture"
          onClick={() => {
            markPlace();
            pictureInput.current?.click();
          }}
        >
          <ImagePlus />
        </Tool>
      </div>
      {isActive("TABLE") && (
        <div role="toolbar" aria-label="Change the table" className="border-border-default bg-bg-muted flex flex-wrap gap-1 border-b p-1.5">
          {TABLE_CHANGES.map(({ change, label: name }) => (
            <button
              key={change}
              type="button"
              onMouseDown={event => event.preventDefault()}
              onClick={() => updateTable(change)}
              className="text-text-subtle hover:bg-bg-state-soft h-8 cursor-pointer rounded-lg px-2.5 text-xs font-medium"
            >
              {name}
            </button>
          ))}
        </div>
      )}
      <div onPaste={paste}>
        <RichEditorContent
          editor={editor}
          label={label}
          initialContent={cleanHtml(value)}
          className="tiptap-editor text-text-default max-h-140 min-h-44 overflow-auto px-3 py-2 text-sm leading-6 wrap-anywhere"
        />
      </div>
      <input
        ref={pictureInput}
        type="file"
        accept="image/*"
        hidden
        onChange={event => {
          const file = event.target.files?.[0];
          if (file) addPicture(file);
          event.target.value = "";
        }}
      />
    </div>
  );
};
