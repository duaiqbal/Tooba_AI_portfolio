"use client";

import { useState } from "react";

// A SectionType.fieldsSchema entry looks like:
//   { key: "issuer", label: "Issuing organization", type: "text", required: false }
// Supported types: text | textarea | date | url | tags | media
type FieldDef = {
  key: string;
  label: string;
  type: "text" | "textarea" | "date" | "url" | "tags" | "media";
  required?: boolean;
  mediaCategory?: string; // for type "media" — e.g. "CERTIFICATE_IMAGE"
};

interface Props {
  typeKey: string;          // e.g. "certification"
  fieldsSchema: FieldDef[]; // from SectionType, fetched by the page that renders this
  initialTitle?: string;
  initialData?: Record<string, any>;
  initialVisibility?: "PUBLIC" | "PRIVATE" | "DRAFT" | "ARCHIVED";
  itemId?: string;          // present when editing, absent when creating
  onSaved?: () => void;
}

export default function ContentEditor({
  typeKey, fieldsSchema, initialTitle = "", initialData = {},
  initialVisibility = "DRAFT", itemId, onSaved,
}: Props) {
  const [title, setTitle] = useState(initialTitle);
  const [data, setData] = useState<Record<string, any>>(initialData);
  const [visibility, setVisibility] = useState(initialVisibility);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const url = itemId ? `/api/content/${typeKey}/${itemId}` : `/api/content/${typeKey}`;
      const res = await fetch(url, {
        method: itemId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, data, visibility }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Save failed");
      onSaved?.();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleFileUpload(field: FieldDef, file: File) {
    const form = new FormData();
    form.append("file", file);
    form.append("category", field.mediaCategory || "DOCUMENT");
    form.append("visibility", visibility);
    if (itemId) {
      form.append("sectionItemId", itemId);
      form.append("role", field.key);
    }
    const res = await fetch("/api/upload", { method: "POST", body: form });
    if (!res.ok) { setError((await res.json()).error); return; }
    const media = await res.json();
    setData((d) => ({ ...d, [field.key]: media.id }));
  }

  return (
    <div className="content-editor">
      <label>
        Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} required />
      </label>

      {fieldsSchema.map((field) => (
        <label key={field.key}>
          {field.label}{field.required && " *"}
          {field.type === "text" && (
            <input value={data[field.key] ?? ""} onChange={(e) => setData({ ...data, [field.key]: e.target.value })} />
          )}
          {field.type === "textarea" && (
            <textarea value={data[field.key] ?? ""} onChange={(e) => setData({ ...data, [field.key]: e.target.value })} />
          )}
          {field.type === "date" && (
            <input type="date" value={data[field.key] ?? ""} onChange={(e) => setData({ ...data, [field.key]: e.target.value })} />
          )}
          {field.type === "url" && (
            <input type="url" value={data[field.key] ?? ""} onChange={(e) => setData({ ...data, [field.key]: e.target.value })} />
          )}
          {field.type === "tags" && (
            <input
              placeholder="comma-separated"
              value={(data[field.key] ?? []).join(", ")}
              onChange={(e) => setData({ ...data, [field.key]: e.target.value.split(",").map((s) => s.trim()) })}
            />
          )}
          {field.type === "media" && (
            <input type="file" onChange={(e) => e.target.files && handleFileUpload(field, e.target.files[0])} />
          )}
        </label>
      ))}

      <label>
        Visibility
        <select value={visibility} onChange={(e) => setVisibility(e.target.value as any)}>
          <option value="DRAFT">Draft</option>
          <option value="PUBLIC">Public</option>
          <option value="PRIVATE">Private</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </label>

      {error && <p className="error">{error}</p>}
      <button onClick={handleSave} disabled={saving}>{saving ? "Saving…" : "Save"}</button>
    </div>
  );
}

// This one component + one fieldsSchema definition replaces a hand-built
// screen for every content type. To add "Publications" as a brand-new
// section: insert a SectionType row with its own fieldsSchema — this
// component renders a working form for it immediately, no new .tsx file.
