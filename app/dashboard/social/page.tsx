import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import SocialLinksManager from "@/components/dashboard/SocialLinksManager";

export default async function SocialLinksPage() {
  const session = await requireSession().catch(() => null);
  if (!session) return null;

  const profile = await prisma.profile.findUnique({
    where: { userId: (session.user as any).id },
    include: { socialLinks: { orderBy: { order: "asc" } } },
  });

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-2xl md:text-3xl font-semibold">Social Links</h1>
      <p className="text-slate-400 mt-1 text-sm">Shown in the homepage footer.</p>

      <div className="glass p-6 md:p-8 mt-6">
        <SocialLinksManager
          initialLinks={profile?.socialLinks.map((l) => ({ id: l.id, platform: l.platform, url: l.url, order: l.order })) ?? []}
        />
      </div>
    </div>
  );
}
