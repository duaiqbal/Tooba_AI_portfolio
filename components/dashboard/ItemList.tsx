"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";
import { useConfirm } from "@/components/ConfirmDialog";

type Item = { id: string; title: string; visibility: string; order: number; updatedAt: string };

const VISIBILITY_OPTIONS = ["PUBLIC", "PRIVATE", "DRAFT", "ARCHIVED"] as const;

function badgeClass(v: string) {
  if (v === "PUBLIC") return "badge-public";
  if (v === "PRIVATE") return "badge-private";
  if (v === "ARCHIVED") return "badge-archived";
  return "badge-draft";
}

export default function ItemList({
  typeKey,
  routeSegment,
  items,
}: {
  typeKey: string;
  routeSegment: string;
  items: Item[];
}) {
  const [list, setList] = useState(items);
  const [busyId, setBusyId] = useState<string | null>(null);
  const router = useRouter();
  const { show } = useToast();
  const confirm = useConfirm();

  async function setVisibility(id: string, visibility: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/content/${typeKey}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visibility }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Update failed");
      setList((l) => l.map((i) => (i.id === id ? { ...i, visibility } : i)));
      show(`Marked as ${visibility.toLowerCase()}.`);
    } catch (e: any) {
      show(e.message, "error");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string, title: string) {
    const ok = await confirm({
      title: `Delete "${title}"?`,
      description: "This can't be undone.",
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/content/${typeKey}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error((await res.json()).error || "Delete failed");
      setList((l) => l.filter((i) => i.id !== id));
      show("Deleted.");
    } catch (e: any) {
      show(e.message, "error");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDuplicate(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/content/${typeKey}/${id}/duplicate`, { method: "POST" });
      if (!res.ok) throw new Error((await res.json()).error || "Duplicate failed");
      show("Duplicated as a draft.");
      router.refresh();
      // Re-fetch not strictly necessary — router.refresh() re-renders the server list on next load;
      // for immediate feedback we also optimistically append a placeholder-free reload via location reload of data:
      window.location.reload();
    } catch (e: any) {
      show(e.message, "error");
    } finally {
      setBusyId(null);
    }
  }

  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    const a = list[index];
    const b = list[target];
    setBusyId(a.id);
    try {
      await Promise.all([
        fetch(`/api/content/${typeKey}/${a.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ order: b.order }),
        }),
        fetch(`/api/content/${typeKey}/${b.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ order: a.order }),
        }),
      ]);
      const next = [...list];
      next[index] = { ...b, order: a.order };
      next[target] = { ...a, order: b.order };
      next.sort((x, y) => x.order - y.order);
      setList(next);
    } catch (e: any) {
      show("Reorder failed.", "error");
    } finally {
      setBusyId(null);
    }
  }

  if (list.length === 0) {
    return (
      <div className="glass p-10 text-center">
        <p className="text-slate-400">Nothing here yet.</p>
        <Link href={`/dashboard/${routeSegment}/new`} className="btn-primary mt-4 inline-flex">
          + Add your first item
        </Link>
      </div>
    );
  }

  return (
    <div className="glass divide-y divide-base-border">
      {list.map((item, index) => (
        <div key={item.id} className="p-4 md:p-5 flex flex-col md:flex-row md:items-center gap-3 md:gap-4">
          <div className="flex flex-col gap-1 shrink-0">
            <button
              disabled={busyId === item.id || index === 0}
              onClick={() => move(index, -1)}
              className="text-slate-500 hover:text-white disabled:opacity-30 text-xs leading-none"
              aria-label="Move up"
            >
              ▲
            </button>
            <button
              disabled={busyId === item.id || index === list.length - 1}
              onClick={() => move(index, 1)}
              className="text-slate-500 hover:text-white disabled:opacity-30 text-xs leading-none"
              aria-label="Move down"
            >
              ▼
            </button>
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-slate-100 font-medium truncate">{item.title}</p>
            <p className="text-xs text-slate-500">Updated {new Date(item.updatedAt).toLocaleDateString()}</p>
          </div>

          <span className={`${badgeClass(item.visibility)} badge shrink-0`}>{item.visibility}</span>

          <select
            value={item.visibility}
            disabled={busyId === item.id}
            onChange={(e) => setVisibility(item.id, e.target.value)}
            className="field-input !py-1.5 !w-auto text-xs shrink-0"
          >
            {VISIBILITY_OPTIONS.map((v) => (
              <option key={v} value={v}>{v.charAt(0) + v.slice(1).toLowerCase()}</option>
            ))}
          </select>

          <div className="flex items-center gap-2 shrink-0">
            <Link href={`/dashboard/${routeSegment}/${item.id}`} className="btn-secondary !py-1.5 !px-3 text-xs">
              Edit
            </Link>
            <button
              disabled={busyId === item.id}
              onClick={() => handleDuplicate(item.id)}
              className="btn-ghost !py-1.5 !px-3 text-xs"
            >
              Duplicate
            </button>
            <button
              disabled={busyId === item.id}
              onClick={() => handleDelete(item.id, item.title)}
              className="btn-danger !py-1.5 !px-3 text-xs"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
