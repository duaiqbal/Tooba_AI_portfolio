type TimelineEntry = {
  id: string;
  title: string;
  subtitle?: string | null;
  date?: string | null;
  kind: "education" | "experience" | "achievement";
};

const KIND_LABEL: Record<TimelineEntry["kind"], string> = {
  education: "Education",
  experience: "Experience",
  achievement: "Achievement",
};

const KIND_COLOR: Record<TimelineEntry["kind"], string> = {
  education: "bg-accent-cyan",
  experience: "bg-accent-blue",
  achievement: "bg-accent-violet",
};

export default function Timeline({ entries }: { entries: TimelineEntry[] }) {
  const sorted = [...entries].sort((a, b) => {
    const da = a.date ? new Date(a.date).getTime() : 0;
    const db = b.date ? new Date(b.date).getTime() : 0;
    return db - da;
  });

  if (sorted.length === 0) return null;

  return (
    <div className="relative pl-6 border-l border-base-border">
      {sorted.map((entry) => (
        <div key={`${entry.kind}-${entry.id}`} className="relative mb-8 last:mb-0">
          <span
            className={`absolute -left-[1.65rem] top-1.5 h-3 w-3 rounded-full ${KIND_COLOR[entry.kind]}`}
          />
          <p className="text-xs uppercase tracking-wide text-slate-500">
            {KIND_LABEL[entry.kind]}
            {entry.date && ` · ${new Date(entry.date).toLocaleDateString(undefined, { year: "numeric", month: "short" })}`}
          </p>
          <h4 className="font-medium text-slate-100 mt-1">{entry.title}</h4>
          {entry.subtitle && <p className="text-sm text-slate-400">{entry.subtitle}</p>}
        </div>
      ))}
    </div>
  );
}
