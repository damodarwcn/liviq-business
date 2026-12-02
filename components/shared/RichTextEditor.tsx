"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Redo,
  RemoveFormatting,
  Strikethrough,
  Table as TableIcon,
  Underline,
  Undo,
  Upload,
  X,
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: string;
}

const FONT_FAMILIES = [
  "Inter",
  "Arial",
  "Georgia",
  "Times New Roman",
  "Courier New",
  "Verdana",
];

const FONT_SIZES = [
  { label: "12px", value: "2" },
  { label: "14px", value: "3" },
  { label: "18px", value: "4" },
  { label: "24px", value: "5" },
  { label: "32px", value: "6" },
];

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Start writing...",
  minHeight = "260px",
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const savedRangeRef = useRef<Range | null>(null);

  const [showSource, setShowSource] = useState(false);
  const [tableOpen, setTableOpen] = useState(false);
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);

  // Active button states
  const [activeFormats, setActiveFormats] = useState<Record<string, boolean>>({});

  // Hyperlink modal state
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("https://");
  const [linkText, setLinkText] = useState("");
  const [linkNewTab, setLinkNewTab] = useState(true);

  // Image modal state
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [imageTab, setImageTab] = useState<"upload" | "url">("upload");
  const [imageUrl, setImageUrl] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value && !showSource) {
      editorRef.current.innerHTML = value || "";
    }
  }, [value, showSource]);

  const updateActiveFormats = useCallback(() => {
    if (typeof document === "undefined") return;
    const cmds = [
      "bold",
      "italic",
      "underline",
      "strikeThrough",
      "insertUnorderedList",
      "insertOrderedList",
      "justifyLeft",
      "justifyCenter",
      "justifyRight",
      "justifyFull",
    ];
    const next: Record<string, boolean> = {};
    for (const cmd of cmds) {
      try {
        next[cmd] = document.queryCommandState(cmd);
      } catch {
        next[cmd] = false;
      }
    }
    setActiveFormats(next);
  }, []);

  useEffect(() => {
    const handler = () => updateActiveFormats();
    document.addEventListener("selectionchange", handler);
    return () => document.removeEventListener("selectionchange", handler);
  }, [updateActiveFormats]);

  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const restoreSelection = () => {
    const sel = window.getSelection();
    if (sel && savedRangeRef.current) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
  };

  const exec = (command: string, commandValue?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, commandValue);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
    updateActiveFormats();
  };

  const insertTable = () => {
    let html =
      '<table style="width:100%;border-collapse:collapse;margin:12px 0;"><tbody>';
    for (let r = 0; r < rows; r++) {
      html += "<tr>";
      for (let c = 0; c < cols; c++) {
        const tag = r === 0 ? "th" : "td";
        const bg = r === 0 ? "background:#f8fafc;font-weight:600;" : "";
        html += `<${tag} style="border:1px solid #cbd5e1;padding:8px 10px;${bg}">${
          r === 0 ? `Header ${c + 1}` : "Cell"
        }</${tag}>`;
      }
      html += "</tr>";
    }
    html += "</tbody></table><p><br/></p>";
    exec("insertHTML", html);
    setTableOpen(false);
  };

  const openLinkModal = () => {
    saveSelection();
    const sel = window.getSelection();
    setLinkText(sel?.toString() || "");
    setLinkUrl("https://");
    setLinkModalOpen(true);
  };

  const handleInsertLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkUrl.trim()) return;
    editorRef.current?.focus();
    restoreSelection();
    const label = linkText.trim() || linkUrl.trim();
    const target = linkNewTab ? ' target="_blank" rel="noopener noreferrer"' : "";
    const html = `<a href="${linkUrl.trim()}"${target} style="color:#2563eb;text-decoration:underline;">${label}</a>`;
    document.execCommand("insertHTML", false, html);
    if (editorRef.current) onChange(editorRef.current.innerHTML);
    setLinkModalOpen(false);
  };

  const openImageModal = () => {
    saveSelection();
    setImageUrl("");
    setImagePreview(null);
    setImageTab("upload");
    setImageModalOpen(true);
  };

  const handleImageFileChange = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleInsertImage = (e: React.FormEvent) => {
    e.preventDefault();
    const src = imageTab === "upload" ? imagePreview : imageUrl.trim();
    if (!src) return;
    editorRef.current?.focus();
    restoreSelection();
    const html = `<img src="${src}" alt="Inserted image" style="max-width:100%;height:auto;margin:8px 0;" />`;
    document.execCommand("insertHTML", false, html);
    if (editorRef.current) onChange(editorRef.current.innerHTML);
    setImageModalOpen(false);
  };

  return (
    <div className="border border-slate-200 rounded-xl bg-white overflow-hidden">
      {/* Scoped styles so Tailwind Preflight never strips bullets, headings, blockquotes, or tables */}
      <style>{`
        .liviq-rte ul { list-style-type: disc; padding-left: 1.5rem; margin: 0.5rem 0; }
        .liviq-rte ol { list-style-type: decimal; padding-left: 1.5rem; margin: 0.5rem 0; }
        .liviq-rte li { margin: 0.25rem 0; }
        .liviq-rte h1 { font-size: 1.75rem; font-weight: 700; margin: 0.5rem 0; }
        .liviq-rte h2 { font-size: 1.375rem; font-weight: 700; margin: 0.5rem 0; }
        .liviq-rte h3 { font-size: 1.125rem; font-weight: 600; margin: 0.5rem 0; }
        .liviq-rte blockquote { border-left: 3px solid #cbd5e1; padding-left: 0.75rem; color: #475569; margin: 0.5rem 0; font-style: italic; }
        .liviq-rte a { color: #2563eb; text-decoration: underline; }
        .liviq-rte table { width: 100%; border-collapse: collapse; margin: 0.75rem 0; }
        .liviq-rte th, .liviq-rte td { border: 1px solid #cbd5e1; padding: 6px 10px; }
      `}</style>

      {/* Toolbar */}
      <div className="p-2 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center gap-1 relative">
        <select
          onChange={(e) => exec("formatBlock", e.target.value)}
          defaultValue="P"
          className="h-8 px-2 text-xs bg-white border border-slate-200 rounded-md text-slate-700 focus:outline-none"
        >
          <option value="P">Paragraph</option>
          <option value="H1">Heading 1</option>
          <option value="H2">Heading 2</option>
          <option value="H3">Heading 3</option>
          <option value="H4">Heading 4</option>
        </select>

        <select
          onChange={(e) => exec("fontName", e.target.value)}
          defaultValue="Inter"
          className="h-8 px-2 text-xs bg-white border border-slate-200 rounded-md text-slate-700 focus:outline-none"
        >
          {FONT_FAMILIES.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>

        <select
          onChange={(e) => exec("fontSize", e.target.value)}
          defaultValue="3"
          className="h-8 px-2 text-xs bg-white border border-slate-200 rounded-md text-slate-700 focus:outline-none"
        >
          {FONT_SIZES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        <div className="w-px h-5 bg-slate-200 mx-1" />

        <ToolbarBtn icon={<Bold size={15} />} title="Bold" active={activeFormats.bold} onClick={() => exec("bold")} />
        <ToolbarBtn icon={<Italic size={15} />} title="Italic" active={activeFormats.italic} onClick={() => exec("italic")} />
        <ToolbarBtn icon={<Underline size={15} />} title="Underline" active={activeFormats.underline} onClick={() => exec("underline")} />
        <ToolbarBtn icon={<Strikethrough size={15} />} title="Strikethrough" active={activeFormats.strikeThrough} onClick={() => exec("strikeThrough")} />

        <input
          type="color"
          title="Text Color"
          onChange={(e) => exec("foreColor", e.target.value)}
          className="w-7 h-7 p-0.5 rounded border border-slate-200 bg-white cursor-pointer"
        />

        <div className="w-px h-5 bg-slate-200 mx-1" />

        <ToolbarBtn icon={<AlignLeft size={15} />} title="Align Left" active={activeFormats.justifyLeft} onClick={() => exec("justifyLeft")} />
        <ToolbarBtn icon={<AlignCenter size={15} />} title="Align Center" active={activeFormats.justifyCenter} onClick={() => exec("justifyCenter")} />
        <ToolbarBtn icon={<AlignRight size={15} />} title="Align Right" active={activeFormats.justifyRight} onClick={() => exec("justifyRight")} />
        <ToolbarBtn icon={<AlignJustify size={15} />} title="Justify" active={activeFormats.justifyFull} onClick={() => exec("justifyFull")} />

        <div className="w-px h-5 bg-slate-200 mx-1" />

        <ToolbarBtn icon={<List size={15} />} title="Bullet List" active={activeFormats.insertUnorderedList} onClick={() => exec("insertUnorderedList")} />
        <ToolbarBtn icon={<ListOrdered size={15} />} title="Numbered List" active={activeFormats.insertOrderedList} onClick={() => exec("insertOrderedList")} />
        <ToolbarBtn icon={<Quote size={15} />} title="Blockquote" onClick={() => exec("formatBlock", "BLOCKQUOTE")} />

        <div className="w-px h-5 bg-slate-200 mx-1" />

        {/* Table Button */}
        <div className="relative">
          <ToolbarBtn
            icon={<TableIcon size={15} />}
            title="Insert Table"
            active={tableOpen}
            onClick={() => setTableOpen((v) => !v)}
          />
          {tableOpen && (
            <div className="absolute left-0 top-9 z-30 bg-white border border-slate-200 rounded-lg shadow-lg p-3 w-52 space-y-2">
              <p className="text-xs font-semibold text-slate-700">Insert Table</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <label className="block">
                  Rows
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={rows}
                    onChange={(e) => setRows(Number(e.target.value))}
                    className="mt-1 w-full px-2 py-1 border border-slate-200 rounded"
                  />
                </label>
                <label className="block">
                  Cols
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={cols}
                    onChange={(e) => setCols(Number(e.target.value))}
                    className="mt-1 w-full px-2 py-1 border border-slate-200 rounded"
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={insertTable}
                className="w-full py-1.5 text-xs font-medium bg-red-600 text-white rounded hover:bg-red-700"
              >
                Insert {rows}x{cols} Table
              </button>
            </div>
          )}
        </div>

        <ToolbarBtn icon={<LinkIcon size={15} />} title="Insert Hyperlink" onClick={openLinkModal} />
        <ToolbarBtn icon={<ImageIcon size={15} />} title="Insert Image" onClick={openImageModal} />
        <ToolbarBtn icon={<RemoveFormatting size={15} />} title="Clear Formatting" onClick={() => exec("removeFormat")} />

        <div className="w-px h-5 bg-slate-200 mx-1" />

        <ToolbarBtn icon={<Undo size={15} />} title="Undo" onClick={() => exec("undo")} />
        <ToolbarBtn icon={<Redo size={15} />} title="Redo" onClick={() => exec("redo")} />
        <ToolbarBtn
          icon={<Code size={15} />}
          title="Toggle HTML Source"
          active={showSource}
          onClick={() => setShowSource((v) => !v)}
        />
      </div>

      {/* Editor Surface */}
      {showSource ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{ minHeight }}
          className="w-full p-4 text-xs font-mono text-slate-800 focus:outline-none"
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          data-placeholder={placeholder}
          onKeyUp={updateActiveFormats}
          onMouseUp={updateActiveFormats}
          onInput={(e) => {
            onChange((e.target as HTMLDivElement).innerHTML);
            updateActiveFormats();
          }}
          style={{ minHeight }}
          className="liviq-rte p-4 text-sm text-slate-800 focus:outline-none max-w-none"
        />
      )}

      {/* Hyperlink Modal */}
      {linkModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900">Insert Hyperlink</h4>
              <button type="button" onClick={() => setLinkModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X size={16} />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Link Text</label>
                <input
                  type="text"
                  value={linkText}
                  onChange={(e) => setLinkText(e.target.value)}
                  placeholder="Click here"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">URL</label>
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={linkNewTab}
                  onChange={(e) => setLinkNewTab(e.target.checked)}
                />
                Open in new tab
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setLinkModalOpen(false)}
                className="px-3.5 py-1.5 text-xs border border-slate-200 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleInsertLink}
                className="px-4 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg"
              >
                Insert Link
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Upload / URL Modal */}
      {imageModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900">Insert Image</h4>
              <button type="button" onClick={() => setImageModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X size={16} />
              </button>
            </div>

            <div className="flex border-b border-slate-200 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setImageTab("upload")}
                className={`flex-1 pb-2 border-b-2 ${
                  imageTab === "upload" ? "border-slate-900 text-slate-900" : "border-transparent text-slate-400"
                }`}
              >
                Upload from Device
              </button>
              <button
                type="button"
                onClick={() => setImageTab("url")}
                className={`flex-1 pb-2 border-b-2 ${
                  imageTab === "url" ? "border-slate-900 text-slate-900" : "border-transparent text-slate-400"
                }`}
              >
                Image URL
              </button>
            </div>

            {imageTab === "upload" ? (
              <div className="space-y-3">
                {imagePreview ? (
                  <div className="relative border border-slate-200">
                    <img src={imagePreview} alt="Preview" className="w-full h-40 object-contain bg-slate-50" />
                    <button
                      type="button"
                      onClick={() => setImagePreview(null)}
                      className="absolute top-1.5 right-1.5 p-1 bg-black/60 text-white rounded-full"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <label className="h-32 border-2 border-dashed border-slate-200 rounded-lg flex flex-col items-center justify-center gap-1.5 text-xs text-slate-500 cursor-pointer hover:border-slate-400">
                    <Upload size={18} />
                    <span>Click to choose image from device</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageFileChange(e.target.files?.[0] || null)}
                    />
                  </label>
                )}
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Image URL</label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/photo.jpg"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setImageModalOpen(false)}
                className="px-3.5 py-1.5 text-xs border border-slate-200 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleInsertImage}
                className="px-4 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg"
              >
                Insert Image
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ToolbarBtn({
  icon,
  title,
  onClick,
  active = false,
}: {
  icon: React.ReactNode;
  title: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`p-1.5 rounded transition ${
        active
          ? "bg-slate-900 text-white"
          : "text-slate-600 hover:bg-slate-200/70"
      }`}
    >
      {icon}
    </button>
  );
}
