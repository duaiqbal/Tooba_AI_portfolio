import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import TitlesManager from "@/components/dashboard/TitlesManager";

export default async function TitlesPage() {
  const session = await requireSession().catch(() => null);
  if (!session) return null;

  const profile = await prisma.profile.findUnique({
    where: { userId: (session.user as any).id },
    include: { animatedTitles: { orderBy: { order: "asc" } } },
  });

  return (
    <div className="max-w-2xl">
      <Link href="/dashboard/profile" className="text-sm text-accent-cyan hover:underline">← Profile</Link>
      <h1 className="font-display text-2xl md:text-3xl font-semibold mt-3">Animated Titles</h1>
      <p className="text-slate-400 mt-1 text-sm">
        These rotate in the homepage hero, in order, skipping disabled ones.
      </p>

      <div className="glass p-6 md:p-8 mt-6">
        <TitlesManager
          initialTitles={
            profile?.animatedTitles.map((t) => ({ id: t.id, text: t.text, order: t.order, enabled: t.enabled })) ?? []
          }
        />
      </div>
    </div>
  );
}
