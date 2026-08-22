"use client";

import { useState } from "react";
import { useToast } from "@/components/Toast";
import { useConfirm } from "@/components/ConfirmDialog";

type Title = { id: string; text: string; order: number; enabled: boolean };

export default function TitlesManager({ initialTitles }: { initialTitles: Title[] }) {
  const [titles, setTitles] = useState(initialTitles);
  const [newText, setNewText] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const { show } = useToast();
  const confirm = useConfirm();

  async function handleAdd() {
    if (!newText.trim()) return;
    setAdding(true);
    try {
      const res = await fetch("/api/profile/titles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: newText.trim() }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Add failed");
      const title = await res.json();
      setTitles((t) => [...t, { id: title.id, text: title.text, order: title.order, enabled: title.enabled }]);
      setNewText("");
      show("Title added.");
    } catch (e: any) {
      show(e.message, "error");
    } finally {
      setAdding(false);
    }
  }

  async function patch(id: string, updates: Partial<Title>) {
    setBusyId(id);
    try {
      const res = await fetch("/api/profile/titles", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...updates }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Update failed");
      setTitles((t) => t.map((x) => (x.id === id ? { ...x, ...updates } : x)));
    } catch (e: any) {
      show(e.message, "error");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string, text: string) {
    const ok = await confirm({ title: `Delete "${text}"?`, confirmLabel: "Delete", danger: true });
    if (!ok) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/profile/titles?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error((await res.json()).error || "Delete failed");
      setTitles((t) => t.filter((x) => x.id !== id));
      show("Deleted.");
    } catch (e: any) {
      show(e.message, "error");
    } finally {
      setBusyId(null);
    }
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= titles.length) return;
    const a = titles[index];
    const b = titles[target];
    patch(a.id, { order: b.order });
    patch(b.id, { order: a.order });
    const next = [...titles];
    next[index] = { ...b, order: a.order };
    next[target] = { ...a, order: b.order };
    next.sort((x, y) => x.order - y.order);
    setTitles(next);
  }

  return (
    <div className="flex flex-col gap-4">
      {titles.length === 0 && <p className="text-slate-500 text-sm">No titles yet — add your first below.</p>}

      {titles
        .slice()
        .sort((a, b) => a.order - b.order)
        .map((title, index) => (
          <div key={title.id} className="flex items-center gap-3 rounded-xl border border-base-border p-3">
            <div className="flex flex-col gap-0.5">
              <button disabled={index === 0} onClick={() => move(index, -1)} className="text-slate-500 hover:text-white disabled:opacity-30 text-xs">▲</button>
              <button disabled={index === titles.length - 1} onClick={() => move(index, 1)} className="text-slate-500 hover:text-white disabled:opacity-30 text-xs">▼</button>
            </div>
            <input
              className="field-input flex-1"
              value={title.text}
              disabled={busyId === title.id}
              onChange={(e) => setTitles((t) => t.map((x) => (x.id === title.id ? { ...x, text: e.target.value } : x)))}
              onBlur={(e) => patch(title.id, { text: e.target.value })}
            />
            <label className="flex items-center gap-2 text-xs text-slate-400 shrink-0">
              <input
                type="checkbox"
                checked={title.enabled}
                disabled={busyId === title.id}
                onChange={(e) => patch(title.id, { enabled: e.target.checked })}
              />
              Enabled
            </label>
            <button
              disabled={busyId === title.id}
              onClick={() => handleDelete(title.id, title.text)}
              className="btn-danger !py-1.5 !px-3 text-xs shrink-0"
            >
              Delete
            </button>
          </div>
        ))}

      <div className="flex gap-3 mt-2">
        <input
          className="field-input flex-1"
          placeholder="e.g. LLM Engineer"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <button onClick={handleAdd} disabled={adding} className="btn-primary shrink-0">
          {adding ? "Adding…" : "+ Add title"}
        </button>
      </div>
    </div>
  );
}
