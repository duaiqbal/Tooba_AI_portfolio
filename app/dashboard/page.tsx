import Link from "next/link";
import { getDashboardStats } from "@/lib/data";
import { TYPE_KEY_TO_DASHBOARD_ROUTE } from "@/lib/routes";

export default async function DashboardOverviewPage() {
  const stats = await getDashboardStats();
  const hasAnyContent = stats.totalItems > 0;

  return (
    <div className="max-w-6xl">
      <h1 className="font-display text-2xl md:text-3xl font-semibold">Overview</h1>
      <p className="text-slate-400 mt-1">A snapshot of your portfolio.</p>

      {/* Top stat cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
        <StatCard label="Portfolio completion" value={`${stats.portfolioCompletion}%`} accent />
        <StatCard label="Total items" value={stats.totalItems} />
        <StatCard label="Public items" value={stats.publicItems} />
        <StatCard label="Media files" value={stats.mediaCount} />
      </div>

      {!hasAnyContent && (
        <div className="glass p-8 mt-8 text-center">
          <h2 className="font-display text-lg font-semibold">Let&apos;s get your portfolio started</h2>
          <p className="text-slate-400 text-sm mt-2 max-w-md mx-auto">
            Start with your profile, then add a project or two and mark them Public — they&apos;ll
            appear on your homepage instantly.
          </p>
          <div className="flex justify-center gap-3 mt-6">
            <Link href="/dashboard/profile" className="btn-primary">Edit Profile</Link>
            <Link href="/dashboard/projects" className="btn-secondary">Add a Project</Link>
          </div>
        </div>
      )}

      {/* Content breakdown by type */}
      <div className="glass p-6 mt-8">
        <h2 className="font-display text-lg font-semibold mb-4">Content by section</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {stats.byType.map((t) => (
            <Link
              key={t.key}
              href={`/dashboard/${TYPE_KEY_TO_DASHBOARD_ROUTE[t.key] ?? t.key}`}
              className="rounded-xl border border-base-border p-4 hover:border-accent-blue/50 transition-colors"
            >
              <p className="text-sm text-slate-300">{t.label}</p>
              <p className="font-display text-xl font-semibold mt-1">
                {t.total} <span className="text-xs text-slate-500 font-normal">({t.public} public)</span>
              </p>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent activity */}
      <div className="glass p-6 mt-8">
        <h2 className="font-display text-lg font-semibold mb-4">Recent activity</h2>
        {stats.recentActivity.length === 0 ? (
          <p className="text-sm text-slate-500">Nothing here yet.</p>
        ) : (
          <ul className="divide-y divide-base-border">
            {stats.recentActivity.map((item) => (
              <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm text-slate-200 truncate">{item.title}</p>
                  <p className="text-xs text-slate-500">{item.sectionType.label}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <VisibilityBadge visibility={item.visibility} />
                  <span className="text-xs text-slate-500">
                    {new Date(item.updatedAt).toLocaleDateString()}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: string | number; accent?: boolean }) {
  return (
    <div className={`glass p-5 ${accent ? "border-accent-blue/40" : ""}`}>
      <p className="text-xs text-slate-400">{label}</p>
      <p className={`font-display text-3xl font-semibold mt-1 ${accent ? "gradient-text" : ""}`}>{value}</p>
    </div>
  );
}

function VisibilityBadge({ visibility }: { visibility: string }) {
  const cls =
    visibility === "PUBLIC" ? "badge-public" : visibility === "PRIVATE" ? "badge-private" : visibility === "ARCHIVED" ? "badge-archived" : "badge-draft";
  return <span className={`${cls} badge`}>{visibility}</span>;
}
