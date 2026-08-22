"use client";

import { useState } from "react";
import { useToast } from "@/components/Toast";
import { useConfirm } from "@/components/ConfirmDialog";

type Link = { id: string; platform: string; url: string; order: number };

export default function SocialLinksManager({ initialLinks }: { initialLinks: Link[] }) {
  const [links, setLinks] = useState(initialLinks);
  const [platform, setPlatform] = useState("");
  const [url, setUrl] = useState("");
  const [adding, setAdding] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const { show } = useToast();
  const confirm = useConfirm();

  async function handleAdd() {
    if (!platform.trim() || !url.trim()) return;
    setAdding(true);
    try {
      const res = await fetch("/api/social-links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform: platform.trim(), url: url.trim() }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Add failed");
      const link = await res.json();
      setLinks((l) => [...l, link]);
      setPlatform("");
      setUrl("");
      show("Link added.");
    } catch (e: any) {
      show(e.message, "error");
    } finally {
      setAdding(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    const ok = await confirm({ title: `Remove ${name}?`, confirmLabel: "Remove", danger: true });
    if (!ok) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/social-links?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error((await res.json()).error || "Delete failed");
      setLinks((l) => l.filter((x) => x.id !== id));
      show("Removed.");
    } catch (e: any) {
      show(e.message, "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {links.length === 0 && <p className="text-slate-500 text-sm">No links yet.</p>}

      {links.map((link) => (
        <div key={link.id} className="flex items-center gap-3 rounded-xl border border-base-border p-3">
          <span className="text-sm font-medium text-slate-200 w-28 shrink-0 truncate">{link.platform}</span>
          <span className="text-sm text-slate-400 flex-1 truncate">{link.url}</span>
          <button
            disabled={busyId === link.id}
            onClick={() => handleDelete(link.id, link.platform)}
            className="btn-danger !py-1.5 !px-3 text-xs shrink-0"
          >
            Remove
          </button>
        </div>
      ))}

      <div className="grid sm:grid-cols-[1fr_2fr_auto] gap-3 mt-2">
        <input className="field-input" placeholder="Platform (e.g. GitHub)" value={platform} onChange={(e) => setPlatform(e.target.value)} />
        <input className="field-input" placeholder="https://…" value={url} onChange={(e) => setUrl(e.target.value)} />
        <button onClick={handleAdd} disabled={adding} className="btn-primary">
          {adding ? "Adding…" : "+ Add"}
        </button>
      </div>
    </div>
  );
}
