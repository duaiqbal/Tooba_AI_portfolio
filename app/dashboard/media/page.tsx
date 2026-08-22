"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { useToast } from "@/components/Toast";
import { useConfirm } from "@/components/ConfirmDialog";

type Media = {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  storageUrl: string;
  category: string;
  tags: string[];
  visibility: string;
  uploadedAt: string;
};

const CATEGORIES = [
  "PROFILE_PHOTO", "COVER_IMAGE", "CERTIFICATE_IMAGE", "CERTIFICATE_PDF",
  "PROJECT_SCREENSHOT", "ARCHITECTURE_DIAGRAM", "DEMO_VIDEO", "RESUME", "DOCUMENT", "OTHER",
];

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function MediaLibraryPage() {
  const [media, setMedia] = useState<Media[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const { show } = useToast();
  const confirm = useConfirm();

  const load = useCallback(async () => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (search) qs.set("search", search);
    if (category) qs.set("category", category);
    try {
      const res = await fetch(`/api/media?${qs.toString()}`);
      if (!res.ok) throw new Error("Failed to load media");
      setMedia(await res.json());
    } catch (e: any) {
      show(e.message, "error");
    } finally {
      setLoading(false);
    }
  }, [search, category, show]);

  useEffect(() => {
    const t = setTimeout(load, 250); // light debounce on search typing
    return () => clearTimeout(t);
  }, [load]);

  async function handleDelete(item: Media) {
    const ok = await confirm({
      title: `Delete "${item.fileName}"?`,
      description: "This removes the file from storage. Anything referencing it will show a broken link.",
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/media/${item.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error((await res.json()).error || "Delete failed");
      setMedia((m) => m.filter((x) => x.id !== item.id));
      show("Deleted.");
    } catch (e: any) {
      show(e.message, "error");
    } finally {
      setBusyId(null);
    }
  }

  async function toggleVisibility(item: Media) {
    const next = item.visibility === "PUBLIC" ? "PRIVATE" : "PUBLIC";
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/media/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visibility: next }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Update failed");
      setMedia((m) => m.map((x) => (x.id === item.id ? { ...x, visibility: next } : x)));
    } catch (e: any) {
      show(e.message, "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="max-w-6xl">
      <h1 className="font-display text-2xl md:text-3xl font-semibold">Media Library</h1>
      <p className="text-slate-400 mt-1 text-sm">
        Every file uploaded across your profile, projects, and certificates. Upload new files from
        whichever content editor needs them — this library is for finding, filtering, and cleaning up.
      </p>

      <div className="flex flex-col sm:flex-row gap-3 mt-6">
        <input
          className="field-input flex-1"
          placeholder="Search by file name or tag…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="field-input sm:w-56" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c.replaceAll("_", " ")}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-slate-500 mt-8 text-sm">Loading…</p>
      ) : media.length === 0 ? (
        <div className="glass p-10 text-center mt-8">
          <p className="text-slate-400">No files match yet.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">
          {media.map((item) => (
            <div key={item.id} className="glass overflow-hidden flex flex-col">
              <div className="relative h-32 bg-base-soft flex items-center justify-center">
                {item.fileType.startsWith("image/") ? (
                  <Image src={item.storageUrl} alt={item.fileName} fill className="object-cover" />
                ) : (
                  <span className="text-3xl text-slate-600">📄</span>
                )}
              </div>
              <div className="p-4 flex-1 flex flex-col gap-2">
                <p className="text-xs text-slate-200 truncate" title={item.fileName}>{item.fileName}</p>
                <p className="text-[11px] text-slate-500">
                  {item.category.replaceAll("_", " ")} · {formatBytes(item.fileSize)}
                </p>
                <div className="flex items-center justify-between mt-1">
                  <span className={`badge ${item.visibility === "PUBLIC" ? "badge-public" : "badge-private"}`}>
                    {item.visibility}
                  </span>
                  <button
                    disabled={busyId === item.id}
                    onClick={() => toggleVisibility(item)}
                    className="btn-ghost !py-1 !px-2 text-[11px]"
                  >
                    Toggle
                  </button>
                </div>
                <button
                  disabled={busyId === item.id}
                  onClick={() => handleDelete(item)}
                  className="btn-danger !py-1.5 text-xs mt-1"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
